import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const { auth, findCustomer } = vi.hoisted(() => ({
  auth: vi.fn(),
  findCustomer: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({ auth }));
vi.mock("@/lib/db", () => ({
  db: { billingCustomer: { findUnique: findCustomer } },
}));

describe("POST /api/billing/portal", () => {
  beforeEach(() => {
    vi.stubEnv("ENABLE_PADDLE_CHECKOUT", "true");
    vi.stubEnv("PADDLE_ENV", "sandbox");
    vi.stubEnv("PADDLE_API_KEY", "pdl_sdbx_key");
    auth.mockResolvedValue({ userId: "user_1" });
    findCustomer.mockResolvedValue({ paddleCustomerId: "ctm_123" });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("returns 401 when signed out", async () => {
    auth.mockResolvedValue({ userId: null });
    const res = await POST();
    expect(res.status).toBe(401);
  });

  it("returns 404 when no BillingCustomer exists", async () => {
    findCustomer.mockResolvedValueOnce(null);
    const res = await POST();
    expect(res.status).toBe(404);
    expect((await res.json()).code).toBe("NO_BILLING_CUSTOMER");
  });

  it("returns the Paddle portal URL for valid customers", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          data: { urls: { general: { overview: "https://sandbox-customer.paddle.com/portal" } } },
        }),
        { status: 200 },
      ),
    );

    const res = await POST();
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      url: "https://sandbox-customer.paddle.com/portal",
    });
  });
});
