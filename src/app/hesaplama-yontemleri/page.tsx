import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Hesaplama Yöntemleri ve Veri Kaynakları", description: "Kaç Yazar hesaplama modellerinin varsayımları ve veri ilkeleri.", alternates: { canonical: "/hesaplama-yontemleri" } };

export default function MethodsPage() {
  return (
    <>
      <PageHeader title="Hesaplama Yöntemleri ve Veri Kaynakları" description="Sonuçların nasıl üretildiği ve hangi değerlerin demo olduğu." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Hesaplama Yöntemleri" }]} />
      <article className="mx-auto max-w-3xl space-y-5 px-4 py-12 leading-7 text-slate-700 sm:px-6">
        <h2 className="text-xl font-bold text-navy">Genel yöntem</h2>
        <p>Her araç kullanıcının verdiği sayısal girdileri doğrular, sade toplama/çarpma veya karşılaştırma formülleriyle toplam, aylık, yıllık ve uygun görülen kalem başına sonuçlar üretir.</p>
        <h2 className="text-xl font-bold text-navy">Fiyat verisi</h2>
        <p>Doğrulanmış ve güncel resmi fiyat kaynağı bulunmayan alanlar demo olarak işaretlenir. Demo değerler gerçek piyasa fiyatı veya teklif olarak sunulmaz. Kullanıcı kendi fiyatını girerek sonuçları güncelleyebilir.</p>
        <h2 className="text-xl font-bold text-navy">Güncelleme ve şeffaflık</h2>
        <p>Güncellenen kod ve hesaplama formülleri sürüm kontrolüyle izlenir. Kaynak belirtilmeden sabit fiyat eklenmez.</p>
      </article>
    </>
  );
}
