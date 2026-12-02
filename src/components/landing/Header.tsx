"use client";

import { useState, useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth, UserButton } from "@clerk/nextjs";
import { FileSpreadsheet, Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Pricing", href: "/price" },
  { label: "Contact", href: "/contact" },
];

const emptySubscribe = () => () => {};

const Header = ({ themed = false }: { themed?: boolean }) => {
  const color = (defaultClass: string, themedClass: string) =>
    themed ? themedClass : defaultClass;
  const pathname = usePathname();
  const { isLoaded, isSignedIn } = useAuth();
  const [open, setOpen] = useState(false);
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const isHome = pathname === "/";
  const showSignedIn = isMounted && isLoaded && isSignedIn;

  return (
    <>
      <header className="fixed top-4 sm:top-7 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] sm:w-[calc(100%-3rem)] max-w-[1040px]">
        <div
          className={`flex h-[60px] items-center justify-between rounded-full px-4 sm:px-5 border ${color("bg-[#111413] shadow-[0_4px_14px_rgba(17,20,19,0.06)] border-white/5", "bg-card text-card-foreground shadow-md border-border")}`}
        >
          {/* Brand */}
          <Link href="/" className="group flex items-center gap-2.5 shrink-0">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-[10px] transition-transform duration-200 group-hover:scale-105 ${color("bg-[#10b981]", "bg-primary")}`}
            >
              <FileSpreadsheet
                className={`h-[18px] w-[18px] ${color("text-white", "text-primary-foreground")}`}
                strokeWidth={2}
              />
            </span>
            <span
              className={`text-[17px] font-bold tracking-tight ${color("text-white", "text-card-foreground")}`}
            >
              FinzFlow
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.startsWith("/#") && pathname === item.href;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-[14px] font-medium transition-colors duration-200 ${
                    active
                      ? color("text-[#10b981]", "text-foreground underline underline-offset-4")
                      : color(
                          "text-white hover:text-[#10b981]",
                          "text-muted-foreground hover:text-foreground",
                        )
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4 shrink-0">
            {showSignedIn ? (
              <>
                <Link
                  href="/doc"
                  className={`inline-flex h-9 items-center justify-center rounded-full px-4.5 text-[14px] font-medium active:scale-[0.98] transition-all duration-200 ${color("bg-white text-[#111413] hover:bg-[#ecf7f1]", "bg-primary text-primary-foreground hover:bg-primary/90")}`}
                >
                  Open Converter
                </Link>
                <UserButton
                  appearance={{
                    elements: {
                      userButtonBox: "focus:outline-none",
                    },
                  }}
                />
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className={`text-[14px] font-medium transition-colors ${color("text-white hover:text-[#10b981]", "text-foreground hover:text-muted-foreground")}`}
                >
                  Sign In
                </Link>
                <Link
                  href="/doc"
                  className={`inline-flex h-9 items-center justify-center rounded-full px-4.5 text-[14px] font-medium active:scale-[0.98] transition-all duration-200 ${color("bg-white text-[#111413] hover:bg-[#ecf7f1]", "bg-primary text-primary-foreground hover:bg-primary/90")}`}
                >
                  Start Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="relative md:hidden" ref={menuRef}>
            <button
              onClick={() => setOpen((prev) => !prev)}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${color("text-white hover:bg-white/10", "text-foreground hover:bg-accent")}`}
              aria-label="Toggle Menu"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <div
              className={`absolute right-0 top-[calc(100%+12px)] w-60 rounded-2xl border p-4 shadow-2xl transition-all duration-200 origin-top-right ${color("bg-[#111413] border-[#29312d]", "bg-popover border-border")} ${
                open
                  ? "opacity-100 scale-100 translate-y-0 pointer-events-auto"
                  : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
              }`}
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`rounded-xl px-3 py-2 text-[14px] font-medium transition-colors ${color("text-white hover:bg-[#1c211f] hover:text-[#10b981]", "text-popover-foreground hover:bg-accent hover:text-accent-foreground")}`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className={`my-3 h-px ${color("bg-[#29312d]", "bg-border")}`} />
              <div className="flex flex-col gap-2">
                {showSignedIn ? (
                  <>
                    <Link
                      href="/doc"
                      onClick={() => setOpen(false)}
                      className={`rounded-full px-4 py-2 text-center text-[14px] font-medium ${color("bg-[#10b981] text-[#111413]", "bg-primary text-primary-foreground")}`}
                    >
                      Open Converter
                    </Link>
                    <div className="flex justify-center pt-1">
                      <UserButton />
                    </div>
                  </>
                ) : (
                  <>
                    <Link
                      href="/sign-in"
                      onClick={() => setOpen(false)}
                      className={`rounded-full border px-4 py-2 text-center text-[14px] font-medium transition-colors ${color("border-[#2f3834] bg-[#1c211f] text-white hover:bg-[#252c29]", "border-border bg-secondary text-secondary-foreground hover:bg-accent")}`}
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/doc"
                      onClick={() => setOpen(false)}
                      className={`rounded-full px-4 py-2 text-center text-[14px] font-medium transition-colors ${color("bg-[#10b981] text-[#111413] hover:bg-[#059669] hover:text-white", "bg-primary text-primary-foreground hover:bg-primary/90")}`}
                    >
                      Start Free
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Subpage spacer so floating navbar never overlaps subpage content */}
      {!isHome && <div className="h-16 sm:h-20" />}
    </>
  );
};

export default Header;
