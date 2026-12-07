import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { editorialArticles, getEditorialArticle } from "@/data/articles";
import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/config";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const editorialArticle = getEditorialArticle(slug);
  if (editorialArticle) {
    return {
      title: editorialArticle.seoTitle,
      description: editorialArticle.seoDescription,
      alternates: { canonical: `/yazilar/${slug}` },
      openGraph: {
        type: "article",
        title: editorialArticle.seoTitle,
        description: editorialArticle.seoDescription,
        url: `/yazilar/${slug}`,
      },
      twitter: {
        card: "summary",
        title: editorialArticle.seoTitle,
        description: editorialArticle.seoDescription,
      },
    };
  }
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
    alternates: { canonical: `/yazilar/${slug}` },
    openGraph: {
      type: "article",
      title: data.seo_title || data.title,
      description: data.seo_description || data.summary,
      url: `/yazilar/${slug}`,
    },
    twitter: {
      card: "summary",
      title: data.seo_title || data.title,
      description: data.seo_description || data.summary,
    },
  };
}

export function generateStaticParams() {
  return editorialArticles.map((article) => ({ slug: article.slug }));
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
  const editorialArticle = getEditorialArticle(slug);
  if (editorialArticle) return <EditorialArticlePage article={editorialArticle} />;

  const supabase = await createClient();
  if (!supabase) notFound();

  const { data: article, error } = await supabase
    .from("articles")
    .select("id,title,slug,summary,body,published_at,updated_at,category_id")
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

  function EditorialArticlePage({
    article,
  }: {
    article: NonNullable<ReturnType<typeof getEditorialArticle>>;
  }) {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kacyazar.com.tr";
    const words = article.sections.flatMap((section) => section.paragraphs).join(" ").split(/\s+/).filter(Boolean).length;
    const readingMinutes = Math.max(1, Math.ceil(words / 180));
    const related = editorialArticles
      .filter((other) => other.category === article.category && other.slug !== article.slug)
      .slice(0, 3);
    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.seoDescription,
      datePublished: article.publishedAt,
      dateModified: article.publishedAt,
      inLanguage: "tr-TR",
      mainEntityOfPage: `${siteUrl}/yazilar/${article.slug}`,
      publisher: { "@type": "Organization", name: "Kaç Yazar", url: siteUrl },
    };

    return (
      <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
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
          <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
            <time dateTime={article.publishedAt}>
              Yayınlanma: {new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }).format(new Date(article.publishedAt))}
            </time>
            <span>{readingMinutes} dakika okuma</span>
            <span>{article.category}</span>
          </div>
          <div className="space-y-7 text-base leading-8 text-slate-700">
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="mb-2 text-xl font-bold leading-snug text-navy">{section.heading}</h2>
                <div className="space-y-4">
                  {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </section>
            ))}
          </div>
          <p className="mt-8 rounded-lg bg-muted p-4 text-sm leading-6 text-slate-700">
            Bu rehber Kaç Yazar’ın kullanıcı girdilerine dayalı hesaplama yöntemini açıklar. Piyasa fiyatı veya resmi finansal tavsiye değildir.
          </p>
          <p className="mt-6">
            <Link className="font-semibold text-brand-ink underline underline-offset-4" href={article.calculatorHref}>
              İlgili hesaplama aracını aç
            </Link>
          </p>
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="text-sm font-semibold text-navy">Yazıyı paylaş</h2>
            <div className="mt-3 flex flex-wrap gap-3 text-sm">
              <a className="underline" href={`https://wa.me/?text=${encodeURIComponent(`${article.title} ${siteUrl}/yazilar/${article.slug}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a className="underline" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(`${siteUrl}/yazilar/${article.slug}`)}`} target="_blank" rel="noopener noreferrer">X / Twitter</a>
            </div>
          </div>
          {related.length > 0 && (
            <aside className="mt-10 border-t border-border pt-8">
              <h2 className="text-xl font-bold text-navy">İlgili yazılar</h2>
              <ul className="mt-4 space-y-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link className="font-semibold text-navy hover:underline" href={`/yazilar/${item.slug}`}>{item.title}</Link>
                    <p className="mt-1 text-sm text-slate-600">{item.summary}</p>
                  </li>
                ))}
              </ul>
            </aside>
          )}
        </article>
      </>
    );
  }
  if (!article) notFound();
  let related: Array<{ slug: string; title: string; summary: string }> = [];
  if (article.category_id) {
    const { data } = await supabase
      .from("articles")
      .select("slug,title,summary")
      .eq("status", "published")
      .eq("category_id", article.category_id)
      .neq("id", article.id)
      .order("published_at", { ascending: false })
      .limit(3);
    related = data ?? [];
  }
  const words = article.body.trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(words / 180));
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kacyazar.com.tr";
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    datePublished: article.published_at,
    dateModified: article.updated_at || article.published_at,
    inLanguage: "tr-TR",
    mainEntityOfPage: `${siteUrl}/yazilar/${slug}`,
    publisher: {
      "@type": "Organization",
      name: "Kaç Yazar",
      url: siteUrl,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema).replace(/</g, "\\u003c") }} />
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
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
          {article.published_at && (
            <time dateTime={article.published_at}>
              Yayınlanma: {new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }).format(new Date(article.published_at))}
            </time>
          )}
          {article.updated_at && (
            <time dateTime={article.updated_at}>
              Güncelleme: {new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "Europe/Istanbul" }).format(new Date(article.updated_at))}
            </time>
          )}
          <span>{readingMinutes} dakika okuma</span>
        </div>
        <div className="space-y-4 text-base leading-8 text-slate-700">
          {article.body.split(/\r?\n/).filter(Boolean).map((paragraph: string, index: number) => (
            <p key={`${index}-${paragraph.slice(0, 24)}`}>{paragraph}</p>
          ))}
        </div>
        <div className="mt-8 border-t border-border pt-6">
          <h2 className="text-sm font-semibold text-navy">Yazıyı paylaş</h2>
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            <a className="underline" href={`https://wa.me/?text=${encodeURIComponent(`${article.title} ${siteUrl}/yazilar/${slug}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a className="underline" href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(`${siteUrl}/yazilar/${slug}`)}`} target="_blank" rel="noopener noreferrer">X / Twitter</a>
          </div>
        </div>
        {related.length > 0 && (
          <aside className="mt-10 border-t border-border pt-8">
            <h2 className="text-xl font-bold text-navy">İlgili yazılar</h2>
            <ul className="mt-4 space-y-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link className="font-semibold text-navy hover:underline" href={`/yazilar/${item.slug}`}>{item.title}</Link>
                  {item.summary && <p className="mt-1 text-sm text-slate-600">{item.summary}</p>}
                </li>
              ))}
            </ul>
          </aside>
        )}
      </article>
    </>
  );
}
