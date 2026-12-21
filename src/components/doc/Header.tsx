"use client";

import Link from "next/link";
import { ClerkLoaded, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e5eae7] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-5 sm:px-8 xl:px-0">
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
