import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Kullanım Koşulları", description: "Kaç Yazar hizmetinin kullanım şartları ve sorumluluk sınırları.", alternates: { canonical: "/kullanim-kosullari" } };

export default function TermsPage() {
  return (
    <>
      <PageHeader title="Kullanım Koşulları" description="Platformu kullanırken geçerli temel kurallar." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Kullanım Koşulları" }]} />
      <article className="mx-auto max-w-3xl space-y-5 px-4 py-12 leading-7 text-slate-700 sm:px-6">
        <p>Kaç Yazar&apos;daki hesaplamalar bilgilendirme amaçlı tahminlerdir. Güncel teklif, sözleşme veya resmi vergi/finanssal bilgi yerine geçmez.</p>
        <p>Sonuçlar kullanıcıların girdiği değerlere bağlıdır; yanlış veya eksik girdiler hatalı sonuç üretebilir. Finansal kararlar öncesinde bağımsız uzman görüşü alınmalıdır.</p>
        <p>Hizmet kötüye kullanılmamalı, güvenlik önlemleri aşılmaya veya başkalarının verilerine izinsiz erişilmeye çalışılmamalıdır.</p>
      </article>
    </>
  );
}
