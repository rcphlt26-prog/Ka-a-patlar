import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Calculator, Eye, Gauge, Wallet } from "lucide-react";
import { connection } from "next/server";
import { logSupabaseError } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/supabase/admin";

type ToolMetric = { calculator_id: string; slug: string; title: string; uses: number };
type PageMetric = { path: string; views: number };
type DashboardMetrics = {
  total_calculations: number;
  daily_usage: number;
  monthly_usage: number;
  top_tools: ToolMetric[];
  top_pages: PageMetric[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readDashboardMetrics(value: unknown): DashboardMetrics | null {
  if (!isRecord(value)) return null;
  const { total_calculations, daily_usage, monthly_usage, top_tools, top_pages } = value;
  if (
    typeof total_calculations !== "number" ||
    typeof daily_usage !== "number" ||
    typeof monthly_usage !== "number" ||
    !Array.isArray(top_tools) ||
    !Array.isArray(top_pages)
  ) {
    return null;
  }

  const tools: ToolMetric[] = [];
  for (const item of top_tools) {
    if (
      isRecord(item) &&
      typeof item.calculator_id === "string" &&
      typeof item.slug === "string" &&
      typeof item.title === "string" &&
      typeof item.uses === "number"
    ) {
      tools.push({
        calculator_id: item.calculator_id,
        slug: item.slug,
        title: item.title,
        uses: item.uses,
      });
    }
  }

  const pages: PageMetric[] = [];
  for (const item of top_pages) {
    if (isRecord(item) && typeof item.path === "string" && typeof item.views === "number") {
      pages.push({ path: item.path, views: item.views });
    }
  }

  return { total_calculations, daily_usage, monthly_usage, top_tools: tools, top_pages: pages };
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("tr-TR").format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Istanbul",
  }).format(new Date(value));
}

function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof Calculator;
}) {
  return (
    <article className="rounded-xl border border-border bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-600">{label}</p>
          <p className="mt-3 text-3xl font-bold tabular-nums text-navy">{value}</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-brand-ink">
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
      <p className="mt-3 text-xs text-slate-500">{hint}</p>
    </article>
  );
}

