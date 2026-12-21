import { describe, expect, it, vi } from "vitest";
import { PDF_UPLOAD_LIMITS } from "@/lib/pdf-upload-limits";
import { extractTextFromBuffer, PdfPageLimitError } from "./pdf-tools";

const { getDocumentProxy, extractText } = vi.hoisted(() => ({
  getDocumentProxy: vi.fn(),
  extractText: vi.fn(),
}));

vi.mock("unpdf", () => ({ getDocumentProxy, extractText }));

describe("extractTextFromBuffer", () => {
  it("preserves horizontal column spacing from PDF coordinates", async () => {
    const destroy = vi.fn().mockResolvedValue(undefined);
    getDocumentProxy.mockResolvedValue({
      numPages: 1,
      getPage: async () => ({
        getTextContent: async () => ({
          items: [
            { str: "Date", transform: [1, 0, 0, 1, 50, 700] },
            { str: "Description", transform: [1, 0, 0, 1, 110, 700] },
            { str: "Withdrawals", transform: [1, 0, 0, 1, 320, 700] },
            { str: "Deposits", transform: [1, 0, 0, 1, 410, 700] },
            { str: "Balance", transform: [1, 0, 0, 1, 490, 700] },
            { str: "09/01", transform: [1, 0, 0, 1, 50, 680] },
            { str: "Payroll", transform: [1, 0, 0, 1, 110, 680] },
            { str: "3,250.00", transform: [1, 0, 0, 1, 410, 680] },
            { str: "5,668.36", transform: [1, 0, 0, 1, 490, 680] },
          ],
        }),
      }),
      destroy,
    });

    const result = await extractTextFromBuffer(Buffer.from("%PDF-1.7"));
    const lines = result.split("\n");
    const headerLine = lines.find((l) => l.includes("Withdrawals"))!;
    const rowLine = lines.find((l) => l.includes("Payroll"))!;

    // Deposits header and 3,250.00 should align vertically at the same column offset.
    expect(rowLine.indexOf("3,250.00")).toBe(headerLine.indexOf("Deposits"));
    expect(destroy).toHaveBeenCalledOnce();
  });

  it("rejects PDFs exceeding the page limit before reading pages", async () => {
    const getPage = vi.fn();
    const destroy = vi.fn().mockResolvedValue(undefined);
    getDocumentProxy.mockResolvedValue({
      numPages: PDF_UPLOAD_LIMITS.pages + 1,
      getPage,
      destroy,
    });

    await expect(extractTextFromBuffer(Buffer.from("%PDF-1.7"))).rejects.toBeInstanceOf(
      PdfPageLimitError,
    );
    expect(getPage).not.toHaveBeenCalled();
    expect(destroy).toHaveBeenCalledOnce();
  });
});
