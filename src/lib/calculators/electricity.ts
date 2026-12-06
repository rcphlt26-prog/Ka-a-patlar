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

export const electricityFields: FieldSpec[] = [
  { name: "monthlyKwh", label: "aylık elektrik tüketimi", group: "Tüketim", unit: "kWh/ay", min: 0, max: 1_000_000, default: 250, hint: "Faturanın üzerinde “tüketim” olarak yazar." },
  { name: "household", label: "evde yaşayan kişi sayısı", group: "Tüketim", unit: "kişi", min: 1, max: 100, integer: true, default: 1 },
  { name: "energyPrice", label: "enerji bedeli (birim fiyat)", group: "Birim fiyatlar", unit: "₺/kWh", min: 0, max: 1000, default: 3, demo: true, hint: "Güncel tarifeyi elektrik şirketinin faturasından ya da sitesinden al." },
  { name: "distributionPrice", label: "dağıtım bedeli (birim fiyat)", group: "Birim fiyatlar", unit: "₺/kWh", min: 0, max: 1000, default: 1, demo: true },
  { name: "fixedFee", label: "sabit aylık bedeller", group: "Birim fiyatlar", unit: "₺/ay", min: 0, max: MAX_AMOUNT, default: 0, optional: true },
  { name: "taxRate", label: "vergi ve fon oranı", group: "Birim fiyatlar", unit: "%", min: 0, max: 100, default: 20, demo: true, hint: "Faturandaki KDV ve diğer vergi/fonların toplam oranı; kendi faturandan doğrula." },
];

export type ElectricityInput = {
  monthlyKwh: number;
  household: number;
  energyPrice: number;
  distributionPrice: number;
  fixedFee: number;
  taxRate: number;
};

export type ElectricityResult = BaseResult & {
  energyCost: number;
  distributionCost: number;
  subtotal: number;
  taxAmount: number;
  monthlyBill: number;
  yearlyBill: number;
  perKwh: number | null;
  perPerson: number;
};

export function calculateElectricity(input: CalcInput): CalcOutcome<ElectricityResult> {
  return runCalculation(input, electricityFields, (v) => {
    const energyCost = v.monthlyKwh * v.energyPrice;
    const distributionCost = v.monthlyKwh * v.distributionPrice;
    const subtotal = energyCost + distributionCost + v.fixedFee;
    const taxAmount = (subtotal * v.taxRate) / 100;
    const monthlyBill = subtotal + taxAmount;
    const yearlyBill = monthlyBill * 12;
    const perKwh = v.monthlyKwh > 0 ? monthlyBill / v.monthlyKwh : null;
    const perPerson = monthlyBill / v.household;

    const stats = [
      stat({ kind: "monthly", label: "Aylık fatura", value: monthlyBill, format: "currency", emphasis: true }),
      stat({ kind: "yearly", label: "Yıllık maliyet", value: yearlyBill, format: "currency", note: "Her ay aynı tüketimle" }),
    ];
    if (perKwh !== null) {
      stats.push(stat({ kind: "perUnit", label: "Vergiler dahil kWh başı", value: perKwh, format: "currency2", suffix: "₺/kWh" }));
    }
    if (v.household > 1) {
      stats.push(stat({ kind: "perPerson", label: "Kişi başı aylık", value: perPerson, format: "currency" }));
    }

    return {
      items: [
        item("energy", "Enerji bedeli", energyCost),
        item("distribution", "Dağıtım bedeli", distributionCost),
        item("fixed", "Sabit bedeller", v.fixedFee),
        item("tax", "Vergi ve fonlar", taxAmount),
      ],
      stats,
      notes: ["Kademeli veya zaman dilimli tarifeler tek birim fiyatla gösterilemez; ortalama birim fiyatı gir."],
      energyCost, distributionCost, subtotal, taxAmount, monthlyBill, yearlyBill, perKwh, perPerson,
    };
  });
}
