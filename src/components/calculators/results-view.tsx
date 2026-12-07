"use client";

import { Info } from "lucide-react";
import type { BaseResult, Stat } from "@/lib/calculators/shared";
import { cn, formatNumber, formatTL, formatTL2 } from "@/lib/utils";
import { ComparisonChart, DistributionChart, PeriodChart, periodData } from "./charts";

function formatStat(s: Stat): string {
  switch (s.format) {
    case "currency":
      return formatTL(s.value) + (s.suffix ? ` ${s.suffix}` : "");
    case "currency2":
      return formatTL2(s.value).replace("₺", "").trim() + ` ${s.suffix ?? "₺"}`;
    case "years":
      return `${formatNumber(s.value)} yıl`;
    default:
      return formatNumber(s.value) + (s.suffix ? ` ${s.suffix}` : "");
  }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-white p-5">
      <h3 className="mb-4 font-semibold text-navy">{title}</h3>
      {children}
    </section>
  );
}

export function ResultsView({ result }: { result: BaseResult }) {
  const periods = periodData(result.stats);
  const hasItems = result.items.some((i) => i.amount > 0);
  const highest = result.items
    .filter((i) => i.amount > 0)
    .sort((a, b) => b.amount - a.amount)[0];

  return (
    <div className="space-y-5">
      <dl className="grid gap-3 sm:grid-cols-2">
        {result.stats.map((s) => (
          <div
            key={s.id}
            className={cn(
              "rounded-xl border p-4",
              s.emphasis ? "border-navy bg-navy text-white sm:col-span-2" : "border-border bg-white",
            )}
          >
            <dt className={cn("text-sm", s.emphasis ? "text-slate-300" : "text-slate-600")}>{s.label}</dt>
            <dd
              className={cn(
                "mt-1 font-bold tracking-tight tabular-nums",
                s.emphasis ? "text-3xl sm:text-4xl" : "text-xl text-navy",
              )}
            >
              {formatStat(s)}
            </dd>
            {s.note && (
              <p className={cn("mt-1 text-xs", s.emphasis ? "text-slate-300" : "text-slate-600")}>{s.note}</p>
            )}
          </div>
        ))}
      </dl>

      {highest && (
        <Section title="En yüksek maliyet kalemi">
          <p className="text-sm text-slate-600">
            <strong className="text-navy">{highest.label}</strong>
            <span className="ml-2 font-semibold tabular-nums text-brand-ink">{formatTL(highest.amount)}</span>
          </p>
        </Section>
      )}

      {hasItems && (
        <Section title="Gider dağılımı">
          <DistributionChart items={result.items} />
        </Section>
      )}

      {result.comparison && (
        <Section title={result.comparison.title}>
          <ComparisonChart comparison={result.comparison} />
        </Section>
      )}

      {periods && (
        <Section title="Aylık ve yıllık karşılaştırma">
          <PeriodChart rows={periods} />
        </Section>
      )}

      {result.notes.length > 0 && (
        <Section title="Kullanılan varsayımlar">
          <ul className="space-y-2 text-sm text-slate-700">
            {result.notes.map((n) => (
              <li key={n} className="flex gap-2.5">
                <Info className="mt-0.5 size-4 shrink-0 text-slate-500" aria-hidden />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <p className="rounded-lg border border-border bg-white px-4 py-3 text-xs text-slate-600">
        Veri güncelleme tarihi: 7 Aralık 2026. Kaynağı doğrulanmış güncel piyasa fiyatı bulunmayan değerler demo olarak belirtilir.
      </p>
    </div>
  );
}
