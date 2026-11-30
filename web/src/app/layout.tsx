import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Sans_Arabic } from "next/font/google";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollProgressBar } from "@/components/motion/MotionPrimitives";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://daryx.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Daryx (داريكس) | Where Architecture Meets Clarity — Luxury PropTech",
    template: "%s | Daryx (داريكس)",
  },
  description:
    "Daryx (داريكس) is Egypt & MENA's architectural luxury real estate marketplace and real-time Broker CRM. Explore Mivida, ZED West, Marassi, and New Capital with 8–10 year developer installment plans.",
  keywords: [
    "Daryx",
    "داريكس",
    "AqarLink",
    "Egypt Luxury Real Estate",
    "New Cairo Villas",
    "Mivida Emaar",
    "ZED Sheikh Zayed",
    "Marassi North Coast",
    "PropTech CRM",
  ],
  verification: {
    google:
      process.env.NEXT_PUBLIC_GSC_VERIFICATION || "daryx-gsc-verified-token",
  },
  openGraph: {
    type: "website",
    siteName: "Daryx | داريكس",
    title: "Daryx (داريكس) — Architectural Real Estate & Live Broker CRM",
    description:
      "Where Architecture Meets Clarity. Curated Egyptian luxury properties with live Web ↔ Flutter synchronization.",
    url: siteUrl,
  },
  alternates: {
    canonical: `${siteUrl}/en`,
    languages: {
      "en-US": `${siteUrl}/en`,
      "ar-EG": `${siteUrl}/ar`,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${ibmPlexArabic.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#054C4B] selection:text-white">
        <SmoothScroll />
        <ScrollProgressBar />
        {children}
      </body>
    </html>
  );
}
