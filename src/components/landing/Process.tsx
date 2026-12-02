import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  UploadCloud,
} from "lucide-react";
import {
  AnimatedGaugeArc,
  CountUp,
  Reveal,
} from "@/components/landing/MotionPrimitives";

const metrics = [
  {
    target: 12480,
    decimals: 0,
    prefix: "",
    suffix: "+",
    label: "Statements converted",
    highlight: false,
  },
  {
    target: 99.3,
    decimals: 1,
    prefix: "",
    suffix: "%",
    label: "AI extraction accuracy",
    highlight: true,
  },
  {
    target: 30,
    decimals: 0,
    prefix: "~",
    suffix: " sec",
    label: "Average processing time",
    highlight: false,
  },
  {
    target: 50,
    decimals: 0,
    prefix: "",
    suffix: "+",
    label: "Global bank layouts",
    highlight: false,
  },
];

const Process = () => {
  return (
    <div className="mx-auto max-w-[1120px] px-4 sm:px-6 xl:px-0">
      {/* Metrics Strip */}
      <Reveal>
        <section className="mt-[72px] rounded-[20px] border border-[#e5eae7] bg-white px-6 py-7 sm:px-14 sm:py-8 shadow-[0_12px_32px_rgba(17,20,19,0.04)]">
          <div className="grid grid-cols-2 gap-y-6 gap-x-4 md:flex md:items-center md:justify-between">
            {metrics.map((m, idx) => (
              <React.Fragment key={m.label}>
                <div className="flex flex-col gap-2">
                  <p
                    className={`text-[28px] sm:text-[34px] font-bold leading-none tracking-[-0.8px] tabular-nums ${
                      m.highlight ? "text-[#059669]" : "text-[#111413]"
                    }`}
                  >
                    <CountUp
                      target={m.target}
                      decimals={m.decimals}
                      prefix={m.prefix}
                      suffix={m.suffix}
                    />
                  </p>
                  <p className="text-[13px] font-normal leading-[16px] text-[#7d8781]">
                    {m.label}
                  </p>
                </div>
                {idx < metrics.length - 1 && (
                  <div className="hidden md:block h-11 w-px bg-[#e5eae7]" />
                )}
              </React.Fragment>
            ))}
          </div>
        </section>
      </Reveal>

      {/* How It Works Section */}
      <section id="how-it-works" className="mt-[72px] scroll-mt-28">
        {/* Section Header */}
        <Reveal>
          <div className="mx-auto flex max-w-[640px] flex-col items-center gap-4 text-center">
            <span className="inline-flex h-[30px] items-center rounded-full border border-[#e5eae7] bg-[#f6f8f7] px-3.5 text-[11px] font-normal uppercase tracking-[1.1px] text-[#059669]">
              HOW IT WORKS
            </span>
            <h2 className="text-[30px] sm:text-[38px] font-bold leading-[1.2] sm:leading-[46px] tracking-[-0.9px] text-[#111413]">
              From PDF to clean Excel in 3 steps
            </h2>
            <p className="max-w-[480px] text-[15px] leading-[24px] text-[#525b56]">
              No templates or bank logins. Upload, verify, and export.
            </p>
          </div>
        </Reveal>

        {/* 3-Step Cards Grid */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Step 1 Card */}
          <Reveal delay={0} className="h-full">
            <div className="group flex h-full flex-col gap-6 rounded-[22px] border border-[#e5eae7] bg-[#f6f8f7] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#cbebd9] hover:shadow-[0_16px_36px_rgba(17,20,19,0.06)]">
              {/* Step 1 Visual */}
              <div className="flex h-[216px] flex-col justify-between rounded-[16px] border border-[#e5eae7] bg-white p-5">
                <div className="flex h-[126px] flex-col items-center justify-center gap-2.5 rounded-[12px] border-[1.5px] border-dashed border-[#10b981] bg-[#f8fbf9] p-4 transition-colors duration-300 group-hover:bg-[#f2fbf6]">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d1fae5] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
                    <UploadCloud className="h-[18px] w-[18px] text-[#059669]" />
                  </div>
                  <p className="text-[12px] font-normal text-[#111413]">
                    Drop bank PDFs here
                  </p>
                </div>
                <div className="flex h-[38px] items-center justify-between rounded-[10px] bg-[#f6f8f7] px-3 transition-colors duration-200 group-hover:bg-[#ecf7f1]">
                  <span className="inline-flex items-center gap-2 text-[11px] font-medium text-[#111413]">
                    <FileText className="h-3.5 w-3.5 text-[#059669]" />
                    WellsFargo_Q3.pdf
                  </span>
                  <span className="font-mono text-[10px] text-[#7d8781]">
                    1.8 MB
                  </span>
                </div>
              </div>

              {/* Step 1 Copy */}
              <div className="flex flex-col gap-2.5">
                <span className="font-mono text-[11px] text-[#059669]">
                  01 / UPLOAD
                </span>
                <h3 className="text-[19px] font-bold leading-[23px] tracking-[-0.3px] text-[#111413]">
                  Drop any PDF statement
                </h3>
                <p className="text-[14px] leading-[22px] text-[#525b56]">
                  Digital or scanned PDFs from 50+ banks — zero credentials
                  needed.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Step 2 Card */}
          <Reveal delay={110} className="h-full">
            <div className="group flex h-full flex-col gap-6 rounded-[22px] border border-[#e5eae7] bg-[#f6f8f7] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#cbebd9] hover:shadow-[0_16px_36px_rgba(17,20,19,0.06)]">
              {/* Step 2 Visual */}
              <div className="flex h-[216px] flex-col justify-between rounded-[16px] border border-[#e5eae7] bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-normal text-[#111413]">
                    AI Extraction
                  </span>
                  <span className="rounded-full bg-[#d1fae5] px-[9px] py-1 font-mono text-[10px] text-[#064e3b]">
                    99.3% MATCH
                  </span>
                </div>

                {/* Semi-Circular Gauge */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className="relative h-[64px] w-[120px]">
                    <AnimatedGaugeArc />
                    <span className="absolute inset-x-0 bottom-0 text-center text-[20px] font-bold leading-none text-[#111413] tabular-nums">
                      <CountUp target={99.3} decimals={1} suffix="%" />
                    </span>
                  </div>
                  <span className="text-[11px] text-[#7d8781]">
                    OCR + JSON Schema
                  </span>
                </div>

                <div className="flex h-[38px] items-center justify-center gap-1.5 rounded-[10px] bg-[#ecf7f1] px-3">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                  <span className="text-[11px] font-medium text-[#064e3b]">
                    Balances reconciled
                  </span>
                </div>
              </div>

              {/* Step 2 Copy */}
              <div className="flex flex-col gap-2.5">
                <span className="font-mono text-[11px] text-[#059669]">
                  02 / EXTRACT
                </span>
                <h3 className="text-[19px] font-bold leading-[23px] tracking-[-0.3px] text-[#111413]">
                  AI parses &amp; checks math
                </h3>
                <p className="text-[14px] leading-[22px] text-[#525b56]">
                  Extracts dates, descriptions, and verifies opening-to-closing
                  totals.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Step 3 Card */}
          <Reveal delay={220} className="h-full">
            <div className="group flex h-full flex-col gap-6 rounded-[22px] border border-[#e5eae7] bg-[#f6f8f7] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#cbebd9] hover:shadow-[0_16px_36px_rgba(17,20,19,0.06)]">
              {/* Step 3 Visual */}
              <div className="flex h-[216px] flex-col justify-between rounded-[16px] border border-[#e5eae7] bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-normal text-[#111413]">
                    Ready to Export
                  </span>
                  <span className="font-mono text-[11px] text-[#059669]">
                    2.4s
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex h-[34px] items-center justify-between rounded-[9px] bg-[#f4fbf7] px-3 transition-transform duration-200 group-hover:translate-x-0.5">
                    <span className="text-[11px] font-medium text-[#111413]">
                      Stripe Payout
                    </span>
                    <span className="font-mono text-[11px] text-[#059669]">
                      +$4,850.00
                    </span>
                  </div>
                  <div className="flex h-[34px] items-center justify-between rounded-[9px] bg-[#f6f8f7] px-3 transition-transform duration-200 group-hover:translate-x-0.5">
                    <span className="text-[11px] font-medium text-[#111413]">
                      AWS Cloud
                    </span>
                    <span className="font-mono text-[11px] font-medium text-[#111413]">
                      -$412.80
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="flex h-9 items-center justify-center gap-1.5 rounded-[9px] bg-[#111413] text-[11px] text-white transition-transform duration-200 group-hover:scale-[1.03]">
                    <FileSpreadsheet className="h-3 w-3 text-[#10b981]" />
                    <span>.XLSX</span>
                  </div>
                  <div className="flex h-9 items-center justify-center rounded-[9px] border border-[#e5eae7] bg-[#f6f8f7] text-[11px] text-[#111413] transition-colors duration-200 group-hover:border-[#cbebd9]">
                    .CSV
                  </div>
                  <div className="flex h-9 items-center justify-center rounded-[9px] border border-[#e5eae7] bg-[#f6f8f7] text-[11px] text-[#111413] transition-colors duration-200 group-hover:border-[#cbebd9]">
                    .JSON
                  </div>
                </div>
              </div>

              {/* Step 3 Copy */}
              <div className="flex flex-col gap-2.5">
                <span className="font-mono text-[11px] text-[#059669]">
                  03 / EXPORT
                </span>
                <h3 className="text-[19px] font-bold leading-[23px] tracking-[-0.3px] text-[#111413]">
                  1-click Excel &amp; CSV
                </h3>
                <p className="text-[14px] leading-[22px] text-[#525b56]">
                  Edit cells inline, then download styled Excel or UTF-8 CSV.
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Soft Mint CTA Strip */}
        <Reveal delay={120}>
          <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 rounded-[20px] border border-[#cbebd9] bg-[#ecf7f1] px-6 sm:px-8 py-6 sm:py-[26px]">
            <div className="flex flex-col gap-1.5">
              <h3 className="text-[18px] sm:text-[19px] font-bold leading-[24px] tracking-[-0.3px] text-[#111413]">
                Turn hours of manual typing into a 30-second workflow
              </h3>
              <p className="text-[14px] text-[#525b56]">
                1 free conversion daily — no credit card required.
              </p>
            </div>
            <Link
              href="/doc"
              className="group inline-flex h-[46px] shrink-0 items-center gap-2 rounded-full border border-[#cbebd9] bg-white px-6 text-[14px] font-normal text-[#111413] shadow-[0_4px_12px_rgba(6,78,59,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10b981] hover:bg-[#f8fbf9] hover:shadow-[0_8px_18px_rgba(6,78,59,0.1)]"
            >
              <span>Try Free Converter</span>
              <ArrowRight className="h-[15px] w-[15px] text-[#059669] transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
};

export default Process;
