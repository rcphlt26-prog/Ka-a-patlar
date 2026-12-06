import {
  type BaseResult,
  type CalcInput,
  type CalcOutcome,
  type FieldSpec,
  MAX_AMOUNT,
  item,
  runCalculation,
  stat,
} from "./shared";

const money = (name: string, label: string, group: string, def: number, hint?: string): FieldSpec => ({
  name, label, group, unit: "₺/ay", min: 0, max: MAX_AMOUNT, default: def, demo: true, hint,
});

export const livingCostFields: FieldSpec[] = [
  money("rent", "kira", "Konut", 15000),
  money("dues", "aidat", "Konut", 1000),
  money("electricity", "elektrik", "Konut", 700),
  money("water", "su", "Konut", 300),
  money("gas", "doğalgaz", "Konut", 800, "Aylık ortalama; kışın yüksek, yazın düşük olur."),
  money("internet", "internet ve telefon", "Konut", 500),
  money("groceries", "market", "Günlük yaşam", 8000),
  money("eatingOut", "dışarıda yemek", "Günlük yaşam", 3000),
  money("transport", "ulaşım", "Günlük yaşam", 1500),
  money("health", "sağlık ve bakım", "Günlük yaşam", 500),
  money("clothing", "giyim", "Günlük yaşam", 1000),
  money("subscriptions", "abonelikler", "Keyif", 500),
  money("entertainment", "eğlence ve hobiler", "Keyif", 1500),
  money("other", "diğer giderler", "Keyif", 1000),
  { name: "income", label: "aylık net gelir", group: "Gelir (isteğe bağlı)", unit: "₺/ay", min: 0, max: MAX_AMOUNT, default: 0, optional: true, hint: "Girersen giderlerin gelirinin ne kadarını tuttuğu da gösterilir." },
];

export type LivingCostInput = Record<(typeof livingCostFields)[number]["name"], number>;

export type LivingCostResult = BaseResult & {
  monthlyTotal: number;
  yearlyTotal: number;
  dailyTotal: number;
  /** Gelir girilmediyse null. */
  remaining: number | null;
  expenseShare: number | null;
};

export function calculateLivingCost(input: CalcInput): CalcOutcome<LivingCostResult> {
  return runCalculation(input, livingCostFields, (v) => {
    const items = [
      item("rent", "Kira", v.rent),
      item("dues", "Aidat", v.dues),
      item("electricity", "Elektrik", v.electricity),
      item("water", "Su", v.water),
      item("gas", "Doğalgaz", v.gas),
      item("internet", "İnternet ve telefon", v.internet),
      item("groceries", "Market", v.groceries),
      item("eatingOut", "Dışarıda yemek", v.eatingOut),
      item("transport", "Ulaşım", v.transport),
      item("health", "Sağlık ve bakım", v.health),
      item("clothing", "Giyim", v.clothing),
      item("subscriptions", "Abonelikler", v.subscriptions),
      item("entertainment", "Eğlence ve hobiler", v.entertainment),
      item("other", "Diğer", v.other),
    ];
    const monthlyTotal = items.reduce((a, i) => a + i.amount, 0);
    const yearlyTotal = monthlyTotal * 12;
    const dailyTotal = yearlyTotal / 365;
    const hasIncome = v.income > 0;
    const remaining = hasIncome ? v.income - monthlyTotal : null;
    const expenseShare = hasIncome ? (monthlyTotal / v.income) * 100 : null;

    const stats = [
      stat({ kind: "monthly", label: "Aylık maliyet", value: monthlyTotal, format: "currency", emphasis: true }),
      stat({ kind: "yearly", label: "Yıllık maliyet", value: yearlyTotal, format: "currency" }),
      stat({ kind: "perUnit", label: "Günlük maliyet", value: dailyTotal, format: "currency" }),
    ];
    const notes: string[] = ["Ani giderler (tamir, sağlık, taşınma) için ayrıca bir birikim payı ayırmak iyi olur."];
    if (remaining !== null && expenseShare !== null) {
      stats.push(stat({ kind: "other", label: remaining >= 0 ? "Aylık gelirden kalan" : "Aylık açık", value: Math.abs(remaining), format: "currency", note: `Giderler gelirin %${expenseShare.toFixed(0)}'i` }));
      if (remaining < 0) notes.push("Giderlerin gelirinden fazla; kalemleri gözden geçirmen gerekebilir.");
    }

    return { items, stats, notes, monthlyTotal, yearlyTotal, dailyTotal, remaining, expenseShare };
  });
}
