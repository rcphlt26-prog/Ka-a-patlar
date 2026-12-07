import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "Kaç Yazar'ın amacı, hesaplama yaklaşımı ve şeffaflık ilkeleri.",
  alternates: { canonical: "/hakkimizda" },
};

export default function AboutPage() {
  return (
    <>
      <PageHeader title="Hakkımızda" description="Her kararın maliyetini daha anlaşılır gösteren bağımsız hesaplama platformu." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Hakkımızda" }]} />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h2 className="text-xl font-bold text-navy">Amacımız</h2>
        <p className="mt-3 leading-7 text-slate-700">Kaç Yazar; araba, ev, tatil, düğün, eğitim ve benzeri bütçe kararlarını kullanıcı değerleriyle kalem kalem hesaplayan bir web platformudur.</p>
        <h2 className="mt-8 text-xl font-bold text-navy">Şeffaflık</h2>
        <p className="mt-3 leading-7 text-slate-700">Hesaplamalar finansal tavsiye değildir. Kaynağı doğrulanmamış örnek değerler açıkça demo olarak gösterilir. Kullanıcıdan alınan veriler hesaplama amacıyla tarayıcıda işlenir.</p>
      </article>
    </>
  );
}
