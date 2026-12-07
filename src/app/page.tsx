import type { Metadata } from "next";
import { CategoriesSection } from "@/components/home/categories-section";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { NewCalculators } from "@/components/home/new-calculators";
import { PopularCalculators } from "@/components/home/popular-calculators";
import { SubscriptionNotice } from "@/components/home/subscription-notice";
import { TopTools } from "@/components/home/top-tools";

export const metadata: Metadata = {
  title: "Maliyet Hesaplamaları",
  description: "Araba, ev, tatil, düğün, enerji ve yaşam giderlerini kalem kalem hesapla.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <PopularCalculators />
      <CategoriesSection />
      <TopTools />
      <NewCalculators />
      <HowItWorks />
      <Faq />
      <SubscriptionNotice />
    </>
  );
}
