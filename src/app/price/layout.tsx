import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/theme-provider";

export default function PricingLayout({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
