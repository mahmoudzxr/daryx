import type { Metadata, Viewport } from "next";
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

export const viewport: Viewport = {
  themeColor: "#054C4B",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DARYX (داريكس) | Where Architecture Meets Clarity — Verified Real Estate",
    template: "%s | DARYX (داريكس)",
  },
  description:
    "Discover verified luxury villas, apartments, chalets, and primary developer launches across New Cairo, Sheikh Zayed, North Coast, and New Capital with transparent source provenance and live area price indices.",
  keywords: [
    "DARYX",
    "داريكس",
    "Egypt Real Estate",
    "عقارات مصر",
    "New Cairo Villas",
    "Mivida Emaar",
    "Sheikh Zayed Properties",
    "ZED West",
    "North Coast Chalets",
    "Marassi",
    "New Administrative Capital",
    "Verified Real Estate Egypt",
    "عقارات القاهرة الجديدة",
    "عقارات الشيخ زايد",
    "عقارات الساحل الشمالي",
  ],
  authors: [{ name: "DARYX PropTech Platform" }],
  creator: "DARYX",
  publisher: "DARYX",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ar_EG"],
    siteName: "DARYX | داريكس",
    title: "DARYX (داريكس) — Where Architecture Meets Clarity",
    description:
      "Verified homes, rentals, new developer projects, and live asking-price indices across Egypt & MENA with explicit source provenance.",
    url: siteUrl,
    images: [
      {
        url: "/og-daryx.png",
        width: 1200,
        height: 630,
        alt: "DARYX — Where Architecture Meets Clarity",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DARYX (داريكس) — Where Architecture Meets Clarity",
    description:
      "Verified residences, primary developer launches, and transparent area price indices across Egypt & MENA.",
    images: ["/og-daryx.png"],
  },
  alternates: {
    canonical: `${siteUrl}/en`,
    languages: {
      "en-US": `${siteUrl}/en`,
      "ar-EG": `${siteUrl}/ar`,
    },
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "DARYX",
      alternateName: "داريكس",
      url: siteUrl,
      logo: `${siteUrl}/icon-512.png`,
      description:
        "Egypt & MENA architectural real estate marketplace with explicit source provenance, verified availability, and live area price indices.",
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "DARYX | داريكس",
      publisher: { "@id": `${siteUrl}/#organization` },
      inLanguage: ["en", "ar-EG"],
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/en/buy?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <SmoothScroll />
        <ScrollProgressBar />
        {children}
      </body>
    </html>
  );
}
