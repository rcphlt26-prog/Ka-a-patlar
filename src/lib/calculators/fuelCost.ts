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

export const fuelCostFields: FieldSpec[] = [
  { name: "distance", label: "yolculuk mesafesi (gidiş-dönüş toplamı)", group: "Yolculuk", unit: "km", min: 0.1, max: 100000, default: 350 },
  { name: "consumption", label: "yakıt tüketimi", group: "Yolculuk", unit: "L/100 km", min: 0.1, max: 60, default: 7 },
  { name: "fuelPrice", label: "yakıt fiyatı", group: "Yolculuk", unit: "₺/L", min: 0, max: 10000, default: 50, demo: true },
  { name: "tolls", label: "köprü ve otoyol ücreti (yolculuk başına)", group: "Yolculuk", unit: "₺", min: 0, max: MAX_AMOUNT, default: 0, optional: true },
  { name: "passengers", label: "yolcu sayısı (sürücü dahil)", group: "Paylaşım", unit: "kişi", min: 1, max: 50, integer: true, default: 1 },
  { name: "tripsPerMonth", label: "bu yolculuğu ayda kaç kez yapıyorsun?", group: "Paylaşım", unit: "kez", min: 0, max: 300, default: 0, optional: true, hint: "Tek seferlik yolculuk için boş bırak ya da 0 yaz." },
];

export type FuelCostInput = {
  distance: number;
  consumption: number;
  fuelPrice: number;
  tolls: number;
  passengers: number;
  tripsPerMonth: number;
};

export type FuelCostResult = BaseResult & {
  liters: number;
  fuelCost: number;
  tripTotal: number;
  perPerson: number;
  costPerKm: number;
  monthlyTotal: number | null;
  yearlyTotal: number | null;
};

export function calculateFuelCost(input: CalcInput): CalcOutcome<FuelCostResult> {
  return runCalculation(input, fuelCostFields, (v) => {
    const liters = (v.distance * v.consumption) / 100;
    const fuelCost = liters * v.fuelPrice;
    const tripTotal = fuelCost + v.tolls;
    const perPerson = tripTotal / v.passengers;
    const costPerKm = tripTotal / v.distance;
    const monthlyTotal = v.tripsPerMonth > 0 ? tripTotal * v.tripsPerMonth : null;
    const yearlyTotal = monthlyTotal === null ? null : monthlyTotal * 12;

    const stats = [
      stat({ kind: "total", label: "Yolculuğun toplam maliyeti", value: tripTotal, format: "currency", emphasis: true }),
    ];
    if (v.passengers > 1) {
      stats.push(stat({ kind: "perPerson", label: "Kişi başı", value: perPerson, format: "currency" }));
    }
    stats.push(stat({ kind: "perUnit", label: "Kilometre başı maliyet", value: costPerKm, format: "currency2", suffix: "₺/km" }));
    stats.push(stat({ kind: "other", label: "Harcanacak yakıt", value: liters, format: "decimal", suffix: "L" }));
    if (monthlyTotal !== null && yearlyTotal !== null) {
      stats.push(stat({ kind: "monthly", label: "Aylık maliyet", value: monthlyTotal, format: "currency" }));
      stats.push(stat({ kind: "yearly", label: "Yıllık maliyet", value: yearlyTotal, format: "currency" }));
    }

    return {
      items: [item("fuel", "Yakıt", fuelCost), item("tolls", "Köprü ve otoyol", v.tolls)],
      stats,
      notes: ["Tüketim değeri araç üreticisinin açıkladığı değil, senin gerçek ortalamandır; hız ve yük sonucu değiştirir."],
      liters, fuelCost, tripTotal, perPerson, costPerKm, monthlyTotal, yearlyTotal,
    };
  });
}
