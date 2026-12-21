"use client";

import React from "react";
import { useResultStore, type TransactionRow } from "@/stores/useResultStore";
import { AlertTriangle, Trash2 } from "lucide-react";

const TransactionTable: React.FC = () => {
  const transactions = useResultStore((state) => state.transactions);
  const setTransactions = useResultStore((state) => state.setTransactions);
  const updateTransaction = useResultStore((state) => state.updateTransaction);

  const handleRemoveRow = (index: number) => {
    const newTransactions = [...transactions];
    newTransactions.splice(index, 1);
    setTransactions(newTransactions);
  };

  const parseNonNegativeAmount = (raw: string): number => {
    if (raw === "") return 0;
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  };

  const blockMinusKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "-" || event.key === "e" || event.key === "E") {
      event.preventDefault();
    }
  };

  const handleInputChange = (
    index: number,
    field: keyof TransactionRow,
    value: string | number,
  ) => {
    updateTransaction(index, {
      [field]: value,
      ...(field === "debit" || field === "credit"
        ? { needsReview: false, reviewReason: undefined }
        : {}),
    });
  };

  if (transactions.length === 0) return null;

  return (
    <div
      role="region"
      aria-label="Editable transactions"
      tabIndex={0}
      className="max-h-[50vh] overflow-auto rounded-xl border border-border bg-card focus-visible:outline-2 focus-visible:outline-ring"
    >
      <table className="w-full min-w-[540px] border-collapse text-left">
        <thead className="sticky top-0 bg-muted z-10">
          <tr className="border-b border-border">
            <th scope="col" className="w-32 px-4 py-3 text-xs font-semibold text-muted-foreground">
              Date
            </th>
            <th scope="col" className="px-4 py-3 text-xs font-semibold text-muted-foreground">
              Description
            </th>
            <th scope="col" className="w-24 px-4 py-3 text-xs font-semibold text-muted-foreground">
              Debit
            </th>
            <th scope="col" className="w-24 px-4 py-3 text-xs font-semibold text-muted-foreground">
              Credit
            </th>
            <th scope="col" className="w-16 px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {transactions.map((tx, index) => (
            <tr
              key={index}
              className={`hover:bg-muted/50 transition-colors group ${
                tx.needsReview ? "bg-amber-500/10" : ""
              }`}
            >
              <td className="px-4 py-2">
                <input
                  type="text"
                  aria-label={`Date for row ${index + 1}`}
                  value={tx.date}
                  onChange={(e) => handleInputChange(index, "date", e.target.value)}
                  className="w-full bg-transparent border-none focus:ring-1 focus:ring-ring rounded p-1 text-sm outline-none"
                />
              </td>
              <td className="px-4 py-2">
                <div className="flex items-center gap-1.5">
                  {tx.needsReview && (
                    <span
                      title={tx.reviewReason ?? "Needs review"}
                      aria-label={tx.reviewReason ?? "Needs review"}
                      className="inline-flex shrink-0 text-amber-600 dark:text-amber-400"
                    >
                      <AlertTriangle aria-hidden="true" size={15} />
                    </span>
                  )}
                  <input
                    type="text"
                    aria-label={`Description for row ${index + 1}`}
                    value={tx.description}
                    onChange={(e) => handleInputChange(index, "description", e.target.value)}
                    className="w-full bg-transparent border-none focus:ring-1 focus:ring-ring rounded p-1 text-sm outline-none"
                  />
                </div>
              </td>
              <td className="px-4 py-2">
                <input
                  type="number"
                  min={0}
                  aria-label={`Debit for row ${index + 1}`}
                  value={tx.debit == null || tx.debit === 0 ? "" : tx.debit}
                  placeholder="0"
                  step="0.01"
                  onFocus={(e) => e.target.select()}
                  onKeyDown={blockMinusKey}
                  onChange={(e) =>
                    handleInputChange(index, "debit", parseNonNegativeAmount(e.target.value))
                  }
                  className="w-full bg-transparent border-none focus:ring-1 focus:ring-ring rounded p-1 text-sm outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </td>
              <td className="px-4 py-2">
                <input
                  type="number"
                  min={0}
                  aria-label={`Credit for row ${index + 1}`}
                  value={tx.credit == null || tx.credit === 0 ? "" : tx.credit}
                  placeholder="0"
                  step="0.01"
                  onFocus={(e) => e.target.select()}
                  onKeyDown={blockMinusKey}
                  onChange={(e) =>
                    handleInputChange(index, "credit", parseNonNegativeAmount(e.target.value))
                  }
                  className="w-full bg-transparent border-none focus:ring-1 focus:ring-ring rounded p-1 text-sm outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </td>
              <td className="px-4 py-2 text-center">
                <button
                  type="button"
                  onClick={() => handleRemoveRow(index)}
                  className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
                  aria-label={`Remove row ${index + 1}`}
                >
                  <Trash2 aria-hidden="true" size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;
