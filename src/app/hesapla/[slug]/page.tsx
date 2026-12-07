import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Check, Hourglass } from "lucide-react";
import { CalculatorTool } from "@/components/calculators/calculator-tool";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { CalculatorCard } from "@/components/shared/calculator-card";
import { PageHeader } from "@/components/shared/page-header";
import {
  calculators,
  getCalculator,
  getRelatedCalculators,
} from "@/data/calculators";
import { getCategory } from "@/data/categories";
import { getTool } from "@/lib/calculators/registry";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return calculators.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const calculator = getCalculator(slug);
  if (!calculator) return {};
  return {
    title: `${calculator.title} Hesapla`,
    description: `${calculator.description} Kendi değerlerinle tahmini toplam, aylık ve yıllık maliyeti hesapla.`,
    alternates: { canonical: `/hesapla/${calculator.slug}` },
    openGraph: {
      type: "website",
      title: `${calculator.title} | Kaç Yazar`,
      description: calculator.description,
      url: `/hesapla/${calculator.slug}`,
    },
  };
}

export default async function CalculatorPage({ params }: Props) {
  const { slug } = await params;
  const calculator = getCalculator(slug);
  if (!calculator) notFound();

  const category = getCategory(calculator.categorySlug);
  const related = getRelatedCalculators(calculator);
  const tool = calculator.live ? getTool(calculator.slug) : undefined;

  return (
    <>
      {tool && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: calculator.title,
              applicationCategory: "FinanceApplication",
              operatingSystem: "Web",
              description: calculator.description,
              inLanguage: "tr-TR",
              url: `${process.env.NEXT_PUBLIC_SITE_URL || "https://kacyazar.com.tr"}/hesapla/${calculator.slug}`,
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <PageHeader
        icon={calculator.icon}
        title={calculator.title}
        description={calculator.description}
        breadcrumb={[
          { label: "Ana sayfa", href: "/" },
          ...(category
            ? [{ label: category.title, href: `/kategori/${category.slug}` }]
            : []),
          { label: calculator.title },
        ]}
      />

      {tool ? (
        <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-xl border border-border bg-white" aria-label="Hesaplayıcı yükleniyor" />
            }
          >
            <CalculatorTool slug={calculator.slug} title={calculator.title} />
          </Suspense>

          <details className="group rounded-xl border border-border bg-white p-5">
            <summary className="cursor-pointer font-semibold text-navy">Nasıl hesaplanıyor?</summary>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700">
              {tool.method.map((m) => (
                <li key={m} className="flex gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              <strong>Sonucu etkileyen girdiler:</strong>{" "}
              {tool.fields.slice(0, 5).map((field) => field.label).join(", ")}
              {tool.fields.length > 5 ? " ve formdaki diğer kalemler." : "."}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              <strong>Örnek kullanım:</strong> {calculator.title.toLocaleLowerCase("tr-TR")} planlarken formdaki ilgili değerleri kendi tekliflerine, faturalarına veya tahminlerine göre değiştirip toplamın hangi gider kalemlerinden oluştuğunu inceleyebilirsin. Demo değerler güncel piyasa fiyatı değildir.
            </p>
            <p className="mt-4 text-sm text-slate-600">
              Hesaplama tarayıcında çalışır ve değerlerin kendiliğinden gönderilmez. “Hesabıma kaydet”
              seçeneğini kullanırsan giriş yaptığın hesaba saklanır; “Sonucu paylaş” değerleri bağlantıya ekler.
            </p>
          </details>
        </div>
      ) : (
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
          <section aria-labelledby="durum" className="rounded-xl border border-border bg-white p-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-brand-ink">
                <Hourglass className="size-5" aria-hidden />
              </span>
              <div>
                <h2 id="durum" className="font-semibold text-navy">
                  Hesaplayıcı hazırlanıyor
                </h2>
                <Badge variant="muted" className="mt-1">
                  Yakında
                </Badge>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Bu hesaplama henüz kullanıma açılmadı. Yayına girdiğinde kendi
              rakamlarını girip toplam maliyeti kalem kalem görebileceksin.
            </p>
            {category && (
              <Link
                href={`/kategori/${category.slug}`}
                className={cn(buttonVariants({ variant: "outline" }), "mt-6")}
              >
                {category.title} kategorisine dön
              </Link>
            )}
          </section>

          <section aria-labelledby="kalemler" className="rounded-xl border border-border bg-white p-6">
            <h2 id="kalemler" className="font-semibold text-navy">
              Hesaplamada yer alacak kalemler
            </h2>
            <ul className="mt-4 space-y-3">
              {calculator.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <Check className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {related.length > 0 && (
        <section aria-labelledby="benzer" className="border-t border-border bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
            <h2 id="benzer" className="text-xl font-bold text-navy">
              İlgili hesaplama araçları
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((c) => (
                <li key={c.slug}>
                  <CalculatorCard calculator={c} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
