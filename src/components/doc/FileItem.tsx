import { FileText, X } from "lucide-react";
import { formatUploadSize } from "@/lib/pdf-upload-limits";

export default function FileItem({
  file,
  fileNumber,
  onRemove,
  disabled,
}: {
  file: File;
  fileNumber: number;
  onRemove: () => void;
  disabled: boolean;
}) {
  return (
    <li className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5">
      <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
        <FileText aria-hidden="true" strokeWidth={1.7} className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground" title={file.name}>
          {file.name}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          File {fileNumber} · {formatUploadSize(file.size)}
        </p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        className="grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
        aria-label={`Remove file ${fileNumber}`}
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </li>
  );
}
