import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { editorialArticles } from "@/data/articles";
import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Yazılar",
  description: "Kaç Yazar'ın maliyet hesaplama rehberleri, bütçe notları ve pratik bilgiler.",
  alternates: { canonical: "/yazilar" },
};

export default function ArticlesPage() {
  return (
    <>
      <PageHeader title="Yazılar" description="Kaç Yazar rehberleri ve maliyet notları." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Yazılar" }]} />
      <Suspense
        fallback={
          <p className="mx-auto my-12 max-w-6xl px-4 text-sm text-slate-600 sm:px-6">
            Yazılar yükleniyor…
          </p>
        }
      >
        <ArticleList />
      </Suspense>
    </>
  );
}

async function ArticleList() {
  type ArticleCardData = {
    id: string;
    slug: string;
    title: string;
    summary: string;
    published_at: string | null;
    category?: string;
  };
  let articles: ArticleCardData[] = editorialArticles.map((article) => ({
    id: `editorial-${article.slug}`,
    slug: article.slug,
    title: article.title,
    summary: article.summary,
    published_at: article.publishedAt,
    category: article.category,
  }));

  const supabase = await createClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("articles")
      .select("id,slug,title,summary,published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error) {
      logSupabaseError("public_article_list", error);
    } else {
      const editorialSlugs = new Set(editorialArticles.map((article) => article.slug));
      articles = [
        ...articles,
        ...(data ?? [])
          .filter((article) => !editorialSlugs.has(article.slug))
          .map((article) => ({ ...article, category: undefined })),
      ].sort((a, b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""));
    }
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      {articles.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <li key={article.id}>
              <article className="h-full rounded-xl border border-border bg-white p-5 shadow-sm">
                {article.category && <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-brand-ink">{article.category}</p>}
                <h2 className="text-lg font-semibold text-navy">
                  <Link href={`/yazilar/${article.slug}`} className="hover:underline">
                    {article.title}
                  </Link>
                </h2>
                {article.summary && <p className="mt-3 text-sm leading-relaxed text-slate-600">{article.summary}</p>}
                {article.published_at && (
                  <time className="mt-4 block text-xs text-slate-500" dateTime={article.published_at}>
                    {new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }).format(new Date(article.published_at))}
                  </time>
                )}
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg bg-white p-5 text-sm text-slate-600">
          Henüz yayımlanmış yazı yok.
        </p>
      )}
    </section>
  );
}
