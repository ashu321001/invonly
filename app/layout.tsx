import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LeadSource } from "@/components/lead-source";
import { AccountSync } from "@/components/account-sync";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

// Satoshi by the Indian Type Foundry (ITF Free Font License, see app/fonts)
const satoshi = localFont({
  src: [
    { path: "./fonts/Satoshi-Variable.woff2", weight: "300 900", style: "normal" },
    { path: "./fonts/Satoshi-VariableItalic.woff2", weight: "300 900", style: "italic" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

const mono = Geist_Mono({
  variable: "--font-mono-geist",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "InvOnly · The premium job portal for top performers in India",
    template: "%s · InvOnly",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "premium jobs India",
    "premium job portal",
    "high paying jobs India",
    "verified recruiters",
    "candidate portal",
    "get headhunted",
    "tech jobs India",
    "product manager jobs",
    "software engineer jobs",
    "jobs in Bengaluru",
    "Instahyre alternative",
    "confidential job search",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
    title: "InvOnly · Premium jobs, for top performers only",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "InvOnly · Premium jobs, for top performers only",
    description: SITE_DESCRIPTION,
  },
  // Set GOOGLE_SITE_VERIFICATION in Vercel to prove ownership to Search Console
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#08090c",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${satoshi.variable} ${mono.variable} dark h-full`}>
      <body className="flex min-h-full flex-col">
        <TooltipProvider delayDuration={300}>{children}</TooltipProvider>
        <Toaster position="bottom-center" />
        <LeadSource />
        <AccountSync />
      </body>
    </html>
  );
}
