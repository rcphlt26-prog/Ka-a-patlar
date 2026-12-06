import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SearchBar } from "@/components/search-bar";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { PageHeader } from "@/components/shared/page-header";
import { calculators, getSearchIndex } from "@/data/calculators";
import { searchCalculators } from "@/lib/search";

export const metadata: Metadata = {
  title: "Hesaplama ara",
  description: "KaçaPatlar? hesaplama konularında arama yap.",
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default function SearchPage({ searchParams }: Props) {
  return (
    <>
      <PageHeader
        title="Hesaplama ara"
        breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Ara" }]}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <Suspense fallback={<p className="text-sm text-slate-600">Yükleniyor…</p>}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Results({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim() ?? "";
  const entries = getSearchIndex();
  const found = new Set(searchCalculators(entries, query).map((e) => e.slug));
  const items = calculators.filter((c) => found.has(c.slug));
  // Sıralamayı arama skoruna göre koru
  const ordered = searchCalculators(entries, query)
    .map((e) => items.find((c) => c.slug === e.slug))
    .filter((c): c is (typeof items)[number] => Boolean(c));

  return (
    <>
      <SearchBar
        key={query}
        entries={entries}
        defaultValue={query}
        showResults={false}
        className="max-w-xl"
      />

      <div className="mt-8" aria-live="polite">
        {!query ? (
          <p className="text-slate-600">
            Bir konu yaz ve Ara’ya bas. İstersen{" "}
            <Link href="/hesaplamalar" className="font-semibold text-brand-ink underline">
              tüm hesaplamalara
            </Link>{" "}
            göz atabilirsin.
          </p>
        ) : ordered.length === 0 ? (
          <div>
            <p className="font-semibold text-navy">“{query}” için sonuç bulunamadı.</p>
            <p className="mt-1 text-slate-600">
              Farklı bir sözcük dene ya da{" "}
              <Link href="/hesaplamalar" className="font-semibold text-brand-ink underline">
                tüm hesaplamalara
              </Link>{" "}
              göz at.
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-600">
              “{query}” için {ordered.length} sonuç
            </p>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ordered.map((c) => (
                <li key={c.slug}>
                  <CalculatorCard calculator={c} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
