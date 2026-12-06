import { Badge } from "@/components/ui/badge";
import { formatTL } from "@/lib/utils";

// Yalnızca görsel örnek: gerçek fiyat verisi değildir.
const lines = [
  { label: "Mama (1 ay)", amount: 850 },
  { label: "Kum ve temizlik", amount: 400 },
  { label: "Kap, yatak, tasma", amount: 600 },
  { label: "Veteriner kontrolü", amount: 1200 },
  { label: "Aşı ve parazit", amount: 900 },
];

export function ReceiptDemo() {
  const total = lines.reduce((sum, l) => sum + l.amount, 0);

  return (
    <figure className="mx-auto w-full max-w-sm">
      <div className="rotate-1 text-navy">
        <div className="bg-white px-6 pt-6 pb-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Kedi sahiplenmek, ilk ay</p>
              <p className="mt-0.5 text-xs text-slate-600">Örnek döküm</p>
            </div>
            <Badge variant="solid">Demo</Badge>
          </div>

          <dl className="mt-5 space-y-2.5 border-y border-dashed border-slate-300 py-4 text-sm">
            {lines.map((l) => (
              <div key={l.label} className="flex justify-between gap-4">
                <dt className="text-slate-700">{l.label}</dt>
                <dd className="font-medium tabular-nums">{formatTL(l.amount)}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 flex items-baseline justify-between gap-4">
            <span className="text-sm font-semibold">Toplam</span>
            <span className="text-3xl font-bold tracking-tight tabular-nums">
              {formatTL(total)}
            </span>
          </div>
        </div>
        <div className="receipt-edge" aria-hidden />
      </div>
      <figcaption className="mt-4 text-center text-xs leading-relaxed text-slate-400">
        Rakamlar tasarımı göstermek için uydurulmuş örnektir; gerçek fiyat
        değildir.
      </figcaption>
    </figure>
  );
}
