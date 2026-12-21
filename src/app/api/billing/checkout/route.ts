import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { getPaddleEnvironment } from "@/lib/paddle-webhook";
import {
  createPaddleTransaction,
  getPaddlePriceId,
  paddleCheckoutEnabled,
  type BillingInterval,
} from "@/lib/paddle-api";

export async function POST(req: NextRequest) {
  const requestId = randomUUID();
  const headers = { "Cache-Control": "no-store", "X-Request-ID": requestId };

  try {
    if (!paddleCheckoutEnabled()) {
      return NextResponse.json(
        { code: "CHECKOUT_DISABLED", error: "Checkout is currently unavailable.", requestId },
        { status: 503, headers },
      );
    }

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { code: "AUTH_REQUIRED", error: "Sign in to upgrade to Pro.", requestId },
        { status: 401, headers },
      );
    }

    const body = (await req.json().catch(() => null)) as { billing?: unknown } | null;
    const billing = body?.billing;
    if (billing !== "monthly" && billing !== "yearly") {
      return NextResponse.json(
        { code: "INVALID_BILLING_INTERVAL", error: "Choose monthly or yearly billing.", requestId },
        { status: 400, headers },
      );
    }

    const environment = getPaddleEnvironment();
    const priceId = getPaddlePriceId(billing as BillingInterval);
    if (!priceId) {
      console.error("paddle.checkout_missing_price", { requestId, billing });
      return NextResponse.json(
        { code: "CHECKOUT_UNCONFIGURED", error: "Checkout is not configured yet.", requestId },
        { status: 503, headers },
      );
    }

    const activeSub = await db.billingSubscription.findFirst({
      where: {
        userId,
        environment,
        status: { in: ["active", "trialing"] },
      },
    });
    if (activeSub) {
      return NextResponse.json(
        {
          code: "ALREADY_SUBSCRIBED",
          error: "You already have an active Pro subscription.",
          requestId,
        },
        { status: 409, headers },
      );
    }

    const customer = await db.billingCustomer.findUnique({
      where: { environment_userId: { environment, userId } },
    });

    const intent = await db.checkoutIntent.create({
      data: {
        userId,
        environment,
        planKey: billing,
        status: "pending",
      },
    });

    const { transactionId, checkoutUrl } = await createPaddleTransaction({
      priceId,
      checkoutIntentId: intent.id,
      paddleCustomerId: customer?.paddleCustomerId,
    });

    await db.checkoutIntent.update({
      where: { id: intent.id },
      data: { paddleTransactionId: transactionId },
    });

    return NextResponse.json(
      { intentId: intent.id, transactionId, checkoutUrl, requestId },
      { status: 200, headers },
    );
  } catch {
    console.error("paddle.checkout_failed", { requestId });
    return NextResponse.json(
      { code: "CHECKOUT_FAILED", error: "Unable to start checkout. Please try again.", requestId },
      { status: 500, headers },
    );
  }
}
