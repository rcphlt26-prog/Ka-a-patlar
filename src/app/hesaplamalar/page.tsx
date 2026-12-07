import type { Metadata } from "next";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { PageHeader } from "@/components/shared/page-header";
import { getCalculatorsByCategory } from "@/data/calculators";
import { categories } from "@/data/categories";

export const metadata: Metadata = {
  title: "Tüm hesaplamalar",
  description: "Kaç Yazar üzerindeki tüm hesaplama konuları, kategoriye göre.",
  alternates: { canonical: "/hesaplamalar" },
};

export default function AllCalculatorsPage() {
  return (
    <>
      <PageHeader
        title="Tüm hesaplamalar"
        description="Kategoriye göre gruplanmış tüm konular. “Hesapla” etiketli araçlar kullanıma açık, diğerleri sırayla yayına alınacak."
        breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Tüm hesaplamalar" }]}
      />
      <div className="mx-auto w-full max-w-6xl space-y-14 px-4 py-12 sm:px-6">
        {categories.map((cat) => (
          <section key={cat.slug} aria-labelledby={`k-${cat.slug}`}>
            <h2 id={`k-${cat.slug}`} className="text-xl font-bold text-navy">
              {cat.title}
            </h2>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {getCalculatorsByCategory(cat.slug).map((c) => (
                <li key={c.slug}>
                  <CalculatorCard calculator={c} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
