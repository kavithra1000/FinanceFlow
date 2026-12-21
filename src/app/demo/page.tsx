import type { Metadata } from "next";
import Header from "@/components/doc/Header";
import Footer from "@/components/shared/Footer";
import SampleDemoClient from "@/components/demo/SampleDemoClient";

export const metadata: Metadata = {
  title: "Interactive Sample Demo | FinzFlow",
  description:
    "Try FinzFlow's bank statement review and spreadsheet export flow with a synthetic sample statement.",
};

export default function DemoPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f5f8f6]">
      <Header />
      <main className="flex-1">
        <SampleDemoClient />
      </main>
      <Footer />
    </div>
  );
}
