import { getSupabaseConfig } from "@/lib/supabase/config";

export function SupabaseSetupNotice() {
  if (getSupabaseConfig()) return null;

  return (
    <p role="alert" className="mb-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
      Supabase bağlantısı yapılandırılmamış. .env.example dosyasındaki proje URL’si ve anon anahtarını ayarla.
    </p>
  );
}
