import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Sıkça Sorulan Sorular",
  description: "Kaç Yazar hesaplamaları, veri varsayımları, paylaşım ve kayıt özellikleri hakkında sorular.",
  alternates: { canonical: "/sss" },
};

const faqs = [
  ["Kaç Yazar nedir?", "Araba, ev, tatil, düğün ve benzeri günlük maliyetleri kullanıcı girdileriyle tahmini hesaplayan bir platformdur."],
  ["Sonuçlar kesin fiyat mı?", "Hayır. Sonuçlar bilgilendirme amaçlı tahmindir. Kaynağı doğrulanmamış demo değerler açıkça belirtilir."],
  ["Hesapladığım değerler saklanıyor mu?", "Girdiğiniz bilgiler yalnızca tarayıcıda hesaplanır. Hesaplamayı hesabınıza kaydetme seçeneği yalnızca oturum açmış kullanıcılar için çalışır."],
  ["Hangi hesaplamalar aktif?", "Araba sahipliği, yakıt, elektrikli-benzinli karşılaştırması, tek başına yaşam, ev kurma, elektrik, doğalgaz, tatil, düğün ve ehliyet araçları aktiftir."],
];

export default function FAQPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <PageHeader title="Sıkça Sorulan Sorular" description="Hesaplamalar ve veri kullanımına dair temel bilgiler." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Sıkça sorulan sorular" }]} />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        {faqs.map(([q, a]) => (
          <section key={q} className="border-b border-border py-5">
            <h2 className="text-lg font-semibold text-navy">{q}</h2>
            <p className="mt-2 leading-7 text-slate-700">{a}</p>
          </section>
        ))}
      </article>
    </>
  );
}
