import { db } from "@/lib/db";
import type { PaddleEnvironment, ParsedPaddleEvent } from "@/lib/paddle-webhook";

export const PRO_MONTHLY_ALLOWANCE = 100;

type PrismaLike = Pick<
  typeof db,
  | "billingCustomer"
  | "checkoutIntent"
  | "billingSubscription"
  | "billingEvent"
  | "usageWindow"
  | "creditLedger"
>;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

function asDate(value: unknown): Date | null {
  const raw = asString(value);
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isUniqueError(error: unknown): boolean {
  return (
    error !== null &&
    typeof error === "object" &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

async function resolveUserId(
  tx: PrismaLike,
  environment: PaddleEnvironment,
  data: Record<string, unknown> | null,
): Promise<string | null> {
  if (!data) return null;

  const customerId = asString(data.customer_id);
  if (customerId) {
    const customer = await tx.billingCustomer.findUnique({
      where: { environment_paddleCustomerId: { environment, paddleCustomerId: customerId } },
    });
    if (customer) return customer.userId;
  }

  const transactionId = asString(data.transaction_id) ?? asString(data.id);
  if (transactionId) {
    const intent = await tx.checkoutIntent.findUnique({
      where: {
        environment_paddleTransactionId: { environment, paddleTransactionId: transactionId },
      },
    });
    if (intent) return intent.userId;
  }

  const customData = asRecord(data.custom_data);
  const intentId = customData ? asString(customData.checkoutIntentId) : null;
  if (intentId) {
    const intent = await tx.checkoutIntent.findUnique({ where: { id: intentId } });
    if (intent && intent.environment === environment) return intent.userId;
  }

  return null;
}

export async function projectPaddleEvent(
  tx: PrismaLike,
  event: ParsedPaddleEvent,
  environment: PaddleEnvironment,
): Promise<{ status: "processed" | "ignored" | "stale" }> {
  const data = event.data;
  const userId = await resolveUserId(tx, environment, data);

  if (!userId || !data) {
    await tx.billingEvent.update({
      where: { environment_eventId: { environment, eventId: event.eventId } },
      data: { processingStatus: "ignored", processedAt: new Date() },
    });
    return { status: "ignored" };
  }

  const customerId = asString(data.customer_id);
  if (customerId) {
    await tx.billingCustomer.upsert({
      where: { environment_userId: { environment, userId } },
      create: { userId, environment, paddleCustomerId: customerId },
      update: { paddleCustomerId: customerId },
    });
  }

  let outcome: "processed" | "stale" = "processed";

  if (
    event.eventType === "subscription.created" ||
    event.eventType === "subscription.updated" ||
    event.eventType === "subscription.activated" ||
    event.eventType === "subscription.paused" ||
    event.eventType === "subscription.canceled"
  ) {
    const subscriptionId = asString(data.id);
    const status = asString(data.status) ?? "active";
    const items = Array.isArray(data.items) ? data.items : [];
    const firstItem = asRecord(items[0]);
    const price = firstItem ? asRecord(firstItem.price) : null;
    const priceId = (price ? asString(price.id) : null) ?? "unknown";

    const period = asRecord(data.current_billing_period);
    const periodStart = period ? asDate(period.starts_at) : null;
    const periodEnd = period ? asDate(period.ends_at) : null;

    const scheduled = asRecord(data.scheduled_change);
    const scheduledAction = scheduled ? asString(scheduled.action) : null;
    const scheduledEffectiveAt = scheduled ? asDate(scheduled.effective_at) : null;

    if (subscriptionId && customerId) {
      const existing = await tx.billingSubscription.findUnique({
        where: {
          environment_paddleSubscriptionId: { environment, paddleSubscriptionId: subscriptionId },
        },
      });

      if (existing?.lastEventOccurredAt && existing.lastEventOccurredAt > event.occurredAt) {
        outcome = "stale";
      } else {
        await tx.billingSubscription.upsert({
          where: {
            environment_paddleSubscriptionId: { environment, paddleSubscriptionId: subscriptionId },
          },
          create: {
            userId,
            environment,
            paddleSubscriptionId: subscriptionId,
            paddleCustomerId: customerId,
            priceId,
            status,
            currentPeriodStart: periodStart,
            currentPeriodEnd: periodEnd,
            scheduledAction,
            scheduledEffectiveAt,
            lastEventOccurredAt: event.occurredAt,
          },
          update: {
            priceId,
            status,
            currentPeriodStart: periodStart,
            currentPeriodEnd: periodEnd,
            scheduledAction,
            scheduledEffectiveAt,
            lastEventOccurredAt: event.occurredAt,
          },
        });

        if ((status === "active" || status === "trialing") && periodStart && periodEnd) {
          const windowSourceKey = `sub:${subscriptionId}:${periodStart.toISOString()}`;
          await tx.usageWindow.upsert({
            where: { userId_sourceKey: { userId, sourceKey: windowSourceKey } },
            create: {
              userId,
              environment,
              periodStart,
              periodEnd,
              allowance: PRO_MONTHLY_ALLOWANCE,
              used: 0,
              sourceKey: windowSourceKey,
            },
            update: { periodEnd, allowance: PRO_MONTHLY_ALLOWANCE },
          });

          try {
            await tx.creditLedger.create({
              data: {
                userId,
                type: "grant",
                amount: PRO_MONTHLY_ALLOWANCE,
                sourceKey: `grant:${subscriptionId}:${periodStart.toISOString()}`,
              },
            });
          } catch (error) {
            if (!isUniqueError(error)) throw error;
          }
        }
      }
    }
  } else if (event.eventType === "transaction.completed") {
    const transactionId = asString(data.id);
    if (transactionId) {
      await tx.checkoutIntent.updateMany({
        where: { environment, paddleTransactionId: transactionId },
        data: { status: "completed" },
      });
    }
  } else if (event.eventType === "adjustment.created" || event.eventType === "adjustment.updated") {
    const adjustmentId = asString(data.id);
    const adjStatus = asString(data.status);
    const action = asString(data.action);
    if (
      adjustmentId &&
      adjStatus === "approved" &&
      (action === "refund" || action === "chargeback")
    ) {
      try {
        await tx.creditLedger.create({
          data: {
            userId,
            type: "adjustment",
            amount: -PRO_MONTHLY_ALLOWANCE,
            sourceKey: `adj:${adjustmentId}`,
          },
        });
      } catch (error) {
        if (!isUniqueError(error)) throw error;
      }
    }
  }

  await tx.billingEvent.update({
    where: { environment_eventId: { environment, eventId: event.eventId } },
    data: { processingStatus: "processed", processedAt: new Date() },
  });

  return { status: outcome };
}
