"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClerkLoaded, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { FileSpreadsheet } from "lucide-react";
import { ThemeSelect } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Workspace", href: "/doc" },
  { label: "Demo", href: "/demo" },
  { label: "Pricing", href: "/price" },
  { label: "Contact", href: "/contact" },
];

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[1040px] -translate-x-1/2 sm:top-7 sm:w-[calc(100%-3rem)]">
      <div className="flex h-[60px] items-center justify-between gap-4 rounded-full border border-border bg-card/95 px-4 text-card-foreground shadow-md backdrop-blur-md sm:px-5">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-md text-[17px] font-bold tracking-tight text-card-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary text-primary-foreground transition-transform duration-200 group-hover:scale-105"
          >
            <FileSpreadsheet strokeWidth={2} className="h-[18px] w-[18px]" />
          </span>
          FinzFlow
        </Link>

        <nav aria-label="Workspace navigation" className="hidden items-center gap-6 md:flex">
          {navLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[14px] font-medium transition-colors duration-200 ${
                  active
                    ? "text-foreground underline underline-offset-4"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeSelect />
          <ClerkLoaded>
            <SignedIn>
              <UserButton />
            </SignedIn>
            <SignedOut>
              <SignInButton>
                <Button type="button" variant="outline" size="sm" className="rounded-full">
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
