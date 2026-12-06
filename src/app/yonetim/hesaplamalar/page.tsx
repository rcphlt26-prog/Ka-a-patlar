import { connection } from "next/server";
import { logSupabaseError } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/supabase/admin";
import { CalculatorAdminForm } from "@/components/admin/admin-forms";

type CategoryOption = { id: string; slug: string; title: string };
type CalculatorRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category_id: string | null;
  status: string;
  seo_title: string;
  seo_description: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export default async function AdminCalculatorsPage() {
  await connection();
  const { supabase } = await requireAdmin();
  const [categoriesResult, calculatorsResult] = await Promise.all([
    supabase.from("categories").select("id,slug,title").order("sort_order"),
    supabase
      .from("calculators")
      .select("id,slug,title,description,category_id,status,metadata,updated_at")
      .order("updated_at", { ascending: false }),
  ]);

  if (categoriesResult.error) logSupabaseError("admin_calculator_categories", categoriesResult.error);
  if (calculatorsResult.error) logSupabaseError("admin_calculator_list", calculatorsResult.error);
  if (categoriesResult.error || calculatorsResult.error) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        Hesaplama kayıtları alınamadı. Veritabanı bağlantısını ve RLS ayarlarını kontrol et.
      </p>
    );
  }

  const categories: CategoryOption[] = categoriesResult.data ?? [];
  const calculators: CalculatorRow[] = (calculatorsResult.data ?? []).map((calculator) => {
    const metadata = isRecord(calculator.metadata) ? calculator.metadata : {};
    return {
      id: calculator.id,
      slug: calculator.slug,
      title: calculator.title,
      description: calculator.description,
      category_id: calculator.category_id,
      status: calculator.status,
      seo_title: typeof metadata.seo_title === "string" ? metadata.seo_title : "",
      seo_description: typeof metadata.seo_description === "string" ? metadata.seo_description : "",
    };
  });

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-bold text-navy">Hesaplama yönetimi</h2>
        <p className="mt-1 text-sm text-slate-600">
          Kayıtları düzenle, kategori/SEO alanlarını değiştir veya durumu arşivleyerek yayından kaldır.
        </p>
      </section>

      <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
        <h3 className="mb-4 font-semibold text-navy">Yeni hesaplama kaydı</h3>
        <CalculatorAdminForm categories={categories} />
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-navy">Mevcut kayıtlar ({calculators.length})</h3>
        {calculators.length ? calculators.map((calculator) => (
          <details key={calculator.id} className="group rounded-xl border border-border bg-white shadow-sm">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <span className="block truncate font-semibold text-navy">{calculator.title}</span>
                <span className="mt-1 block text-xs text-slate-500">/{calculator.slug} · {calculator.status}</span>
              </span>
              <span className="text-sm font-medium text-brand-ink group-open:hidden">Düzenle</span>
            </summary>
            <div className="border-t border-border p-4 sm:p-5">
              <CalculatorAdminForm categories={categories} calculator={calculator} />
            </div>
          </details>
        )) : (
          <p className="rounded-lg bg-white p-4 text-sm text-slate-600">Henüz hesaplama kaydı yok.</p>
        )}
      </section>
    </div>
  );
}
