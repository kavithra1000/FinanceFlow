"use client";

import Link from "next/link";
import { ClerkLoaded, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { FileSpreadsheet } from "lucide-react";
import { ThemeSelect } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-5 sm:px-8 xl:px-0">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md text-lg font-semibold tracking-tight text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-[9px] bg-primary text-primary-foreground"
          >
            <FileSpreadsheet strokeWidth={1.65} className="size-4" />
          </span>
          FinzFlow
        </Link>
        <div className="flex items-center gap-3 sm:gap-5">
          <ThemeSelect />
          <ClerkLoaded>
            <SignedIn>
              <UserButton />
            </SignedIn>
            <SignedOut>
              <SignInButton>
                <Button type="button" variant="outline" size="sm">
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
