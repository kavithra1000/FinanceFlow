"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  Lock,
  Plus,
  ScanText,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { AnimatedBar, Reveal } from "@/components/landing/MotionPrimitives";

const initialReviewRows = [
  {
    date: "10/28",
    desc: "Stripe Payout #4092",
    amount: "+$4,850.00",
    positive: true,
  },
  {
    date: "10/27",
    desc: "AWS Cloud Services",
    amount: "-$412.80",
    positive: false,
  },
  {
    date: "10/25",
    desc: "Gusto Payroll ACH",
    amount: "-$3,240.00",
    positive: false,
  },
];

const Features = () => {
  const [selectedRow, setSelectedRow] = useState(0);

  return (
    <section
      id="features"
      className="mx-auto mt-[72px] max-w-[1120px] px-4 sm:px-6 xl:px-0 scroll-mt-28"
    >
      {/* Section Header */}
      <Reveal>
        <div className="mx-auto flex max-w-[640px] flex-col items-center gap-4 text-center">
          <span className="inline-flex h-[30px] items-center rounded-full border border-[#e5eae7] bg-[#f6f8f7] px-3.5 text-[11px] font-normal uppercase tracking-[1.1px] text-[#059669]">
            BUILT FOR ACCURACY
          </span>
          <h2 className="text-[30px] sm:text-[38px] font-bold leading-[1.2] sm:leading-[46px] tracking-[-0.9px] text-[#111413]">
            Handles messy scans, multi-line rows &amp; reconciliation
          </h2>
        </div>
      </Reveal>

      {/* Split Feature A */}
      <Reveal delay={60}>
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-[1fr_450px] items-center gap-8 lg:gap-14 rounded-[24px] border border-[#e5eae7] bg-[#f6f8f7] p-6 sm:p-11">
          {/* Left Copy */}
          <div className="flex flex-col items-start gap-6">
            <div className="flex flex-col items-start gap-3.5">
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#d1fae5] px-3 text-[11px] uppercase tracking-[0.6px] text-[#064e3b]">
                <ScanText className="h-[13px] w-[13px] text-[#064e3b]" />
                MULTIMODAL AI &amp; OCR
              </span>
              <h3 className="text-[24px] sm:text-[28px] font-bold leading-[1.28] sm:leading-[36px] tracking-[-0.6px] text-[#111413]">
                Reads scanned &amp; multi-bank PDFs
              </h3>
            </div>

            <ul className="flex flex-col gap-4">
              {[
                "Extracts image-only and rotated paper scans",
                "Merges split-line descriptions automatically",
                "Supports 50+ global bank formats",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-[14px] text-[#525b56]"
                >
                  <CheckCircle2 className="h-[17px] w-[17px] shrink-0 text-[#059669]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/doc"
              className="group inline-flex items-center gap-2 text-[14px] font-normal text-[#059669] hover:text-[#064e3b] transition-colors"
            >
              <span>Start converting statements</span>
              <ArrowRight className="h-[15px] w-[15px] transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Right UI Mockup */}
          <div className="flex flex-col gap-[18px] rounded-[18px] border border-[#e5eae7] bg-white p-6 shadow-[0_12px_28px_rgba(17,20,19,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(17,20,19,0.07)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-normal text-[#111413]">
                Statement Metadata
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#d1fae5] px-2.5 py-1 font-mono text-[10px] text-[#064e3b]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#059669] animate-pulse" />
                SCHEMA VALID
              </span>
            </div>

            <div className="flex flex-col gap-3 rounded-[12px] bg-[#f6f8f7] p-[18px]">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#7d8781]">Bank</span>
                <span className="text-[#111413]">Mercury Business</span>
              </div>
              <div className="h-px bg-[#e5eae7]" />
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#7d8781]">Account</span>
                <span className="font-mono text-[#111413]">•••• 9014</span>
              </div>
              <div className="h-px bg-[#e5eae7]" />
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#7d8781]">Period</span>
                <span className="font-mono text-[#111413]">
                  Oct 01 – Oct 31, 2026
                </span>
              </div>
              <div className="h-px bg-[#e5eae7]" />
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[#7d8781]">Currency</span>
                <span className="font-mono text-[#059669]">USD ($)</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1.5">
              {["Chase", "Mercury", "BofA", "Wells Fargo"].map((bank) => (
                <span
                  key={bank}
                  className="rounded-[8px] border border-[#e5eae7] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#525b56] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10b981] hover:text-[#111413]"
                >
                  {bank}
                </span>
              ))}
              <span className="rounded-[8px] border border-[#e5eae7] bg-[#ecf7f1] px-2.5 py-1.5 text-[11px] font-medium text-[#064e3b]">
                +46 more
              </span>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Split Feature B */}
      <Reveal delay={60}>
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-[460px_1fr] items-center gap-8 lg:gap-14 rounded-[24px] border border-[#e5eae7] bg-[#f6f8f7] p-6 sm:p-11">
          {/* Left UI Mockup */}
          <div className="order-2 lg:order-1 flex flex-col gap-4 rounded-[18px] border border-[#e5eae7] bg-white p-6 shadow-[0_12px_28px_rgba(17,20,19,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(17,20,19,0.07)]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-[13px] font-normal text-[#111413]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#059669]" />
                Review Grid
              </span>
              <Link
                href="/doc"
                className="inline-flex items-center gap-[5px] rounded-[8px] border border-[#e5eae7] bg-[#f6f8f7] px-2.5 py-[5px] text-[11px] font-medium text-[#111413] hover:border-[#10b981] transition-colors"
              >
                <Plus className="h-3 w-3 text-[#111413]" />
                Add Row
              </Link>
            </div>

            <div className="flex flex-col gap-2.5">
              {initialReviewRows.map((row, idx) => {
                const active = selectedRow === idx;
                return (
                  <button
                    key={row.date + row.desc}
                    type="button"
                    onClick={() => setSelectedRow(idx)}
                    className={`flex h-[42px] w-full items-center gap-3 rounded-[10px] px-3.5 text-left transition-all duration-200 cursor-pointer ${
                      active
                        ? "border-[1.5px] border-[#10b981] bg-[#f4fbf7] shadow-[0_4px_12px_rgba(16,185,129,0.08)]"
                        : "border-[1.5px] border-transparent bg-[#f6f8f7] hover:border-[#d2e4da]"
                    }`}
                  >
                    <span className="w-11 shrink-0 font-mono text-[11px] text-[#525b56]">
                      {row.date}
                    </span>
                    <span
                      className={`flex-1 truncate text-[12px] text-[#111413] ${
                        active ? "font-medium" : "font-normal"
                      }`}
                    >
                      {row.desc}
                    </span>
                    <span
                      className={`shrink-0 font-mono text-[12px] tabular-nums ${
                        row.positive ? "text-[#059669]" : "text-[#111413]"
                      }`}
                    >
                      {row.amount}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex h-[42px] items-center justify-between rounded-[10px] bg-[#111413] px-3.5">
              <span className="inline-flex items-center gap-2 text-[12px] font-medium text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#10b981]" />
                Reconciled Balance
              </span>
              <span className="font-mono text-[12px] text-[#10b981]">
                $0.00 variance
              </span>
            </div>
          </div>

          {/* Right Copy */}
          <div className="order-1 lg:order-2 flex flex-col items-start gap-6">
            <div className="flex flex-col items-start gap-3.5">
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-[#d1fae5] px-3 text-[11px] uppercase tracking-[0.6px] text-[#064e3b]">
                <FileCheck2 className="h-[13px] w-[13px] text-[#064e3b]" />
                REVIEW &amp; RECONCILE
              </span>
              <h3 className="text-[24px] sm:text-[28px] font-bold leading-[1.28] sm:leading-[36px] tracking-[-0.6px] text-[#111413]">
                Edit inline &amp; verify math before export
              </h3>
            </div>

            <ul className="flex flex-col gap-4">
              {[
                "Edit any date, description, or amount inline",
                "Auto-checks Opening + Credits − Debits",
                "Export styled .XLSX, UTF-8 .CSV, or .JSON",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-[14px] text-[#525b56]"
                >
                  <CheckCircle2 className="h-[17px] w-[17px] shrink-0 text-[#059669]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/doc"
              className="group inline-flex items-center gap-2 text-[14px] font-normal text-[#059669] hover:text-[#064e3b] transition-colors"
            >
              <span>Explore export formats</span>
              <ArrowRight className="h-[15px] w-[15px] transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </Reveal>

      {/* Dual Highlight Cards */}
      <div className="mt-7 grid grid-cols-1 lg:grid-cols-2 gap-7 pt-2">
        {/* ROI Highlight Card */}
        <Reveal delay={0} className="h-full">
          <div className="flex h-full flex-col justify-between gap-8 rounded-[24px] bg-[#111413] p-7 sm:p-10 text-white transition-transform duration-300 hover:-translate-y-1">
            <div className="flex flex-col items-start gap-4">
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#2d3531] bg-[#1c211f] px-3 text-[11px] uppercase tracking-[0.6px] text-[#10b981]">
                <Clock className="h-[13px] w-[13px] text-[#10b981]" />
                90%+ TIME SAVED
              </span>
              <h3 className="text-[24px] sm:text-[26px] font-bold leading-[34px] tracking-[-0.5px] text-white">
                2–4 hours down to 30 seconds
              </h3>
              <p className="text-[14px] leading-[22px] text-[#a7b1ac]">
                Skip manual PDF transcription every month-end and tax season.
              </p>
            </div>

            <div className="flex flex-col gap-[18px] rounded-[16px] border border-[#29312d] bg-[#1c211f] p-[22px]">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-[#a7b1ac]">Manual Entry</span>
                  <span className="font-mono text-[#d4dcd8]">2–4 hours</span>
                </div>
                <AnimatedBar
                  targetWidth="24%"
                  className="bg-[#525b56]"
                  delay={100}
                />
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-white">FinzFlow AI</span>
                  <span className="font-mono text-[#10b981]">~30 seconds</span>
                </div>
                <AnimatedBar
                  targetWidth="9%"
                  className="bg-[#10b981]"
                  delay={260}
                />
              </div>
            </div>

            <div>
              <Link
                href="/doc"
                className="group inline-flex h-[46px] items-center gap-2 rounded-full bg-white px-6 text-[14px] font-normal text-[#111413] transition-colors hover:bg-[#ecf7f1]"
              >
                <span>Start Saving Time</span>
                <ArrowRight className="h-[15px] w-[15px] text-[#111413] transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Security Highlight Card */}
        <Reveal delay={120} className="h-full">
          <div className="flex h-full flex-col justify-between gap-8 rounded-[24px] bg-[#064e3b] p-7 sm:p-10 text-white transition-transform duration-300 hover:-translate-y-1">
            <div className="flex flex-col items-start gap-4">
              <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-[#188467] bg-[#0a664d] px-3 text-[11px] uppercase tracking-[0.6px] text-[#a7f3d0]">
                <ShieldCheck className="h-[13px] w-[13px] text-[#a7f3d0]" />
                PRIVACY-FIRST ARCHITECTURE
              </span>
              <h3 className="text-[24px] sm:text-[26px] font-bold leading-[34px] tracking-[-0.5px] text-white">
                Zero logins. Zero file storage.
              </h3>
              <p className="text-[14px] leading-[22px] text-[#c6eae0]">
                Processed in memory over TLS 1.3 and cleared after your session.
              </p>
            </div>

            <div className="flex flex-col gap-3.5 rounded-[16px] border border-[#0f7358] bg-[#053e2f] p-[22px]">
              <div className="flex items-center gap-3 text-[13px] font-medium text-white">
                <Lock className="h-[15px] w-[15px] shrink-0 text-[#10b981]" />
                <span>TLS 1.3 encrypted transfer</span>
              </div>
              <div className="h-px bg-[#0e634c]" />
              <div className="flex items-center gap-3 text-[13px] font-medium text-white">
                <Shield className="h-[15px] w-[15px] shrink-0 text-[#10b981]" />
                <span>No bank passwords required</span>
              </div>
              <div className="h-px bg-[#0e634c]" />
              <div className="flex items-center gap-3 text-[13px] font-medium text-white">
                <CheckCircle2 className="h-[15px] w-[15px] shrink-0 text-[#10b981]" />
                <span>Auto-deleted post-session</span>
              </div>
            </div>

            <div>
              <Link
                href="/security"
                className="group inline-flex h-[46px] items-center gap-2 rounded-full bg-[#10b981] px-6 text-[14px] font-normal text-[#111413] transition-colors hover:bg-[#34d399]"
              >
                <span>Read Security Standards</span>
                <ArrowRight className="h-[15px] w-[15px] text-[#111413] transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default Features;
