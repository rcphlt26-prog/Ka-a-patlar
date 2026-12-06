import { describe, expect, it } from "vitest";
import { calculateHomeSetup, homeSetupFields } from "../homeSetup";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(homeSetupFields);
const zero = { ...Object.fromEntries(Object.keys(base).map((k) => [k, 0])), spreadMonths: 1 };

describe("calculateHomeSetup", () => {
  it("normal değerlerde grup toplamlarını ve genel toplamı verir", () => {
    const r = ok(calculateHomeSetup(base));
    expect(r.whiteGoods).toBeCloseTo(80000);
    expect(r.furniture).toBeCloseTo(85000);
    expect(r.others).toBeCloseTo(50000);
    expect(r.subtotal).toBeCloseTo(215000);
    expect(r.contingencyAmount).toBeCloseTo(21500);
    expect(r.total).toBeCloseTo(236500);
    expect(r.monthlyBudget).toBeCloseTo(19708.3333, 3);
  });
  it("gider dağılımı kalemleri genel toplamı verir", () => {
    const r = ok(calculateHomeSetup(base));
    expect(r.items.reduce((a, i) => a + i.amount, 0)).toBeCloseTo(r.total);
  });
  it("sıfır girdide sıfır döner", () => {
    expect(ok(calculateHomeSetup(zero)).total).toBe(0);
  });
  it("beklenmedik gider payı 0 iken toplam ara toplama eşittir", () => {
    const r = ok(calculateHomeSetup({ ...base, contingency: 0 }));
    expect(r.total).toBeCloseTo(r.subtotal);
  });
  it("ay sayısı 0, ondalık ya da negatifse hata verir", () => {
    expect(errors(calculateHomeSetup({ ...base, spreadMonths: 0 })).spreadMonths).toMatch(/en az/);
    expect(errors(calculateHomeSetup({ ...base, spreadMonths: 2.5 })).spreadMonths).toMatch(/tam sayı/);
    expect(errors(calculateHomeSetup({ ...base, spreadMonths: -3 })).spreadMonths).toMatch(/negatif/);
  });
  it("ondalıklı fiyatları doğru toplar", () => {
    const r = ok(calculateHomeSetup({ ...zero, fridge: 100.5, washer: 200.25, contingency: 10 }));
    expect(r.total).toBeCloseTo(300.75 * 1.1, 6);
  });
  it("sınır tutarda sonlu, üstünde hata", () => {
    expect(Number.isFinite(ok(calculateHomeSetup({ ...zero, fridge: 1e9 })).total)).toBe(true);
    expect(errors(calculateHomeSetup({ ...base, fridge: 5e9 })).fridge).toMatch(/en fazla/);
  });
});
