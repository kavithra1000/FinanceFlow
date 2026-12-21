import type { Metadata } from "next";
import Link from "next/link";
import SampleDemoClient from "@/components/demo/SampleDemoClient";

export const metadata: Metadata = {
  title: "Interactive Sample Demo | FinzFlow",
  description:
    "Try FinzFlow's bank statement review and spreadsheet export flow with a synthetic sample statement.",
};

export default function DemoPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f8f6] dark:bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-4 sm:px-8 xl:px-0">
          <Link href="/" className="text-lg font-semibold tracking-tight text-foreground">
            FinzFlow
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/doc"
              className="rounded-lg bg-[#047857] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#056348] dark:bg-emerald-300 dark:text-emerald-950 dark:hover:bg-emerald-200"
            >
              Open workspace
            </Link>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <SampleDemoClient />
      </main>
    </div>
  );
}
