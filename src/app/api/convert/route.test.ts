import { GoogleGenAI } from "@google/genai";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MAX_PDF_UPLOAD_REQUEST_BYTES, PDF_UPLOAD_LIMITS } from "@/lib/pdf-upload-limits";
import { POST } from "./route";

const {
  auth,
  getUser,
  upsert,
  updateMany,
  findUnique,
  findSub,
  findWindow,
  updateWindowMany,
  getDocumentProxy,
  extractText,
  destroy,
} = vi.hoisted(() => ({
  auth: vi.fn(),
  getUser: vi.fn(),
  upsert: vi.fn(),
  updateMany: vi.fn(),
  findUnique: vi.fn(),
  findSub: vi.fn(),
  findWindow: vi.fn(),
  updateWindowMany: vi.fn(),
  getDocumentProxy: vi.fn(),
  extractText: vi.fn(),
  destroy: vi.fn(),
}));

vi.mock("@clerk/nextjs/server", () => ({
  auth,
  clerkClient: async () => ({
    users: { getUser },
  }),
}));
vi.mock("@/lib/db", () => ({
  db: {
    userUsage: { upsert, updateMany, findUnique },
    billingSubscription: { findFirst: findSub },
    usageWindow: { findFirst: findWindow, updateMany: updateWindowMany },
  },
}));
vi.mock("unpdf", () => ({ getDocumentProxy, extractText }));

const privateDetails = [
  "fixture-private-statement.pdf",
  "fixture-private-statement-contents",
  "fixture-private-credential",
  "fixture-private-provider-payload",
];

function pdf(id = 1, size = 9, type = "application/pdf") {
  const bytes = new Uint8Array(size);
  bytes.set(new TextEncoder().encode("%PDF-1.7"));
  bytes[8] = id;
  return new File([bytes], privateDetails[0], { type });
}

