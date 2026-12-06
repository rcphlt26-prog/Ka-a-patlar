import { describe, expect, it } from "vitest";
import { calculateNaturalGas, naturalGasFields } from "../naturalGas";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(naturalGasFields);

describe("calculateNaturalGas", () => {
  it("normal girdide yıllık ve aylık maliyeti elle hesaplanan değerle verir", () => {
    const r = ok(calculateNaturalGas(base));
    expect(r.yearlyM3).toBeCloseTo(855);
    expect(r.gasCost).toBeCloseTo(8550);
    expect(r.taxAmount).toBeCloseTo(1710);
    expect(r.yearlyTotal).toBeCloseTo(10260);
    expect(r.monthlyAverage).toBeCloseTo(855);
    expect(r.winterBill).toBeCloseTo(1800);
    expect(r.summerBill).toBeCloseTo(180);
    expect(r.perM3).toBeCloseTo(12);
  });
  it("metrekare girilmediyse m² başı sonucu göstermez", () => {
    expect(ok(calculateNaturalGas(base)).perSquareMeter).toBeNull();
    const r = ok(calculateNaturalGas({ ...base, area: 100 }));
    expect(r.perSquareMeter).toBeCloseTo(102.6);
  });
  it("sabit bedeli ve vergisini ekler", () => {
    const r = ok(calculateNaturalGas({ ...base, fixedFee: 50 }));
    expect(r.yearlyTotal).toBeCloseTo(10980);
  });
  it("ısıtma sezonu 0 ve 12 ay uç değerlerini işler", () => {
    expect(ok(calculateNaturalGas({ ...base, winterMonths: 0 })).yearlyM3).toBeCloseTo(180);
    expect(ok(calculateNaturalGas({ ...base, winterMonths: 12 })).yearlyM3).toBeCloseTo(1800);
  });
  it("sıfır tüketimde sıfır maliyet ve m³ başı sonucu yoktur", () => {
    const r = ok(calculateNaturalGas({ ...base, winterM3: 0, summerM3: 0 }));
    expect(r.yearlyTotal).toBe(0);
    expect(r.perM3).toBeNull();
  });
  it("13 ay, negatif ve ondalık ay sayısını reddeder", () => {
    expect(errors(calculateNaturalGas({ ...base, winterMonths: 13 })).winterMonths).toMatch(/en fazla/);
    expect(errors(calculateNaturalGas({ ...base, winterMonths: -1 })).winterMonths).toMatch(/negatif/);
    expect(errors(calculateNaturalGas({ ...base, winterMonths: 4.5 })).winterMonths).toMatch(/tam sayı/);
  });
  it("ondalıklı tüketimi doğru hesaplar", () => {
    const r = ok(calculateNaturalGas({ ...base, winterM3: 100.5, summerM3: 10.25, winterMonths: 6, unitPrice: 9.75, taxRate: 0 }));
    expect(r.yearlyM3).toBeCloseTo(100.5 * 6 + 10.25 * 6, 6);
    expect(r.yearlyTotal).toBeCloseTo((100.5 * 6 + 10.25 * 6) * 9.75, 6);
  });
  it("aşırı büyük tüketimi reddeder", () => {
    expect(errors(calculateNaturalGas({ ...base, winterM3: 1e9 })).winterM3).toMatch(/en fazla/);
  });
});
