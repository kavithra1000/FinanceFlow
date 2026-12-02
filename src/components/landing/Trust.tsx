import React from "react";
import { Reveal } from "@/components/landing/MotionPrimitives";

const testimonials = [
  {
    quote:
      '"Batch-converts 10-page client PDFs into QuickBooks-ready CSVs in seconds with zero typos."',
    initials: "AM",
    name: "Alex Morgan, CPA",
    role: "Firm Bookkeeper",
    avatarBg: "bg-[#111413]",
  },
  {
    quote:
      '"Month-end Excel sheets without linking my business checking anywhere. Drop, verify, done."',
    initials: "SK",
    name: "Samantha Kim",
    role: "Small Business Owner",
    avatarBg: "bg-[#059669]",
  },
  {
    quote:
      '"Legacy paper scans used to break every parser. FinzFlow’s OCR catches rotated tables cleanly."',
    initials: "DR",
    name: "David Rivera",
    role: "Financial Auditor",
    avatarBg: "bg-[#064e3b]",
  },
];

const Trust = () => {
  return (
    <section
      id="testimonials"
      className="mx-auto mt-[72px] max-w-[1120px] px-4 sm:px-6 xl:px-0 scroll-mt-28"
    >
      {/* Testimonials Header */}
      <Reveal>
        <div className="mx-auto flex max-w-[620px] flex-col items-center gap-4 text-center">
          <span className="inline-flex h-[30px] items-center rounded-full border border-[#e5eae7] bg-[#f6f8f7] px-3.5 text-[11px] font-normal uppercase tracking-[1.1px] text-[#059669]">
            TRUSTED BY FINANCE TEAMS
          </span>
          <h2 className="text-[28px] sm:text-[34px] font-bold leading-[1.24] sm:leading-[42px] tracking-[-0.8px] text-[#111413]">
            Built for accountants, founders &amp; auditors
          </h2>
        </div>
      </Reveal>

      {/* Testimonial Grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {testimonials.map((t, idx) => (
          <Reveal key={t.name} delay={idx * 100} className="h-full">
            <div className="flex h-full flex-col justify-between gap-6 rounded-[22px] border border-[#e5eae7] bg-white p-7 shadow-[0_8px_24px_rgba(17,20,19,0.02)] transition-all duration-300 hover:-translate-y-1 hover:border-[#cbebd9] hover:shadow-[0_14px_32px_rgba(6,78,59,0.06)]">
              <p className="text-[15px] leading-[24px] text-[#525b56]">
                {t.quote}
              </p>
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white ${t.avatarBg}`}
                >
                  {t.initials}
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[13px] leading-[16px] text-[#111413]">
                    {t.name}
                  </span>
                  <span className="text-[12px] leading-[15px] text-[#7d8781]">
                    {t.role}
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default Trust;
