import { describe, expect, it } from "vitest";
import { calculateDrivingLicense, drivingLicenseFields } from "../drivingLicense";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(drivingLicenseFields);

describe("calculateDrivingLicense", () => {
  it("normal değerlerde elle hesaplanan toplamı verir", () => {
    const r = ok(calculateDrivingLicense(base));
    expect(r.total).toBeCloseTo(15500);
    expect(r.bestCase).toBeCloseTo(15500);
    expect(r.retryCost).toBe(0);
    expect(r.stats.some((s) => s.kind === "other")).toBe(false);
  });
  it("sınav tekrarı ve ek derslerin payını ayrı gösterir", () => {
    const r = ok(calculateDrivingLicense({ ...base, theoryAttempts: 3, drivingAttempts: 2, extraLessons: 5 }));
    expect(r.total).toBeCloseTo(19500);
    expect(r.bestCase).toBeCloseTo(15500);
    expect(r.retryCost).toBeCloseTo(4000);
    expect(r.stats.find((s) => s.kind === "other")?.value).toBeCloseTo(4000);
  });
  it("gider dağılımı toplama eşittir", () => {
    const r = ok(calculateDrivingLicense({ ...base, extraLessons: 2 }));
    expect(r.items.reduce((a, i) => a + i.amount, 0)).toBeCloseTo(r.total);
  });
  it("tüm ücretler sıfırken sıfır toplam verir", () => {
    const zero = { ...Object.fromEntries(Object.keys(base).map((k) => [k, 0])), theoryAttempts: 1, drivingAttempts: 1 };
    expect(ok(calculateDrivingLicense(zero)).total).toBe(0);
  });
  it("sınava 0 kez girmeyi, negatif ve ondalık girişi reddeder", () => {
    expect(errors(calculateDrivingLicense({ ...base, theoryAttempts: 0 })).theoryAttempts).toMatch(/en az/);
    expect(errors(calculateDrivingLicense({ ...base, drivingAttempts: -1 })).drivingAttempts).toMatch(/negatif/);
    expect(errors(calculateDrivingLicense({ ...base, theoryAttempts: 1.5 })).theoryAttempts).toMatch(/tam sayı/);
  });
  it("ondalıklı ücretleri doğru toplar", () => {
    const r = ok(calculateDrivingLicense({ ...base, courseFee: 12345.67, healthReport: 0, documents: 0, theoryFee: 0, drivingFee: 0, licenseFee: 0 }));
    expect(r.total).toBeCloseTo(12345.67, 6);
  });
  it("aşırı büyük sayıları reddeder", () => {
    expect(errors(calculateDrivingLicense({ ...base, extraLessons: 1e6 })).extraLessons).toMatch(/en fazla/);
    expect(errors(calculateDrivingLicense({ ...base, courseFee: 1e10 })).courseFee).toMatch(/en fazla/);
  });
});
