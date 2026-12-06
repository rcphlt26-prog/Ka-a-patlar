import { describe, expect, it } from "vitest";
import {
  type FieldSpec,
  MAX_AMOUNT,
  defaultInput,
  normalizeInput,
  parseNumber,
  validateInput,
} from "../shared";

const fields: FieldSpec[] = [
  { name: "a", label: "tutar", group: "g", min: 0, max: 100, default: 10 },
  { name: "n", label: "kişi sayısı", group: "g", min: 1, max: 10, integer: true, default: 2 },
  { name: "o", label: "isteğe bağlı alan", group: "g", min: 0, max: 100, default: 0, optional: true },
];

describe("parseNumber", () => {
  it("tam ve ondalıklı sayıları okur", () => {
    expect(parseNumber("1500")).toBe(1500);
    expect(parseNumber("12.5")).toBe(12.5);
    expect(parseNumber("12,5")).toBe(12.5);
    expect(parseNumber("0,25")).toBe(0.25);
  });
  it("Türkçe binlik ayracını anlar", () => {
    expect(parseNumber("1.500")).toBe(1500);
    expect(parseNumber("1.234.567")).toBe(1234567);
    expect(parseNumber("1.234,56")).toBeCloseTo(1234.56);
  });
  it("sembol ve boşlukları yok sayar", () => {
    expect(parseNumber(" 1 500 ₺ ")).toBe(1500);
    expect(parseNumber("%20")).toBe(20);
  });
  it("boş ve geçersiz metin için NaN döner", () => {
    expect(parseNumber("")).toBeNaN();
    expect(parseNumber("   ")).toBeNaN();
    expect(parseNumber("abc")).toBeNaN();
    expect(parseNumber("12abc")).toBeNaN();
    expect(parseNumber("1,2,3")).toBeNaN();
    expect(parseNumber("Infinity")).toBeNaN();
  });
  it("negatif işareti geçersizdir (doğrulama ayrıca yakalar)", () => {
    expect(parseNumber("-5")).toBeNaN();
  });
  it("çok büyük değerleri sayı olarak okur", () => {
    expect(parseNumber("1000000000")).toBe(MAX_AMOUNT);
  });
});

describe("validateInput", () => {
  it("geçerli girdide hata üretmez", () => {
    expect(validateInput({ a: 5, n: 3, o: 0 }, fields)).toEqual({});
  });
  it("boş zorunlu alanı yakalar, isteğe bağlıyı geçer", () => {
    const e = validateInput({ a: NaN, n: 2, o: NaN }, fields);
    expect(e.a).toBe("Tutar boş bırakılamaz.");
    expect(e.o).toBeUndefined();
  });
  it("negatif değeri Türkçe mesajla reddeder", () => {
    expect(validateInput({ a: -1, n: 2, o: 0 }, fields).a).toBe("Tutar negatif olamaz.");
  });
  it("alt ve üst sınırı uygular", () => {
    expect(validateInput({ a: 1, n: 0, o: 0 }, fields).n).toBe("Kişi sayısı en az 1 olmalı.");
    expect(validateInput({ a: 101, n: 2, o: 0 }, fields).a).toBe("Tutar en fazla 100 olabilir.");
  });
  it("tam sayı gerektiren alanda ondalığı reddeder", () => {
    expect(validateInput({ a: 1, n: 2.5, o: 0 }, fields).n).toBe("Kişi sayısı tam sayı olmalı.");
  });
  it("sonsuz değeri reddeder", () => {
    expect(validateInput({ a: Infinity, n: 2, o: 0 }, fields).a).toBe("Tutar geçerli bir sayı olmalı.");
  });
});

describe("normalizeInput ve defaultInput", () => {
  it("boş isteğe bağlı alanı 0 yapar", () => {
    expect(normalizeInput({ a: 1, n: 2, o: NaN }, fields).o).toBe(0);
  });
  it("varsayılanları üretir", () => {
    expect(defaultInput(fields)).toEqual({ a: 10, n: 2, o: 0 });
  });
});
