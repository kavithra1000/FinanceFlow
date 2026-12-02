"use client";

import { useResultStore } from "@/stores/useResultStore";
import { RiDownload2Line } from "react-icons/ri";
import { IoClose } from "react-icons/io5";
import TransactionTable from "./TransactionTable";
import { useState } from "react";

const ResultModal = () => {
  const { transactions, summary, isExporting, setIsExporting, clearResult } = useResultStore();
  const [error, setError] = useState("");
  const [exportFormat, setExportFormat] = useState("xlsx");

  const handleExport = async () => {
    if (transactions.length === 0) return;

    setIsExporting(true);
    setError("");

    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions, format: exportFormat }),
      });

      if (!response.ok) throw new Error("Failed to generate Excel file");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `statements.${exportFormat}`;
      a.click();

      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setIsExporting(false);
    }
  };

  const handleClose = () => {
    clearResult();
  };

  if (transactions.length === 0 && !summary?.failedCount) return null;

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 dark:bg-background/80 backdrop-blur-md flex items-center justify-center p-4 lg:p-10 animate-in fade-in duration-300">
      <div className="bg-card rounded-3xl w-full max-w-6xl flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 max-h-[90vh]">
        {/* Header */}
        <div className="px-8 py-6 border-b border-border flex items-center justify-between bg-card sticky top-0 z-20">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Preview & Export</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Verify extracted data before downloading your {exportFormat.toUpperCase()} file.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 hover:bg-muted rounded-full text-muted-foreground hover:text-muted-foreground transition-colors"
          >
            <IoClose size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-accent rounded-2xl p-5 border border-border">
              <p className="text-sm font-medium text-primary uppercase tracking-wider">Success</p>
              <p className="text-3xl font-bold text-accent-foreground mt-1">
                {summary?.successCount || 0}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Files processed successfully</p>
            </div>

            {summary?.failedCount && summary.failedCount > 0 ? (
              <div className="bg-destructive/10 rounded-2xl p-5 border border-destructive/25">
                <p className="text-sm font-medium text-destructive uppercase tracking-wider">
                  Failed
                </p>
                <p className="text-3xl font-bold text-destructive mt-1">{summary.failedCount}</p>
                <div className="mt-2 space-y-1">
                  {summary.failedFiles.map(({ fileNumber, error }) => (
                    <p key={fileNumber} className="text-[10px] text-destructive">
                      File {fileNumber}: {error}
                    </p>
                  ))}
                  <p className="text-[10px] text-muted-foreground break-all">
                    Reference: {summary.requestId}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-muted rounded-2xl p-5 border border-border opacity-50">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  No Failures
                </p>
                <p className="text-3xl font-bold text-muted-foreground mt-1">0</p>
              </div>
            )}

            <div className="bg-blue-50 rounded-2xl p-5 border border-blue-100">
              <p className="text-sm font-medium text-blue-600 uppercase tracking-wider">
                Total Rows
              </p>
              <p className="text-3xl font-bold text-blue-700 mt-1">{transactions.length}</p>
              <p className="text-xs text-blue-600/80 mt-1">Found in statements</p>
            </div>
          </div>

          {/* Table Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-foreground">Extracted Transactions</h3>
              <div className="flex items-center gap-2 bg-muted p-1 rounded-lg">
                {(["xlsx", "csv", "json"] as const).map((format) => (
                  <button
                    key={format}
                    onClick={() => setExportFormat(format)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all uppercase
                      ${
                        exportFormat === format
                          ? "bg-card text-primary shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {format}
                  </button>
                ))}
              </div>
            </div>

            <TransactionTable />
          </div>

          {error && (
            <div className="bg-destructive/10 text-destructive p-4 rounded-xl text-sm border border-destructive/25">
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-6 border-t border-border bg-muted flex items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground max-w-xs">
            Review your data carefully. Changes made here will be reflected in the final{" "}
            {exportFormat.toUpperCase()} document.
          </p>
          <div className="flex gap-4">
            <button
              onClick={handleClose}
              className="px-6 py-2.5 rounded-xl border border-border text-muted-foreground font-medium hover:bg-card transition-colors"
            >
              Discard
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting || transactions.length === 0}
              className={`px-8 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold
                flex items-center gap-2 shadow-lg shadow-foreground/10 transition-all
                hover:bg-primary/85 active:scale-[0.98]
                ${isExporting || transactions.length === 0 ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
            >
              {isExporting ? "Generating..." : `Download ${exportFormat.toUpperCase()}`}
              <RiDownload2Line size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultModal;
