"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Landmark,
  Lock,
  ScanText,
  ShieldCheck,
  Sparkles,
  Table,
  Zap,
} from "lucide-react";

const sourceRows = [
  { label: "10/28 STRIPE PAYOUT #4092", amount: "4,850.00" },
  { label: "10/27 AWS CLOUD *US-E1", amount: "-412.80" },
  { label: "10/25 GUSTO PAY 88412", amount: "-3,240.00" },
  { label: "10/24 ACME CORP INV1084", amount: "6,120.00" },
  { label: "10/22 FIGMA ENT ANNUAL", amount: "-180.00" },
];

const excelRows = [
  {
    date: "10/28/26",
    desc: "STRIPE PAYOUT #4092",
    amount: "+$4,850.00",
    balance: "$24,895.50",
    positive: true,
    highlighted: true,
  },
  {
    date: "10/27/26",
    desc: "AWS CLOUD SERVICES US-E1",
    amount: "-$412.80",
    balance: "$20,045.50",
    positive: false,
    highlighted: false,
  },
  {
    date: "10/25/26",
    desc: "GUSTO PAYROLL 88412-ACH",
    amount: "-$3,240.00",
    balance: "$20,458.30",
    positive: false,
    highlighted: false,
  },
  {
    date: "10/24/26",
    desc: "ACME CORP INVOICE #1084",
    amount: "+$6,120.00",
    balance: "$23,698.30",
    positive: true,
    highlighted: false,
  },
  {
    date: "10/22/26",
    desc: "FIGMA ENTERPRISE ANNUAL",
    amount: "-$180.00",
    balance: "$17,578.30",
    positive: false,
    highlighted: false,
  },
];

