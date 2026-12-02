import {
  MAX_PDF_UPLOAD_REQUEST_BYTES,
  validatePdfSelection,
  type PdfUploadFailureCode,
} from "@/lib/pdf-upload-limits";

type PdfUpload = { files: File[]; code?: never } | { files?: never; code: PdfUploadFailureCode };

export async function readPdfUpload(request: Request): Promise<PdfUpload> {
  const contentType = request.headers.get("content-type");
  const declaredSize = Number(request.headers.get("content-length"));

  if (declaredSize > MAX_PDF_UPLOAD_REQUEST_BYTES) {
    void request.body?.cancel().catch(() => {});
    return { code: "UPLOAD_TOO_LARGE" };
  }
  if (!request.body || !contentType || !/^multipart\/form-data\s*(?:;|$)/i.test(contentType)) {
    void request.body?.cancel().catch(() => {});
    return { code: "INVALID_UPLOAD" };
  }

  // Cap the actual stream before the multipart parser can buffer or parse it.
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let bytes = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_PDF_UPLOAD_REQUEST_BYTES) {
        void reader.cancel().catch(() => {});
        return { code: "UPLOAD_TOO_LARGE" };
      }
      chunks.push(value);
    }
  } catch {
    return { code: "INVALID_UPLOAD" };
  } finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(bytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const form = await new Response(body, { headers: { "Content-Type": contentType } }).formData();
    const entries = form.getAll("files");
    const files = entries.filter((entry): entry is File => typeof entry !== "string");
    if (files.length !== entries.length) return { code: "INVALID_UPLOAD" };

    const code = validatePdfSelection(files);
    if (code) return { code };

    const headers = await Promise.all(files.map((file) => file.slice(0, 8).text()));
    if (!headers.every((header) => /^%PDF-\d\.\d$/.test(header))) return { code: "INVALID_PDF" };

    return { files };
  } catch {
    return { code: "INVALID_UPLOAD" };
  }
}
