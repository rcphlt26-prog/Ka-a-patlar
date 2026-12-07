import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { CategoryCard } from "@/components/shared/category-card";
import { PageHeader } from "@/components/shared/page-header";
import { getCalculatorsByCategory } from "@/data/calculators";
import { categories, getCategory } from "@/data/categories";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return {};
  return {
    title: `${category.title} Hesaplamaları`,
    description: category.description,
    alternates: { canonical: `/kategori/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const items = getCalculatorsByCategory(category.slug);
  const others = categories.filter((c) => c.slug !== category.slug);

  return (
    <>
      <PageHeader
        icon={category.icon}
        title={category.title}
        description={category.description}
        breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: category.title }]}
      />

      <section aria-labelledby="liste" className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <h2 id="liste" className="text-xl font-bold text-navy">
          Bu kategorideki hesaplamalar
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          “Hesapla” etiketli araçlar kullanıma açık; “Yakında” olanlar hazırlanıyor.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <li key={c.slug}>
              <CalculatorCard calculator={c} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="diger" className="border-t border-border bg-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
          <h2 id="diger" className="text-xl font-bold text-navy">
            Diğer kategoriler
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((c) => (
              <li key={c.slug}>
                <CategoryCard category={c} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
