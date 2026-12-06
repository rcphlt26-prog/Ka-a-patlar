import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/config";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  if (!supabase) return {};

  const { data, error } = await supabase
    .from("articles")
    .select("title,summary,seo_title,seo_description")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    logSupabaseError("public_article_metadata", error);
    return {};
  }
  if (!data) return {};

  return {
    title: data.seo_title || data.title,
    description: data.seo_description || data.summary,
  };
}

export default function ArticlePage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <p className="mx-auto my-12 max-w-3xl px-4 text-sm text-slate-600">
          Yazı yükleniyor…
        </p>
      }
    >
      <ArticleContent params={params} />
    </Suspense>
  );
}

async function ArticleContent({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  if (!supabase) notFound();

  const { data: article, error } = await supabase
    .from("articles")
    .select("title,summary,body,published_at")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    logSupabaseError("public_article_read", error);
    return (
      <p role="alert" className="mx-auto my-12 max-w-3xl px-4 text-sm text-slate-600">
        Yazı şu anda yüklenemiyor. Lütfen daha sonra tekrar dene.
      </p>
    );
  }
  if (!article) notFound();

  return (
    <>
      <PageHeader
        title={article.title}
        description={article.summary}
        breadcrumb={[
          { label: "Ana sayfa", href: "/" },
          { label: "Yazılar", href: "/yazilar" },
          { label: article.title },
        ]}
      />
      <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        {article.published_at && (
          <p className="mb-6 text-sm text-slate-500">
            {new Intl.DateTimeFormat("tr-TR", {
              dateStyle: "long",
              timeZone: "Europe/Istanbul",
            }).format(new Date(article.published_at))}
          </p>
        )}
        <div className="space-y-4 text-base leading-8 text-slate-700">
          {article.body.split(/\r?\n/).filter(Boolean).map((paragraph: string, index: number) => (
            <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
          ))}
        </div>
      </article>
    </>
  );
}
