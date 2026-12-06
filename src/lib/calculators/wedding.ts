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

const price = (name: string, label: string, group: string, def: number, unit = "₺"): FieldSpec => ({
  name, label, group, unit, min: 0, max: MAX_AMOUNT, default: def, demo: def > 0,
});

export const weddingFields: FieldSpec[] = [
  { name: "guests", label: "davetli sayısı", group: "Davet", unit: "kişi", min: 1, max: 5000, integer: true, default: 200 },
  price("venue", "salon kirası", "Davet", 60000),
  price("cateringPerGuest", "yemek ve ikram (davetli başı)", "Davet", 800, "₺/kişi"),
  price("invitationPerGuest", "davetiye ve hatıra (davetli başı)", "Davet", 20, "₺/kişi"),
  price("attire", "gelinlik ve damatlık", "Hazırlık", 40000),
  price("beauty", "kuaför ve makyaj", "Hazırlık", 6000),
  price("jewelry", "yüzük ve takılar", "Hazırlık", 50000),
  price("photoVideo", "fotoğraf ve video", "Organizasyon", 20000),
  price("music", "müzik ve eğlence", "Organizasyon", 15000),
  price("decoration", "dekorasyon ve çiçek", "Organizasyon", 15000),
  price("honeymoon", "balayı", "Diğer", 30000),
  { name: "other", label: "diğer giderler", group: "Diğer", unit: "₺", min: 0, max: MAX_AMOUNT, default: 0, optional: true },
  { name: "contingency", label: "beklenmedik gider payı", group: "Plan", unit: "%", min: 0, max: 100, default: 10 },
  { name: "monthsToSave", label: "düğüne kaç ay var?", group: "Plan", unit: "ay", min: 1, max: 240, integer: true, default: 12, hint: "Aylık biriktirmen gereken tutarı hesaplamak için." },
];

export type WeddingResult = BaseResult & {
  catering: number;
  subtotal: number;
  contingencyAmount: number;
  total: number;
  perGuest: number;
  monthlySaving: number;
};

export function calculateWedding(input: CalcInput): CalcOutcome<WeddingResult> {
  return runCalculation(input, weddingFields, (v) => {
    const catering = v.cateringPerGuest * v.guests;
    const invitations = v.invitationPerGuest * v.guests;
    const attire = v.attire + v.beauty;
    const subtotal =
      v.venue + catering + invitations + attire + v.jewelry + v.photoVideo + v.music + v.decoration + v.honeymoon + v.other;
    const contingencyAmount = (subtotal * v.contingency) / 100;
    const total = subtotal + contingencyAmount;
    const perGuest = total / v.guests;
    const monthlySaving = total / v.monthsToSave;

    return {
      items: [
        item("venue", "Salon", v.venue),
        item("catering", "Yemek ve ikram", catering),
        item("invitations", "Davetiye ve hatıra", invitations),
        item("attire", "Kıyafet ve bakım", attire),
        item("jewelry", "Yüzük ve takı", v.jewelry),
        item("photoVideo", "Fotoğraf ve video", v.photoVideo),
        item("music", "Müzik ve eğlence", v.music),
        item("decoration", "Dekorasyon ve çiçek", v.decoration),
        item("honeymoon", "Balayı", v.honeymoon),
        item("other", "Diğer", v.other),
        item("contingency", "Beklenmedik gider payı", contingencyAmount),
      ],
      stats: [
        stat({ kind: "total", label: "Toplam düğün maliyeti", value: total, format: "currency", emphasis: true }),
        stat({ kind: "perUnit", label: "Davetli başı maliyet", value: perGuest, format: "currency" }),
        stat({ kind: "monthly", label: `${v.monthsToSave} ayda aylık biriktirmen gereken`, value: monthlySaving, format: "currency" }),
      ],
      notes: ["Davetli sayısı yemek, davetiye ve salon seçimini birlikte etkiler; sayıyı değiştirip tekrar hesaplayarak farkı gör."],
      catering, subtotal, contingencyAmount, total, perGuest, monthlySaving,
    };
  });
}
