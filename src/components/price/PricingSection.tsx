"use client";

import React, { useState } from "react";
import { FreePlan } from "./FreePlan";
import { ProPlan } from "./ProPlan";
import { ThemeSelect } from "@/components/theme-provider";

const PricingSection = ({ checkoutEnabled = false }: { checkoutEnabled?: boolean }) => {
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <section className="relative min-h-screen flex flex-col items-center px-5 py-22 overflow-hidden">
      {/* ── Grid texture (matches site pattern) ─────────────────────────────── */}
      <div
        className="absolute inset-0 -z-10 opacity-[0.35]"
        style={{
          backgroundImage: `
            linear-gradient(to right, var(--border) 1px, transparent 1px),
            linear-gradient(to bottom, var(--border) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* ── Ambient glow blobs ───────────────────────────────────────────────── */}
      <div className="absolute top-[-8%] left-[-8%] w-[38%] h-[38%] bg-chart-2/15 blur-[130px] rounded-full -z-10" />
      <div className="absolute bottom-[5%] right-[-5%] w-[30%] h-[30%] bg-chart-4/15 blur-[100px] rounded-full -z-10" />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="text-center mb-14 max-w-2xl mx-auto w-full">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-accent px-4 py-1.5 text-xs font-semibold text-accent-foreground mb-6">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-chart-2 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-chart-2" />
          </span>
          No hidden fees, ever
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight tracking-tight">
          Simple,{" "}
          <span className="relative inline-block">
            <span className="relative z-10 bg-gradient-to-r from-primary via-primary/85 to-muted-foreground bg-clip-text text-transparent">
              transparent
            </span>
            <svg
              className="absolute -bottom-1 left-0 w-full"
              height="8"
              viewBox="0 0 200 8"
              preserveAspectRatio="none"
            >
              <path
                d="M0,6 C50,0 150,0 200,6"
                className="stroke-primary"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
              />
            </svg>
          </span>{" "}
          pricing
        </h1>
        <p className="mt-4 text-md sm:text-lg text-muted-foreground">
          Start free. Upgrade only if you need more power.
        </p>
      </div>

      <div className="mb-4 flex w-full max-w-5xl justify-end">
        <ThemeSelect />
      </div>

      {/* ── Billing Toggle ──────────────────────────────────────────────────── */}
      <div className="flex justify-center gap-2 bg-card/90 backdrop-blur-sm shadow-md border border-border p-1 rounded-full w-fit mx-auto mb-12">
        <button
          onClick={() => setBilling("monthly")}
          className={`px-5 py-2 rounded-full text-sm font-medium cursor-pointer transition-all duration-200 ${
            billing === "monthly"
              ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-md shadow-foreground/10"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Monthly
        </button>
        <button
          onClick={() => setBilling("yearly")}
          className={`px-5 py-2 rounded-full text-sm font-medium cursor-pointer transition-all duration-200 ${
            billing === "yearly"
              ? "bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-md shadow-foreground/10"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Yearly{" "}
          <span className={billing === "yearly" ? "text-primary-foreground" : "text-primary"}>
            (Save 20%)
          </span>
        </button>
      </div>

      {/* ── Pricing Cards ───────────────────────────────────────────────────── */}
      <div className="w-full max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
        <FreePlan />
        <ProPlan billing={billing} checkoutEnabled={checkoutEnabled} />
      </div>
    </section>
  );
};

export default PricingSection;
