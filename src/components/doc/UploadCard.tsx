"use client";

import { useId, useRef, useState, type DragEvent } from "react";
import { ArrowUpFromLine, Files } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PDF_UPLOAD_LIMITS, formatUploadSize } from "@/lib/pdf-upload-limits";

export default function UploadCard({
  onAdd,
  disabled,
}: {
  onAdd: (files: File[]) => void;
  disabled: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const helpId = useId();
  const [dragging, setDragging] = useState(false);

  function handleDrop(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) onAdd(Array.from(event.dataTransfer.files));
  }

  return (
    <section
      aria-label="Add PDF statements"
      className="flex flex-col rounded-[22px] border border-border bg-card p-3 shadow-[0_12px_30px_-24px_rgba(20,50,39,0.26)] sm:p-4"
    >
      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled && event.dataTransfer.types.includes("Files")) setDragging(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
        }}
        onDrop={handleDrop}
        className={`flex flex-1 min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-10 text-center transition-colors sm:min-h-[358px] ${
          dragging && !disabled
            ? "border-emerald-600 bg-emerald-100 dark:border-emerald-300 dark:bg-emerald-950"
            : "border-emerald-200 bg-linear-to-b from-[#f7fcf9] to-[#edf8f2] dark:border-emerald-500/30 dark:from-emerald-950/30 dark:to-emerald-950/55"
        }`}
      >
        <div
          aria-hidden="true"
          className="relative mb-6 grid size-[70px] place-items-center rounded-[21px] border border-emerald-200 bg-white text-[#047857] shadow-[0_5px_15px_rgba(4,120,87,0.09)] dark:border-emerald-400/25 dark:bg-emerald-950 dark:text-emerald-200"
        >
          <Files strokeWidth={1.5} className="size-8" />
          <div className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-lg bg-[#047857] text-white ring-3 ring-[#f3faf6] dark:bg-emerald-300 dark:text-emerald-950 dark:ring-background">
            <ArrowUpFromLine strokeWidth={2} className="size-3.5" />
          </div>
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {dragging && !disabled ? "Drop PDFs to add them" : "Drag and drop your PDFs"}
        </h2>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={() => input.current?.click()}
          aria-describedby={helpId}
          className="mt-5 h-10 rounded-xl border-emerald-200 bg-card px-4 font-semibold text-[#065f46] hover:bg-emerald-50 dark:border-emerald-400/30 dark:text-emerald-200 dark:hover:bg-emerald-950"
        >
          <ArrowUpFromLine aria-hidden="true" className="size-4" />
          Choose PDFs
        </Button>
        <p id={helpId} className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Up to {PDF_UPLOAD_LIMITS.files} files · {formatUploadSize(PDF_UPLOAD_LIMITS.fileBytes)}{" "}
          each · {formatUploadSize(PDF_UPLOAD_LIMITS.totalBytes)} total
        </p>
        <input
          ref={input}
          aria-label="Choose PDF files"
          type="file"
          accept="application/pdf,.pdf"
          multiple
          disabled={disabled}
          tabIndex={-1}
          className="hidden"
          onChange={(event) => {
            onAdd(Array.from(event.currentTarget.files ?? []));
            event.currentTarget.value = "";
          }}
        />
      </div>
    </section>
  );
}
