import { describe, expect, it } from "vitest";
import { calculateWedding, weddingFields } from "../wedding";
import { defaultInput } from "../shared";
import { errors, ok } from "./helpers";

const base = defaultInput(weddingFields);
const zero = { ...Object.fromEntries(Object.keys(base).map((k) => [k, 0])), guests: 1, monthsToSave: 1 };

describe("calculateWedding", () => {
  it("normal değerlerde elle hesaplanan toplamı verir", () => {
    const r = ok(calculateWedding(base));
    expect(r.catering).toBeCloseTo(160000);
    expect(r.subtotal).toBeCloseTo(400000);
    expect(r.contingencyAmount).toBeCloseTo(40000);
    expect(r.total).toBeCloseTo(440000);
    expect(r.perGuest).toBeCloseTo(2200);
    expect(r.monthlySaving).toBeCloseTo(36666.6667, 3);
  });
  it("kalemlerin toplamı genel toplama eşittir", () => {
    const r = ok(calculateWedding(base));
    expect(r.items.reduce((a, i) => a + i.amount, 0)).toBeCloseTo(r.total);
  });
  it("davetli sayısı arttıkça toplam artar", () => {
    const a = ok(calculateWedding({ ...base, guests: 100 })).total;
    const b = ok(calculateWedding({ ...base, guests: 300 })).total;
    expect(b).toBeGreaterThan(a);
  });
  it("sıfır giderde sıfır toplam verir", () => {
    expect(ok(calculateWedding(zero)).total).toBe(0);
  });
  it("0 davetli ve negatif tutarı reddeder", () => {
    expect(errors(calculateWedding({ ...base, guests: 0 })).guests).toMatch(/en az/);
    expect(errors(calculateWedding({ ...base, venue: -1 })).venue).toMatch(/negatif/);
  });
  it("ondalıklı kişi başı fiyatı doğru çarpar", () => {
    const r = ok(calculateWedding({ ...zero, guests: 3, cateringPerGuest: 99.99 }));
    expect(r.catering).toBeCloseTo(299.97, 6);
  });
  it("aşırı büyük davetli sayısını reddeder", () => {
    expect(errors(calculateWedding({ ...base, guests: 1e6 })).guests).toMatch(/en fazla/);
  });
  it("sınır tutarda sonlu sonuç verir", () => {
    expect(Number.isFinite(ok(calculateWedding({ ...zero, venue: 1e9, jewelry: 1e9 })).total)).toBe(true);
  });
});
