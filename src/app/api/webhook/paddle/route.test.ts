import { createHmac } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const { createEvent, updateEvent, findCustomer } = vi.hoisted(() => ({
  createEvent: vi.fn(),
  updateEvent: vi.fn(),
  findCustomer: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    $transaction: async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        billingEvent: { create: createEvent, update: updateEvent },
        billingCustomer: { findUnique: findCustomer, upsert: vi.fn() },
        checkoutIntent: { findUnique: vi.fn(), updateMany: vi.fn() },
        billingSubscription: { findUnique: vi.fn(), upsert: vi.fn() },
        usageWindow: { upsert: vi.fn() },
        creditLedger: { create: vi.fn() },
      }),
  },
}));

const TEST_SECRET = "pdl_ntfset_sandbox_secret_fixture";

function signPaddlePayload(rawBody: string, timestamp: number, secret = TEST_SECRET): string {
  const digest = createHmac("sha256", secret)
    .update(`${timestamp}:${rawBody}`, "utf8")
    .digest("hex");
  return `ts=${timestamp};h1=${digest}`;
}

function webhookRequest(rawBody: string, signature: string | null) {
  const headers = new Headers({ "content-type": "application/json" });
  if (signature !== null) headers.set("paddle-signature", signature);
  return new NextRequest("http://localhost/api/webhook/paddle", {
    method: "POST",
    headers,
    body: rawBody,
  });
}

const sampleEvent = JSON.stringify({
  event_id: "evt_01h_synthetic",
  event_type: "subscription.created",
  occurred_at: "2026-12-21T10:00:00.000Z",
  data: { id: "sub_01h_synthetic", status: "active" },
});

describe("POST /api/webhook/paddle", () => {
  beforeEach(() => {
    vi.stubEnv("PADDLE_WEBHOOK_SECRET", TEST_SECRET);
    vi.stubEnv("PADDLE_ENV", "sandbox");
    createEvent.mockReset().mockResolvedValue({ id: "evt_row_1" });
    updateEvent.mockReset().mockResolvedValue({ id: "evt_row_1" });
    findCustomer.mockReset().mockResolvedValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it("rejects invalid signatures without writing to the database", async () => {
    const now = Math.floor(Date.now() / 1000);
    const res = await POST(
      webhookRequest(sampleEvent, signPaddlePayload(sampleEvent, now, "wrong")),
    );

    expect(res.status).toBe(401);
    expect((await res.json()).code).toBe("INVALID_SIGNATURE");
    expect(createEvent).not.toHaveBeenCalled();
  });

  it("rejects expired timestamps outside the replay window", async () => {
    const stale = Math.floor(Date.now() / 1000) - 600;
    const res = await POST(webhookRequest(sampleEvent, signPaddlePayload(sampleEvent, stale)));

    expect(res.status).toBe(401);
    expect(createEvent).not.toHaveBeenCalled();
  });

  it("persists a verified sandbox event and quarantines unbound accounts", async () => {
    const now = Math.floor(Date.now() / 1000);
    const res = await POST(webhookRequest(sampleEvent, signPaddlePayload(sampleEvent, now)));

    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, status: "ignored" });
    expect(createEvent).toHaveBeenCalledWith({
      data: {
        environment: "sandbox",
        eventId: "evt_01h_synthetic",
        eventType: "subscription.created",
        occurredAt: new Date("2026-12-21T10:00:00.000Z"),
        entityId: "sub_01h_synthetic",
        processingStatus: "pending",
      },
    });
  });

  it("acknowledges duplicate events (P2002) without failing", async () => {
    const now = Math.floor(Date.now() / 1000);
    createEvent.mockRejectedValueOnce({ code: "P2002" });

    const res = await POST(webhookRequest(sampleEvent, signPaddlePayload(sampleEvent, now)));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, duplicate: true });
  });

  it("returns 500 so Paddle retries when DB persistence fails", async () => {
    const now = Math.floor(Date.now() / 1000);
    createEvent.mockRejectedValueOnce(new Error("DB unavailable"));

    const res = await POST(webhookRequest(sampleEvent, signPaddlePayload(sampleEvent, now)));
    expect(res.status).toBe(500);
    expect((await res.json()).code).toBe("PERSISTENCE_FAILED");
  });
});
