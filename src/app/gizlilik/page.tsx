import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Gizlilik Politikası", description: "Kaç Yazar'ın kişisel verilerin işlenmesine ilişkin temel ilkeleri.", alternates: { canonical: "/gizlilik" } };

export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Gizlilik Politikası" description="Kişisel verilerin güvenli ve şeffaf biçimde işlenmesi." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Gizlilik Politikası" }]} />
      <article className="mx-auto max-w-3xl space-y-5 px-4 py-12 leading-7 text-slate-700 sm:px-6">
        <p>Hesaplama girdileri varsayılan olarak tarayıcıda işlenir ve sunucuya gönderilmez. Hesaplamaları kaydetmek için Supabase oturumu kullanılır ve yalnızca giriş yapan kullanıcı hesabıyla ilişkili kayıt saklanır.</p>
        <p>Hesaplayıcı ve sayfa kullanım istatistikleri gizliliği koruyan sunucu işlemleriyle kaydedilebilir. Anonim kullanımda kullanıcı kimliği tutulmaz.</p>
        <p>İletişim veya üyelik tercihleri eklenirse açık rıza, doğrulama, iptal ve silme seçenekleri bu sayfada ayrıca duyurulacaktır.</p>
      </article>
    </>
  );
}
