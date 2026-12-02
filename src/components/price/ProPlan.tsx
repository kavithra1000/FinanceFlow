"use client";

import { FiCheckCircle, FiInfo } from "react-icons/fi";
import { Button } from "../ui/button";
import { useState } from "react";
import { useUser } from "@clerk/nextjs";

export const ProPlan = ({
  billing,
  checkoutEnabled,
}: {
  billing: "monthly" | "yearly";
  checkoutEnabled: boolean;
}) => {
  const [loading, setLoading] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const { user } = useUser();
  const price = billing === "monthly" ? "$9" : "$79";

  const isPro = user?.publicMetadata?.isPro === true;
  const customerPortalUrl = user?.publicMetadata?.customerPortalUrl as string | undefined;

  const handleUpgrade = async () => {
    if (!checkoutEnabled) return;
    if (!user) return alert("Please log in first");

    setLoading(true);

    try {
      const customerEmail = user.emailAddresses?.[0]?.emailAddress ?? undefined;
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ billing, customerEmail, userId: user.id }),
      });

      const data = await response.json();

      if (!response.ok || !data.checkoutUrl) {
        throw new Error(data?.error || "Unable to create checkout session");
      }

      window.location.href = data.checkoutUrl;
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Failed to start checkout. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="relative rounded-2xl p-8 text-left bg-linear-to-br from-primary to-primary/80 text-primary-foreground shadow-2xl">
      {/* Most Popular Badge */}
      <span className="absolute -top-3 right-6 bg-card text-primary border-2 border-ring text-xs font-semibold px-3 py-1 rounded-full">
        Most popular
      </span>

      {/* Plan Title */}
      <h3 className="text-xl font-semibold flex items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          Pro
          <FiInfo
            className="w-4 h-4 cursor-pointer hover:text-primary-foreground/75"
            onClick={() => setShowInfo(!showInfo)}
          />
        </span>
        {isPro && (
          <span className="bg-secondary text-secondary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full tracking-wider animate-pulse uppercase">
            Active Plan
          </span>
        )}
      </h3>

      {/* Tooltip / Modal */}
      {showInfo && (
        <div className="absolute top-10 left-24 w-64 p-4 bg-secondary text-secondary-foreground rounded-lg shadow-lg text-sm z-50">
          <p>
            Payments are processed securely via <strong>Lemon Squeezy</strong>. We never store your
            payment info.
          </p>
          <p className="mt-2">
            Upgrade or cancel anytime. Free plan available forever. Pro plan is for professionals &
            frequent use.
          </p>
          <p className="mt-2">
            Refunds follow Lemon Squeezy&apos;s policy. Contact us for any issues.
          </p>
          <button
            className="mt-2 text-primary font-semibold underline"
            onClick={() => setShowInfo(false)}
          >
            Close
          </button>
        </div>
      )}

      {/* Description */}
      <p className="mt-2 text-primary-foreground">For professionals & frequent use.</p>

      {/* Price */}
      <div className="mt-6 text-4xl font-semibold">
        {price}
        <span className="text-base font-normal text-primary-foreground">
          /{billing === "monthly" ? "month" : "year"}
        </span>
      </div>

      {/* Features */}
      <ul className="mt-8 space-y-3">
        {[
          "Unlimited conversions",
          "Large files supported",
          "High-accuracy extraction",
          "Priority processing",
        ].map((item) => (
          <li key={item} className="flex items-center gap-3">
            <FiCheckCircle className="text-primary-foreground w-5 h-5" />
            {item}
          </li>
        ))}
      </ul>

      {/* Upgrade Button */}
      {isPro ? (
        <Button
          disabled={!checkoutEnabled}
          onClick={() => {
            if (customerPortalUrl) {
              window.open(customerPortalUrl, "_blank");
            } else {
              alert(
                "Your portal link is not ready yet. Try again in a moment, or contact support.",
              );
            }
          }}
          className="mt-8 w-full font-semibold shadow-md bg-card text-accent-foreground hover:bg-accent cursor-pointer"
        >
          Manage Subscription
        </Button>
      ) : (
        <Button
          onClick={handleUpgrade}
          disabled={!checkoutEnabled || loading}
          className="mt-8 w-full font-semibold shadow-md bg-card text-accent-foreground hover:bg-accent cursor-pointer disabled:opacity-50"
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
