import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { getPaddleEnvironment } from "@/lib/paddle-webhook";

export async function GET() {
  const requestId = randomUUID();
  const headers = { "Cache-Control": "no-store", "X-Request-ID": requestId };

  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ code: "AUTH_REQUIRED", requestId }, { status: 401, headers });
    }

    const environment = getPaddleEnvironment();
    const subscription = await db.billingSubscription.findFirst({
      where: {
        userId,
        environment,
        status: { in: ["active", "trialing", "past_due"] },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json(
      {
        isPro: subscription?.status === "active" || subscription?.status === "trialing",
        status: subscription?.status ?? null,
        scheduledAction: subscription?.scheduledAction ?? null,
        currentPeriodEnd: subscription?.currentPeriodEnd?.toISOString() ?? null,
        requestId,
      },
      { status: 200, headers },
    );
  } catch {
    console.error("paddle.status_failed", { requestId });
    return NextResponse.json({ code: "STATUS_FAILED", requestId }, { status: 500, headers });
  }
}