function upload(...files: (File | string)[]) {
  const body = new FormData();
  for (const file of files) body.append("files", file);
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

describe("conversion uploads", () => {
  beforeEach(() => {
    auth.mockResolvedValue({ userId: "fixture-user" });
    getUser.mockResolvedValue({ publicMetadata: { isPro: true } });
    upsert.mockReset().mockResolvedValue({ userId: "fixture-user", filesProcessed: 0 });
    updateMany.mockReset().mockResolvedValue({ count: 1 });
    findUnique.mockReset().mockResolvedValue({ userId: "fixture-user", filesProcessed: 5 });
    findSub.mockReset().mockResolvedValue(null);
    findWindow.mockReset().mockResolvedValue(null);
    updateWindowMany.mockReset().mockResolvedValue({ count: 1 });
    getDocumentProxy.mockReset().mockImplementation(async (data: Uint8Array) => {
      if (data[8] === 0) throw new Error(privateDetails.join(" "));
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

    const response = await POST(upload(pdf()));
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
    const rows = [
      { date: "2026-01-15", description: "Synthetic transfer", debit: 0, credit: 25 },
      { date: "2026-01-16", description: "Synthetic purchase", debit: 10, credit: 0 },
    ];
    const { generateContent } = new GoogleGenAI({}).models;
    vi.mocked(generateContent).mockResolvedValue({
      text: JSON.stringify({ transactions: rows }),
    } as Awaited<ReturnType<typeof generateContent>>);

    const response = await POST(upload(pdf(1, 9, "application/octet-stream"), pdf(0)));
    const body = await response.json();
    const requestId = response.headers.get("x-request-id");

    expect(response.status).toBe(200);
    expect(body.transactions).toEqual(rows);
    expect(body.summary.successCount).toBe(1);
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

    const response = await POST(upload(pdf()));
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

  const rejectedUploads = [
    { name: "no files", files: () => [], status: 400, code: "NO_FILES" },
    {
      name: "too many files",
      files: () => Array.from({ length: PDF_UPLOAD_LIMITS.files + 1 }, () => pdf()),
      status: 400,
      code: "TOO_MANY_FILES",
    },
    {
      name: "a text form field",
      files: () => [privateDetails[1]],
      status: 400,
      code: "INVALID_UPLOAD",
    },
    {
      name: "an empty file",
      files: () => [new File([], privateDetails[0], { type: "application/pdf" })],
      status: 415,
      code: "INVALID_PDF",
    },
    {
      name: "a non-PDF MIME type",
      files: () => [pdf(1, 9, "text/plain")],
      status: 415,
      code: "INVALID_PDF",
    },
    {
      name: "a spoofed PDF after a valid PDF",
      files: () => [
        pdf(),
        new File([privateDetails[1]], privateDetails[0], { type: "application/pdf" }),
      ],
      status: 415,
      code: "INVALID_PDF",
    },
    {
      name: "a file exceeding its size limit",
      files: () => [pdf(1, PDF_UPLOAD_LIMITS.fileBytes + 1)],
      status: 413,
      code: "PDF_TOO_LARGE",
    },
    {
      name: "files exceeding their combined limit",
      files: () => [
        pdf(1, PDF_UPLOAD_LIMITS.fileBytes),
        pdf(1, PDF_UPLOAD_LIMITS.totalBytes - PDF_UPLOAD_LIMITS.fileBytes + 1),
      ],
      status: 413,
      code: "UPLOAD_TOO_LARGE",
    },
  ];

  it.each(rejectedUploads)(
    "rejects $name before parsing or using Gemini",
    async ({ files, status, code }) => {
      const logs = captureLogs();
      const response = await POST(upload(...files()));
      const body = await response.json();

      expect(response.status).toBe(status);
      expect(body.code).toBe(code);
      expectNoPrivateDetails(body, logs);
      expect(getDocumentProxy).not.toHaveBeenCalled();
      expect(new GoogleGenAI({}).models.generateContent).not.toHaveBeenCalled();
    },
  );

  it("accepts a batch at the per-file and combined limits", async () => {
    const { generateContent } = new GoogleGenAI({}).models;
    vi.mocked(generateContent).mockResolvedValue({
      text: JSON.stringify({ transactions: [] }),
    } as Awaited<ReturnType<typeof generateContent>>);

    const response = await POST(
      upload(
        pdf(1, PDF_UPLOAD_LIMITS.fileBytes),
        pdf(1, PDF_UPLOAD_LIMITS.totalBytes - PDF_UPLOAD_LIMITS.fileBytes),
      ),
    );

    expect(response.status).toBe(200);
    expect(generateContent).toHaveBeenCalledTimes(2);
  });

  it.each([
    { declaredSize: String(MAX_PDF_UPLOAD_REQUEST_BYTES + 1), pulls: 0 },
    { declaredSize: "100", pulls: 2 },
    { declaredSize: null, pulls: 2 },
  ])(
    "bounds the request stream when content-length is $declaredSize",
    async ({ declaredSize, pulls }) => {
      const pull = vi.fn((controller: ReadableStreamDefaultController<Uint8Array>) => {
        controller.enqueue(new Uint8Array(Math.ceil(MAX_PDF_UPLOAD_REQUEST_BYTES / 2) + 1));
      });
      const body = new ReadableStream({ pull }, { highWaterMark: 0 });
      const headers = new Headers({ "content-type": "multipart/form-data; boundary=fixture" });
      if (declaredSize) headers.set("content-length", declaredSize);
      const options = { method: "POST", headers, body, duplex: "half" as const };

      const response = await POST(new NextRequest("http://localhost/api/convert", options));

      expect(response.status).toBe(413);
      expect((await response.json()).code).toBe("UPLOAD_TOO_LARGE");
      expect(pull).toHaveBeenCalledTimes(pulls);
      expect(getDocumentProxy).not.toHaveBeenCalled();
      expect(new GoogleGenAI({}).models.generateContent).not.toHaveBeenCalled();
    },
  );

  it("reserves free quota atomically and refunds failed files", async () => {
    getUser.mockResolvedValue({ publicMetadata: { isPro: false } });
    const { generateContent } = new GoogleGenAI({}).models;
    vi.mocked(generateContent)
      .mockResolvedValueOnce({
        text: JSON.stringify({
          transactions: [{ date: "2026-01-15", description: "Synthetic item", debit: 10 }],
        }),
      } as Awaited<ReturnType<typeof generateContent>>)
      .mockResolvedValueOnce({
        text: JSON.stringify({ transactions: [] }),
      } as Awaited<ReturnType<typeof generateContent>>);

    const response = await POST(upload(pdf(1), pdf(2)));
    expect(response.status).toBe(200);
    expect(updateMany).toHaveBeenNthCalledWith(1, {
      where: { userId: "fixture-user", filesProcessed: { lte: 3 } },
      data: { filesProcessed: { increment: 2 } },
    });
    expect(updateMany).toHaveBeenNthCalledWith(2, {
      where: { userId: "fixture-user", filesProcessed: { gte: 1 } },
      data: { filesProcessed: { decrement: 1 } },
    });
  });

  it("rejects free users when atomic quota reservation fails", async () => {
    getUser.mockResolvedValue({ publicMetadata: { isPro: false } });
    updateMany.mockResolvedValueOnce({ count: 0 });
    findUnique.mockResolvedValueOnce({ userId: "fixture-user", filesProcessed: 5 });

    const response = await POST(upload(pdf(1)));
    expect(response.status).toBe(403);
    expect((await response.json()).code).toBe("FREE_LIMIT_EXCEEDED");
    expect(getDocumentProxy).not.toHaveBeenCalled();
  });

  it("rejects conversion when ENABLE_REAL_CONVERSION is false without reading body or calling providers", async () => {
    vi.stubEnv("ENABLE_REAL_CONVERSION", "false");
    const response = await POST(upload(pdf(1)));
    vi.unstubAllEnvs();

    expect(response.status).toBe(503);
    expect((await response.json()).code).toBe("CONVERSION_DISABLED");
    expect(upsert).not.toHaveBeenCalled();
    expect(getDocumentProxy).not.toHaveBeenCalled();
    expect(new GoogleGenAI({}).models.generateContent).not.toHaveBeenCalled();
  });

  it("defaults real conversion off in production when ENABLE_REAL_CONVERSION is unset", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ENABLE_REAL_CONVERSION", "");
    delete process.env.ENABLE_REAL_CONVERSION;

    const response = await POST(upload(pdf(1)));
    vi.unstubAllEnvs();

    expect(response.status).toBe(503);
    expect((await response.json()).code).toBe("CONVERSION_DISABLED");
    expect(getDocumentProxy).not.toHaveBeenCalled();
  });

  it("uses UsageWindow for Pro users when ENABLE_BILLING_ENTITLEMENTS is true", async () => {
    vi.stubEnv("ENABLE_BILLING_ENTITLEMENTS", "true");
    findSub.mockResolvedValueOnce({ id: "sub_1", status: "active" });
    findWindow.mockResolvedValueOnce({ id: "win_1", allowance: 100, used: 10 });
    const { generateContent } = new GoogleGenAI({}).models;
    vi.mocked(generateContent)
      .mockResolvedValueOnce({
        text: JSON.stringify({
          transactions: [{ date: "2026-01-15", description: "Synthetic item", debit: 10 }],
        }),
      } as Awaited<ReturnType<typeof generateContent>>)
      .mockResolvedValueOnce({
        text: JSON.stringify({ transactions: [] }),
      } as Awaited<ReturnType<typeof generateContent>>);

    const response = await POST(upload(pdf(1), pdf(2)));
    vi.unstubAllEnvs();

    expect(response.status).toBe(200);
    expect(updateWindowMany).toHaveBeenNthCalledWith(1, {
      where: { id: "win_1", used: { lte: 98 } },
      data: { used: { increment: 2 } },
    });
    expect(updateWindowMany).toHaveBeenNthCalledWith(2, {
      where: { id: "win_1", used: { gte: 1 } },
      data: { used: { decrement: 1 } },
    });
  });

  it("rejects Pro users when UsageWindow allowance is exhausted", async () => {
    vi.stubEnv("ENABLE_BILLING_ENTITLEMENTS", "true");
    findSub.mockResolvedValueOnce({ id: "sub_1", status: "active" });
    findWindow.mockResolvedValueOnce({ id: "win_1", allowance: 100, used: 100 });
    updateWindowMany.mockResolvedValueOnce({ count: 0 });

    const response = await POST(upload(pdf(1)));
    vi.unstubAllEnvs();

    expect(response.status).toBe(403);
    expect((await response.json()).code).toBe("PRO_LIMIT_EXCEEDED");
    expect(getDocumentProxy).not.toHaveBeenCalled();
  });
});
