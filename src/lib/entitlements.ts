import { db } from "@/lib/db";
import { getPaddleEnvironment } from "@/lib/paddle-webhook";

export function billingEntitlementsEnabled(): boolean {
  return process.env.ENABLE_BILLING_ENTITLEMENTS === "true";
}

export async function getActiveUsageWindow(userId: string, now = new Date()) {
  const environment = getPaddleEnvironment();
  const subscription = await db.billingSubscription.findFirst({
    where: {
      userId,
      environment,
      status: { in: ["active", "trialing"] },
    },
    orderBy: { updatedAt: "desc" },
  });

  if (!subscription) return null;

  return db.usageWindow.findFirst({
    where: {
      userId,
      environment,
      periodStart: { lte: now },
      periodEnd: { gt: now },
    },
    orderBy: { periodEnd: "desc" },
  });
}

export async function reserveProQuota(
  userId: string,
  fileCount: number,
  now = new Date(),
): Promise<{ ok: true; windowId: string } | { ok: false; remaining: number }> {
  const window = await getActiveUsageWindow(userId, now);
  if (!window) return { ok: false, remaining: 0 };
  return reserveProQuotaForWindow(window, fileCount);
}

export async function reserveProQuotaForWindow(
  window: { id: string; allowance: number; used: number },
  fileCount: number,
): Promise<{ ok: true; windowId: string } | { ok: false; remaining: number }> {
  const updated = await db.usageWindow.updateMany({
    where: {
      id: window.id,
      used: { lte: window.allowance - fileCount },
    },
    data: { used: { increment: fileCount } },
  });

  if (updated.count === 0) {
    return { ok: false, remaining: Math.max(0, window.allowance - window.used) };
  }

  return { ok: true, windowId: window.id };
}

export async function releaseProQuota(windowId: string, count: number) {
  if (count <= 0) return;
  await db.usageWindow.updateMany({
    where: { id: windowId, used: { gte: count } },
    data: { used: { decrement: count } },
  });
}
