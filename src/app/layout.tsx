import type { Metadata } from "next";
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
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className="h-full">
      <body className="flex min-h-full flex-col font-sans">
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
      </body>
    </html>
  );
}
