import { extractTextFromBuffer, PdfPageLimitError } from "@/utils/pdf-tools";
import { cleanExtractedText } from "@/utils/clean-text";
import { getStructuredData } from "./ai-service";
import { extractOpeningBalance, reconcileTransactionDirections } from "./reconcile";
import { conversionFileMessages, type ConversionFileFailure } from "@/types/conversion";
import type { TransactionRow } from "@/types/transaction";

export const MAX_CONCURRENT_FILES = 3;

type FileOutcome =
  { rows: TransactionRow[]; failure?: never } | { rows?: never; failure: ConversionFileFailure };

async function processSingleFile(file: File, index: number): Promise<FileOutcome> {
  let code: ConversionFileFailure["code"] = "PDF_READ_FAILED";
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const rawText = await extractTextFromBuffer(buffer);

    code = "EXTRACTION_FAILED";
    const cleanedText = cleanExtractedText(rawText);
    const transactions = await getStructuredData(cleanedText, buffer);
    const normalizedRows = transactions
      .filter(
        (tx) =>
          tx.date.trim().length > 0 &&
          tx.description.trim().length > 0 &&
          (typeof tx.debit === "number" || typeof tx.credit === "number"),
      )
      .map((tx) => ({
        date: tx.date.trim(),
        description: tx.description.trim(),
        debit: typeof tx.debit === "number" ? tx.debit : undefined,
        credit: typeof tx.credit === "number" ? tx.credit : undefined,
        balance: typeof tx.balance === "number" ? tx.balance : undefined,
      }));

    const openingBalance = extractOpeningBalance(cleanedText);
    const rows = reconcileTransactionDirections(normalizedRows, openingBalance);
    if (rows.length > 0) return { rows };
    code = "NO_TRANSACTIONS";
  } catch (error) {
    if (error instanceof PdfPageLimitError) {
      code = "TOO_MANY_PAGES";
    }
    // Return only the code for the stage that failed.
  }

  return { failure: { fileNumber: index + 1, code, error: conversionFileMessages[code] } };
}

export async function processFilesBatch(
  files: File[],
): Promise<{ success: TransactionRow[]; failed: ConversionFileFailure[] }> {
  const results = new Array<FileOutcome>(files.length);
  let nextIndex = 0;

  const workerCount = Math.min(MAX_CONCURRENT_FILES, files.length);
  await Promise.all(
    Array.from({ length: workerCount }, async () => {
      while (nextIndex < files.length) {
        const currentIndex = nextIndex++;
        results[currentIndex] = await processSingleFile(files[currentIndex], currentIndex);
      }
    }),
  );

  const success: TransactionRow[] = [];
  const failed: ConversionFileFailure[] = [];
  for (const result of results) {
    if (result.failure) failed.push(result.failure);
    else success.push(...result.rows);
  }

  return { success, failed };
}
