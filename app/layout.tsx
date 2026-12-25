import type { Metadata } from "next";
import { Source_Serif_4, Geist_Mono } from "next/font/google";
import { countriesWithChecksum, taxIdRules } from "@/lib/taxIdRules";
import "./globals.css";

const sourceSerif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const checksumCount = taxIdRules.filter((r) => countriesWithChecksum.has(r.countryCode)).length;

export const metadata: Metadata = {
  title: "Tax ID Validator — Instant KYB Field Validation",
  description: `Instantly validates business tax ID / registration number formats across ${taxIdRules.length} countries, with real checksum math for ${checksumCount} of them.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sourceSerif.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-serif">{children}</body>
    </html>
  );
}
