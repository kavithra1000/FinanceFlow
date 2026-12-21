export const conversionFileMessages = {
  PDF_READ_FAILED:
    "We couldn't read this PDF. Check that it opens and is unlocked, then try again.",
  TOO_MANY_PAGES: "This PDF exceeds the 20-page limit. Split it into smaller files and try again.",
  EXTRACTION_FAILED: "We couldn't extract transactions from this PDF. Please try again.",
  NO_TRANSACTIONS: "No valid transactions were found in this PDF.",
} as const;

export interface ConversionFileFailure {
  fileNumber: number;
  code: keyof typeof conversionFileMessages;
  error: string;
}

export interface ConversionSummary {
  requestId: string;
  successCount: number;
  failedCount: number;
  failedFiles: ConversionFileFailure[];
}
