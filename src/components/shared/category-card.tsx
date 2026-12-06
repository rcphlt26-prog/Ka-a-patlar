import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/data/categories";
import { getCalculatorsByCategory } from "@/data/calculators";

export function CategoryCard({ category }: { category: Category }) {
  const Icon = category.icon;
  const count = getCalculatorsByCategory(category.slug).length;

  return (
    <Link
      href={`/kategori/${category.slug}`}
      className="group flex h-full flex-col rounded-xl border border-border bg-white p-5 transition-colors hover:border-brand"
    >
      <div className="flex items-start justify-between">
        <span className="flex size-11 items-center justify-center rounded-lg bg-navy text-white">
          <Icon className="size-5" aria-hidden />
        </span>
        <ArrowUpRight
          aria-hidden
          className="size-5 text-slate-400 transition-colors group-hover:text-brand-ink"
        />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-navy">{category.title}</h3>
      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
        {category.description}
      </p>
      <p className="mt-4 text-sm font-medium text-slate-700">{count} hesaplama</p>
    </Link>
  );
}
