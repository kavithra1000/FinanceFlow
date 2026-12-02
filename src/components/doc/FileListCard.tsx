import type { ReactNode } from "react";
import { ListChecks } from "lucide-react";
import { PDF_UPLOAD_LIMITS, formatUploadSize } from "@/lib/pdf-upload-limits";
import { usePdfStore } from "@/stores/usePdfStore";
import FileItem from "./FileItem";

export default function FileListCard({
  totalBytes,
  children,
}: {
  totalBytes: number;
  children: ReactNode;
}) {
  const { selectedFiles, loading, clearFiles, removeFile } = usePdfStore();

  return (
    <section
      aria-label="Upload queue"
      aria-busy={loading}
      className="flex min-w-0 flex-col rounded-[22px] border border-border bg-card p-5 shadow-[0_12px_30px_-24px_rgba(20,50,39,0.26)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">Upload queue</h2>
          <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
            {selectedFiles.length} of {PDF_UPLOAD_LIMITS.files} files added
          </p>
        </div>
        {selectedFiles.length > 0 && (
          <button
            type="button"
            onClick={clearFiles}
            disabled={loading}
            className="shrink-0 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
          >
            Clear all
          </button>
        )}
      </div>

      {selectedFiles.length ? (
        <ol className="my-4 max-h-[250px] flex-1 space-y-2 overflow-y-auto pr-1">
          {selectedFiles.map((file, index) => (
            <FileItem
              key={`${index}:${file.name}:${file.lastModified}`}
              file={file}
              fileNumber={index + 1}
              onRemove={() => removeFile(index)}
              disabled={loading}
            />
          ))}
        </ol>
      ) : (
        <div className="my-5 flex min-h-32 flex-1 flex-col items-center justify-center rounded-xl bg-muted/55 px-3 text-center">
          <ListChecks
            aria-hidden="true"
            strokeWidth={1.6}
            className="mb-2 size-5 text-muted-foreground"
          />
          <p className="text-sm font-medium text-foreground">No files added yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Your PDFs will appear here.</p>
        </div>
      )}

      <div className="mt-auto border-t border-border pt-4">
        <div className="mb-2 flex justify-between gap-2 text-xs text-muted-foreground">
          <span>Total size</span>
          <span className="tabular-nums">
            {formatUploadSize(totalBytes)} / {formatUploadSize(PDF_UPLOAD_LIMITS.totalBytes)}
          </span>
        </div>
        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
          <div
            className="h-full rounded-full bg-[#047857] transition-[width] dark:bg-emerald-300"
            style={{ width: `${(totalBytes / PDF_UPLOAD_LIMITS.totalBytes) * 100}%` }}
          />
        </div>
        {children}
      </div>
    </section>
  );
}
