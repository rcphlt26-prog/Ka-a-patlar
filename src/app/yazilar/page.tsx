import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/config";

export default function ArticlesPage() {
  return (
    <>
      <PageHeader title="Yazılar" description="KaçaPatlar? rehberleri ve maliyet notları." breadcrumb={[{ label: "Ana sayfa", href: "/" }, { label: "Yazılar" }]} />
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
  const supabase = await createClient();
  if (!supabase) {
    return (
        <p className="mx-auto my-12 max-w-6xl px-4 text-sm text-slate-600 sm:px-6">
          Yazılar şu anda yüklenemiyor. Lütfen daha sonra tekrar dene.
        </p>
    );
  }

  const { data: articles, error } = await supabase
    .from("articles")
    .select("id,slug,title,summary,published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error) logSupabaseError("public_article_list", error);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      {error ? (
        <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Yazılar yüklenemedi. Lütfen daha sonra tekrar dene.
        </p>
      ) : articles?.length ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <li key={article.id}>
              <article className="h-full rounded-xl border border-border bg-white p-5 shadow-sm">
                <h2 className="text-lg font-semibold text-navy">
                  <Link href={`/yazilar/${article.slug}`} className="hover:underline">
                    {article.title}
                  </Link>
                </h2>
                {article.summary && <p className="mt-3 text-sm leading-relaxed text-slate-600">{article.summary}</p>}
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
