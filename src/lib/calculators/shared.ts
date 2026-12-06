/**
 * Hesaplama modüllerinin ortak türleri ve yardımcıları.
 * Tüm hesaplamalar saf fonksiyondur: aynı girdi, aynı çıktı; yan etki yok.
 *
 * FİYAT VERİSİ KURALI
 * -------------------
 * Bu projede kaynağı belgelenmiş resmi fiyat verisi YOKTUR. `demo: true` işaretli
 * alanların varsayılan değerleri yalnızca formun boş görünmemesi için konmuş
 * örnek rakamlardır; gerçek veya resmi fiyat olarak sunulmamalıdır. Arayüz bu
 * alanlarda "Demo değer" etiketi gösterir ve kullanıcı değeri değiştirdiğinde
 * etiket "Senin değerin" olur.
 */

export const MAX_AMOUNT = 1_000_000_000; // 1 milyar ₺: bundan büyük tutarlar hatalı girdi sayılır.

export type FieldSpec = {
  /** Girdi nesnesindeki anahtar; aynı zamanda paylaşım bağlantısındaki parametre adı. */
  name: string;
  label: string;
  group: string;
  unit?: string;
  min: number;
  max: number;
  integer?: boolean;
  default: number;
  /** Boş bırakılabilir; boşsa 0 sayılır. */
  optional?: boolean;
  /** Varsayılan değer kaynaksız örnek (demo) rakamdır. */
  demo?: boolean;
  hint?: string;
};

export type FieldErrors = Record<string, string>;
export type CalcInput = Record<string, number>;

export type CalcOutcome<R> =
  | { ok: true; result: R }
  | { ok: false; errors: FieldErrors };

export type CostItem = { key: string; label: string; amount: number };

export type StatKey = "monthly" | "yearly" | "total" | "perPerson" | "perUnit" | "other";
export type StatFormat = "currency" | "currency2" | "decimal" | "years";

export type Stat = {
  id: string;
  kind: StatKey;
  label: string;
  value: number;
  format: StatFormat;
  /** Değerden sonra gösterilen birim, örn. "₺/km", "L". */
  suffix?: string;
  note?: string;
  emphasis?: boolean;
};

export type Comparison = {
  title: string;
  description?: string;
  series: { key: string; label: string }[];
  rows: { label: string; values: Record<string, number> }[];
};

export type BaseResult = {
  /** Gider dağılımı grafiği için kalemler (tutarı 0 olanlar arayüzde gizlenir). */
  items: CostItem[];
  stats: Stat[];
  comparison?: Comparison;
  notes: string[];
};

const fmtInt = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });

function capitalize(s: string) {
  return s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);
}

/** Alan kurallarına göre girdiyi doğrular; Türkçe hata mesajları üretir. */
export function validateInput(input: CalcInput, fields: FieldSpec[]): FieldErrors {
  const errors: FieldErrors = {};
  for (const f of fields) {
    const raw = input[f.name];
    const label = capitalize(f.label);

    if (raw === undefined || Number.isNaN(raw)) {
      if (!f.optional) errors[f.name] = `${label} boş bırakılamaz.`;
      continue;
    }
    if (!Number.isFinite(raw)) {
      errors[f.name] = `${label} geçerli bir sayı olmalı.`;
    } else if (raw < 0) {
      errors[f.name] = `${label} negatif olamaz.`;
    } else if (f.integer && !Number.isInteger(raw)) {
      errors[f.name] = `${label} tam sayı olmalı.`;
    } else if (raw < f.min) {
      errors[f.name] = `${label} en az ${fmtInt.format(f.min)} olmalı.`;
    } else if (raw > f.max) {
      errors[f.name] = `${label} en fazla ${fmtInt.format(f.max)} olabilir.`;
    }
  }
  return errors;
}

/** Doğrulanmış girdiyi sayıya çevirir; boş isteğe bağlı alanlar 0 olur. */
export function normalizeInput(input: CalcInput, fields: FieldSpec[]): CalcInput {
  const out: CalcInput = {};
  for (const f of fields) {
    const v = input[f.name];
    out[f.name] = v === undefined || Number.isNaN(v) ? 0 : v;
  }
  return out;
}

/** Alanların varsayılan değerlerinden girdi nesnesi üretir. */
export function defaultInput(fields: FieldSpec[]): CalcInput {
  return Object.fromEntries(fields.map((f) => [f.name, f.default]));
}

/** Her hesaplamada tekrar eden doğrula → hesapla kalıbı. */
export function runCalculation<R>(
  input: CalcInput,
  fields: FieldSpec[],
  compute: (v: CalcInput) => R,
): CalcOutcome<R> {
  const errors = validateInput(input, fields);
  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, result: compute(normalizeInput(input, fields)) };
}

/**
 * Kullanıcının yazdığı metni sayıya çevirir (Türkçe biçim: 1.234,56).
 * Boş ya da geçersiz metin NaN döner.
 */
export function parseNumber(raw: string): number {
  let s = raw.trim().replace(/[\s₺%]/g, "");
  if (s === "") return NaN;
  if (s.includes(",")) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
    s = s.replace(/\./g, "");
  }
  if (!/^\d*\.?\d+(e[+-]?\d+)?$|^\d+\.$/i.test(s)) return NaN;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

export const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export function item(key: string, label: string, amount: number): CostItem {
  return { key, label, amount };
}

export function stat(s: Omit<Stat, "id"> & { id?: string }): Stat {
  return { ...s, id: s.id ?? `${s.kind}-${s.label}` };
}
