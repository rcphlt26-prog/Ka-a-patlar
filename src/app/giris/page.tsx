import Link from "next/link";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { SupabaseSetupNotice } from "@/components/auth/supabase-setup-notice";

type Props = { searchParams: Promise<{ durum?: string }> };

async function SignInStatus({ searchParams }: Props) {
  const { durum } = await searchParams;

  if (durum === "cikis") {
    return (
      <p role="status" className="mt-5 rounded-lg bg-muted p-3 text-sm text-slate-700">
        Güvenli şekilde çıkış yaptın.
      </p>
    );
  }
  if (durum === "baglanti") {
    return (
      <p role="alert" className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        Supabase bağlantısı yapılandırılmamış. Lütfen yapılandırmayı kontrol et.
      </p>
    );
  }
  if (durum === "dogrulama") {
    return (
      <p role="alert" className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        E-posta doğrulaması tamamlanamadı. Bağlantının güncel olduğundan emin olup yeniden dene.
      </p>
    );
  }
  if (durum === "hata") {
    return (
      <p role="alert" className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        Çıkış tamamlanamadı. Yeniden deneyebilir veya sayfayı yenileyebilirsin.
      </p>
    );
  }
  return null;
}

export default function SignInPage({ searchParams }: Props) {
  return (
    <section className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-navy">Hesabına giriş yap</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Kayıtlı hesaplamalarını görüntülemek ve yeni sonuçları saklamak için giriş yap.
          Üyelik olmadan hesaplama araçlarını kullanmaya devam edebilirsin.
        </p>
        <div className="mt-5">
          <SupabaseSetupNotice />
          <Suspense fallback={null}>
            <SignInStatus searchParams={searchParams} />
          </Suspense>
        </div>
        <div className="mt-6">
          <AuthForm mode="signin" />
        </div>
        <p className="mt-6 text-center text-sm text-slate-600">
          <Link href="/kaydedilenler" className="underline">
            Kayıtlı hesaplamalara dön
          </Link>
        </p>
      </div>
    </section>
  );
}
