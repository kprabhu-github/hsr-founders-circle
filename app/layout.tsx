import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import MouseGlow from "@/components/MouseGlow";
import JsonLd from "@/components/JsonLd";
import { siteJsonLd } from "@/lib/ai-readable/json-ld";
import { SITE_URL, isSiteIndexable } from "@/lib/ai-readable/site";

const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"], variable: "--font-dm", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Founder Circle | Good founders. Better together.", template: "%s | Founder Circle" },
  description: "A founder-first community rooted in Bengaluru. Discover founders, events, mentorship and meaningful business connections.",
  metadataBase: new URL(SITE_URL),
  // Stays noindex until SITE_INDEXABLE=true is set at launch, after content review and approved branding.
  robots: isSiteIndexable ? undefined : { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={dmSans.variable}><body>
    <JsonLd data={siteJsonLd()} />
    <a href="#main-content" className="skip-link">Skip to main content</a>
    <SmoothScroll />
    <MouseGlow />
    <Header />
    <main id="main-content" tabIndex={-1}>{children}</main>
    <Footer />
  </body></html>;
}
