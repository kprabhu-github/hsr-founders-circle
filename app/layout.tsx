import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";

const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"], variable: "--font-dm", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Founders Circle | Good founders. Better together.", template: "%s | Founders Circle" },
  description: "A founder-first community rooted in Bengaluru. Discover founders, events, mentorship and meaningful business connections.",
  robots: { index: false, follow: false }, // DEMO: Remove only after content review, approved branding and launch.
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={dmSans.variable}><body>
    <a href="#main-content" className="skip-link">Skip to main content</a>
    <SmoothScroll />
    <Header />
    <main id="main-content" tabIndex={-1}>{children}</main>
    <Footer />
  </body></html>;
}
