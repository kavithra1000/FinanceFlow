// src/app/api/export/route.ts
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { createExcelBuffer, createCsvBuffer } from "@/utils/excel-tools";
import type { TransactionRow } from "@/types/transaction";

const ALLOWED_FORMATS = new Set(["xlsx", "csv", "json"] as const);
type ExportFormat = "xlsx" | "csv" | "json";

export const MAX_EXPORT_ROWS = 10_000;
const MAX_DATE_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 500;

function isOptionalFiniteNumber(value: unknown): value is number | null | undefined {
  return (
    value === undefined || value === null || (typeof value === "number" && Number.isFinite(value))
  );
}

function parseExportPayload(
  body: unknown,
): { transactions: TransactionRow[]; format: ExportFormat } | { error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Invalid export payload." };
  }

  const record = body as Record<string, unknown>;
  const rawFormat = record.format === undefined ? "xlsx" : record.format;
  if (typeof rawFormat !== "string" || !ALLOWED_FORMATS.has(rawFormat as ExportFormat)) {
    return { error: "Unsupported export format." };
  }

  if (!Array.isArray(record.transactions) || record.transactions.length === 0) {
    return { error: "No data to export." };
  }
  if (record.transactions.length > MAX_EXPORT_ROWS) {
    return { error: `Export is limited to ${MAX_EXPORT_ROWS} rows.` };
  }

  const transactions: TransactionRow[] = [];
  for (const item of record.transactions) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return { error: "Invalid transaction row." };
    }
    const row = item as Record<string, unknown>;
    if (
      typeof row.date !== "string" ||
      row.date.length > MAX_DATE_LENGTH ||
      typeof row.description !== "string" ||
      row.description.length > MAX_DESCRIPTION_LENGTH ||
      !isOptionalFiniteNumber(row.debit) ||
      !isOptionalFiniteNumber(row.credit) ||
      !isOptionalFiniteNumber(row.balance)
    ) {
      return { error: "Invalid transaction row." };
    }

    transactions.push({
      date: row.date,
      description: row.description,
      debit: row.debit ?? undefined,
      credit: row.credit ?? undefined,
      balance: row.balance ?? undefined,
    });
  }

  return { transactions, format: rawFormat as ExportFormat };
}

export async function POST(req: NextRequest) {
  const requestId = randomUUID();
  const baseHeaders = {
    "Cache-Control": "no-store",
    "X-Request-ID": requestId,
  };

  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { code: "AUTH_REQUIRED", error: "Sign in to export statements.", requestId },
        { status: 401, headers: baseHeaders },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = parseExportPayload(body);
    if ("error" in parsed) {
      return NextResponse.json(
        { code: "INVALID_EXPORT", error: parsed.error, requestId },
        { status: 400, headers: baseHeaders },
      );
    }

    const { transactions, format } = parsed;

    switch (format) {
      case "csv": {
        const csvData = createCsvBuffer(transactions);
        return new Response(csvData, {
          status: 200,
          headers: {
            ...baseHeaders,
            "Content-Disposition": 'attachment; filename="statements.csv"',
            "Content-Type": "text/csv; charset=utf-8",
          },
        });
      }
      case "json": {
        const jsonData = JSON.stringify(transactions, null, 2);
        return new Response(jsonData, {
          status: 200,
          headers: {
            ...baseHeaders,
            "Content-Disposition": 'attachment; filename="statements.json"',
            "Content-Type": "application/json; charset=utf-8",
          },
        });
      }
      case "xlsx": {
        const excelBuffer = createExcelBuffer(transactions);
        const excelBytes = new Uint8Array(excelBuffer);
        return new Response(excelBytes, {
          status: 200,
          headers: {
            ...baseHeaders,
            "Content-Disposition": 'attachment; filename="statements.xlsx"',
            "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
        });
      }
    }
  } catch {
    console.error("export.request_failed", { requestId, code: "EXPORT_FAILED" });
    return NextResponse.json(
      { code: "EXPORT_FAILED", error: "Failed to generate export file.", requestId },
      { status: 500, headers: baseHeaders },
    );
  }
}
