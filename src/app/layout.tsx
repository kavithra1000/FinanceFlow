import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { RootThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://finzflow.com"),
  title: {
    default: "Bank Statement to Excel Converter | FinzFlow",
    template: "%s | FinzFlow",
  },
  description:
    "Convert PDF bank statements into clean Excel or CSV files instantly. Supports multiple banks. Secure and fast.",
  openGraph: {
    title: "Bank Statement to Excel Converter | FinzFlow",
    description:
      "Convert PDF bank statements into clean Excel or CSV files instantly. Supports multiple banks. Secure and fast.",
    url: "/",
    siteName: "FinzFlow",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bank Statement to Excel Converter | FinzFlow",
    description:
      "Convert PDF bank statements into clean Excel or CSV files instantly. Supports multiple banks. Secure and fast.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" className="scroll-smooth" suppressHydrationWarning>
        <head>
          <link
            rel="preload"
            href="/fonts/inter-latin.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
          <link
            rel="preload"
            href="/fonts/jetbrains-mono-latin.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        </head>
        <body className="font-sans antialiased bg-white text-[#111413]">
          <RootThemeProvider>{children}</RootThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
