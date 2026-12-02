import { GoogleGenAI } from "@google/genai";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const { auth, getDocumentProxy, extractText, destroy } = vi.hoisted(() => ({
  auth: vi.fn(),
  getDocumentProxy: vi.fn(),
  extractText: vi.fn(),
  destroy: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth,
  clerkClient: async () => ({
    users: { getUser: async () => ({ publicMetadata: { isPro: true } }) },
  }),
}));
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("unpdf", () => ({ getDocumentProxy, extractText }));

const privateDetails = [
  "fixture-private-statement.pdf",
  "fixture-private-statement-contents",
  "fixture-private-credential",
  "fixture-private-provider-payload",
];

function upload(...files: number[]) {
  const body = new FormData();
  for (const id of files) {
    body.append("files", new File([new Uint8Array([id])], privateDetails[0]));
  }
  return new NextRequest("http://localhost/api/convert", {
    method: "POST",
    headers: { "x-request-id": privateDetails[2] },
    body,
  });
}

function captureLogs() {
  return {
    log: vi.spyOn(console, "log").mockImplementation(() => {}),
    info: vi.spyOn(console, "info").mockImplementation(() => {}),
    warn: vi.spyOn(console, "warn").mockImplementation(() => {}),
    error: vi.spyOn(console, "error").mockImplementation(() => {}),
  };
}

function expectNoPrivateDetails(responseBody: unknown, logs: ReturnType<typeof captureLogs>) {
  const output = JSON.stringify(
    [responseBody, ...Object.values(logs).map((log) => log.mock.calls)],
    (_, value) => (value instanceof Error ? { ...value, message: value.message } : value),
  );
  expect(privateDetails.some((value) => output.includes(value))).toBe(false);
}

describe("conversion error privacy", () => {
  beforeEach(() => {
    auth.mockResolvedValue({ userId: "fixture-user" });
    getDocumentProxy.mockReset().mockImplementation(async (data: Uint8Array) => {
      if (data[0] === 0) throw new Error(privateDetails.join(" "));
      return { destroy };
    });
    extractText.mockReset().mockResolvedValue({ text: [privateDetails[1]] });
    destroy.mockReset().mockResolvedValue(undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  it("returns a safe file error when Gemini fails and logs only a reference and code", async () => {
    const logs = captureLogs();
    const { generateContent } = new GoogleGenAI({}).models;
    vi.mocked(generateContent).mockRejectedValue(
      Object.assign(new Error(privateDetails.join(" ")), { status: 503, body: privateDetails }),
    );

    const response = await POST(upload(1));
    const body = await response.json();
    const requestId = response.headers.get("x-request-id");

    expect(response.status).toBe(200);
    expect(requestId).toMatch(/^[0-9a-f-]{36}$/);
    expect(body).toEqual({
      transactions: [],
      summary: {
        requestId,
        successCount: 0,
        failedCount: 1,
        failedFiles: [
          {
            fileNumber: 1,
            code: "EXTRACTION_FAILED",
            error: "We couldn't extract transactions from this PDF. Please try again.",
          },
        ],
      },
    });
    expectNoPrivateDetails(body, logs);
    expect(logs.warn.mock.calls).toEqual([
      ["conversion.file_failed", { requestId, code: "EXTRACTION_FAILED", fileNumber: 1 }],
    ]);
    expect(logs.error).not.toHaveBeenCalled();
  });

  it("preserves successful results and identifies an unreadable PDF by upload order", async () => {
    const logs = captureLogs();
    const row = { date: "2026-01-15", description: "Synthetic transfer", debit: 0, credit: 25 };
    const { generateContent } = new GoogleGenAI({}).models;
    vi.mocked(generateContent).mockResolvedValue({
      text: JSON.stringify({ transactions: [row] }),
    } as Awaited<ReturnType<typeof generateContent>>);

    const response = await POST(upload(1, 0));
    const body = await response.json();
    const requestId = response.headers.get("x-request-id");

    expect(response.status).toBe(200);
    expect(body.transactions).toEqual([row]);
    expect(body.summary.failedFiles).toEqual([
      {
        fileNumber: 2,
        code: "PDF_READ_FAILED",
        error: "We couldn't read this PDF. Check that it opens and is unlocked, then try again.",
      },
    ]);
    expect(getDocumentProxy).toHaveBeenCalledWith(expect.any(Uint8Array), { verbosity: 0 });
    expect(destroy).toHaveBeenCalledOnce();
    expect(generateContent).toHaveBeenCalledOnce();
    expectNoPrivateDetails(body, logs);
    expect(logs.warn.mock.calls).toEqual([
      ["conversion.file_failed", { requestId, code: "PDF_READ_FAILED", fileNumber: 2 }],
    ]);
  });

  it("does not send raw errors on unexpected request failures", async () => {
    const logs = captureLogs();
    auth.mockRejectedValueOnce(new Error(privateDetails.join(" ")));

    const response = await POST(upload(1));
    const body = await response.json();
    const requestId = response.headers.get("x-request-id");

    expect(response.status).toBe(500);
    expect(requestId).toMatch(/^[0-9a-f-]{36}$/);
    expect(body).toEqual({
      requestId,
      code: "CONVERSION_FAILED",
      error: "We couldn't process your files. Please try again.",
    });
    expectNoPrivateDetails(body, logs);
    expect(logs.error.mock.calls).toEqual([
      ["conversion.request_failed", { requestId, code: "CONVERSION_FAILED" }],
    ]);
  });
});
