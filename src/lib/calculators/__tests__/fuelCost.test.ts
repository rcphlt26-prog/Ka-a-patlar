import { describe, expect, it } from "vitest";
import { calculateFuelCost, fuelCostFields } from "../fuelCost";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(fuelCostFields);

describe("calculateFuelCost", () => {
  it("tek yolculuğu elle hesaplanan değerle verir", () => {
    const r = ok(calculateFuelCost(base));
    expect(r.liters).toBeCloseTo(24.5);
    expect(r.tripTotal).toBeCloseTo(1225);
    expect(r.costPerKm).toBeCloseTo(3.5);
    expect(r.monthlyTotal).toBeNull();
    expect(r.stats.some((s) => s.kind === "monthly")).toBe(false);
    expect(r.stats.some((s) => s.kind === "perPerson")).toBe(false);
  });
  it("yolcu, otoyol ve aylık sefer sayısıyla doğru bölüştürür", () => {
    const r = ok(calculateFuelCost({ ...base, tolls: 100, passengers: 4, tripsPerMonth: 4 }));
    expect(r.tripTotal).toBeCloseTo(1325);
    expect(r.perPerson).toBeCloseTo(331.25);
    expect(r.monthlyTotal).toBeCloseTo(5300);
    expect(r.yearlyTotal).toBeCloseTo(63600);
  });
  it("sıfır yakıt fiyatında yalnızca otoyol ücreti kalır", () => {
    const r = ok(calculateFuelCost({ ...base, fuelPrice: 0, tolls: 80 }));
    expect(r.tripTotal).toBeCloseTo(80);
  });
  it("sıfır mesafeyi reddeder (bölme hatasını önler)", () => {
    expect(errors(calculateFuelCost({ ...base, distance: 0 })).distance).toMatch(/en az/);
  });
  it("negatif değeri reddeder", () => {
    expect(errors(calculateFuelCost({ ...base, fuelPrice: -5 })).fuelPrice).toMatch(/negatif/);
  });
  it("ondalıklı değerleri doğru hesaplar", () => {
    const r = ok(calculateFuelCost({ ...base, distance: 12.5, consumption: 6.5, fuelPrice: 47.25 }));
    expect(r.fuelCost).toBeCloseTo(38.390625, 6);
  });
  it("yolcu sayısı ondalık olamaz", () => {
    expect(errors(calculateFuelCost({ ...base, passengers: 2.5 })).passengers).toMatch(/tam sayı/);
  });
  it("aşırı büyük mesafeyi reddeder", () => {
    expect(errors(calculateFuelCost({ ...base, distance: 1e9 })).distance).toMatch(/en fazla/);
  });
});
