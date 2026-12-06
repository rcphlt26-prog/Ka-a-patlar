import { connection } from "next/server";
import { logSupabaseError } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/supabase/admin";
import { PriceAdminForm, PriceSourceAdminForm } from "@/components/admin/admin-forms";

type PriceSource = {
  id: string;
  name: string;
  source_type: string;
  source_url: string | null;
  region: string | null;
  is_published: boolean;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Istanbul",
  }).format(new Date(value));
}

export default async function AdminPricesPage() {
  await connection();
  const { supabase } = await requireAdmin();
  const [sourcesResult, pricesResult, historyResult] = await Promise.all([
    supabase
      .from("price_sources")
      .select("id,name,source_type,source_url,region,is_published")
      .order("name"),
    supabase
      .from("price_data")
      .select("id,price_type,value,unit,city,source_id,source_name,source_url,valid_from,valid_until,verification_status,is_demo,is_published,notes,updated_at")
      .order("updated_at", { ascending: false }),
    supabase
      .from("price_history")
      .select("id,price_data_id,price_type,value,unit,city,source_name,source_url,verification_status,is_demo,recorded_at")
      .order("recorded_at", { ascending: false })
      .limit(30),
  ]);

  if (sourcesResult.error) logSupabaseError("admin_price_sources", sourcesResult.error);
  if (pricesResult.error) logSupabaseError("admin_price_list", pricesResult.error);
  if (historyResult.error) logSupabaseError("admin_price_history", historyResult.error);

  if (sourcesResult.error || pricesResult.error || historyResult.error) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        Fiyat yönetimi verileri alınamadı. Veritabanı bağlantısını ve migration durumunu kontrol et.
      </p>
    );
  }

  const sources: PriceSource[] = sourcesResult.data ?? [];
  const prices = pricesResult.data ?? [];
  const history = historyResult.data ?? [];

  return (
    <div className="space-y-7">
      <section>
        <h2 className="text-xl font-bold text-navy">Fiyat yönetimi</h2>
        <p className="mt-1 text-sm text-slate-600">
          Kaynak ve fiyat kayıtları RLS ile yönetilir. Fiyat geçmişi veritabanı tetikleyicisiyle tutulur.
        </p>
      </section>

      <section className="grid min-w-0 gap-5 xl:grid-cols-2">
        <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-navy">Fiyat kaynağı ekle</h3>
          <PriceSourceAdminForm />
        </div>
        <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-navy">Fiyat ekle</h3>
          <PriceAdminForm sources={sources} />
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-navy">Kaynaklar ({sources.length})</h3>
        {sources.length ? sources.map((source) => (
          <details key={source.id} className="rounded-xl border border-border bg-white shadow-sm">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-semibold text-navy">{source.name}</span>
                <span className="mt-1 block text-xs text-slate-500">
                  {source.source_type}{source.region ? ` · ${source.region}` : ""} · {source.is_published ? "Yayında" : "Gizli"}
                </span>
              </span>
              <span className="text-sm font-medium text-brand-ink">Düzenle</span>
            </summary>
            <div className="border-t border-border p-4 sm:p-5">
              <PriceSourceAdminForm source={source} />
            </div>
          </details>
        )) : (
          <p className="rounded-lg bg-white p-4 text-sm text-slate-600">Henüz fiyat kaynağı yok.</p>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-navy">Fiyat kayıtları ({prices.length})</h3>
        {prices.length ? prices.map((price) => (
          <details key={price.id} className="rounded-xl border border-border bg-white shadow-sm">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-semibold text-navy">
                  {price.price_type}: {price.value} {price.unit}
                  {price.city ? ` · ${price.city}` : ""}
                  {price.is_demo ? " · Demo" : ""}
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  {price.source_name} · {price.verification_status} · Güncellendi {formatDate(price.updated_at)}
                </span>
              </span>
              <span className="text-sm font-medium text-brand-ink">Düzenle</span>
            </summary>
            <div className="border-t border-border p-4 sm:p-5">
              <PriceAdminForm
                sources={sources}
                price={{
                  id: price.id,
                  price_type: price.price_type,
                  value: String(price.value),
                  unit: price.unit,
                  city: price.city ?? "",
                  source_id: price.source_id ?? "",
                  source_name: price.source_name,
                  source_url: price.source_url ?? "",
                  valid_from: price.valid_from,
                  valid_until: price.valid_until ?? "",
                  verification_status: price.verification_status,
                  is_demo: price.is_demo,
                  is_published: price.is_published,
                  notes: price.notes ?? "",
                }}
              />
            </div>
          </details>
        )) : (
          <p className="rounded-lg bg-white p-4 text-sm text-slate-600">Henüz fiyat kaydı yok.</p>
        )}
      </section>

      <section className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-navy">Fiyat geçmişi</h3>
        {history.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="pb-3 pr-4 font-medium">Kaydedilme</th>
                  <th className="pb-3 pr-4 font-medium">Fiyat türü</th>
                  <th className="pb-3 pr-4 font-medium">Değer</th>
                  <th className="pb-3 pr-4 font-medium">Şehir</th>
                  <th className="pb-3 pr-4 font-medium">Kaynak</th>
                  <th className="pb-3 font-medium">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {history.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4">{formatDate(item.recorded_at)}</td>
                    <td className="py-3 pr-4 font-medium text-navy">{item.price_type}</td>
                    <td className="py-3 pr-4 tabular-nums">{item.value} {item.unit}</td>
                    <td className="py-3 pr-4">{item.city || "—"}</td>
                    <td className="py-3 pr-4">{item.source_name}</td>
                    <td className="py-3">{item.is_demo ? "Demo · " : ""}{item.verification_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 rounded-lg bg-muted p-4 text-sm text-slate-600">Henüz fiyat geçmişi kaydı yok.</p>
        )}
      </section>
    </div>
  );
}
