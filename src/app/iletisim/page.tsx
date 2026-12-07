import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "İletişim", description: "Kaç Yazar ile iletişim kanalları ve destek bilgileri.", alternates: { canonical: "/iletisim" } };

export default function ContactPage() {
  return (
    <>
      <PageHeader title="İletişim" description="Soruların, düzeltme önerilerin ve geri bildirimlerin için." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "İletişim" }]} />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="leading-7 text-slate-700">Şu anda herkese açık bir iletişim adresi eklenmemiştir. Hesaplama hatası veya veri düzeltmesi bildirmek için site yayına alınmadan önce Kurumsal iletişim adresi tanımlanmalıdır.</p>
      </article>
    </>
  );
}
