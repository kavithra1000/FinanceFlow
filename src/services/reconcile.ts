import type { TransactionRow } from "@/types/transaction";

const BALANCE_TOLERANCE = 0.015;

/**
 * Extracts a numeric opening balance from cleaned statement text when present.
 */
export function extractOpeningBalance(text: string): number | undefined {
  if (!text) return undefined;
  const match =
    /(?:(?:opening|beginning|previous)\s+balance|balance\s+(?:brought\s+forward|b\/f))\s*[:\-]?\s*([-+]?)\$?\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+(?:\.\d{2})?)/i.exec(
      text,
    );
  if (!match) return undefined;
  const sign = match[1] === "-" ? -1 : 1;
  const numeric = Number.parseFloat(match[2].replaceAll(",", ""));
  return Number.isFinite(numeric) ? sign * numeric : undefined;
}

/**
 * Verifies debit/credit direction against opening and consecutive running balances.
 * Swaps debit/credit when running balance proves the opposite direction, and flags
 * rows whose running balance still cannot be reconciled.
 */
export function reconcileTransactionDirections(
  rows: TransactionRow[],
  openingBalance?: number,
): TransactionRow[] {
  if (rows.length === 0) return rows;

  const result = rows.map((row) => ({ ...row }));
  for (let i = 0; i < result.length; i++) {
    const prevBalance = i === 0 ? openingBalance : result[i - 1].balance;
    const currBalance = result[i].balance;
    if (typeof prevBalance !== "number" || typeof currBalance !== "number") continue;

    const debit = typeof result[i].debit === "number" ? result[i].debit! : 0;
    const credit = typeof result[i].credit === "number" ? result[i].credit! : 0;
    const delta = currBalance - prevBalance;
    const net = credit - debit;

    if (Math.abs(delta - net) <= BALANCE_TOLERANCE) {
      result[i].needsReview = false;
      result[i].reviewReason = undefined;
    } else if (debit > 0 && credit === 0 && Math.abs(delta - debit) <= BALANCE_TOLERANCE) {
      result[i].credit = debit;
      result[i].debit = 0;
      result[i].needsReview = false;
      result[i].reviewReason = undefined;
    } else if (credit > 0 && debit === 0 && Math.abs(delta + credit) <= BALANCE_TOLERANCE) {
      result[i].debit = credit;
      result[i].credit = 0;
      result[i].needsReview = false;
      result[i].reviewReason = undefined;
    } else {
      result[i].needsReview = true;
      result[i].reviewReason = "Running balance does not match this transaction.";
    }
  }

  return result;
}
