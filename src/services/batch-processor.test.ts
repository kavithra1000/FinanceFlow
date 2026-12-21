import { describe, expect, it, vi } from "vitest";
import { MAX_CONCURRENT_FILES, processFilesBatch } from "./batch-processor";
import { PdfPageLimitError } from "@/utils/pdf-tools";

const { extractTextFromBuffer, getStructuredData } = vi.hoisted(() => ({
  extractTextFromBuffer: vi.fn(),
  getStructuredData: vi.fn(),
}));

vi.mock("@/utils/pdf-tools", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/utils/pdf-tools")>();
  return {
    ...actual,
    extractTextFromBuffer,
  };
});

vi.mock("./ai-service", () => ({
  getStructuredData,
}));

function makePdfFile(name: string) {
  return new File([new TextEncoder().encode("%PDF-1.7")], name, { type: "application/pdf" });
}

describe("processFilesBatch", () => {
  it("reports TOO_MANY_PAGES without calling Gemini", async () => {
    extractTextFromBuffer.mockRejectedValueOnce(new PdfPageLimitError());
    getStructuredData.mockReset();

    const result = await processFilesBatch([makePdfFile("oversized.pdf")]);

    expect(result.success).toEqual([]);
    expect(result.failed).toEqual([
      {
        fileNumber: 1,
        code: "TOO_MANY_PAGES",
        error: "This PDF exceeds the 20-page limit. Split it into smaller files and try again.",
      },
    ]);
    expect(getStructuredData).not.toHaveBeenCalled();
  });

  it("bounds concurrent file processing to MAX_CONCURRENT_FILES", async () => {
    let active = 0;
    let maxActive = 0;

    extractTextFromBuffer.mockImplementation(async () => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      await new Promise((resolve) => setTimeout(resolve, 10));
      active -= 1;
      return "2026-01-15 Synthetic item 10.00";
    });
    getStructuredData.mockResolvedValue([
      { date: "2026-01-15", description: "Synthetic item", debit: 10, credit: 0 },
    ]);

    const files = Array.from({ length: 7 }, (_, i) => makePdfFile(`file-${i + 1}.pdf`));
    const result = await processFilesBatch(files);

    expect(result.failed).toEqual([]);
    expect(result.success).toHaveLength(7);
    expect(maxActive).toBeLessThanOrEqual(MAX_CONCURRENT_FILES);
  });
});
