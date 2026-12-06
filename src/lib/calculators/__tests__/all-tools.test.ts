import { describe, expect, it } from "vitest";
import { tools } from "../registry";
import { defaultInput, validateInput } from "../shared";

/**
 * Tüm hesaplama araçları için ortak sözleşme testleri:
 * varsayılan girdi geçerli, her alanın sınırı uygulanıyor, sonuçlar sonlu.
 */
describe.each(tools.map((t) => [t.slug, t] as const))("%s", (_slug, tool) => {
  const base = defaultInput(tool.fields);

  it("varsayılan girdiyle başarıyla hesaplanır ve tüm değerler sonludur", () => {
    const out = tool.calculate(base);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    for (const s of out.result.stats) expect(Number.isFinite(s.value)).toBe(true);
    for (const i of out.result.items) expect(Number.isFinite(i.amount)).toBe(true);
    expect(out.result.stats.length).toBeGreaterThan(0);
  });

  it("alan adları benzersiz ve varsayılanlar kendi sınırları içindedir", () => {
    const names = tool.fields.map((f) => f.name);
    expect(new Set(names).size).toBe(names.length);
    expect(validateInput(base, tool.fields)).toEqual({});
  });

  it("her alanda negatif değeri reddeder", () => {
    for (const f of tool.fields) {
      const out = tool.calculate({ ...base, [f.name]: -1 });
      expect(out.ok, `${f.name} negatif kabul edildi`).toBe(false);
    }
  });

  it("her alanda sınırın üstündeki değeri reddeder", () => {
    for (const f of tool.fields) {
      const out = tool.calculate({ ...base, [f.name]: f.max + 1 });
      expect(out.ok, `${f.name} üst sınırı aşıldı ama kabul edildi`).toBe(false);
    }
  });

  it("her alanda alt sınır değeri kabul edilir ve sonuç sonludur", () => {
    for (const f of tool.fields) {
      const out = tool.calculate({ ...base, [f.name]: f.min });
      expect(out.ok, `${f.name} alt sınırda reddedildi`).toBe(true);
      if (out.ok) for (const s of out.result.stats) expect(Number.isFinite(s.value), `${f.name}: ${s.label}`).toBe(true);
    }
  });

  it("her alanda üst sınır değeri sonlu sonuç verir", () => {
    for (const f of tool.fields) {
      const out = tool.calculate({ ...base, [f.name]: f.max });
      expect(out.ok, `${f.name} üst sınırda reddedildi`).toBe(true);
      if (out.ok) for (const s of out.result.stats) expect(Number.isFinite(s.value), `${f.name}: ${s.label}`).toBe(true);
    }
  });

  it("zorunlu alan boşsa Türkçe hata verir, isteğe bağlı boşsa vermez", () => {
    for (const f of tool.fields) {
      const out = tool.calculate({ ...base, [f.name]: NaN });
      if (f.optional) expect(out.ok, `${f.name} isteğe bağlı`).toBe(true);
      else {
        expect(out.ok).toBe(false);
        if (!out.ok) expect(out.errors[f.name]).toMatch(/boş bırakılamaz/);
      }
    }
  });

  it("sonsuz girdiyi reddeder", () => {
    const f = tool.fields[0];
    expect(tool.calculate({ ...base, [f.name]: Infinity }).ok).toBe(false);
  });

  it("aynı girdi her zaman aynı sonucu verir (saf fonksiyon)", () => {
    expect(JSON.stringify(tool.calculate(base))).toBe(JSON.stringify(tool.calculate({ ...base })));
  });

  it("gösterilen istatistik kimlikleri benzersizdir", () => {
    const out = tool.calculate(base);
    if (!out.ok) throw new Error("hesaplanamadı");
    const ids = out.result.stats.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
