import type { TransactionRow } from "@/types/transaction";

const BALANCE_TOLERANCE = 0.015;

/**
 * Verifies debit/credit direction against consecutive running balances.
 * When a row's debit or credit moves the running balance in the opposite
 * direction by the exact transaction amount, swap the two fields.
 */
export function reconcileTransactionDirections(rows: TransactionRow[]): TransactionRow[] {
  if (rows.length < 2) return rows;

  const result = rows.map((row) => ({ ...row }));
  for (let i = 1; i < result.length; i++) {
    const prevBalance = result[i - 1].balance;
    const currBalance = result[i].balance;
    if (typeof prevBalance !== "number" || typeof currBalance !== "number") continue;

    const debit = typeof result[i].debit === "number" ? result[i].debit! : 0;
    const credit = typeof result[i].credit === "number" ? result[i].credit! : 0;
    const delta = currBalance - prevBalance;

    if (debit > 0 && credit === 0 && Math.abs(delta - debit) <= BALANCE_TOLERANCE) {
      result[i].credit = debit;
      result[i].debit = 0;
    } else if (credit > 0 && debit === 0 && Math.abs(delta + credit) <= BALANCE_TOLERANCE) {
      result[i].debit = credit;
      result[i].credit = 0;
    }
  }

  return result;
}
