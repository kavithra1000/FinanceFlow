import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_EXPORT_ROWS, POST } from "./route";

const { auth } = vi.hoisted(() => ({
  auth: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth,
}));

function exportRequest(body: unknown) {
  return new NextRequest("http://localhost/api/export", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/export", () => {
  beforeEach(() => {
    auth.mockResolvedValue({ userId: "fixture-user" });
  });

  afterEach(() => vi.restoreAllMocks());

  it("denies signed-out export requests with no-store", async () => {
    auth.mockResolvedValue({ userId: null });
    const response = await POST(
      exportRequest({
        format: "csv",
        transactions: [{ date: "2026-01-15", description: "Synthetic coffee", debit: 4.5 }],
      }),
    );

    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect((await response.json()).code).toBe("AUTH_REQUIRED");
  });

  it.each([
    { name: "empty transactions", body: { format: "csv", transactions: [] } },
    {
      name: "unsupported format",
      body: {
        format: "pdf",
        transactions: [{ date: "2026-01-15", description: "Synthetic coffee", debit: 4.5 }],
      },
    },
    {
      name: "invalid row shape",
      body: {
        format: "json",
        transactions: [{ date: 123, description: "Bad date" }],
      },
    },
    {
      name: "exceeding row limit",
      body: {
        format: "json",
        transactions: Array.from({ length: MAX_EXPORT_ROWS + 1 }, () => ({
          date: "2026-01-15",
          description: "Synthetic item",
          debit: 1,
        })),
      },
    },
  ])("rejects $name with 400", async ({ body }) => {
    const response = await POST(exportRequest(body));
    expect(response.status).toBe(400);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect((await response.json()).code).toBe("INVALID_EXPORT");
  });

  it("neutralizes CSV formula prefixes while preserving negative numeric amounts", async () => {
    const response = await POST(
      exportRequest({
        format: "csv",
        transactions: [
          {
            date: "2026-01-15",
            description: "=CMD('calc')",
            debit: -42.5,
            credit: 0,
            balance: null,
          },
          {
            date: "2026-01-16",
            description: "+SUM(A1:A2)",
            debit: 0,
            credit: 100,
            balance: 57.5,
          },
        ],
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("content-type")).toContain("text/csv");

    const text = await response.text();
    expect(text).toContain("'=CMD('calc')");
    expect(text).toContain("'+SUM(A1:A2)");
    expect(text).toContain(",-42.5,");
  });

  it("exports valid xlsx and json responses", async () => {
    const payload = {
      transactions: [{ date: "2026-01-15", description: "Synthetic deposit", credit: 250 }],
    };

    const xlsxRes = await POST(exportRequest({ ...payload, format: "xlsx" }));
    expect(xlsxRes.status).toBe(200);
    expect(xlsxRes.headers.get("cache-control")).toBe("no-store");
    expect((await xlsxRes.arrayBuffer()).byteLength).toBeGreaterThan(0);

    const jsonRes = await POST(exportRequest({ ...payload, format: "json" }));
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.headers.get("cache-control")).toBe("no-store");
    expect(await jsonRes.json()).toEqual(payload.transactions);
  });
});
