import { connection } from "next/server";
import { logSupabaseError } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/supabase/admin";
import { SiteSettingAdminForm } from "@/components/admin/admin-forms";

type SettingRow = {
  key: string;
  value: Record<string, unknown>;
  is_public: boolean;
  updated_at: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeZone: "Europe/Istanbul",
  }).format(new Date(value));
}

export default async function AdminSettingsPage() {
  await connection();
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("site_settings")
    .select("key,value,is_public,updated_at")
    .order("key");

  if (error) {
    logSupabaseError("admin_site_settings", error);
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        Site ayarları alınamadı. Veritabanı bağlantısını ve RLS ayarlarını kontrol et.
      </p>
    );
  }

  const settings: SettingRow[] = (data ?? []).map((setting) => ({
    key: setting.key,
    value: isRecord(setting.value) ? setting.value : { value: setting.value },
    is_public: setting.is_public,
    updated_at: setting.updated_at,
  }));

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-bold text-navy">Site ayarları</h2>
        <p className="mt-1 text-sm text-slate-600">
          Logo, site adı, açıklama, iletişim, sosyal medya ve reklam alanlarını JSON tabanlı ayar kayıtlarında yönet.
        </p>
      </section>

      <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
        <h3 className="mb-2 font-semibold text-navy">Ayar kaydı ekle</h3>
        <p className="mb-4 text-sm text-slate-600">
          Anahtar örnekleri: <code>site</code>, <code>contact</code>, <code>social</code>, <code>ads</code>.
          Değer alanı geçerli bir JSON nesnesi olmalı.
        </p>
        <SiteSettingAdminForm />
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-navy">Mevcut ayarlar ({settings.length})</h3>
        {settings.length ? settings.map((setting) => (
          <details key={setting.key} className="rounded-xl border border-border bg-white shadow-sm">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-semibold text-navy">{setting.key}</span>
                <span className="mt-1 block text-xs text-slate-500">
                  {setting.is_public ? "Herkese açık" : "Yalnızca admin"} · Güncellendi {formatDate(setting.updated_at)}
                </span>
              </span>
              <span className="text-sm font-medium text-brand-ink">Düzenle</span>
            </summary>
            <div className="border-t border-border p-4 sm:p-5">
              <SiteSettingAdminForm setting={setting} />
            </div>
          </details>
        )) : (
          <p className="rounded-lg bg-white p-4 text-sm text-slate-600">Henüz site ayarı kaydedilmedi.</p>
        )}
      </section>
    </div>
  );
}
