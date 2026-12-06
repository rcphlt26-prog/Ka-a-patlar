import { describe, expect, it } from "vitest";
import { calculateLivingCost, livingCostFields } from "../livingCost";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(livingCostFields);
const zero = Object.fromEntries(Object.keys(base).map((k) => [k, 0]));

describe("calculateLivingCost", () => {
  it("normal değerlerde toplamı verir", () => {
    const r = ok(calculateLivingCost(base));
    expect(r.monthlyTotal).toBeCloseTo(35300);
    expect(r.yearlyTotal).toBeCloseTo(423600);
    expect(r.dailyTotal).toBeCloseTo(423600 / 365, 6);
    expect(r.remaining).toBeNull();
  });
  it("gelir girilmediğinde kalan tutar göstermez", () => {
    const r = ok(calculateLivingCost(base));
    expect(r.stats.some((s) => s.kind === "other")).toBe(false);
  });
  it("gelir girilince kalan tutarı ve gider payını hesaplar", () => {
    const r = ok(calculateLivingCost({ ...base, income: 40000 }));
    expect(r.remaining).toBeCloseTo(4700);
    expect(r.expenseShare).toBeCloseTo(88.25);
  });
  it("gider gelirden fazlaysa açığı bildirir", () => {
    const r = ok(calculateLivingCost({ ...base, income: 30000 }));
    expect(r.remaining).toBeCloseTo(-5300);
    expect(r.stats.find((s) => s.kind === "other")?.label).toBe("Aylık açık");
    expect(r.stats.find((s) => s.kind === "other")?.value).toBeCloseTo(5300);
  });
  it("tüm değerler sıfırken sıfır sonuç verir", () => {
    const r = ok(calculateLivingCost(zero));
    expect(r.monthlyTotal).toBe(0);
    expect(r.dailyTotal).toBe(0);
  });
  it("negatif kirayı reddeder", () => {
    expect(errors(calculateLivingCost({ ...base, rent: -100 })).rent).toBe("Kira negatif olamaz.");
  });
  it("ondalıklı tutarları toplar", () => {
    const r = ok(calculateLivingCost({ ...zero, rent: 1234.56, groceries: 100.44 }));
    expect(r.monthlyTotal).toBeCloseTo(1335);
  });
  it("on dört kalem sınır tutarda da sonlu kalır", () => {
    const big = { ...zero, rent: 1e9, dues: 1e9, groceries: 1e9 };
    const r = ok(calculateLivingCost(big));
    expect(Number.isFinite(r.yearlyTotal)).toBe(true);
    expect(errors(calculateLivingCost({ ...zero, rent: 1e9 + 1 })).rent).toMatch(/en fazla/);
  });
});
