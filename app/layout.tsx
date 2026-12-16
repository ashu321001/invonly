import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LeadSource } from "@/components/lead-source";
import { AccountSync } from "@/components/account-sync";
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
  title: {
    default: "InvOnly — The premium candidate portal",
    template: "%s · InvOnly",
  },
  description:
    "The premium candidate portal for India's top product and engineering talent. Verified profiles, searched only by verified recruiters. Your contact details stay private until you're unlocked.",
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
