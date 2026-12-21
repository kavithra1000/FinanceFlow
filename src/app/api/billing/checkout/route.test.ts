import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const { auth, findSub, findCustomer, createIntent, updateIntent } = vi.hoisted(() => ({
  auth: vi.fn(),
  findSub: vi.fn(),
  findCustomer: vi.fn(),
  createIntent: vi.fn(),
  updateIntent: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({ auth }));
vi.mock("@/lib/db", () => ({
  db: {
    billingSubscription: { findFirst: findSub },
    billingCustomer: { findUnique: findCustomer },
    checkoutIntent: { create: createIntent, update: updateIntent },
  },
}));

function checkoutReq(body: unknown) {
  return new NextRequest("http://localhost/api/billing/checkout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/billing/checkout", () => {
  beforeEach(() => {
    vi.stubEnv("ENABLE_PADDLE_CHECKOUT", "true");
    vi.stubEnv("PADDLE_ENV", "sandbox");
    vi.stubEnv("PADDLE_API_KEY", "pdl_sdbx_key");
    vi.stubEnv("PADDLE_PRO_MONTHLY_PRICE_ID", "pri_monthly_1");
    vi.stubEnv("PADDLE_PRO_ANNUAL_PRICE_ID", "pri_yearly_1");
    auth.mockResolvedValue({ userId: "user_1" });
    findSub.mockResolvedValue(null);
    findCustomer.mockResolvedValue(null);
    createIntent.mockResolvedValue({ id: "intent_1" });
    updateIntent.mockResolvedValue({ id: "intent_1" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("returns 503 when checkout is disabled", async () => {
    vi.stubEnv("ENABLE_PADDLE_CHECKOUT", "false");
    const res = await POST(checkoutReq({ billing: "monthly" }));
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("CHECKOUT_DISABLED");
  });

  it("returns 401 when signed out", async () => {
    auth.mockResolvedValue({ userId: null });
    const res = await POST(checkoutReq({ billing: "monthly" }));
    expect(res.status).toBe(401);
    expect((await res.json()).code).toBe("AUTH_REQUIRED");
  });

  it("rejects invalid billing intervals", async () => {
    const res = await POST(checkoutReq({ billing: "weekly" }));
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("INVALID_BILLING_INTERVAL");
  });

  it("rejects users who already have an active subscription", async () => {
    findSub.mockResolvedValueOnce({ id: "sub_1", status: "active" });
    const res = await POST(checkoutReq({ billing: "monthly" }));
    expect(res.status).toBe(409);
    expect((await res.json()).code).toBe("ALREADY_SUBSCRIBED");
  });

  it("creates a CheckoutIntent and Paddle transaction for valid requests", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            id: "txn_123",
            checkout: { url: "https://sandbox-checkout.paddle.com/txn_123" },
          },
        }),
        { status: 200 },
      ),
    );

    const res = await POST(checkoutReq({ billing: "yearly" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      intentId: "intent_1",
      transactionId: "txn_123",
      checkoutUrl: "https://sandbox-checkout.paddle.com/txn_123",
    });
    expect(updateIntent).toHaveBeenCalledWith({
      where: { id: "intent_1" },
      data: { paddleTransactionId: "txn_123" },
    });
  });
});
