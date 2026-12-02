import { create } from "zustand";
import { pdfUploadFailure, validatePdfSelection } from "@/lib/pdf-upload-limits";

interface PdfStore {
  selectedFiles: File[];
  error: string;
  loading: boolean;
  setError: (error: string) => void;
  setLoading: (loading: boolean) => void;
  addFiles: (files: File[]) => void;
  removeFile: (index: number) => void;
  clearFiles: () => void;
}

export const usePdfStore = create<PdfStore>((set, get) => ({
  selectedFiles: [],
  error: "",
  loading: false,

  setError: (error) => set({ error }),
  setLoading: (loading) => set({ loading }),

  addFiles: (files) => {
    const { selectedFiles, loading } = get();
    if (loading || !files.length) return;

    const nextFiles = [...selectedFiles, ...files];
    const code = validatePdfSelection(nextFiles);
    if (code) {
      set({ error: pdfUploadFailure(code).message });
      return;
    }

    set({ selectedFiles: nextFiles, error: "" });
  },

  removeFile: (index) => {
    if (get().loading) return;
    set((state) => ({
      selectedFiles: state.selectedFiles.filter((_, fileIndex) => fileIndex !== index),
      error: "",
    }));
  },

  clearFiles: () => {
    if (!get().loading) set({ selectedFiles: [], error: "" });
  },
}));
