import { describe, expect, it } from "vitest";
import { calculateEvVsGasoline, evVsGasolineFields } from "../evVsGasoline";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(evVsGasolineFields);

describe("calculateEvVsGasoline", () => {
  it("varsayılan girdilerde elle hesaplanan toplamları verir", () => {
    const r = ok(calculateEvVsGasoline(base));
    expect(r.gasEnergyPerYear).toBeCloseTo(52500);
    expect(r.evEnergyPerYear).toBeCloseTo(16320);
    expect(r.gasTotal).toBeCloseTo(1_237_500);
    expect(r.evTotal).toBeCloseTo(1_421_600);
    expect(r.evAdvantage).toBeCloseTo(-184_100);
    expect(r.gasCostPerKm).toBeCloseTo(16.5);
    expect(r.evCostPerKm).toBeCloseTo(18.954667, 5);
  });
  it("başa baş süresini hesaplar ve süre kısaysa uyarır", () => {
    const r = ok(calculateEvVsGasoline(base));
    expect(r.breakEvenYears).toBeCloseTo(400000 / 43180, 6);
    expect(r.notes.some((n) => n.includes("sonra çıkıyor"))).toBe(true);
  });
  it("elektrikli araç baştan ucuzsa başa baş süresi yoktur", () => {
    const r = ok(calculateEvVsGasoline({ ...base, evPurchase: 800000 }));
    expect(r.breakEvenYears).toBeNull();
    expect(r.evAdvantage).toBeGreaterThan(0);
  });
  it("tasarruf yoksa fiyat farkının hiç çıkmadığını söyler", () => {
    const r = ok(calculateEvVsGasoline({ ...base, fuelPrice: 0, gasMaintenance: 0 }));
    expect(r.breakEvenYears).toBeNull();
    expect(r.notes.some((n) => n.includes("çıkmıyor"))).toBe(true);
  });
  it("karşılaştırma tablosu iki araç ve üç seri içerir", () => {
    const r = ok(calculateEvVsGasoline(base));
    expect(r.comparison?.rows).toHaveLength(2);
    expect(r.comparison?.series).toHaveLength(3);
  });
  it("evde şarj payı sıfırken yalnızca halka açık fiyat kullanılır", () => {
    const r = ok(calculateEvVsGasoline({ ...base, homeShare: 0 }));
    expect(r.evEnergyPerYear).toBeCloseTo(2550 * 12);
  });
  it("ondalıklı ev payını kabul eder", () => {
    const r = ok(calculateEvVsGasoline({ ...base, homeShare: 33.3 }));
    expect(r.evEnergyPerYear).toBeCloseTo(2550 * (0.333 * 5 + 0.667 * 12), 4);
  });
  it("sıfır yıllık km'yi ve negatif değeri reddeder", () => {
    expect(errors(calculateEvVsGasoline({ ...base, yearlyKm: 0 })).yearlyKm).toMatch(/en az/);
    expect(errors(calculateEvVsGasoline({ ...base, evPurchase: -1 })).evPurchase).toMatch(/negatif/);
  });
  it("yüzde 100 üstü payı reddeder; sınır tutarda sonlu sonuç verir", () => {
    expect(errors(calculateEvVsGasoline({ ...base, homeShare: 101 })).homeShare).toMatch(/en fazla/);
    const r = ok(calculateEvVsGasoline({ ...base, gasPurchase: 1e9, evPurchase: 1e9 }));
    expect(Number.isFinite(r.gasTotal)).toBe(true);
  });
});
