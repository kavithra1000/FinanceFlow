import { extractText, getDocumentProxy } from "unpdf";

// PDF.js verbosity 0 disables document warnings as well as informational output.
export async function extractTextFromBuffer(fileBuffer: Buffer | Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(new Uint8Array(fileBuffer), { verbosity: 0 });
  try {
    const { text } = await extractText(pdf, { mergePages: false });
    return text.map((page, index) => `--- PAGE ${index + 1} ---\n${page.trim()}`).join("\n\n");
  } finally {
    await pdf.destroy();
  }
}