export default async function AdminDashboardPage() {
  await connection();
  const { supabase } = await requireAdmin();
  const [metricsResult, pricesResult] = await Promise.all([
    supabase.rpc("admin_dashboard_metrics"),
    supabase
      .from("price_data")
      .select("id,price_type,value,unit,city,source_name,verification_status,is_demo,updated_at")
      .order("updated_at", { ascending: false })
      .limit(6),
  ]);

  if (metricsResult.error) logSupabaseError("admin_dashboard_metrics", metricsResult.error);
  if (pricesResult.error) logSupabaseError("admin_dashboard_recent_prices", pricesResult.error);
  const metrics = metricsResult.error ? null : readDashboardMetrics(metricsResult.data);
  const priceRows = pricesResult.error ? [] : pricesResult.data ?? [];
  const statsError = metricsResult.error || (!metricsResult.error && !metrics);
  const recentPricesError = Boolean(pricesResult.error);

  const cards = [
    {
      label: "Toplam hesaplama",
      value: metrics ? formatNumber(metrics.total_calculations) : "—",
      hint: "Kaydedilmiş gerçek kullanım kayıtları",
      icon: Calculator,
    },
    {
      label: "Bugünkü kullanım",
      value: metrics ? formatNumber(metrics.daily_usage) : "—",
      hint: "Türkiye saatine göre bugün",
      icon: ArrowUpRight,
    },
    {
      label: "Bu ay",
      value: metrics ? formatNumber(metrics.monthly_usage) : "—",
      hint: "Türkiye saatine göre ay başından beri",
      icon: ArrowDownRight,
    },
    {
      label: "İzlenen sayfa",
      value: metrics ? formatNumber(metrics.top_pages.reduce((sum, page) => sum + page.views, 0)) : "—",
      hint: "Son 30 günde ilk 5 sayfanın görüntülenmesi",
      icon: Eye,
    },
  ];

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-bold text-navy">Genel bakış</h2>
        <p className="mt-1 text-sm text-slate-600">Panel verileri Supabase kayıtlarından canlı okunur.</p>
      </section>

      {statsError && (
        <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          İstatistikler alınamadı. Yönetim migration’ının uygulandığını ve veritabanı bağlantısını kontrol et.
        </p>
      )}
      {recentPricesError && (
        <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Son fiyat güncellemeleri şu anda alınamadı.
        </p>
      )}

      <section aria-label="Kullanım istatistikleri" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => <MetricCard key={card.label} {...card} />)}
      </section>

      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <section className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-navy">En çok kullanılan araçlar</h2>
              <p className="mt-1 text-xs text-slate-500">Kaydedilmiş hesaplama kullanımına göre</p>
            </div>
            <Gauge className="size-5 text-brand-ink" aria-hidden />
          </div>
          {metrics?.top_tools.length ? (
            <ol className="mt-4 divide-y divide-border">
              {metrics.top_tools.map((tool, index) => (
                <li key={tool.calculator_id} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-slate-600">
                      {index + 1}
                    </span>
                    <Link href={`/hesapla/${tool.slug}`} className="truncate text-sm font-medium text-navy hover:underline">
                      {tool.title}
                    </Link>
                  </div>
                  <span className="shrink-0 text-sm tabular-nums text-slate-600">{formatNumber(tool.uses)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-5 rounded-lg bg-muted p-4 text-sm text-slate-600">
              {metrics ? "Henüz hesaplama kullanım kaydı yok." : "İstatistik verisi yok."}
            </p>
          )}
        </section>

        <section className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-navy">En çok görüntülenen sayfalar</h2>
              <p className="mt-1 text-xs text-slate-500">Son 30 gün</p>
            </div>
            <Eye className="size-5 text-brand-ink" aria-hidden />
          </div>
          {metrics?.top_pages.length ? (
            <ol className="mt-4 divide-y divide-border">
              {metrics.top_pages.map((page, index) => (
                <li key={page.path} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-slate-600">
                      {index + 1}
                    </span>
                    <span className="truncate text-sm font-medium text-navy">{page.path}</span>
                  </div>
                  <span className="shrink-0 text-sm tabular-nums text-slate-600">{formatNumber(page.views)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-5 rounded-lg bg-muted p-4 text-sm text-slate-600">
              {metrics ? "Henüz görüntülenme kaydı yok." : "İstatistik verisi yok."}
            </p>
          )}
        </section>

        <section className="min-w-0 rounded-xl border border-border bg-white p-5 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-navy">Son fiyat güncellemeleri</h2>
              <p className="mt-1 text-xs text-slate-500">Fiyat geçmişi her kayıt veya düzenlemede otomatik tutulur.</p>
            </div>
            <Wallet className="size-5 text-brand-ink" aria-hidden />
          </div>
          {priceRows.length ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="pb-3 pr-4 font-medium">Tür</th>
                    <th className="pb-3 pr-4 font-medium">Değer</th>
                    <th className="pb-3 pr-4 font-medium">Şehir</th>
                    <th className="pb-3 pr-4 font-medium">Kaynak</th>
                    <th className="pb-3 pr-4 font-medium">Durum</th>
                    <th className="pb-3 font-medium">Güncelleme</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {priceRows.map((price) => (
                    <tr key={price.id}>
                      <td className="py-3 pr-4 font-medium text-navy">{price.price_type}</td>
                      <td className="py-3 pr-4 tabular-nums">{price.value} {price.unit}</td>
                      <td className="py-3 pr-4">{price.city || "—"}</td>
                      <td className="py-3 pr-4">{price.source_name}</td>
                      <td className="py-3 pr-4">
                        {price.is_demo ? "Demo · " : ""}
                        {price.verification_status}
                      </td>
                      <td className="py-3">{formatDate(price.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-5 rounded-lg bg-muted p-4 text-sm text-slate-600">
              {recentPricesError ? "Fiyat verileri alınamadı." : "Henüz fiyat kaydı yok."}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
