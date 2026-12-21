import { describe, expect, it, vi } from "vitest";
import { PRO_MONTHLY_ALLOWANCE, projectPaddleEvent } from "./paddle-sync";

function makeTx() {
  return {
    billingCustomer: {
      findUnique: vi.fn().mockResolvedValue({ userId: "user_1", paddleCustomerId: "ctm_1" }),
      upsert: vi.fn().mockResolvedValue({}),
    },
    checkoutIntent: {
      findUnique: vi.fn().mockResolvedValue(null),
      updateMany: vi.fn().mockResolvedValue({ count: 0 }),
    },
    billingSubscription: {
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn().mockResolvedValue({}),
    },
    billingEvent: {
      update: vi.fn().mockResolvedValue({}),
    },
    usageWindow: {
      upsert: vi.fn().mockResolvedValue({}),
    },
    creditLedger: {
      create: vi.fn().mockResolvedValue({}),
    },
  };
}

describe("projectPaddleEvent", () => {
  it("projects subscription.created into subscription, usage window, and credit grant", async () => {
    const tx = makeTx();
    const res = await projectPaddleEvent(
      tx as unknown as Parameters<typeof projectPaddleEvent>[0],
      {
        eventId: "evt_1",
        eventType: "subscription.created",
        occurredAt: new Date("2026-12-01T00:00:00Z"),
        entityId: "sub_1",
        data: {
          id: "sub_1",
          customer_id: "ctm_1",
          status: "active",
          items: [{ price: { id: "pri_monthly" } }],
          current_billing_period: {
            starts_at: "2026-12-01T00:00:00Z",
            ends_at: "2027-01-01T00:00:00Z",
          },
        },
      },
      "sandbox",
    );

    expect(res).toEqual({ status: "processed" });
    expect(tx.billingSubscription.upsert).toHaveBeenCalledOnce();
    expect(tx.usageWindow.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ allowance: PRO_MONTHLY_ALLOWANCE }),
      }),
    );
    expect(tx.creditLedger.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ type: "grant", amount: PRO_MONTHLY_ALLOWANCE }),
    });
  });

  it("ignores stale out-of-order subscription events", async () => {
    const tx = makeTx();
    tx.billingSubscription.findUnique.mockResolvedValue({
      lastEventOccurredAt: new Date("2026-12-02T00:00:00Z"),
    });

    const res = await projectPaddleEvent(
      tx as unknown as Parameters<typeof projectPaddleEvent>[0],
      {
        eventId: "evt_old",
        eventType: "subscription.updated",
        occurredAt: new Date("2026-12-01T00:00:00Z"),
        entityId: "sub_1",
        data: { id: "sub_1", customer_id: "ctm_1", status: "past_due" },
      },
      "sandbox",
    );

    expect(res).toEqual({ status: "stale" });
    expect(tx.billingSubscription.upsert).not.toHaveBeenCalled();
  });

  it("records approved refund adjustments in CreditLedger", async () => {
    const tx = makeTx();
    const res = await projectPaddleEvent(
      tx as unknown as Parameters<typeof projectPaddleEvent>[0],
      {
        eventId: "evt_adj",
        eventType: "adjustment.created",
        occurredAt: new Date("2026-12-03T00:00:00Z"),
        entityId: "adj_1",
        data: {
          id: "adj_1",
          customer_id: "ctm_1",
          status: "approved",
          action: "refund",
        },
      },
      "sandbox",
    );

    expect(res).toEqual({ status: "processed" });
    expect(tx.creditLedger.create).toHaveBeenCalledWith({
      data: {
        userId: "user_1",
        type: "adjustment",
        amount: -PRO_MONTHLY_ALLOWANCE,
        sourceKey: "adj:adj_1",
      },
    });
  });
});
