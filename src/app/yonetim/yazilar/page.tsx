import { connection } from "next/server";
import { logSupabaseError } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/supabase/admin";
import { ArticleAdminForm } from "@/components/admin/admin-forms";

type CategoryOption = { id: string; slug: string; title: string };

export default async function AdminArticlesPage() {
  await connection();
  const { supabase } = await requireAdmin();
  const [categoriesResult, articlesResult] = await Promise.all([
    supabase.from("categories").select("id,slug,title").order("sort_order"),
    supabase
      .from("articles")
      .select("id,title,slug,summary,body,category_id,seo_title,seo_description,status,updated_at")
      .order("updated_at", { ascending: false }),
  ]);

  if (categoriesResult.error) logSupabaseError("admin_article_categories", categoriesResult.error);
  if (articlesResult.error) logSupabaseError("admin_article_list", articlesResult.error);
  if (categoriesResult.error || articlesResult.error) {
    return (
      <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        Blog yazıları alınamadı. Yönetim migration’ının uygulandığını kontrol et.
      </p>
    );
  }

  const categories: CategoryOption[] = categoriesResult.data ?? [];
  const articles = articlesResult.data ?? [];

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xl font-bold text-navy">Blog yönetimi</h2>
        <p className="mt-1 text-sm text-slate-600">Taslakları kaydet, SEO alanlarını düzenle ve yazıları yayınla.</p>
      </section>

      <section className="rounded-xl border border-border bg-white p-5 shadow-sm">
        <h3 className="mb-4 font-semibold text-navy">Yeni yazı</h3>
        <ArticleAdminForm categories={categories} />
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-navy">Yazılar ({articles.length})</h3>
        {articles.length ? articles.map((article) => (
          <details key={article.id} className="rounded-xl border border-border bg-white shadow-sm">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-semibold text-navy">{article.title}</span>
                <span className="mt-1 block text-xs text-slate-500">/{article.slug} · {article.status}</span>
              </span>
              <span className="text-sm font-medium text-brand-ink">Düzenle</span>
            </summary>
            <div className="border-t border-border p-4 sm:p-5">
              <ArticleAdminForm
                categories={categories}
                article={{
                  id: article.id,
                  title: article.title,
                  slug: article.slug,
                  summary: article.summary,
                  body: article.body,
                  category_id: article.category_id,
                  seo_title: article.seo_title,
                  seo_description: article.seo_description,
                  status: article.status,
                }}
              />
            </div>
          </details>
        )) : (
          <p className="rounded-lg bg-white p-4 text-sm text-slate-600">Henüz blog yazısı yok.</p>
        )}
      </section>
    </div>
  );
}
