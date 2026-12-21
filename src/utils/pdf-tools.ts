import { extractText, getDocumentProxy } from "unpdf";
import { PDF_UPLOAD_LIMITS } from "@/lib/pdf-upload-limits";

export class PdfPageLimitError extends Error {
  constructor() {
    super("PDF exceeds the page limit.");
    this.name = "PdfPageLimitError";
  }
}

interface PositionedItem {
  str: string;
  x: number;
  y: number;
}

function formatPageWithColumns(items: PositionedItem[]): string {
  if (items.length === 0) return "";

  const minX = Math.min(...items.map((item) => item.x));
  // Sort top-to-bottom (PDF y increases upward), then left-to-right.
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);

  const lines: PositionedItem[][] = [];
  for (const item of sorted) {
    const lastLine = lines[lines.length - 1];
    if (lastLine && Math.abs(lastLine[0].y - item.y) <= 3) {
      lastLine.push(item);
    } else {
      lines.push([item]);
    }
  }

  return lines
    .map((line) => {
      line.sort((a, b) => a.x - b.x);
      let output = "";
      for (const item of line) {
        const targetCol = Math.max(0, Math.round((item.x - minX) / 4.5));
        const padding = output.length === 0 ? targetCol : Math.max(1, targetCol - output.length);
        output += " ".repeat(padding) + item.str;
      }
      return output.trimEnd();
    })
    .filter((line) => line.trim().length > 0)
    .join("\n");
}

// PDF.js verbosity 0 disables document warnings as well as informational output.
export async function extractTextFromBuffer(fileBuffer: Buffer | Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(new Uint8Array(fileBuffer), { verbosity: 0 });
  try {
    if (typeof pdf.numPages === "number" && pdf.numPages > PDF_UPLOAD_LIMITS.pages) {
      throw new PdfPageLimitError();
    }

    // Use coordinate-aware extraction when a real PDFDocumentProxy is available.
    if (typeof (pdf as { getPage?: unknown }).getPage === "function" && pdf.numPages > 0) {
      const pages: string[] = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const items: PositionedItem[] = [];
        for (const raw of content.items) {
          if (
            raw &&
            typeof raw === "object" &&
            "str" in raw &&
            "transform" in raw &&
            typeof raw.str === "string" &&
            Array.isArray(raw.transform) &&
            raw.str.trim().length > 0
          ) {
            items.push({
              str: raw.str.trim(),
              x: Number(raw.transform[4]) || 0,
              y: Number(raw.transform[5]) || 0,
            });
          }
        }
        pages.push(`--- PAGE ${pageNumber} ---\n${formatPageWithColumns(items)}`);
      }
      return pages.join("\n\n");
    }

    const { text } = await extractText(pdf, { mergePages: false });
    return text.map((page, index) => `--- PAGE ${index + 1} ---\n${page.trim()}`).join("\n\n");
  } finally {
    await pdf.destroy();
  }
}
