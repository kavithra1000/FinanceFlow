"use client";

import React, { useEffect, useRef, useState } from "react";

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: "sm" | "md";
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  y = "md",
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenOffset = y === "sm" ? "translate-y-3" : "translate-y-5";

  return (
    <div
      ref={ref}
      style={delay > 0 ? { transitionDelay: `${delay}ms` } : undefined}
      className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none ${
        visible ? "opacity-100 translate-y-0" : `opacity-0 ${hiddenOffset}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface CountUpProps {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}

export function CountUp({
  target,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1100,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(() =>
    formatValue(target, decimals, prefix, suffix),
  );
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      return;
    }

    let rafId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            hasAnimatedRef.current = true;
            observer.unobserve(entry.target);

            const start = performance.now();
            const tick = (now: number) => {
              const progress = Math.min((now - start) / duration, 1);
              const eased = 1 - Math.pow(1 - progress, 3);
              const current = target * eased;
              setDisplay(formatValue(current, decimals, prefix, suffix));
              if (progress < 1) {
                rafId = requestAnimationFrame(tick);
              } else {
                setDisplay(formatValue(target, decimals, prefix, suffix));
              }
            };
            rafId = requestAnimationFrame(tick);
          }
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, decimals, prefix, suffix, duration]);

  return <span ref={ref}>{display}</span>;
}

function formatValue(
  value: number,
  decimals: number,
  prefix: string,
  suffix: string,
) {
  const formatted =
    decimals > 0
      ? value.toFixed(decimals)
      : Math.round(value).toLocaleString("en-US");
  return `${prefix}${formatted}${suffix}`;
}

interface AnimatedBarProps {
  targetWidth: string;
  className?: string;
  delay?: number;
}

export function AnimatedBar({
  targetWidth,
  className = "",
  delay = 150,
}: AnimatedBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setFilled(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setFilled(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="h-2 w-full overflow-hidden rounded-full bg-[#2b332f]">
      <div
        style={{
          width: filled ? targetWidth : "0%",
          transitionDelay: `${delay}ms`,
        }}
        className={`h-full rounded-full transition-[width] duration-900 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${className}`}
      />
    </div>
  );
}

export function AnimatedGaugeArc() {
  const ref = useRef<SVGSVGElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setDrawn(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setDrawn(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="0 0 120 64"
      className="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <path
        d="M 10 60 A 50 50 0 0 1 110 60"
        fill="none"
        stroke="#e6ece9"
        strokeWidth="15"
        strokeLinecap="butt"
      />
      <path
        d="M 10 60 A 50 50 0 0 1 107 43"
        fill="none"
        stroke="#10b981"
        strokeWidth="15"
        strokeLinecap="butt"
        pathLength={100}
        strokeDasharray="100"
        strokeDashoffset={drawn ? 0 : 100}
        className="transition-[stroke-dashoffset] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:[stroke-dashoffset:0]"
      />
    </svg>
  );
}
