"use client";

import { useEffect, useRef, useState } from "react";
import { Download, LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useResultStore } from "@/stores/useResultStore";
import TransactionTable from "./TransactionTable";

const formats = ["xlsx", "csv", "json"] as const;

export default function ResultModal() {
  const { transactions, summary, isExporting, setIsExporting, clearResult } = useResultStore();
  const [error, setError] = useState("");
  const [exportFormat, setExportFormat] = useState<(typeof formats)[number]>("xlsx");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isResultReady = Boolean(summary);
  const formatLabel = exportFormat.toUpperCase();
  const reviewCount = transactions.filter((tx) => tx.needsReview).length;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isResultReady && dialog && !dialog.open) dialog.showModal();
  }, [isResultReady]);

  async function handleExport() {
    if (!transactions.length || useResultStore.getState().isExporting) return;
    setIsExporting(true);
    setError("");

    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions, format: exportFormat }),
      });
      if (!response.ok) throw new Error();

      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `statements.${exportFormat}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("We couldn't download your file. Please try again.");
    } finally {
      setIsExporting(false);
    }
  }

  if (!summary) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="review-title"
      aria-describedby="review-description"
      onCancel={(event) => {
        if (isExporting) event.preventDefault();
      }}
      onClose={() => {
        setError("");
        clearResult();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-5xl overflow-hidden rounded-[22px] border border-border bg-card text-card-foreground shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm sm:w-[calc(100%-3rem)]"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <h2 id="review-title" className="text-xl font-semibold tracking-tight sm:text-2xl">
              Review extracted transactions
            </h2>
            <p id="review-description" className="mt-1 text-sm text-muted-foreground">
              Check and edit the rows before you download.
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Close preview"
            disabled={isExporting}
            onClick={() => dialogRef.current?.close()}
          >
            <X aria-hidden="true" />
          </Button>
        </header>

        <div className="min-h-0 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          <dl className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              ["Files converted", summary.successCount],
              ["Files failed", summary.failedCount],
              ["Transactions", transactions.length],
            ].map(([label, value]) => (
              <div
                key={label}
                className="min-w-0 rounded-xl border border-border bg-muted/50 p-2.5 sm:p-4"
              >
                <dt className="text-xs leading-tight text-muted-foreground sm:text-sm">{label}</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums sm:text-2xl">{value}</dd>
              </div>
            ))}
          </dl>

          {summary.failedCount > 0 && (
            <div className="mt-4 rounded-xl border border-destructive/25 bg-destructive/10 p-3 text-sm text-destructive">
              <ul className="space-y-1">
                {summary.failedFiles.map(({ fileNumber, error }) => (
                  <li key={fileNumber}>
                    File {fileNumber}: {error}
                  </li>
                ))}
              </ul>
              <p className="mt-2 break-all text-xs text-muted-foreground">
                Reference: {summary.requestId}
              </p>
            </div>
          )}

          {reviewCount > 0 && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200"
            >
              {reviewCount} {reviewCount === 1 ? "row needs" : "rows need"} review — running balance
              did not match.
            </div>
          )}

          <div className="mt-5">
            {transactions.length ? (
              <TransactionTable />
            ) : (
              <p className="rounded-xl border border-dashed border-border px-3 py-6 text-center text-sm text-muted-foreground">
                There are no transactions to download.
              </p>
            )}
          </div>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-destructive/25 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
        </div>

        <footer className="flex flex-wrap items-end justify-between gap-3 border-t border-border px-5 py-4 sm:px-7 sm:py-5">
          <label className="grid gap-1 text-xs font-medium text-muted-foreground">
            Download format
            <select
              className="h-10 w-28 rounded-lg border border-input bg-card px-2 text-sm text-card-foreground focus-visible:outline-2 focus-visible:outline-ring"
              value={exportFormat}
              disabled={isExporting}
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
            onClick={handleExport}
            disabled={isExporting || !transactions.length}
            className="h-10 rounded-lg bg-[#047857] font-semibold text-white hover:bg-[#056348] dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200"
          >
            {isExporting ? (
              <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
            ) : (
              <Download aria-hidden="true" />
            )}
            {isExporting ? "Preparing download…" : `Download ${formatLabel}`}
          </Button>
        </footer>
      </div>
    </dialog>
  );
}
