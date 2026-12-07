import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Çerez Politikası", description: "Kaç Yazar çerezleri ve benzeri teknolojileri nasıl kullanır?", alternates: { canonical: "/cerezler" } };

export default function CookiesPage() {
  return (
    <>
      <PageHeader title="Çerez Politikası" description="Çerez ve oturum teknolojilerinin kullanımına ilişkin açıklama." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Çerez Politikası" }]} />
      <article className="mx-auto max-w-3xl space-y-5 px-4 py-12 leading-7 text-slate-700 sm:px-6">
        <p>Kaç Yazar oturum açma işlemleri için Supabase tarafından gereken gerekli çerezleri kullanabilir. Bu çerezler kimlik doğrulama ve güvenlik amacı taşır.</p>
        <p>Analitik çerezleri kullanılmadığı sürece platformda kullanıcı davranışı reklam veya retargeting amacıyla izlenmez.</p>
        <p>Tarayıcının çerez ayarlarından gerekli olmayan çerezler engellenebilir. Oturum çerezleri engellenirse hesap kaydetme ve giriş özellikleri çalışmayabilir.</p>
      </article>
    </>
  );
}
