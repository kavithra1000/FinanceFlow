"use client";

import React from "react";
import Link from "next/link";
import { FileSpreadsheet } from "lucide-react";

const footerColumns = [
  {
    title: "PRODUCT",
    links: [
      { name: "PDF Converter", href: "/doc" },
      { name: "Live Demo", href: "/#demo" },
      { name: "Pricing", href: "/price" },
      { name: "Supported Banks", href: "/#features" },
    ],
  },
  {
    title: "SOLUTIONS",
    links: [
      { name: "Accountants & CPAs", href: "/#testimonials" },
      { name: "Small Businesses", href: "/#testimonials" },
      { name: "Financial Auditors", href: "/#testimonials" },
    ],
  },
  {
    title: "COMPANY",
    links: [
      { name: "Contact & Support", href: "/contact" },
      { name: "Request Bank Format", href: "/contact" },
      { name: "Sign In", href: "/sign-in" },
    ],
  },
  {
    title: "LEGAL",
    links: [
      { name: "Privacy Policy", href: "/privacy" },
      { name: "Terms of Service", href: "/terms" },
      { name: "Security Standards", href: "/security" },
      { name: "Cookie Policy", href: "/cookies" },
    ],
  },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-[72px] w-full border-t border-[#e5eae7] bg-white py-14">
      <div className="mx-auto max-w-[1120px] px-4 sm:px-6 xl:px-0">
        {/* Footer Top */}
        <div className="flex flex-col lg:flex-row justify-between gap-12">
          {/* Brand Column */}
          <div className="flex max-w-[280px] flex-col gap-3.5 shrink-0">
            <Link href="/" className="inline-flex items-center gap-2.5 w-fit">
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-[#111413]">
                <FileSpreadsheet className="h-4 w-4 text-[#10b981]" />
              </span>
              <span className="text-[16px] font-bold tracking-tight text-[#111413]">
                FinzFlow
              </span>
            </Link>
            <p className="text-[13px] leading-[21px] text-[#525b56]">
              AI bank statement converter built for accountants, small
              businesses, and finance teams.
            </p>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 lg:flex-1 lg:max-w-[780px] lg:justify-between">
            {footerColumns.map((col) => (
              <div key={col.title} className="flex flex-col gap-3">
                <h4 className="text-[12px] font-normal tracking-[0.5px] text-[#111413]">
                  {col.title}
                </h4>
                <ul className="flex flex-col gap-3">
                  {col.links.map((link) => (
                    <li key={link.name}>
                      <Link
                        href={link.href}
                        className="text-[13px] leading-[16px] text-[#525b56] hover:text-[#059669] transition-colors"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-[#e5eae7] pt-6">
          <p className="text-[12px] text-[#7d8781]">
            © {currentYear} FinzFlow. All rights reserved.
          </p>
          <div className="inline-flex items-center gap-1.5 text-[12px] text-[#525b56]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10b981]" />
            <span>TLS 1.3 Encrypted • Zero Document Storage</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
