import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { getPaddleEnvironment } from "@/lib/paddle-webhook";
import { createPaddlePortalSession, paddleCheckoutEnabled } from "@/lib/paddle-api";

export async function POST() {
  const requestId = randomUUID();
  const headers = { "Cache-Control": "no-store", "X-Request-ID": requestId };

  try {
    if (!paddleCheckoutEnabled()) {
      return NextResponse.json(
        { code: "PORTAL_DISABLED", error: "Billing portal is currently unavailable.", requestId },
        { status: 503, headers },
      );
    }

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { code: "AUTH_REQUIRED", error: "Sign in to manage your subscription.", requestId },
        { status: 401, headers },
      );
    }

    const environment = getPaddleEnvironment();
    const customer = await db.billingCustomer.findUnique({
      where: { environment_userId: { environment, userId } },
    });

    if (!customer) {
      return NextResponse.json(
        { code: "NO_BILLING_CUSTOMER", error: "No billing account found.", requestId },
        { status: 404, headers },
      );
    }

    const url = await createPaddlePortalSession(customer.paddleCustomerId);
    return NextResponse.json({ url, requestId }, { status: 200, headers });
  } catch {
    console.error("paddle.portal_failed", { requestId });
    return NextResponse.json(
      { code: "PORTAL_FAILED", error: "Unable to open billing portal right now.", requestId },
      { status: 500, headers },
    );
  }
}
