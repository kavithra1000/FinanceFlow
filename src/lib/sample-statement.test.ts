import { describe, expect, it } from "vitest";
import { getSampleTransactions } from "./sample-statement";
import { createCsvBuffer, createExcelUint8Array, createJsonExport } from "@/utils/excel-tools";

describe("sample statement demo data", () => {
  it("flags exactly one sample row for review and serializes cleanly to xlsx, csv, and json", () => {
    const rows = getSampleTransactions();
    expect(rows).toHaveLength(8);
    expect(rows.filter((row) => row.needsReview)).toHaveLength(1);

    expect(createExcelUint8Array(rows).byteLength).toBeGreaterThan(0);
    expect(createCsvBuffer(rows)).toContain("Payroll · Harbor Lane Test Co.");

    const parsedJson = JSON.parse(createJsonExport(rows)) as Array<Record<string, unknown>>;
    expect(parsedJson).toHaveLength(8);
    expect(parsedJson[0]).not.toHaveProperty("needsReview");
  });
});
