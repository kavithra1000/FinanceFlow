import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
