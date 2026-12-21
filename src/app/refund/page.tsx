import type { Metadata } from "next";
import Link from "next/link";
import DocPageLayout from "@/components/shared/DocPageLayout";
import { RotateCcw } from "lucide-react";

export const metadata: Metadata = {
  title: "Refund Policy – FinzFlow",
  description:
    "FinzFlow refund and subscription cancellation terms. Request a refund within 14 days via support@finzflow.com.",
};

const toc = [
  { id: "overview", label: "1. Overview" },
  { id: "eligibility", label: "2. 14-Day Refund Window" },
  { id: "cancellation", label: "3. Cancelling a Subscription" },
  { id: "how-to-request", label: "4. How to Request a Refund" },
];

export default function RefundPage() {
  return (
    <DocPageLayout
      title="Refund"
      highlight="Policy"
      badge="Clear & Fair"
      description="How refunds and subscription cancellations work for FinzFlow paid plans."
      lastUpdated="December 2026"
      toc={toc}
      fileLabel="refund_policy.tsx"
    >
      <section id="overview" className="scroll-mt-28 space-y-3">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-bold shrink-0">
            1
          </span>
          Overview
        </h2>
        <p>
          FinzFlow offers a free allowance so you can test PDF bank statement conversion before
          upgrading. This policy explains how refunds and cancellations are handled for paid
          subscriptions operated by FinzFlow.
        </p>
        <div className="flex items-start gap-3 p-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 text-emerald-800 text-sm">
          <RotateCcw className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <p>
            <strong>14-Day Refund Window:</strong> If you are not satisfied with your paid plan, you
            can request a full refund within 14 days of your initial purchase or renewal.
          </p>
        </div>
      </section>

      <section id="eligibility" className="scroll-mt-28 space-y-3">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-bold shrink-0">
            2
          </span>
          14-Day Refund Window
        </h2>
        <ul className="space-y-2 pl-5 list-disc">
          <li>
            Full refunds are available within <strong>14 calendar days</strong> of the charge date.
          </li>
          <li>
            Approved refunds are returned to your original payment method. Processing times depend
            on your card issuer or bank (typically 5–10 business days).
          </li>
          <li>
            Requests made after 14 days may still be considered for duplicate charges, billing
            errors, or prolonged service outages.
          </li>
        </ul>
      </section>

      <section id="cancellation" className="scroll-mt-28 space-y-3">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-bold shrink-0">
            3
          </span>
          Cancelling a Subscription
        </h2>
        <p>
          You can cancel your subscription at any time before your next billing date. When you
          cancel, you keep access to paid features until the end of your current billing period and
          you will not be charged again.
        </p>
      </section>

      <section id="how-to-request" className="scroll-mt-28 space-y-3">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 text-xs font-bold shrink-0">
            4
          </span>
          How to Request a Refund
        </h2>
        <p>
          Email{" "}
          <a
            href="mailto:support@finzflow.com"
            className="text-emerald-600 font-semibold hover:underline"
          >
            support@finzflow.com
          </a>{" "}
          or reach out via our{" "}
          <Link href="/contact" className="text-emerald-600 font-semibold hover:underline">
            Contact page
          </Link>{" "}
          with your account email and receipt/transaction reference.
        </p>
      </section>
    </DocPageLayout>
  );
}
