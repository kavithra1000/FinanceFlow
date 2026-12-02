"use client";

import React, { useState } from "react";
import { FaCloudUploadAlt } from "react-icons/fa";
import { usePdfStore } from "@/stores/usePdfStore";

const UploadCard: React.FC = () => {
  // -------------------- PDF Store --------------------
  const selectedFiles = usePdfStore((state) => state.selectedFiles);
  const loading = usePdfStore((state) => state.loading);
  const MAX_FILES = usePdfStore((state) => state.MAX_FILES);
  const handleDropFiles = usePdfStore((state) => state.handleDropFiles);

  // -------------------- Local State --------------------
  const [isDragging, setIsDragging] = useState(false);

  // -------------------- Handlers --------------------
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleDropFiles(Array.from(e.dataTransfer.files));
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const isMaxReached = selectedFiles.length >= MAX_FILES;
  const isDisabled = loading || isMaxReached;

  // -------------------- Render --------------------
  return (
    <div
      aria-disabled={isDisabled}
      tabIndex={isDisabled ? -1 : 0}
      className={`
        relative flex flex-col items-center justify-center gap-6 
        p-12 rounded-[2.5rem] border-2 border-dashed
        bg-card/60 backdrop-blur-xl
        shadow-md shadow-foreground/10
        ${selectedFiles.length < 1 ? "min-h-[400px]" : "min-h-[250px]"}
        ${
          isDragging
            ? "border-ring bg-accent/60 scale-[1.01] shadow-foreground/10"
            : "border-border hover:border-input hover:bg-card/80"
        }
        transition-all duration-500 ease-out
        ${isDisabled ? "opacity-50 cursor-not-allowed pointer-events-none" : "cursor-pointer"}
      `}
      onDrop={isDisabled ? undefined : handleDrop}
      onDragOver={isDisabled ? undefined : handleDragOver}
      onDragLeave={isDisabled ? undefined : handleDragLeave}
      onClick={() => {
        if (isDisabled) return;
        document.getElementById("fileInput")?.click();
      }}
    >
      <div
        className={`
        flex items-center justify-center w-20 h-20 rounded-3xl 
        bg-gradient-to-br from-primary to-primary/80
        text-primary-foreground shadow-lg shadow-foreground/10
        transition-transform duration-500
        ${isDragging ? "scale-110" : "group-hover:scale-105"}
      `}
      >
        <FaCloudUploadAlt size={32} />
      </div>

      <div className="space-y-2 text-center pointer-events-none">
        <p className="text-xl font-bold text-foreground">
          {isDragging ? "Drop to Upload" : "Upload Bank Statements"}
        </p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Drag & drop your PDFs here or click to{" "}
          <span className="text-primary font-semibold underline decoration-emerald-200 underline-offset-4">
            browse files
          </span>
        </p>
      </div>

      <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-muted/60 border border-border text-[11px] font-medium text-muted-foreground uppercase tracking-widest pointer-events-none">
        PDF Only • Max {MAX_FILES} Files
      </div>
    </div>
  );
};

export default UploadCard;
