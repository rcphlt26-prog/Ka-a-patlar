import {
  type BaseResult,
  type CalcInput,
  type CalcOutcome,
  type FieldSpec,
  MAX_AMOUNT,
  runCalculation,
  stat,
} from "./shared";

export const evVsGasolineFields: FieldSpec[] = [
  { name: "yearlyKm", label: "yıllık yol", group: "Genel", unit: "km", min: 1, max: 200000, default: 15000 },
  { name: "years", label: "karşılaştırma süresi", group: "Genel", unit: "yıl", min: 1, max: 30, default: 5 },

  { name: "gasPurchase", label: "benzinli araç alış fiyatı", group: "Benzinli araç", unit: "₺", min: 0, max: MAX_AMOUNT, default: 900000, demo: true },
  { name: "gasConsumption", label: "benzinli araç tüketimi", group: "Benzinli araç", unit: "L/100 km", min: 0, max: 60, default: 7 },
  { name: "fuelPrice", label: "benzin fiyatı", group: "Benzinli araç", unit: "₺/L", min: 0, max: 10000, default: 50, demo: true },
  { name: "gasMaintenance", label: "benzinli araç yıllık bakım", group: "Benzinli araç", unit: "₺", min: 0, max: MAX_AMOUNT, default: 15000, demo: true },

  { name: "evPurchase", label: "elektrikli araç alış fiyatı", group: "Elektrikli araç", unit: "₺", min: 0, max: MAX_AMOUNT, default: 1300000, demo: true },
  { name: "evConsumption", label: "elektrikli araç tüketimi", group: "Elektrikli araç", unit: "kWh/100 km", min: 0, max: 100, default: 17 },
  { name: "homeShare", label: "evde şarj payı", group: "Elektrikli araç", unit: "%", min: 0, max: 100, default: 80, hint: "Şarjın yüzde kaçını evde yapacaksın? Kalanı halka açık istasyonda yapılır." },
  { name: "homePrice", label: "evde elektrik fiyatı", group: "Elektrikli araç", unit: "₺/kWh", min: 0, max: 1000, default: 5, demo: true },
  { name: "publicPrice", label: "halka açık şarj fiyatı", group: "Elektrikli araç", unit: "₺/kWh", min: 0, max: 1000, default: 12, demo: true },
  { name: "evMaintenance", label: "elektrikli araç yıllık bakım", group: "Elektrikli araç", unit: "₺", min: 0, max: MAX_AMOUNT, default: 8000, demo: true },
];

export type EvVsGasolineInput = {
  yearlyKm: number;
  years: number;
  gasPurchase: number;
  gasConsumption: number;
  fuelPrice: number;
  gasMaintenance: number;
  evPurchase: number;
  evConsumption: number;
  homeShare: number;
  homePrice: number;
  publicPrice: number;
  evMaintenance: number;
};

export type EvVsGasolineResult = BaseResult & {
  gasEnergyPerYear: number;
  evEnergyPerYear: number;
  gasTotal: number;
  evTotal: number;
  /** Pozitif: elektrikli daha ucuz; negatif: benzinli daha ucuz. */
  evAdvantage: number;
  gasCostPerKm: number;
  evCostPerKm: number;
  /** Elektrikli araç fiyat farkını yıllık tasarrufla kaç yılda çıkarır; olmazsa null. */
  breakEvenYears: number | null;
};

