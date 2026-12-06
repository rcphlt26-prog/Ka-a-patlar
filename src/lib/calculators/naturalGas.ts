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

export const naturalGasFields: FieldSpec[] = [
  { name: "winterM3", label: "ısıtma sezonu aylık tüketim", group: "Tüketim", unit: "m³/ay", min: 0, max: 100000, default: 150 },
  { name: "summerM3", label: "diğer aylardaki aylık tüketim", group: "Tüketim", unit: "m³/ay", min: 0, max: 100000, default: 15, hint: "Sıcak su ve yemek için kullanılan miktar." },
  { name: "winterMonths", label: "ısıtma sezonu uzunluğu", group: "Tüketim", unit: "ay", min: 0, max: 12, integer: true, default: 5 },
  { name: "area", label: "evin büyüklüğü", group: "Tüketim", unit: "m²", min: 0, max: 5000, default: 0, optional: true, hint: "Girersen m² başına yıllık maliyet de gösterilir." },
  { name: "unitPrice", label: "doğalgaz birim fiyatı", group: "Birim fiyatlar", unit: "₺/m³", min: 0, max: 10000, default: 10, demo: true, hint: "Güncel tarifeyi gaz şirketinin faturasından ya da sitesinden al." },
  { name: "fixedFee", label: "sabit aylık bedeller", group: "Birim fiyatlar", unit: "₺/ay", min: 0, max: MAX_AMOUNT, default: 0, optional: true },
  { name: "taxRate", label: "vergi ve fon oranı", group: "Birim fiyatlar", unit: "%", min: 0, max: 100, default: 20, demo: true, hint: "Faturandaki KDV ve diğer vergi/fonların toplam oranı; kendi faturandan doğrula." },
];

export type NaturalGasInput = {
  winterM3: number;
  summerM3: number;
  winterMonths: number;
  area: number;
  unitPrice: number;
  fixedFee: number;
  taxRate: number;
};

export type NaturalGasResult = BaseResult & {
  yearlyM3: number;
  gasCost: number;
  taxAmount: number;
  yearlyTotal: number;
  monthlyAverage: number;
  winterBill: number;
  summerBill: number;
  perM3: number | null;
  perSquareMeter: number | null;
};

export function calculateNaturalGas(input: CalcInput): CalcOutcome<NaturalGasResult> {
  return runCalculation(input, naturalGasFields, (v) => {
    const otherMonths = 12 - v.winterMonths;
    const yearlyM3 = v.winterM3 * v.winterMonths + v.summerM3 * otherMonths;
    const gasCost = yearlyM3 * v.unitPrice;
    const fixedYear = v.fixedFee * 12;
    const taxAmount = ((gasCost + fixedYear) * v.taxRate) / 100;
    const yearlyTotal = gasCost + fixedYear + taxAmount;
    const monthlyAverage = yearlyTotal / 12;

    const bill = (m3: number) => (m3 * v.unitPrice + v.fixedFee) * (1 + v.taxRate / 100);
    const winterBill = bill(v.winterM3);
    const summerBill = bill(v.summerM3);
    const perM3 = yearlyM3 > 0 ? yearlyTotal / yearlyM3 : null;
    const perSquareMeter = v.area > 0 ? yearlyTotal / v.area : null;

    const stats = [
      stat({ kind: "monthly", label: "Aylık ortalama fatura", value: monthlyAverage, format: "currency", emphasis: true }),
      stat({ kind: "yearly", label: "Yıllık maliyet", value: yearlyTotal, format: "currency" }),
    ];
    if (perM3 !== null) {
      stats.push(stat({ kind: "perUnit", label: "Vergiler dahil m³ başı", value: perM3, format: "currency2", suffix: "₺/m³" }));
    }
    if (perSquareMeter !== null) {
      stats.push(stat({ kind: "perUnit", label: "m² başına yıllık", value: perSquareMeter, format: "currency2", suffix: "₺/m²" }));
    }
    stats.push(stat({ kind: "other", label: "Yıllık tüketim", value: yearlyM3, format: "decimal", suffix: "m³" }));

    return {
      items: [
        item("gas", "Doğalgaz bedeli", gasCost),
        item("fixed", "Sabit bedeller", fixedYear),
        item("tax", "Vergi ve fonlar", taxAmount),
      ],
      stats,
      notes: ["Faturada m³ yerine kWh yazıyorsa, dönüşüm katsayısını faturandan alıp tüketimi m³ olarak gir."],
      comparison: {
        title: "Mevsime göre aylık fatura",
        series: [{ key: "bill", label: "Aylık fatura" }],
        rows: [
          { label: "Isıtma ayı", values: { bill: winterBill } },
          { label: "Diğer aylar", values: { bill: summerBill } },
        ],
      },
      yearlyM3, gasCost, taxAmount, yearlyTotal, monthlyAverage, winterBill, summerBill, perM3, perSquareMeter,
    };
  });
}
