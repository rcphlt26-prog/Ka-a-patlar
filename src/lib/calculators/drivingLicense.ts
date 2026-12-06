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

export const drivingLicenseFields: FieldSpec[] = [
  { name: "courseFee", label: "sürücü kursu ücreti", group: "Kurs ve evrak", unit: "₺", min: 0, max: MAX_AMOUNT, default: 12000, demo: true, hint: "Kurstan aldığın güncel fiyatı yaz." },
  { name: "healthReport", label: "sağlık raporu", group: "Kurs ve evrak", unit: "₺", min: 0, max: MAX_AMOUNT, default: 600, demo: true },
  { name: "documents", label: "fotoğraf ve diğer evrak giderleri", group: "Kurs ve evrak", unit: "₺", min: 0, max: MAX_AMOUNT, default: 300, demo: true, optional: true },
  { name: "theoryFee", label: "teorik sınav ücreti", group: "Sınavlar", unit: "₺/giriş", min: 0, max: MAX_AMOUNT, default: 400, demo: true, hint: "Resmi sınav ücretini ilgili kurumun güncel duyurusundan doğrula." },
  { name: "theoryAttempts", label: "teorik sınava kaç kez gireceksin?", group: "Sınavlar", unit: "kez", min: 1, max: 20, integer: true, default: 1 },
  { name: "drivingFee", label: "direksiyon sınavı ücreti", group: "Sınavlar", unit: "₺/giriş", min: 0, max: MAX_AMOUNT, default: 700, demo: true },
  { name: "drivingAttempts", label: "direksiyon sınavına kaç kez gireceksin?", group: "Sınavlar", unit: "kez", min: 1, max: 20, integer: true, default: 1 },
  { name: "extraLessons", label: "ek direksiyon dersi sayısı", group: "Ek dersler", unit: "ders", min: 0, max: 200, integer: true, default: 0, optional: true },
  { name: "extraLessonPrice", label: "ek direksiyon dersi ücreti", group: "Ek dersler", unit: "₺/ders", min: 0, max: MAX_AMOUNT, default: 500, demo: true },
  { name: "licenseFee", label: "ehliyet belgesi ve harç giderleri", group: "Belge", unit: "₺", min: 0, max: MAX_AMOUNT, default: 1500, demo: true },
];

export type DrivingLicenseResult = BaseResult & {
  total: number;
  /** Her sınavı ilk seferde geçer, ek ders almazsan toplam. */
  bestCase: number;
  /** Girdiğin tekrar ve ek ders sayılarının getirdiği ek maliyet. */
  retryCost: number;
};

export function calculateDrivingLicense(input: CalcInput): CalcOutcome<DrivingLicenseResult> {
  return runCalculation(input, drivingLicenseFields, (v) => {
    const theory = v.theoryFee * v.theoryAttempts;
    const driving = v.drivingFee * v.drivingAttempts;
    const extra = v.extraLessons * v.extraLessonPrice;
    const base = v.courseFee + v.healthReport + v.documents + v.licenseFee;
    const total = base + theory + driving + extra;
    const bestCase = base + v.theoryFee + v.drivingFee;
    const retryCost = total - bestCase;

    const stats = [stat({ kind: "total", label: "Toplam ehliyet maliyeti", value: total, format: "currency", emphasis: true })];
    if (retryCost > 0) {
      stats.push(stat({ kind: "other", label: "Tekrar ve ek derslerin payı", value: retryCost, format: "currency" }));
    }

    return {
      items: [
        item("course", "Sürücü kursu", v.courseFee),
        item("health", "Sağlık raporu ve evrak", v.healthReport + v.documents),
        item("theory", "Teorik sınav", theory),
        item("driving", "Direksiyon sınavı", driving),
        item("extra", "Ek direksiyon dersleri", extra),
        item("license", "Ehliyet belgesi ve harç", v.licenseFee),
      ],
      stats,
      notes: ["Sınav ücretleri ve harçlar zamanla değişir; kendi güncel tutarlarını girmen sonucu doğru tutar."],
      comparison: {
        title: "Senaryo karşılaştırması",
        series: [{ key: "total", label: "Toplam" }],
        rows: [
          { label: "Her sınav ilk seferde", values: { total: bestCase } },
          { label: "Girdiğin senaryo", values: { total } },
        ],
      },
      total, bestCase, retryCost,
    };
  });
}
