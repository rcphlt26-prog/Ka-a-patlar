import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "İletişim", description: "Kaç Yazar ile iletişim kanalları ve destek bilgileri.", alternates: { canonical: "/iletisim" } };

export default function ContactPage() {
  return (
    <>
      <PageHeader title="İletişim" description="Kaç Yazar için iletişim kanalları hakkında açık bilgi." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "İletişim" }]} />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h2 className="text-xl font-bold text-navy">İletişim bilgisi</h2>
        <p className="mt-3 leading-7 text-slate-700">Kaç Yazar için şu anda herkese açık bir e-posta adresi veya iletişim formu tanımlanmamıştır. Gerçekte kullanılmayan bir iletişim bilgisi paylaşmamak için burada adres yayımlamıyoruz.</p>
        <p className="mt-4 leading-7 text-slate-700">Hesaplama araçlarının nasıl çalıştığı ve hangi varsayımları kullandığı hakkında bilgi için <a className="font-medium text-brand-ink underline" href="/hesaplama-yontemleri">Hesaplama Yöntemleri ve Veri Kaynakları</a> sayfasını inceleyebilirsin.</p>
      </article>
    </>
  );
}
