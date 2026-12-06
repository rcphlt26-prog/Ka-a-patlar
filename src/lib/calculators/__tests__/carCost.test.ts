import { describe, expect, it } from "vitest";
import { calculateCarCost, carCostFields } from "../carCost";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(carCostFields);

describe("calculateCarCost", () => {
  it("normal değerlerde elle hesaplanan sonucu verir", () => {
    const r = ok(calculateCarCost(base));
    expect(r.depreciationPerYear).toBeCloseTo(75000);
    expect(r.fuelPerYear).toBeCloseTo(52500);
    expect(r.yearlyTotal).toBeCloseTo(190600);
    expect(r.monthlyTotal).toBeCloseTo(15883.3333, 3);
    expect(r.totalCost).toBeCloseTo(762400);
    expect(r.costPerKm).toBeCloseTo(12.70667, 4);
  });
  it("kalemlerin toplamı yıllık toplama eşittir", () => {
    const r = ok(calculateCarCost(base));
    expect(r.items.reduce((a, i) => a + i.amount, 0)).toBeCloseTo(r.yearlyTotal);
  });
  it("sıfır girdide sıfır maliyet verir, km başı maliyeti göstermez", () => {
    const zero = Object.fromEntries(Object.keys(base).map((k) => [k, 0]));
    const r = ok(calculateCarCost({ ...zero, ownershipYears: 1 }));
    expect(r.yearlyTotal).toBe(0);
    expect(r.costPerKm).toBeNull();
    expect(r.stats.some((s) => s.kind === "perUnit")).toBe(false);
  });
  it("negatif değeri reddeder", () => {
    expect(errors(calculateCarCost({ ...base, purchasePrice: -1 })).purchasePrice).toMatch(/negatif/);
  });
  it("ondalıklı süreyi kabul eder", () => {
    expect(ok(calculateCarCost({ ...base, ownershipYears: 2.5 })).depreciationPerYear).toBeCloseTo(120000);
  });
  it("satış değeri alıştan yüksekse değer kaybı 0 olur ve uyarı verir", () => {
    const r = ok(calculateCarCost({ ...base, resaleValue: 1_000_000 }));
    expect(r.depreciationPerYear).toBe(0);
    expect(r.notes.some((n) => n.includes("değer kaybı 0"))).toBe(true);
  });
  it("sınır değerde sonlu sonuç, sınırın üstünde hata verir", () => {
    const r = ok(calculateCarCost({ ...base, purchasePrice: 1e9, resaleValue: 0, ownershipYears: 1 }));
    expect(Number.isFinite(r.totalCost)).toBe(true);
    expect(errors(calculateCarCost({ ...base, purchasePrice: 2e9 })).purchasePrice).toMatch(/en fazla/);
  });
});
