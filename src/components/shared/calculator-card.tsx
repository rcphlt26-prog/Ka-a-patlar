import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { Calculator } from "@/data/calculators";
import { getCategory } from "@/data/categories";
import { cn, formatDate } from "@/lib/utils";

export function CalculatorCard({
  calculator,
  variant = "default",
  showDate = false,
}: {
  calculator: Calculator;
  variant?: "default" | "compact";
  showDate?: boolean;
}) {
  const Icon = calculator.icon;
  const category = getCategory(calculator.categorySlug);
  const compact = variant === "compact";

  return (
    <Link
      href={`/hesapla/${calculator.slug}`}
      className={cn(
        "group flex h-full rounded-xl border border-border bg-white transition-colors hover:border-brand",
        compact ? "items-center gap-4 p-4" : "flex-col p-5",
      )}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-lg bg-accent text-brand-ink",
          compact ? "size-10" : "size-11",
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>

      <div className={cn("min-w-0 flex-1", !compact && "mt-4 flex flex-col")}>
        <h3 className="font-semibold text-navy group-hover:underline">
          {calculator.title}
        </h3>
        {!compact && (
          <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
            {calculator.description}
          </p>
        )}
        <p className={cn("text-sm text-slate-600", compact ? "mt-0.5" : "mt-4")}>
          {category?.title}
        </p>
        {showDate && (
          <p className="text-sm text-slate-600">
            Eklendi: {formatDate(calculator.addedAt)}
          </p>
        )}
      </div>

      <Badge
        variant={calculator.live ? "solid" : "muted"}
        className={cn(!compact && "mt-3 self-start")}
      >
        {calculator.live ? "Hesapla" : "Yakında"}
      </Badge>
    </Link>
  );
}
