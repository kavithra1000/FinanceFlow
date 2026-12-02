import { extractTextFromBuffer } from "@/utils/pdf-tools";
import { cleanExtractedText } from "@/utils/clean-text";
import { getStructuredData } from "./ai-service";
import { conversionFileMessages, type ConversionFileFailure } from "@/types/conversion";
import type { TransactionRow } from "@/types/transaction";

export async function processFilesBatch(
  files: File[],
): Promise<{ success: TransactionRow[]; failed: ConversionFileFailure[] }> {
  const results = await Promise.all(
    files.map(async (file, index) => {
      let code: ConversionFileFailure["code"] = "PDF_READ_FAILED";
      try {
        const buffer = Buffer.from(await file.arrayBuffer());
        const rawText = await extractTextFromBuffer(buffer);

        code = "EXTRACTION_FAILED";
        const cleanedText = cleanExtractedText(rawText);
        const transactions = await getStructuredData(cleanedText, buffer);
        const rows = transactions
          .filter(
            (tx) =>
              tx.date &&
              tx.description &&
              (typeof tx.debit === "number" || typeof tx.credit === "number"),
          )
          .map((tx) => ({
            date: tx.date.trim(),
            description: tx.description.trim(),
            debit: tx.debit ?? undefined,
            credit: tx.credit ?? undefined,
            balance: tx.balance ?? undefined,
          }));

        if (rows.length > 0) return { rows };
        code = "NO_TRANSACTIONS";
      } catch {
        // Return only the code for the stage that failed.
      }

      return { failure: { fileNumber: index + 1, code, error: conversionFileMessages[code] } };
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
