"use client";

import { ArrowRight, CircleAlert, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getUploadSize, pdfUploadFailure } from "@/lib/pdf-upload-limits";
import { usePdfStore } from "@/stores/usePdfStore";
import { useResultStore } from "@/stores/useResultStore";
import UploadCard from "./UploadCard";
import FileListCard from "./FileListCard";

const conversionErrorMessage = "We couldn't process your files. Please try again.";

export default function FileUpload() {
  const { selectedFiles, error, loading, addFiles, setError, setLoading } = usePdfStore();
  const setResult = useResultStore((state) => state.setResult);

  async function handleConvert() {
    if (!selectedFiles.length || usePdfStore.getState().loading) return;

    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      for (const file of selectedFiles) formData.append("files", file);

      const response = await fetch("/api/convert", { method: "POST", body: formData });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const requestId = response.headers.get("x-request-id");
        if (response.status >= 500) {
          setError(
            requestId
              ? `${conversionErrorMessage} Reference: ${requestId}`
              : conversionErrorMessage,
          );
        } else if (typeof data?.error === "string") {
          setError(data.error);
        } else {
          setError(
            response.status === 413
              ? pdfUploadFailure("UPLOAD_TOO_LARGE").message
              : conversionErrorMessage,
          );
        }
        return;
      }

      if (!data?.summary || !Array.isArray(data.transactions)) {
        setError(conversionErrorMessage);
        return;
      }
      setResult(null, data.summary, data.transactions);
    } catch {
      setError(conversionErrorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-[1120px] px-5 pb-12 pt-10 sm:px-8 sm:pt-16 xl:px-0">
      <div className="mb-7 sm:mb-9">
        <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.045em] text-foreground sm:text-[52px]">
          Convert bank statements
        </h1>
        <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          Add your PDFs, review the extracted transactions, and download an editable spreadsheet.
        </p>
      </div>

      <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <UploadCard onAdd={addFiles} disabled={loading} />
        <FileListCard totalBytes={getUploadSize(selectedFiles)}>
          {error && (
            <div
              role="alert"
              className="mb-4 flex gap-2.5 rounded-xl border border-destructive/20 bg-destructive/10 px-3 py-3 text-sm text-destructive"
            >
              <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <p className="break-words">{error}</p>
            </div>
          )}
          <Button
            type="button"
            onClick={handleConvert}
            disabled={!selectedFiles.length || loading}
            className="h-12 w-full justify-between rounded-xl bg-[#047857] px-4 font-semibold text-white hover:bg-[#056348] disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200 dark:disabled:bg-muted dark:disabled:text-muted-foreground"
          >
            {loading ? "Converting…" : "Convert statements"}
            {loading ? (
              <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
            ) : (
              <ArrowRight aria-hidden="true" className="size-4" />
            )}
          </Button>
          {loading && (
            <span className="sr-only" role="status">
              Your files are being converted.
            </span>
          )}
        </FileListCard>
      </div>
    </section>
  );
}
