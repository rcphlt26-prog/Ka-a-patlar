import { describe, expect, it } from "vitest";
import { defaultInput } from "../shared";
import {
  calculateUsedCar,
  calculateTransit,
  calculateMoving,
  calculatePet,
  calculateTrip,
  calculateWeekend,
  calculatePhone,
  calculatePc,
  calculateBirthday,
  calculateBaby,
  calculateUniversity,
  calculateCourse,
  calculateAbroadEducation,
  calculatePhotography,
  calculateYoutube,
  calculateBalcony,
  calculateInstallment,
  usedCarFields,
  transitFields,
  movingFields,
  petFields,
  tripFields,
  weekendFields,
  phoneFields,
  pcFields,
  birthdayFields,
  babyFields,
  universityFields,
  courseFields,
  abroadEducationFields,
  photographyFields,
  youtubeFields,
  balconyFields,
  installmentFields,
} from "../remaining";
import { ok } from "./helpers";

function testFields(fields: Parameters<typeof defaultInput>[0]) {
  return defaultInput(fields);
}

describe("Yeni hesaplama araçları", () => {
  it("ikinci el araç alım toplamını kalemleri toplayarak verir", () => {
    const out = ok(calculateUsedCar({ vehiclePrice: 500000, transfer: 5000, inspection: 2000, insurance: 10000, maintenance: 8000 }));
    expect(out.stats[0].value).toBe(525000);
  });

  it("toplu taşıma ile aracın aylık farkını karşılaştırır", () => {
    const out = ok(calculateTransit({ publicTransport: 1500, taxi: 500, fuel: 2500, parking: 500, insurance: 500 }));
    expect(out.stats[0].value).toBe(2000);
    expect(out.stats[1].value).toBe(3500);
  });

  it("ev taşıma depozito hariç nakit çıkışını doğru verir", () => {
    const out = ok(calculateMoving({ moving: 5000, packing: 1000, deposit: 10000, commission: 3000, paint: 2000, setup: 500 }));
    expect(out.stats[0].value).toBe(21500);
    expect(out.stats[1].value).toBe(11500);
  });

  it("evcil hayvan toplamını ilk ekipman ve bakım üzerinden hesaplar", () => {
    const out = ok(calculatePet({ adoption: 1000, initialSupplies: 4000, food: 1000, care: 300, vet: 200, years: 2 }));
    expect(out.stats[0].value).toBe(41000);
  });

  it("yurt dışı seyahat toplamını kişi sayısına göre dağıtır", () => {
    const out = ok(calculateTrip({ flight: 5000, people: 2, visa: 1000, nights: 7, accommodation: 2000, transport: 3000, dailySpending: 1000, shopping: 1000 }));
    expect(out.stats[0].value).toBe(38000);
    expect(out.stats[1].value).toBe(19000);
  });

  it("hafta sonu kaçamağını kişi ve gün sayısıyla hesaplar", () => {
    const out = ok(calculateWeekend({ transport: 3000, accommodation: 4000, people: 2, days: 2, food: 500, activities: 300, other: 500 }));
    expect(out.stats[0].value).toBe(10100);
  });

  it("telefon tarife ve sahiplik süresini kapsar", () => {
    const out = ok(calculatePhone({ device: 30000, accessories: 2000, plan: 500, months: 24, insurance: 3000, repair: 1000 }));
    expect(out.stats[0].value).toBe(48000);
  });

  it("bilgisayar bileşenlerini toplar", () => {
    const out = ok(calculatePc({ cpu: 10000, gpu: 15000, memory: 8000, case: 4000, peripherals: 7000, software: 2000 }));
    expect(out.stats[0].value).toBe(46000);
  });

  it("doğum günü parti toplamını davetli sayısıyla hesaplar", () => {
    const out = ok(calculateBirthday({ people: 20, venue: 5000, cake: 1500, food: 400, decoration: 1000, entertainment: 3000, invites: 1000 }));
    expect(out.stats[0].value).toBe(19500);
  });

  it("bebek ilk yılını günlük bakım kalemleriyle hesaplar", () => {
    const out = ok(calculateBaby({ room: 30000, diapers: 1000, formula: 1500, clothing: 500, health: 500, care: 1000 }));
    expect(out.stats[0].value).toBe(84000);
  });

  it("üniversite maliyetini dönem ve yaşam giderleriyle hesaplar", () => {
    const out = ok(calculateUniversity({ months: 12, housing: 5000, meals: 3000, transport: 1000, personal: 1000, tuition: 2000, books: 3000 }));
    expect(out.stats[0].value).toBe(127000);
  });

  it("kurs maliyetini sınav giriş sayısıyla hesaplar", () => {
    const out = ok(calculateCourse({ course: 12000, months: 3, exam: 2000, examAttempts: 2, books: 1500, transport: 500 }));
    expect(out.stats[0].value).toBe(19000);
  });

  it("yurt dışı eğitim toplamını aylık yaşamla hesaplar", () => {
    const out = ok(calculateAbroadEducation({ months: 12, tuition: 100000, housing: 10000, living: 5000, visa: 10000, flight: 5000, other: 5000 }));
    expect(out.stats[0].value).toBe(300000);
  });

  it("fotoğrafçılık başlangıç toplamını hesaplar", () => {
    const out = ok(calculatePhotography({ camera: 30000, lens: 20000, memory: 3000, bag: 3000, lighting: 5000, software: 2000 }));
    expect(out.stats[0].value).toBe(63000);
  });

  it("YouTube kanalının başlangıç ve tekrarlayan giderini hesaplar", () => {
    const out = ok(calculateYoutube({ camera: 10000, audio: 3000, lighting: 2000, computer: 15000, software: 500, production: 1000, months: 6 }));
    expect(out.stats[0].value).toBe(39000);
  });

  it("balkon bahçesi kurulum ve bakım toplamını hesaplar", () => {
    const out = ok(calculateBalcony({ planters: 2000, soil: 1000, seeds: 500, watering: 1500, maintenance: 300, months: 12 }));
    expect(out.stats[0].value).toBe(8600);
  });

  it("taksitli alışverişin toplam farkını hesaplar", () => {
    const out = ok(calculateInstallment({ cashPrice: 12000, installments: 12, installmentAmount: 1100, downPayment: 1000, fees: 500 }));
    expect(out.stats[0].value).toBe(14700);
  });

  it("yeni araçların varsayılan girdileri geçerlidir", () => {
    const cases = [
      [usedCarFields, calculateUsedCar],
      [transitFields, calculateTransit],
      [movingFields, calculateMoving],
      [petFields, calculatePet],
      [tripFields, calculateTrip],
      [weekendFields, calculateWeekend],
      [phoneFields, calculatePhone],
      [pcFields, calculatePc],
      [birthdayFields, calculateBirthday],
      [babyFields, calculateBaby],
      [universityFields, calculateUniversity],
      [courseFields, calculateCourse],
      [abroadEducationFields, calculateAbroadEducation],
      [photographyFields, calculatePhotography],
      [youtubeFields, calculateYoutube],
      [balconyFields, calculateBalcony],
      [installmentFields, calculateInstallment],
    ] as const;
    for (const [fields, calculate] of cases) {
      expect(calculate(testFields(fields)).ok).toBe(true);
    }
  });
});
