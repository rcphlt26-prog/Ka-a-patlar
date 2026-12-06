import { describe, expect, it } from "vitest";
import { calculateElectricity, electricityFields } from "../electricity";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(electricityFields);

describe("calculateElectricity", () => {
  it("normal tüketimde faturayı elle hesaplanan değerle verir", () => {
    const r = ok(calculateElectricity(base));
    expect(r.energyCost).toBeCloseTo(750);
    expect(r.distributionCost).toBeCloseTo(250);
    expect(r.taxAmount).toBeCloseTo(200);
    expect(r.monthlyBill).toBeCloseTo(1200);
    expect(r.yearlyBill).toBeCloseTo(14400);
    expect(r.perKwh).toBeCloseTo(4.8);
  });
  it("tek kişilik evde kişi başı sonucu göstermez, kalabalıkta gösterir", () => {
    expect(ok(calculateElectricity(base)).stats.some((s) => s.kind === "perPerson")).toBe(false);
    const r = ok(calculateElectricity({ ...base, household: 4 }));
    expect(r.perPerson).toBeCloseTo(300);
    expect(r.stats.some((s) => s.kind === "perPerson")).toBe(true);
  });
  it("sıfır tüketimde yalnızca sabit bedel ve vergisi kalır, kWh başı gösterilmez", () => {
    const r = ok(calculateElectricity({ ...base, monthlyKwh: 0, fixedFee: 50 }));
    expect(r.monthlyBill).toBeCloseTo(60);
    expect(r.perKwh).toBeNull();
    expect(r.stats.some((s) => s.kind === "perUnit")).toBe(false);
  });
  it("sıfır tüketim ve sabit bedelde fatura sıfırdır", () => {
    expect(ok(calculateElectricity({ ...base, monthlyKwh: 0 })).monthlyBill).toBe(0);
  });
  it("negatif tüketimi reddeder", () => {
    expect(errors(calculateElectricity({ ...base, monthlyKwh: -10 })).monthlyKwh).toMatch(/negatif/);
  });
  it("ondalıklı tüketimi doğru hesaplar", () => {
    const r = ok(calculateElectricity({ ...base, monthlyKwh: 123.45, energyPrice: 2.75 }));
    expect(r.monthlyBill).toBeCloseTo(555.525, 6);
  });
  it("vergi oranı sıfırken fatura ara toplama eşittir", () => {
    const r = ok(calculateElectricity({ ...base, taxRate: 0 }));
    expect(r.monthlyBill).toBeCloseTo(r.subtotal);
  });
  it("aşırı büyük tüketimi reddeder, sınırda sonlu kalır", () => {
    expect(errors(calculateElectricity({ ...base, monthlyKwh: 1e7 })).monthlyKwh).toMatch(/en fazla/);
    expect(Number.isFinite(ok(calculateElectricity({ ...base, monthlyKwh: 1_000_000, energyPrice: 1000 })).yearlyBill)).toBe(true);
  });
});
