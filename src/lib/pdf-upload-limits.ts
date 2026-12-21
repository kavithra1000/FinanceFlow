const MB = 1_000_000;

export const PDF_UPLOAD_LIMITS = {
  files: 10,
  pages: 20,
  fileBytes: 3 * MB,
  totalBytes: 4 * MB,
} as const;

// Leave room for multipart headers under the documented 4.5 MB hosting ceiling.
export const MAX_PDF_UPLOAD_REQUEST_BYTES = 4_250_000;

export function formatUploadSize(bytes: number): string {
  if (bytes >= MB) return `${Number((bytes / MB).toFixed(2))} MB`;
  if (bytes >= 1_000) return `${Number((bytes / 1_000).toFixed(1))} KB`;
  return `${bytes} B`;
}

export function getUploadSize(files: readonly File[]): number {
  return files.reduce((total, file) => total + file.size, 0);
}

const uploadFailures = {
  NO_FILES: { status: 400, message: "Add at least one PDF to convert." },
  TOO_MANY_FILES: {
    status: 400,
    message: `You can upload up to ${PDF_UPLOAD_LIMITS.files} PDFs at a time.`,
  },
  INVALID_UPLOAD: { status: 400, message: "We couldn't read the upload. Choose your PDFs again." },
  INVALID_PDF: { status: 415, message: "Choose a non-empty PDF bank statement." },
  PDF_TOO_LARGE: {
    status: 413,
    message: `Each PDF must be ${formatUploadSize(PDF_UPLOAD_LIMITS.fileBytes)} or smaller.`,
  },
  UPLOAD_TOO_LARGE: {
    status: 413,
    message: `Upload up to ${formatUploadSize(PDF_UPLOAD_LIMITS.totalBytes)} of PDFs at a time. Try a smaller batch.`,
  },
} as const;

export type PdfUploadFailureCode = keyof typeof uploadFailures;

export function pdfUploadFailure(code: PdfUploadFailureCode) {
  return { code, ...uploadFailures[code] };
}

export function validatePdfSelection(files: readonly File[]): PdfUploadFailureCode | null {
  if (!files.length) return "NO_FILES";
  if (files.length > PDF_UPLOAD_LIMITS.files) return "TOO_MANY_FILES";

  for (const file of files) {
    // Some browsers and file pickers cannot determine a MIME type.
    if (
      !file.size ||
      (file.type && file.type !== "application/pdf" && file.type !== "application/octet-stream")
    ) {
      return "INVALID_PDF";
    }
    if (file.size > PDF_UPLOAD_LIMITS.fileBytes) return "PDF_TOO_LARGE";
  }

  return getUploadSize(files) > PDF_UPLOAD_LIMITS.totalBytes ? "UPLOAD_TOO_LARGE" : null;
}
