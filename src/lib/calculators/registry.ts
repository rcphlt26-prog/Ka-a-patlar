import { calculateCarCost, carCostFields } from "./carCost";
import { calculateDrivingLicense, drivingLicenseFields } from "./drivingLicense";
import { calculateElectricity, electricityFields } from "./electricity";
import { calculateEvVsGasoline, evVsGasolineFields } from "./evVsGasoline";
import { calculateFuelCost, fuelCostFields } from "./fuelCost";
import { calculateHomeSetup, homeSetupFields } from "./homeSetup";
import { calculateLivingCost, livingCostFields } from "./livingCost";
import { calculateNaturalGas, naturalGasFields } from "./naturalGas";
import type { BaseResult, CalcInput, CalcOutcome, FieldSpec } from "./shared";
import { calculateVacation, vacationFields } from "./vacation";
import { calculateWedding, weddingFields } from "./wedding";

export type ToolDef = {
  slug: string;
  fields: FieldSpec[];
  calculate: (input: CalcInput) => CalcOutcome<BaseResult>;
  /** "Nasıl hesaplanıyor?" bölümünde gösterilen formüller. */
  method: string[];
};

export const tools: ToolDef[] = [
  {
    slug: "arac-sahipligi",
    fields: carCostFields,
    calculate: calculateCarCost,
    method: [
      "Değer kaybı = (alış fiyatı − tahmini satış değeri) ÷ kullanım süresi",
      "Yakıt = yıllık km × tüketim ÷ 100 × yakıt fiyatı",
      "Yıllık maliyet = değer kaybı + yakıt + sigorta + MTV + bakım + muayene + 12 × (otopark + köprü/otoyol)",
      "Aylık = yıllık ÷ 12; toplam = yıllık × kullanım süresi; km başı = yıllık ÷ yıllık km",
    ],
  },
  {
    slug: "yakit-maliyeti",
    fields: fuelCostFields,
    calculate: calculateFuelCost,
    method: [
      "Yakıt miktarı = mesafe × tüketim ÷ 100",
      "Yolculuk maliyeti = yakıt miktarı × yakıt fiyatı + köprü/otoyol ücreti",
      "Kişi başı = maliyet ÷ yolcu sayısı; aylık = maliyet × aylık sefer sayısı; yıllık = aylık × 12",
    ],
  },
  {
    slug: "elektrikli-mi-benzinli-mi",
    fields: evVsGasolineFields,
    calculate: calculateEvVsGasoline,
    method: [
      "Benzinli enerji gideri = yıllık km × tüketim ÷ 100 × benzin fiyatı",
      "Elektrikli enerji gideri = yıllık km × kWh/100 km ÷ 100 × ortalama kWh fiyatı; ortalama fiyat = ev payı × ev fiyatı + (1 − ev payı) × halka açık fiyat",
      "Toplam = alış fiyatı + süre × (yıllık enerji + yıllık bakım)",
      "Fiyat farkının çıkma süresi = (elektrikli alış − benzinli alış) ÷ yıllık tasarruf",
    ],
  },
  {
    slug: "tek-basina-yasam",
    fields: livingCostFields,
    calculate: calculateLivingCost,
    method: [
      "Aylık maliyet = tüm kalemlerin toplamı",
      "Yıllık = aylık × 12; günlük = yıllık ÷ 365",
      "Gelir girersen: kalan = gelir − aylık maliyet",
    ],
  },
  {
    slug: "ev-kurma",
    fields: homeSetupFields,
    calculate: calculateHomeSetup,
    method: [
      "Ara toplam = tüm eşya kalemlerinin toplamı",
      "Toplam = ara toplam × (1 + beklenmedik gider payı)",
      "Aylık tutar = toplam ÷ ay sayısı (faizsiz)",
    ],
  },
  {
    slug: "elektrik-faturasi",
    fields: electricityFields,
    calculate: calculateElectricity,
    method: [
      "Ara toplam = tüketim × (enerji bedeli + dağıtım bedeli) + sabit bedeller",
      "Fatura = ara toplam × (1 + vergi ve fon oranı)",
      "Yıllık = aylık × 12; kWh başı = fatura ÷ tüketim; kişi başı = fatura ÷ kişi sayısı",
    ],
  },
  {
    slug: "dogalgaz-maliyeti",
    fields: naturalGasFields,
    calculate: calculateNaturalGas,
    method: [
      "Yıllık tüketim = ısıtma ayı sayısı × kış tüketimi + (12 − ısıtma ayı sayısı) × diğer ay tüketimi",
      "Yıllık maliyet = (yıllık tüketim × birim fiyat + 12 × sabit bedel) × (1 + vergi ve fon oranı)",
      "Aylık ortalama = yıllık ÷ 12; m² başı = yıllık ÷ ev büyüklüğü",
    ],
  },
  {
    slug: "tatil-maliyeti",
    fields: vacationFields,
    calculate: calculateVacation,
    method: [
      "Gün sayısı = gece sayısı + 1",
      "Ara toplam = kişi × ulaşım + gece × konaklama + gün × (kişi × (yemek + aktivite) + yerel ulaşım) + kişi × vize/sigorta + alışveriş",
      "Toplam = ara toplam × (1 + beklenmedik gider payı); aylık birikim = toplam ÷ ay sayısı",
    ],
  },
  {
    slug: "dugun-maliyeti",
    fields: weddingFields,
    calculate: calculateWedding,
    method: [
      "Davetliye bağlı giderler = davetli sayısı × (yemek + davetiye/hatıra)",
      "Ara toplam = bu giderler + sabit giderlerin toplamı",
      "Toplam = ara toplam × (1 + beklenmedik gider payı); davetli başı = toplam ÷ davetli sayısı",
    ],
  },
  {
    slug: "ehliyet-maliyeti",
    fields: drivingLicenseFields,
    calculate: calculateDrivingLicense,
    method: [
      "Toplam = kurs + sağlık raporu + evrak + belge/harç + sınav ücreti × giriş sayısı + ek ders sayısı × ders ücreti",
      "Tekrar payı = toplam − her sınavın ilk seferde geçildiği ve ek ders alınmadığı senaryo",
    ],
  },
];

export function getTool(slug: string): ToolDef | undefined {
  return tools.find((t) => t.slug === slug);
}
