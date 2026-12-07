import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import "@fontsource-variable/inter";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { PageViewTracker } from "@/components/analytics/page-view-tracker";
import "./globals.css";

export const metadata: Metadata = {
  applicationName: "Kaç Yazar",
  title: {
    default: "Kaç Yazar | Gerçek maliyetini öğren",
    template: "%s | Kaç Yazar",
  },
  description:
    "Bir şey yapmadan önce, kaça patlayacağını öğren. Araba almaktan ev kurmaya, tatile çıkmaktan tek başına yaşamaya maliyet hesaplama platformu.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://kacyazar.com.tr"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    siteName: "Kaç Yazar",
    title: "Kaç Yazar | Gerçek maliyetini öğren",
    description:
      "Araba, ev, tatil, düğün ve daha fazlasının tahmini maliyetini kalem kalem hesapla.",
  },
  twitter: {
    card: "summary",
    title: "Kaç Yazar",
    description: "Türkiye odaklı maliyet hesaplama platformu.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kacyazar.com.tr";
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Kaç Yazar",
      url: siteUrl,
      description: "Türkiye odaklı maliyet hesaplama platformu.",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Kaç Yazar",
      url: siteUrl,
      inLanguage: "tr-TR",
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl}/ara?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];
  return (
    <html lang="tr" className="h-full">
      <body className="flex min-h-full flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
        />
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
        <a
          href="#icerik"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:font-semibold focus:text-navy"
        >
          İçeriğe geç
        </a>
        <Header />
        <main id="icerik" className="flex-1">
          {children}
        </main>
        <Footer />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7925528729215112"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
