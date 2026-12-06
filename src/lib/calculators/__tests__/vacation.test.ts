import { describe, expect, it } from "vitest";
import { calculateVacation, vacationFields } from "../vacation";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(vacationFields);
const zero = { ...Object.fromEntries(Object.keys(base).map((k) => [k, 0])), people: 1, nights: 1, monthsToSave: 1 };

describe("calculateVacation", () => {
  it("normal değerlerde elle hesaplanan toplamı verir", () => {
    const r = ok(calculateVacation(base));
    expect(r.days).toBe(8);
    expect(r.subtotal).toBeCloseTo(65600);
    expect(r.contingencyAmount).toBeCloseTo(6560);
    expect(r.total).toBeCloseTo(72160);
    expect(r.perPerson).toBeCloseTo(36080);
    expect(r.perPersonPerDay).toBeCloseTo(4510);
    expect(r.monthlySaving).toBeCloseTo(12026.6667, 3);
  });
  it("kalemlerin toplamı bütçeye eşittir", () => {
    const r = ok(calculateVacation(base));
    expect(r.items.reduce((a, i) => a + i.amount, 0)).toBeCloseTo(r.total);
  });
  it("tek kişide kişi başı sonucu göstermez", () => {
    const r = ok(calculateVacation({ ...base, people: 1 }));
    expect(r.stats.some((s) => s.kind === "perPerson")).toBe(false);
  });
  it("tüm giderler sıfırken sıfır bütçe verir", () => {
    expect(ok(calculateVacation(zero)).total).toBe(0);
  });
  it("0 gece, 0 kişi ve negatif değeri reddeder", () => {
    expect(errors(calculateVacation({ ...base, nights: 0 })).nights).toMatch(/en az/);
    expect(errors(calculateVacation({ ...base, people: 0 })).people).toMatch(/en az/);
    expect(errors(calculateVacation({ ...base, shopping: -1 })).shopping).toMatch(/negatif/);
  });
  it("ondalıklı gün fiyatlarını doğru çarpar", () => {
    const r = ok(calculateVacation({ ...zero, foodPerDay: 99.5, contingency: 0 }));
    expect(r.total).toBeCloseTo(99.5 * 2);
  });
  it("ondalıklı kişi sayısını reddeder", () => {
    expect(errors(calculateVacation({ ...base, people: 2.5 })).people).toMatch(/tam sayı/);
  });
  it("aşırı büyük değerleri reddeder", () => {
    expect(errors(calculateVacation({ ...base, nights: 10000 })).nights).toMatch(/en fazla/);
    expect(errors(calculateVacation({ ...base, transport: 1e12 })).transport).toMatch(/en fazla/);
  });
});
