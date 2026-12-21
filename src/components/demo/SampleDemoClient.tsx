"use client";

import { useEffect, useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import TransactionTable from "@/components/doc/TransactionTable";
import { getSampleTransactions, SAMPLE_STATEMENT_META } from "@/lib/sample-statement";
import { useResultStore } from "@/stores/useResultStore";
import { createCsvBuffer, createExcelUint8Array, createJsonExport } from "@/utils/excel-tools";

const formats = ["xlsx", "csv", "json"] as const;

export default function SampleDemoClient() {
  const { transactions, setTransactions, clearResult } = useResultStore();
  const [exportFormat, setExportFormat] = useState<(typeof formats)[number]>("xlsx");

  useEffect(() => {
    setTransactions(getSampleTransactions());
    return () => {
      clearResult();
    };
  }, [setTransactions, clearResult]);

  const reviewCount = transactions.filter((tx) => tx.needsReview).length;

  function handleDownload() {
    if (!transactions.length) return;

    let blob: Blob;
    if (exportFormat === "csv") {
      blob = new Blob([createCsvBuffer(transactions)], { type: "text/csv;charset=utf-8" });
    } else if (exportFormat === "json") {
      blob = new Blob([createJsonExport(transactions)], {
        type: "application/json;charset=utf-8",
      });
    } else {
      const bytes = createExcelUint8Array(transactions);
      blob = new Blob([bytes.buffer as ArrayBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sample-statement.${exportFormat}`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="mx-auto w-full max-w-[1120px] px-5 pb-12 pt-10 sm:px-8 sm:pt-14 xl:px-0">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#047857] dark:text-emerald-300">
            Interactive Synthetic Demo
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Review and export a sample statement
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm text-muted-foreground">
            {SAMPLE_STATEMENT_META.bankName} · {SAMPLE_STATEMENT_META.accountLabel} ·{" "}
            {SAMPLE_STATEMENT_META.period}. Edit any cell or resolve the flagged balance warning,
            then download locally.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => setTransactions(getSampleTransactions())}
          className="h-10 rounded-lg"
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Reset sample
        </Button>
      </div>

      <div className="rounded-[22px] border border-border bg-card p-5 shadow-sm sm:p-7">
        {reviewCount > 0 && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200"
          >
            {reviewCount} {reviewCount === 1 ? "row needs" : "rows need"} review — running balance
            did not match.
          </div>
        )}

        {transactions.length ? (
          <TransactionTable />
        ) : (
          <p className="rounded-xl border border-dashed border-border px-3 py-8 text-center text-sm text-muted-foreground">
            All sample rows were removed. Click Reset sample to restore them.
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-border pt-5">
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            Download format
            <select
              className="h-10 w-28 rounded-lg border border-input bg-card px-2 text-sm text-card-foreground focus-visible:outline-2 focus-visible:outline-ring"
              value={exportFormat}
              onChange={(event) => {
                const format = formats.find((value) => value === event.currentTarget.value);
                if (format) setExportFormat(format);
              }}
            >
              <option value="xlsx">Excel</option>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
          </label>

          <Button
            type="button"
            onClick={handleDownload}
            disabled={!transactions.length}
            className="h-10 rounded-lg bg-[#047857] font-semibold text-white hover:bg-[#056348] dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200"
          >
            <Download aria-hidden="true" />
            Download {exportFormat.toUpperCase()}
          </Button>
        </div>
      </div>
    </section>
  );
}