export function calculateEvVsGasoline(input: CalcInput): CalcOutcome<EvVsGasolineResult> {
  return runCalculation(input, evVsGasolineFields, (v) => {
    const gasEnergyPerYear = ((v.yearlyKm * v.gasConsumption) / 100) * v.fuelPrice;
    const kwhPerYear = (v.yearlyKm * v.evConsumption) / 100;
    const avgKwhPrice = (v.homeShare / 100) * v.homePrice + (1 - v.homeShare / 100) * v.publicPrice;
    const evEnergyPerYear = kwhPerYear * avgKwhPrice;

    const gasEnergy = gasEnergyPerYear * v.years;
    const gasMaint = v.gasMaintenance * v.years;
    const evEnergy = evEnergyPerYear * v.years;
    const evMaint = v.evMaintenance * v.years;

    const gasTotal = v.gasPurchase + gasEnergy + gasMaint;
    const evTotal = v.evPurchase + evEnergy + evMaint;
    const evAdvantage = gasTotal - evTotal;
    const gasCostPerKm = gasTotal / (v.yearlyKm * v.years);
    const evCostPerKm = evTotal / (v.yearlyKm * v.years);

    const priceGap = v.evPurchase - v.gasPurchase;
    const yearlySaving = gasEnergyPerYear + v.gasMaintenance - (evEnergyPerYear + v.evMaintenance);
    let breakEvenYears: number | null = null;
    if (priceGap > 0 && yearlySaving > 0) breakEvenYears = priceGap / yearlySaving;

    const cheaper = evAdvantage > 0 ? "Elektrikli" : evAdvantage < 0 ? "Benzinli" : null;
    const stats = [
      stat({ kind: "total", label: `Benzinli, ${v.years} yıllık toplam`, value: gasTotal, format: "currency" }),
      stat({ kind: "total", label: `Elektrikli, ${v.years} yıllık toplam`, value: evTotal, format: "currency" }),
      stat({
        kind: "other",
        label: cheaper ? `${cheaper} araç daha ucuz` : "İki seçenek eşit",
        value: Math.abs(evAdvantage),
        format: "currency",
        emphasis: true,
        note: cheaper ? `${v.years} yıl boyunca aradaki fark` : undefined,
      }),
      stat({ kind: "perUnit", label: "Benzinli, kilometre başı", value: gasCostPerKm, format: "currency2", suffix: "₺/km" }),
      stat({ kind: "perUnit", label: "Elektrikli, kilometre başı", value: evCostPerKm, format: "currency2", suffix: "₺/km" }),
    ];
    if (breakEvenYears !== null) {
      stats.push(stat({ kind: "other", label: "Fiyat farkının çıkma süresi", value: breakEvenYears, format: "years", note: "Elektrikli aracın ek alış bedelini yıllık tasarrufla çıkarma süresi" }));
    }

    const notes = [
      "İkinci el değeri, sigorta, vergi ve kredi maliyeti hesaba katılmadı; iki seçenekte de farklıysa sonucu değiştirebilir.",
      "Şarj kaybı, hava koşulu ve kullanım biçimi tüketimi değiştirir; gerçek tüketimini girmen sonucu iyileştirir.",
    ];
    if (priceGap > 0 && breakEvenYears === null) {
      notes.push("Girdiğin değerlerle elektrikli aracın ek alış bedeli yıllık tasarrufla çıkmıyor.");
    } else if (breakEvenYears !== null && breakEvenYears > v.years) {
      notes.push(`Fiyat farkı ${v.years} yıllık süreden sonra çıkıyor; kısa süre kullanacaksan benzinli seçenek daha avantajlı kalır.`);
    }

    return {
      items: [],
      stats,
      notes,
      comparison: {
        title: `${v.years} yıllık toplam gider karşılaştırması`,
        series: [
          { key: "purchase", label: "Alış fiyatı" },
          { key: "energy", label: "Yakıt / elektrik" },
          { key: "maintenance", label: "Bakım" },
        ],
        rows: [
          { label: "Benzinli", values: { purchase: v.gasPurchase, energy: gasEnergy, maintenance: gasMaint } },
          { label: "Elektrikli", values: { purchase: v.evPurchase, energy: evEnergy, maintenance: evMaint } },
        ],
      },
      gasEnergyPerYear, evEnergyPerYear, gasTotal, evTotal, evAdvantage, gasCostPerKm, evCostPerKm, breakEvenYears,
    };
  });
}