export default function Hero() {
  const [isScanning, setIsScanning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function triggerLiveDemo() {
    const el = document.getElementById("demo");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsScanning(true);
    timerRef.current = setTimeout(() => {
      setIsScanning(false);
    }, 1500);
  }

  return (
    <section className="px-2 sm:px-4 bg-white">
      <div
        className="relative mx-auto max-w-[1408px] overflow-hidden rounded-b-[24px] sm:rounded-b-[28px] px-4 sm:px-8 lg:px-12 pt-28 sm:pt-32 pb-12 sm:pb-14"
        style={{
          background:
            "linear-gradient(180deg, #ffffff 0%, #ffffff 28%, #effaf4 58%, #cef3e2 85%, #8ce4c0 100%)",
        }}
      >
        {/* Decorative Background Rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[160px] top-[190px] h-[520px] w-[520px] rounded-full border-[42px] border-white/47 animate-float-ambient"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-[152px] top-[210px] h-[500px] w-[500px] rounded-full border-[42px] border-white/47 animate-float-ambient-reverse"
        />

        {/* Hero Header */}
        <div className="relative z-10 mx-auto flex max-w-[780px] flex-col items-center gap-6 pt-3 text-center">
          {/* Eyebrow Pill */}
          <div
            style={{ animationDelay: "40ms" }}
            className="animate-hero-enter inline-flex h-8 items-center gap-2 rounded-full border border-[#d8eae0] bg-white px-3.5 shadow-[0_2px_8px_rgba(17,20,19,0.03)]"
          >
            <span className="relative flex h-[7px] w-[7px]">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10b981] opacity-65" />
              <span className="relative inline-flex h-[7px] w-[7px] rounded-full bg-[#10b981]" />
            </span>
            <span className="text-[11px] font-normal uppercase tracking-[1.1px] text-[#059669]">
              AI BANK STATEMENT CONVERTER
            </span>
          </div>

          {/* Headline */}
          <h1
            style={{ animationDelay: "110ms" }}
            className="animate-hero-enter text-[36px] sm:text-[46px] lg:text-[54px] font-bold leading-[1.14] lg:leading-[62px] tracking-[-1px] lg:tracking-[-1.4px] text-[#111413]"
          >
            Turn messy bank PDFs into clean Excel in seconds
          </h1>

          {/* Subheadline */}
          <p
            style={{ animationDelay: "180ms" }}
            className="animate-hero-enter max-w-[640px] text-[15px] sm:text-[17px] leading-[24px] sm:leading-[26px] text-[#525b56]"
          >
            Upload digital or scanned statements from 50+ banks. FinzFlow&apos;s
            multimodal AI extracts, reconciles, and formats every transaction —
            zero bank logins required.
          </p>

          {/* Hero CTAs */}
          <div
            style={{ animationDelay: "250ms" }}
            className="animate-hero-enter flex flex-wrap items-center justify-center gap-3 pt-1"
          >
            <Link
              href="/doc"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#111413] px-6 text-[15px] font-normal text-white shadow-[0_8px_20px_rgba(17,20,19,0.15)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1c211f] hover:shadow-[0_12px_24px_rgba(17,20,19,0.2)] active:translate-y-0 active:scale-[0.99]"
            >
              <span>Convert PDF Free</span>
              <ArrowRight className="h-4 w-4 text-[#10b981] transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <button
              type="button"
              onClick={triggerLiveDemo}
              className="group inline-flex h-12 items-center gap-2 rounded-full border border-[#d2e4da] bg-white px-[22px] text-[15px] font-medium text-[#111413] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10b981] hover:bg-[#f8faf9] hover:shadow-[0_8px_20px_rgba(16,185,129,0.12)] active:translate-y-0 active:scale-[0.99] cursor-pointer"
            >
              <Sparkles className="h-[15px] w-[15px] text-[#059669] transition-transform duration-300 group-hover:rotate-12" />
              <span>See Live Demo</span>
            </button>
          </div>

          {/* Trust Micro */}
          <div
            style={{ animationDelay: "310ms" }}
            className="animate-hero-enter flex flex-wrap items-center justify-center gap-x-[18px] gap-y-2 pt-0.5 text-[12px] font-medium text-[#525b56]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-[13px] w-[13px] text-[#059669]" />
              No bank credentials
            </span>
            <span className="hidden sm:inline-block h-[3px] w-[3px] rounded-full bg-[#7d8781]" />
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-[13px] w-[13px] text-[#059669]" />
              Auto-deleted after session
            </span>
            <span className="hidden sm:inline-block h-[3px] w-[3px] rounded-full bg-[#7d8781]" />
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-[13px] w-[13px] text-[#059669]" />1 free
              conversion daily
            </span>
          </div>
        </div>

        {/* Hero Demo Glass Frame */}
        <div
          id="demo"
          style={{ animationDelay: "380ms" }}
          className="animate-hero-enter relative z-10 mx-auto mt-10 sm:mt-12 max-w-[1120px] rounded-[20px] sm:rounded-[24px] border-[1.5px] border-white/80 bg-white/55 p-3.5 sm:p-6 backdrop-blur-xl shadow-[0_24px_48px_rgba(6,78,59,0.09)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[370px_44px_1fr] items-stretch gap-4 lg:gap-6">
            {/* Left: Source PDF Card */}
            <div className="flex flex-col justify-between gap-3.5 rounded-[18px] border border-[#e5eae7] bg-white p-5 shadow-[0_8px_24px_rgba(17,20,19,0.04)] transition-all duration-300 hover:shadow-[0_14px_30px_rgba(17,20,19,0.07)]">
              {/* PDF Card Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#f3f4f6]">
                    <FileText className="h-[15px] w-[15px] text-[#111413]" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-normal leading-[16px] text-[#111413]">
                      Chase_Oct_2026.pdf
                    </p>
                    <p className="truncate text-[11px] font-normal leading-[13px] text-[#7d8781]">
                      Scanned PDF • 4 pages
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-[#f6f8f7] px-2 py-1 text-[10px] font-normal leading-[12px] text-[#525b56]">
                  SOURCE
                </span>
              </div>

              {/* PDF Preview Surface */}
              <div className="relative overflow-hidden rounded-[12px] border border-[#e8ecea] bg-[#f8faf9] p-3.5">
                {isScanning && (
                  <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-[#10b981]/[0.04]">
                    <div className="h-0.5 w-full bg-[#10b981] shadow-[0_0_12px_3px_rgba(16,185,129,0.55)] animate-hero-scan" />
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold leading-[13px] text-[#2a312d]">
                      CHASE BUSINESS COMPLETE
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] leading-[13px] text-[#7d8781]">
                      ACCT: •••• 4829 &nbsp;|&nbsp; OCT 01 – OCT 31
                    </p>
                  </div>
                  <Landmark className="h-4 w-4 shrink-0 text-[#8b9690]" />
                </div>

                <div className="my-2.5 h-px w-full bg-[#e5eae7]" />

                <div className="flex flex-col gap-[7px] font-mono text-[10px] leading-[13px]">
                  {sourceRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="truncate text-[#5c6560]">
                        {row.label}
                      </span>
                      <span className="shrink-0 tabular-nums text-[#2a312d]">
                        {row.amount}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* OCR Status */}
              <div className="flex items-center justify-between rounded-[10px] bg-[#ecf7f1] px-3 py-[9px]">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#064e3b]">
                  <ScanText
                    className={`h-[14px] w-[14px] text-[#059669] ${
                      isScanning ? "animate-pulse" : ""
                    }`}
                  />
                  {isScanning
                    ? "Scanning & extracting…"
                    : "AI OCR Parsed • 42 rows"}
                </span>
                <span className="font-mono text-[11px] text-[#059669]">
                  99.3%
                </span>
              </div>
            </div>

            {/* Center: Conversion Arrow */}
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={triggerLiveDemo}
                title="Replay extraction demo"
                aria-label="Replay extraction demo"
                className={`group flex h-10 w-10 items-center justify-center rounded-full bg-[#111413] shadow-[0_6px_16px_rgba(17,20,19,0.15)] transition-all duration-200 hover:scale-110 hover:bg-[#1c211f] active:scale-95 cursor-pointer ${
                  isScanning ? "ring-4 ring-[#10b981]/30" : ""
                }`}
              >
                <ArrowRight
                  className={`h-[18px] w-[18px] text-[#10b981] rotate-90 lg:rotate-0 transition-transform duration-200 ${
                    isScanning
                      ? "animate-pulse scale-110"
                      : "group-hover:translate-x-0.5"
                  }`}
                />
              </button>
            </div>

            {/* Right: Extracted Excel Card */}
            <div className="flex flex-col justify-between gap-3.5 rounded-[18px] border border-[#e5eae7] bg-white p-5 shadow-[0_8px_24px_rgba(17,20,19,0.04)] min-w-0 transition-all duration-300 hover:shadow-[0_14px_30px_rgba(17,20,19,0.07)]">
              {/* Excel Header */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[#d1fae5]">
                    <Table className="h-[15px] w-[15px] text-[#059669]" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-normal leading-[16px] text-[#111413]">
                      Clean Transaction Grid
                    </p>
                    <p className="truncate text-[11px] font-normal leading-[13px] text-[#7d8781]">
                      Chase Business • USD • Oct 2026
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="inline-flex items-center gap-[5px] rounded-full bg-[#d1fae5] px-2.5 py-[5px] text-[11px] font-normal leading-[13px] text-[#064e3b]">
                    <CheckCircle2 className="h-[13px] w-[13px] text-[#059669]" />
                    Math Reconciled
                  </span>
                  <Link
                    href="/doc"
                    className="inline-flex items-center gap-[5px] rounded-full bg-[#111413] px-2.5 py-[5px] text-[11px] font-normal leading-[13px] text-white transition-all duration-200 hover:bg-[#1c211f] active:scale-[0.98]"
                  >
                    <Download className="h-3 w-3 text-[#10b981]" />
                    Export .XLSX
                  </Link>
                </div>
              </div>

              {/* Transaction Table */}
              <div
                className={`overflow-x-auto rounded-[12px] border border-[#e5eae7] transition-all duration-300 ${
                  isScanning
                    ? "opacity-55 scale-[0.995]"
                    : "opacity-100 scale-100"
                }`}
              >
                <table className="w-full min-w-[460px] border-collapse text-left">
                  <thead>
                    <tr className="h-[34px] bg-[#f6f8f7] text-[11px] font-normal text-[#7d8781]">
                      <th className="px-3.5 font-normal w-[92px]">DATE</th>
                      <th className="px-3 font-normal">DESCRIPTION</th>
                      <th className="px-3 font-normal w-[112px]">AMOUNT</th>
                      <th className="px-3.5 font-normal w-[112px]">BALANCE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {excelRows.map((row) => (
                      <tr
                        key={row.date + row.desc}
                        className={`h-[38px] border-t border-[#e5eae7] transition-colors duration-200 ${
                          row.highlighted
                            ? "bg-[#f4fbf7]"
                            : "bg-white hover:bg-[#f8fbf9]"
                        }`}
                      >
                        <td className="px-3.5 font-mono text-[11px] text-[#525b56] whitespace-nowrap">
                          {row.date}
                        </td>
                        <td className="px-3 text-[12px] font-medium text-[#111413] whitespace-nowrap">
                          {row.desc}
                        </td>
                        <td
                          className={`px-3 font-mono text-[12px] tabular-nums whitespace-nowrap ${
                            row.positive ? "text-[#059669]" : "text-[#111413]"
                          }`}
                        >
                          {row.amount}
                        </td>
                        <td className="px-3.5 font-mono text-[12px] tabular-nums text-[#525b56] whitespace-nowrap">
                          {row.balance}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Excel Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#7d8781]">
                  <span>Opening: $18,420.00</span>
                  <span>Closing: $24,895.50</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[".XLSX", ".CSV (UTF-8)", ".JSON"].map((fmt) => (
                    <span
                      key={fmt}
                      className="rounded-[6px] border border-[#e5eae7] bg-[#f6f8f7] px-2 py-[3px] font-mono text-[10px] font-medium leading-[13px] text-[#525b56] transition-colors duration-200 hover:border-[#10b981] hover:text-[#111413]"
                    >
                      {fmt}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
