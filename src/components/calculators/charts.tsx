"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Comparison, CostItem, Stat } from "@/lib/calculators/shared";
import { formatCompact, formatTL } from "@/lib/utils";

const COLORS = [
  "#F97316", "#111827", "#64748B", "#FDBA74", "#334155", "#C2410C",
  "#94A3B8", "#FB923C", "#1E293B", "#FED7AA", "#475569", "#CBD5E1",
];

const tooltipFormatter = (value: unknown) => formatTL(Number(value));

function ChartFrame({
  label,
  height,
  children,
}: {
  label: string;
  height: number;
  children: React.ReactElement;
}) {
  return (
    <div role="img" aria-label={label} className="w-full min-w-0" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {children}
      </ResponsiveContainer>
    </div>
  );
}

/** Gider dağılımı: halka grafik ve erişilebilir döküm listesi. */
export function DistributionChart({ items }: { items: CostItem[] }) {
  const data = items.filter((i) => i.amount > 0).sort((a, b) => b.amount - a.amount);
  const total = data.reduce((a, i) => a + i.amount, 0);

  if (total <= 0) {
    return <p className="text-sm text-slate-600">Tüm kalemler 0 ₺ olduğu için dağılım gösterilemiyor.</p>;
  }

  return (
    <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
      <ChartFrame label="Gider dağılımı halka grafiği" height={224}>
        <PieChart>
          <Pie
            data={data}
            dataKey="amount"
            nameKey="label"
            innerRadius="58%"
            outerRadius="95%"
            paddingAngle={data.length > 1 ? 2 : 0}
            stroke="none"
            isAnimationActive={false}
          >
            {data.map((d, i) => (
              <Cell key={d.key} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={tooltipFormatter} />
        </PieChart>
      </ChartFrame>

      <ul className="min-w-0 divide-y divide-border text-sm">
        {data.map((d, i) => (
          <li key={d.key} className="flex items-center gap-3 py-2">
            <span
              aria-hidden
              className="size-3 shrink-0 rounded-sm"
              style={{ backgroundColor: COLORS[i % COLORS.length] }}
            />
            <span className="min-w-0 flex-1 text-slate-700">{d.label}</span>
            <span className="shrink-0 font-medium tabular-nums text-navy">{formatTL(d.amount)}</span>
            <span className="w-12 shrink-0 text-right tabular-nums text-slate-600">
              %{((d.amount / total) * 100).toFixed(0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Alternatiflerin karşılaştırması: tek seri düz, çok seri yığılı sütun. */
export function ComparisonChart({ comparison }: { comparison: Comparison }) {
  const { series, rows } = comparison;
  const data = rows.map((r) => ({ name: r.label, ...r.values }));
  const stacked = series.length > 1;

  return (
    <div>
      <ChartFrame label={comparison.title} height={260}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
          <YAxis tickFormatter={formatCompact} tickLine={false} axisLine={false} width={48} fontSize={12} />
          <Tooltip formatter={tooltipFormatter} cursor={{ fill: "#f1f5f9" }} />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stackId={stacked ? "toplam" : undefined}
              fill={COLORS[i % COLORS.length]}
              radius={stacked ? 0 : [6, 6, 0, 0]}
              isAnimationActive={false}
            >
              {!stacked &&
                rows.map((r, idx) => <Cell key={r.label} fill={COLORS[idx === 0 ? 1 : 0]} />)}
            </Bar>
          ))}
        </BarChart>
      </ChartFrame>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[20rem] text-sm">
          <caption className="sr-only">{comparison.title}</caption>
          <thead>
            <tr className="border-b border-border text-left text-slate-600">
              <th scope="col" className="py-2 pr-3 font-medium">Seçenek</th>
              {series.map((s) => (
                <th key={s.key} scope="col" className="py-2 pr-3 text-right font-medium">{s.label}</th>
              ))}
              {stacked && <th scope="col" className="py-2 text-right font-medium">Toplam</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-border last:border-0">
                <th scope="row" className="py-2 pr-3 text-left font-medium text-navy">{r.label}</th>
                {series.map((s) => (
                  <td key={s.key} className="py-2 pr-3 text-right tabular-nums">{formatTL(r.values[s.key] ?? 0)}</td>
                ))}
                {stacked && (
                  <td className="py-2 text-right font-semibold tabular-nums text-navy">
                    {formatTL(series.reduce((a, s) => a + (r.values[s.key] ?? 0), 0))}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Aylık / yıllık (ve varsa toplam) maliyet karşılaştırması. */
export function periodData(stats: Stat[]) {
  const pick = (kind: Stat["kind"]) => stats.find((s) => s.kind === kind);
  const monthly = pick("monthly");
  const yearly = pick("yearly");
  if (!monthly || !yearly) return null;
  const rows = [
    { name: "Aylık", amount: monthly.value },
    { name: "Yıllık", amount: yearly.value },
  ];
  const total = pick("total");
  if (total && total.value !== yearly.value) rows.push({ name: "Toplam", amount: total.value });
  return rows;
}

export function PeriodChart({ rows }: { rows: { name: string; amount: number }[] }) {
  return (
    <ChartFrame label="Aylık ve yıllık maliyet karşılaştırması" height={220}>
      <BarChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
        <YAxis tickFormatter={formatCompact} tickLine={false} axisLine={false} width={48} fontSize={12} />
        <Tooltip formatter={tooltipFormatter} cursor={{ fill: "#f1f5f9" }} />
        <Bar dataKey="amount" name="Maliyet" radius={[6, 6, 0, 0]} isAnimationActive={false}>
          {rows.map((r, i) => (
            <Cell key={r.name} fill={COLORS[i === 0 ? 0 : 1]} />
          ))}
        </Bar>
      </BarChart>
    </ChartFrame>
  );
}
