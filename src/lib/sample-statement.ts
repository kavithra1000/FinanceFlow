import { reconcileTransactionDirections } from "@/services/reconcile";
import type { TransactionRow } from "@/types/transaction";

export const SAMPLE_STATEMENT_META = {
  bankName: "Riverbend Test Bank",
  accountLabel: "Everyday Checking (Synthetic ••0000)",
  period: "September 1 – September 30, 2026",
  openingBalance: 2418.36,
} as const;

const RAW_SAMPLE_ROWS: TransactionRow[] = [
  {
    date: "2026-09-01",
    description: "Payroll · Harbor Lane Test Co.",
    debit: 0,
    credit: 3250,
    balance: 5668.36,
  },
  {
    date: "2026-09-03",
    description: "Rent · Maple Court Lettings",
    debit: 1450,
    credit: 0,
    balance: 4218.36,
  },
  {
    date: "2026-09-05",
    description: "Card · Greenfield Grocers",
    debit: 86.42,
    credit: 0,
    balance: 4131.94,
  },
  {
    date: "2026-09-09",
    description: "Utility · Springfield Power & Water",
    debit: 112.3,
    credit: 0,
    balance: 4019.64,
  },
  {
    date: "2026-09-14",
    description: "ATM withdrawal · Main St (check amount)",
    // Deliberate 10.00 discrepancy so visitors can inspect and fix a Needs Review warning.
    debit: 190,
    credit: 0,
    balance: 3819.64,
  },
  {
    date: "2026-09-15",
    description: "Payroll · Harbor Lane Test Co.",
    debit: 0,
    credit: 3250,
    balance: 7069.64,
  },
  {
    date: "2026-09-21",
    description: "Card · City Transit",
    debit: 45,
    credit: 0,
    balance: 7024.64,
  },
  {
    date: "2026-09-28",
    description: "Transfer to savings ••0000",
    debit: 500,
    credit: 0,
    balance: 6524.64,
  },
];

export function getSampleTransactions(): TransactionRow[] {
  return reconcileTransactionDirections(RAW_SAMPLE_ROWS, SAMPLE_STATEMENT_META.openingBalance);
}
