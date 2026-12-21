// src/utils/excel-tools.ts
import * as XLSX from "xlsx";
import type { TransactionRow } from "@/types/transaction";

const FORMULA_PREFIX_PATTERN = /^[\t\r ]*[=+\-@]/;

/**
 * Neutralize spreadsheet formula-injection prefixes on text cells for CSV readers
 * while leaving numeric columns untouched so negative amounts remain numeric.
 */
export function neutralizeCsvText(value: string): string {
  if (!value) return "";
  return FORMULA_PREFIX_PATTERN.test(value) ? `'${value}` : value;
}

function toExportRows(data: TransactionRow[], escapeCsvText: boolean) {
  return data.map((row) => ({
    date: escapeCsvText ? neutralizeCsvText(row.date) : row.date,
    description: escapeCsvText ? neutralizeCsvText(row.description) : row.description,
    debit: typeof row.debit === "number" ? row.debit : undefined,
    credit: typeof row.credit === "number" ? row.credit : undefined,
    balance: typeof row.balance === "number" ? row.balance : undefined,
  }));
}

export function createExcelUint8Array(data: TransactionRow[]): Uint8Array {
  const worksheet = XLSX.utils.json_to_sheet(toExportRows(data, false), {
    header: ["date", "description", "debit", "credit", "balance"],
  });

  // Set explicit column widths to prevent #### issue in Excel
  worksheet["!cols"] = [
    { wch: 12 }, // Date (YYYY-MM-DD fits in 10-12)
    { wch: 45 }, // Description (Longer for bank descriptions)
    { wch: 12 }, // Debit
    { wch: 12 }, // Credit
    { wch: 15 }, // Balance
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Bank Transactions");

  const arrayBuffer = XLSX.write(workbook, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
  return new Uint8Array(arrayBuffer);
}

export function createExcelBuffer(data: TransactionRow[]): Buffer {
  return Buffer.from(createExcelUint8Array(data));
}

export function createJsonExport(data: TransactionRow[]): string {
  return JSON.stringify(toExportRows(data, false), null, 2);
}

export function createCsvBuffer(data: TransactionRow[]): string {
  const worksheet = XLSX.utils.json_to_sheet(toExportRows(data, true), {
    header: ["date", "description", "debit", "credit", "balance"],
  });

  const csv = XLSX.utils.sheet_to_csv(worksheet);

  // Add UTF-8 BOM (Byte Order Mark) to help Excel recognize the file's encoding.
  return "\ufeff" + csv;
}
