// src/utils/clean-text.ts

/**
 * Common date patterns across bank statements (MM/DD/YYYY, YYYY-MM-DD, DD-Mon-YYYY, etc.)
 */
const DATE_PATTERN =
  /\b(?:\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}|\d{1,2}[-/.]\d{1,2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2})\b/i;

/**
 * Currency/amount patterns (e.g. $1,234.56, -45.00, +100.00, 12.34)
 */
const AMOUNT_PATTERN = /[-+]?\$?\d{1,3}(?:,\d{3})*\.\d{2}\b/;

/**
 * Checks if a line contains transactional signals (dates or currency amounts).
 * Transaction lines must NEVER be filtered out, even if recurring or containing bank keywords.
 */
function isLikelyTransactionLine(line: string): boolean {
  return DATE_PATTERN.test(line) || AMOUNT_PATTERN.test(line);
}

/**
 * Cleans extracted raw PDF text to optimize LLM token usage while strictly
 * preserving all transaction records, recurring charges, and account ledger data.
 */
export function cleanExtractedText(rawText: string): string {
  if (!rawText || !rawText.trim()) return "";

  const lines = rawText
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => line.trim().length > 0);

  // Track frequency of non-transactional lines across pages (e.g. repeated page headers/footers)
  const lineFrequency = new Map<string, number>();
  for (const line of lines) {
    const trimmed = line.trim();
    if (!isLikelyTransactionLine(trimmed)) {
      lineFrequency.set(trimmed, (lineFrequency.get(trimmed) || 0) + 1);
    }
  }

  const cleanedLines = lines.filter((line) => {
    const trimmed = line.trim();
    // Always preserve lines that contain dates or monetary amounts
    if (isLikelyTransactionLine(trimmed)) {
      return true;
    }

    // Filter out page numbering markers while keeping --- PAGE N --- boundaries for AI context.
    if (/^page\s*\d+(?:\s*(?:of|\/)\s*\d+)?$/i.test(trimmed)) return false;
    if (/^\d+\s*\/\s*\d+$/.test(trimmed)) return false;

    // Filter out purely decorative separator lines (e.g., "-------", "======")
    if (/^[_\-=\*\.]{3,}$/.test(trimmed)) return false;

    // Filter out standalone URLs or customer service email footers
    if (/^(?:https?:\/\/|www\.)\S+$/i.test(trimmed)) return false;

    // Filter out common legal/regulatory disclaimer footers that appear on every page (frequency > 2)
    const freq = lineFrequency.get(trimmed) || 0;
    if (freq > 2 && /fdic|equal housing|rights reserved|registered trademark/i.test(trimmed)) {
      return false;
    }

    // Keep all other context lines (e.g. opening balances, statement periods, account summaries)
    return trimmed.length >= 2;
  });

  // Preserve internal horizontal spacing so column alignment remains intact for the AI parser.
  return cleanedLines.join("\n").trim();
}
