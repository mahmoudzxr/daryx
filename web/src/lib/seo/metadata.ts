import type { Metadata } from "next";
import type { Locale } from "@/lib/types/database";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://daryx.vercel.app";

export function buildLocalizedMetadata({
  locale,
  path,
  titleEn,
  titleAr,
  descriptionEn,
  descriptionAr,
  noIndex = false,
}: {
  locale: Locale;
  path: string; // e.g. "/buy", "/projects", ""
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  noIndex?: boolean;
}): Metadata {
  const isAr = locale === "ar";
  const title = isAr ? titleAr : titleEn;
  const description = isAr ? descriptionAr : descriptionEn;
  const canonicalUrl = `${siteUrl}/${locale}${path}`;

  return {
    title,
    description,
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      locale: isAr ? "ar_EG" : "en_US",
      siteName: "DARYX | داريكس",
      title,
      description,
      url: canonicalUrl,
      images: [
        {
          url: "/og-daryx.png",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-daryx.png"],
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: `${siteUrl}/en${path}`,
        "ar-EG": `${siteUrl}/ar${path}`,
      },
    },
  };
}
