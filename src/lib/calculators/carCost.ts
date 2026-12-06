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

export const carCostFields: FieldSpec[] = [
  { name: "purchasePrice", label: "araç alış fiyatı", group: "Araç", unit: "₺", min: 0, max: MAX_AMOUNT, default: 900000, demo: true },
  { name: "resaleValue", label: "tahmini satış değeri", group: "Araç", unit: "₺", min: 0, max: MAX_AMOUNT, default: 600000, demo: true, hint: "Aracı elden çıkarırken alabileceğini düşündüğün tutar." },
  { name: "ownershipYears", label: "kullanım süresi", group: "Araç", unit: "yıl", min: 1, max: 30, default: 4 },
  { name: "yearlyKm", label: "yıllık yol", group: "Kullanım", unit: "km", min: 0, max: 200000, default: 15000 },
  { name: "consumption", label: "yakıt tüketimi", group: "Kullanım", unit: "L/100 km", min: 0, max: 60, default: 7 },
  { name: "fuelPrice", label: "yakıt fiyatı", group: "Kullanım", unit: "₺/L", min: 0, max: 10000, default: 50, demo: true },
  { name: "insuranceYear", label: "yıllık sigorta ve kasko", group: "Yıllık giderler", unit: "₺", min: 0, max: MAX_AMOUNT, default: 25000, demo: true },
  { name: "taxYear", label: "yıllık MTV", group: "Yıllık giderler", unit: "₺", min: 0, max: MAX_AMOUNT, default: 7000, demo: true },
  { name: "maintenanceYear", label: "yıllık bakım ve lastik", group: "Yıllık giderler", unit: "₺", min: 0, max: MAX_AMOUNT, default: 20000, demo: true },
  { name: "inspectionYear", label: "yıllık muayene (ortalama)", group: "Yıllık giderler", unit: "₺", min: 0, max: MAX_AMOUNT, default: 1500, demo: true },
  { name: "parkingMonth", label: "aylık otopark", group: "Aylık giderler", unit: "₺", min: 0, max: MAX_AMOUNT, default: 500, demo: true },
  { name: "tollsMonth", label: "aylık köprü ve otoyol", group: "Aylık giderler", unit: "₺", min: 0, max: MAX_AMOUNT, default: 300, demo: true },
];

export type CarCostInput = {
  purchasePrice: number;
  resaleValue: number;
  ownershipYears: number;
  yearlyKm: number;
  consumption: number;
  fuelPrice: number;
  insuranceYear: number;
  taxYear: number;
  maintenanceYear: number;
  inspectionYear: number;
  parkingMonth: number;
  tollsMonth: number;
};

export type CarCostResult = BaseResult & {
  depreciationPerYear: number;
  fuelPerYear: number;
  yearlyTotal: number;
  monthlyTotal: number;
  totalCost: number;
  costPerKm: number | null;
};

export function calculateCarCost(input: CalcInput): CalcOutcome<CarCostResult> {
  return runCalculation(input, carCostFields, (v) => {
    const depreciationPerYear = Math.max(0, v.purchasePrice - v.resaleValue) / v.ownershipYears;
    const fuelPerYear = ((v.yearlyKm * v.consumption) / 100) * v.fuelPrice;
    const parkingYear = v.parkingMonth * 12;
    const tollsYear = v.tollsMonth * 12;

    const items = [
      item("depreciation", "Değer kaybı", depreciationPerYear),
      item("fuel", "Yakıt", fuelPerYear),
      item("insurance", "Sigorta ve kasko", v.insuranceYear),
      item("tax", "MTV", v.taxYear),
      item("maintenance", "Bakım ve lastik", v.maintenanceYear),
      item("inspection", "Muayene", v.inspectionYear),
      item("parking", "Otopark", parkingYear),
      item("tolls", "Köprü ve otoyol", tollsYear),
    ];
    const yearlyTotal = items.reduce((a, i) => a + i.amount, 0);
    const monthlyTotal = yearlyTotal / 12;
    const totalCost = yearlyTotal * v.ownershipYears;
    const costPerKm = v.yearlyKm > 0 ? yearlyTotal / v.yearlyKm : null;

    const stats = [
      stat({ kind: "monthly", label: "Aylık maliyet", value: monthlyTotal, format: "currency", emphasis: true }),
      stat({ kind: "yearly", label: "Yıllık maliyet", value: yearlyTotal, format: "currency" }),
      stat({ kind: "total", label: `${v.ownershipYears} yıllık toplam`, value: totalCost, format: "currency" }),
    ];
    if (costPerKm !== null) {
      stats.push(stat({ kind: "perUnit", label: "Kilometre başı maliyet", value: costPerKm, format: "currency2", suffix: "₺/km" }));
    }

    const notes = ["Faiz, kredi maliyeti ve aracı satın almak yerine parayı başka yerde değerlendirme fırsat maliyeti hesaba katılmadı."];
    if (v.resaleValue > v.purchasePrice) {
      notes.push("Tahmini satış değeri alış fiyatından yüksek olduğu için değer kaybı 0 sayıldı.");
    }

    return { items, stats, notes, depreciationPerYear, fuelPerYear, yearlyTotal, monthlyTotal, totalCost, costPerKm };
  });
}
