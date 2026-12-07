import { Breadcrumb, type BreadcrumbItem } from "./breadcrumb";

export function PageHeader({
  breadcrumb,
  title,
  description,
  icon: Icon,
}: {
  breadcrumb: BreadcrumbItem[];
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://kacyazar.com.tr";
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumb.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${siteUrl}${item.href}` } : {}),
    })),
  };
  return (
    <div className="border-b border-border bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c") }}
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Breadcrumb items={breadcrumb} />
        <div className="mt-5 flex items-start gap-4">
          {Icon && (
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
              <Icon className="size-6" aria-hidden />
            </span>
          )}
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              {title}
            </h1>
            {description && (
              <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-600">
                {description}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
