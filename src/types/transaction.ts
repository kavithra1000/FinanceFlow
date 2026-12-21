// src/types/transaction.ts
export interface TransactionRow {
  id?: string;
  date: string; // ISO or statement date string (safer for spreadsheet export)
  description: string;
  debit?: number | null;
  credit?: number | null;
  balance?: number | null;
  needsReview?: boolean;
  reviewReason?: string;
}
