import { AuthForm } from "@/components/auth/auth-form";
import { SupabaseSetupNotice } from "@/components/auth/supabase-setup-notice";

export default function SignUpPage() {
  return (
    <section className="mx-auto w-full max-w-lg px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-border bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-navy">Ücretsiz hesap oluştur</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Hesaplama araçları üyelik olmadan da kullanılabilir. Hesap açarak sonuçlarını kaydedebilirsin.
        </p>
        <div className="mt-5">
          <SupabaseSetupNotice />
        </div>
        <div className="mt-6">
          <AuthForm mode="signup" />
        </div>
      </div>
    </section>
  );
}
