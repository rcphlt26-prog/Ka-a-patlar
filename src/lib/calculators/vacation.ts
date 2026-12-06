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

export const vacationFields: FieldSpec[] = [
  { name: "people", label: "kişi sayısı", group: "Genel", unit: "kişi", min: 1, max: 100, integer: true, default: 2 },
  { name: "nights", label: "gece sayısı", group: "Genel", unit: "gece", min: 1, max: 365, integer: true, default: 7, hint: "Gün sayısı, gece sayısının bir fazlası alınır." },
  { name: "transport", label: "gidiş-dönüş ulaşım (kişi başı)", group: "Ulaşım ve konaklama", unit: "₺", min: 0, max: MAX_AMOUNT, default: 6000, demo: true },
  { name: "lodgingPerNight", label: "konaklama (gecelik, toplam oda ücreti)", group: "Ulaşım ve konaklama", unit: "₺/gece", min: 0, max: MAX_AMOUNT, default: 3000, demo: true },
  { name: "foodPerDay", label: "yeme-içme (kişi başı, günlük)", group: "Günlük harcamalar", unit: "₺/gün", min: 0, max: MAX_AMOUNT, default: 1200, demo: true },
  { name: "activitiesPerDay", label: "aktivite ve giriş ücretleri (kişi başı, günlük)", group: "Günlük harcamalar", unit: "₺/gün", min: 0, max: MAX_AMOUNT, default: 400, demo: true },
  { name: "localTransportPerDay", label: "yerel ulaşım (grup, günlük)", group: "Günlük harcamalar", unit: "₺/gün", min: 0, max: MAX_AMOUNT, default: 500, demo: true },
  { name: "visaInsurance", label: "vize ve seyahat sigortası (kişi başı)", group: "Diğer", unit: "₺", min: 0, max: MAX_AMOUNT, default: 0, optional: true },
  { name: "shopping", label: "alışveriş ve hediyelik (toplam)", group: "Diğer", unit: "₺", min: 0, max: MAX_AMOUNT, default: 3000, demo: true },
  { name: "contingency", label: "beklenmedik gider payı", group: "Plan", unit: "%", min: 0, max: 100, default: 10 },
  { name: "monthsToSave", label: "tatile kaç ay var?", group: "Plan", unit: "ay", min: 1, max: 120, integer: true, default: 6, hint: "Aylık biriktirmen gereken tutarı hesaplamak için." },
];

export type VacationInput = {
  people: number;
  nights: number;
  transport: number;
  lodgingPerNight: number;
  foodPerDay: number;
  activitiesPerDay: number;
  localTransportPerDay: number;
  visaInsurance: number;
  shopping: number;
  contingency: number;
  monthsToSave: number;
};

export type VacationResult = BaseResult & {
  days: number;
  subtotal: number;
  contingencyAmount: number;
  total: number;
  perPerson: number;
  perPersonPerDay: number;
  monthlySaving: number;
};

export function calculateVacation(input: CalcInput): CalcOutcome<VacationResult> {
  return runCalculation(input, vacationFields, (v) => {
    const days = v.nights + 1;
    const transport = v.transport * v.people;
    const lodging = v.lodgingPerNight * v.nights;
    const food = v.foodPerDay * v.people * days;
    const activities = v.activitiesPerDay * v.people * days;
    const local = v.localTransportPerDay * days;
    const visa = v.visaInsurance * v.people;
    const subtotal = transport + lodging + food + activities + local + visa + v.shopping;
    const contingencyAmount = (subtotal * v.contingency) / 100;
    const total = subtotal + contingencyAmount;
    const perPerson = total / v.people;
    const perPersonPerDay = perPerson / days;
    const monthlySaving = total / v.monthsToSave;

    const stats = [stat({ kind: "total", label: "Toplam tatil bütçesi", value: total, format: "currency", emphasis: true })];
    if (v.people > 1) stats.push(stat({ kind: "perPerson", label: "Kişi başı", value: perPerson, format: "currency" }));
    stats.push(stat({ kind: "perUnit", label: "Kişi başı günlük", value: perPersonPerDay, format: "currency" }));
    stats.push(stat({ kind: "monthly", label: `${v.monthsToSave} ayda aylık biriktirmen gereken`, value: monthlySaving, format: "currency" }));

    return {
      items: [
        item("transport", "Ulaşım", transport),
        item("lodging", "Konaklama", lodging),
        item("food", "Yeme-içme", food),
        item("activities", "Aktiviteler", activities),
        item("local", "Yerel ulaşım", local),
        item("visa", "Vize ve sigorta", visa),
        item("shopping", "Alışveriş", v.shopping),
        item("contingency", "Beklenmedik gider payı", contingencyAmount),
      ],
      stats,
      notes: ["Yurt dışı gezilerinde döviz kuru değişimi bütçeyi etkiler; fiyatları güncel kurla ₺’ye çevirerek gir."],
      days, subtotal, contingencyAmount, total, perPerson, perPersonPerDay, monthlySaving,
    };
  });
}
