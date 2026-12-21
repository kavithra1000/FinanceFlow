"use client";

import Link from "next/link";
import { FiCheckCircle, FiInfo } from "react-icons/fi";
import { Button } from "../ui/button";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";

export const ProPlan = ({
  billing,
  checkoutEnabled,
  checkoutSuccess = false,
}: {
  billing: "monthly" | "yearly";
  checkoutEnabled: boolean;
  checkoutSuccess?: boolean;
}) => {
  const [loading, setLoading] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [error, setError] = useState("");
  const [subscriptionActive, setSubscriptionActive] = useState(false);
  const { isSignedIn } = useUser();
  const price = billing === "monthly" ? "$9" : "$79";
  const isPro = Boolean(isSignedIn && subscriptionActive);

  useEffect(() => {
    if (!isSignedIn) return;

    let cancelled = false;
    fetch("/api/billing/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { isPro?: boolean } | null) => {
        if (cancelled || !data) return;
        setSubscriptionActive(data.isPro === true);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isSignedIn]);

  const handleUpgrade = async () => {
    if (!checkoutEnabled) return;
    if (!isSignedIn) {
      setError("Please sign in first to upgrade to Pro.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ billing }),
      });

      const data = (await response.json().catch(() => null)) as {
        checkoutUrl?: string | null;
        error?: string;
      } | null;

      if (!response.ok || !data?.checkoutUrl) {
        throw new Error(data?.error || "Unable to start checkout.");
      }

      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to start checkout.");
      setLoading(false);
    }
  };

  const handleManagePortal = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/billing/portal", { method: "POST" });
      const data = (await response.json().catch(() => null)) as {
        url?: string;
        error?: string;
      } | null;

      if (!response.ok || !data?.url) {
        throw new Error(data?.error || "Your portal link is not ready yet.");
      }
      window.open(data.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to open billing portal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative rounded-2xl p-8 text-left bg-gradient-to-br from-[#047857] to-[#10b981] text-white shadow-2xl shadow-emerald-950/15">
      {/* Most Popular Badge */}
      <span className="absolute -top-3 right-6 bg-white text-[#047857] border-2 border-emerald-200 text-xs font-semibold px-3 py-1 rounded-full">
        Most popular
      </span>

      {/* Plan Title */}
      <h3 className="text-xl font-semibold flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          Pro
          <FiInfo
            className="w-4 h-4 cursor-pointer hover:text-emerald-100"
            onClick={() => setShowInfo(!showInfo)}
          />
        </span>
        {isPro && (
          <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider animate-pulse uppercase">
            Active Plan
          </span>
        )}
      </h3>

      {/* Tooltip / Modal */}
      {showInfo && (
        <div className="absolute top-10 left-24 w-64 p-4 bg-white text-slate-700 border border-[#e5eae7] rounded-xl shadow-lg text-sm z-50">
          <p>
            Payments are processed securely via <strong>Paddle</strong>. We never store your payment
            info.
          </p>
          <p className="mt-2">
            Upgrade or cancel anytime. Refunds follow our{" "}
            <Link href="/refund" className="text-[#047857] font-semibold underline">
              14-day Refund Policy
            </Link>
            .
          </p>
          <button
            className="mt-2 text-[#047857] font-semibold underline"
            onClick={() => setShowInfo(false)}
          >
            Close
          </button>
        </div>
      )}

      {/* Description */}
      <p className="mt-2 text-emerald-50">For professionals & frequent use.</p>

      {/* Price */}
      <div className="mt-6 text-4xl font-semibold">
        {price}
        <span className="text-base font-normal text-emerald-100">
          /{billing === "monthly" ? "month" : "year"}
        </span>
      </div>

      {/* Features */}
      <ul className="mt-8 space-y-3">
        {[
          "100 PDF conversions / month",
          "Batch up to 10 PDFs at once",
          "Excel, CSV & JSON exports",
          "Priority email support",
        ].map((item) => (
          <li key={item} className="flex items-center gap-3">
            <FiCheckCircle className="text-emerald-100 w-5 h-5" />
            {item}
          </li>
        ))}
      </ul>

      {checkoutSuccess && !isPro && (
        <p className="mt-4 rounded-lg bg-white/15 px-3 py-2 text-xs text-emerald-50">
          Payment received. Confirming your plan…
        </p>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-950/40 px-3 py-2 text-xs text-red-100">
          {error}
        </p>
      )}

      {/* Upgrade / Manage Button */}
      {isPro ? (
        <Button
          disabled={!checkoutEnabled || loading}
          onClick={handleManagePortal}
          className="mt-8 w-full font-semibold shadow-md bg-white text-[#047857] hover:bg-emerald-50 cursor-pointer"
        >
          {loading ? "Opening portal..." : "Manage Subscription"}
        </Button>
      ) : (
        <Button
          onClick={handleUpgrade}
          disabled={!checkoutEnabled || loading}
          className="mt-8 w-full font-semibold shadow-md bg-white text-[#047857] hover:bg-emerald-50 cursor-pointer disabled:opacity-70"
        >
          {!checkoutEnabled
            ? "Checkout unavailable"
            : loading
              ? "Redirecting..."
              : "Upgrade to Pro"}
        </Button>
      )}
    </div>
  );
};
