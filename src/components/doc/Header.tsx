"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClerkLoaded, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";

const workspaceLinks = [
  { label: "Workspace", href: "/doc" },
  { label: "Sample Demo", href: "/demo" },
  { label: "Pricing", href: "/price" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-[#e5eae7] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-5 sm:px-8 xl:px-0">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5 rounded-md text-[17px] font-bold tracking-tight text-[#111413] focus-visible:outline-2 focus-visible:outline-[#10b981]"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#10b981] text-white transition-transform duration-200 group-hover:scale-105"
            >
              <FileSpreadsheet strokeWidth={2} className="h-[18px] w-[18px]" />
            </span>
            FinzFlow
          </Link>

          <nav aria-label="Workspace navigation" className="hidden items-center gap-1 sm:flex">
            {workspaceLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#ecfdf5] text-[#047857]"
                      : "text-slate-600 hover:bg-[#f5f8f6] hover:text-[#111413]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <ClerkLoaded>
            <SignedIn>
              <UserButton />
            </SignedIn>
            <SignedOut>
              <SignInButton>
                <Button
                  type="button"
                  size="sm"
                  className="rounded-lg bg-[#047857] font-semibold text-white hover:bg-[#056348]"
                >
                  Sign in
                </Button>
              </SignInButton>
            </SignedOut>
          </ClerkLoaded>
        </div>
      </div>
    </header>
  );
}
