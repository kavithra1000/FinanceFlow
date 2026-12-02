import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/landing/MotionPrimitives";

const FinalCTA = () => {
  return (
    <section className="mx-auto mt-[72px] max-w-[1120px] px-4 sm:px-6 xl:px-0">
      <Reveal>
        <div className="relative overflow-hidden rounded-[24px] bg-[#111413] p-8 sm:p-14 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          {/* Green Decorative Circle (CTA Glow) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-[60px] -top-[80px] h-[420px] w-[420px] rounded-full bg-[#10b981]/[0.16] animate-cta-breathe"
          />

          {/* CTA Copy */}
          <div className="relative z-10 flex max-w-[669px] flex-col gap-4">
            <h2 className="text-[28px] sm:text-[32px] font-bold leading-[1.25] sm:leading-[40px] tracking-[-0.7px] text-white">
              Stop transcribing bank statements by hand
            </h2>
            <p className="max-w-[500px] text-[15px] leading-[24px] text-[#b4c0ba]">
              Start with 1 free conversion daily — or go Pro ($9/mo) for
              unlimited statements and batch exports.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="relative z-10 flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              href="/doc"
              className="group inline-flex h-[50px] items-center gap-2 rounded-full bg-[#10b981] px-[26px] text-[14px] font-normal text-[#111413] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#34d399]"
            >
              <span>Convert PDF Free</span>
              <ArrowRight className="h-4 w-4 text-[#111413] transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/price"
              className="inline-flex h-[50px] items-center justify-center rounded-full border border-[#2f3834] bg-[#1c211f] px-6 text-[14px] font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#252c29]"
            >
              View Pricing
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
};

export default FinalCTA;
