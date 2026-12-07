import { describe, expect, it } from "vitest";
import { tools } from "@/lib/calculators/registry";
import { calculators, getRelatedCalculators, getSearchIndex, liveCalculators } from "./calculators";
import { categories } from "./categories";
import { searchCalculators } from "@/lib/search";

describe("hesaplama verisi", () => {
  it("canlı işaretli her hesaplamanın kayıt defterinde aracı var ve tersi de doğru", () => {
    const live = liveCalculators.map((c) => c.slug).sort();
    expect(live).toEqual(tools.map((t) => t.slug).sort());
    expect(live).toHaveLength(27);
  });
  it("slug'lar benzersiz ve kategoriler geçerli", () => {
    const slugs = calculators.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const c of calculators) expect(categories.some((k) => k.slug === c.categorySlug)).toBe(true);
  });
  it("ilgili hesaplamalar kendini içermez ve geçerli sayfalara gider", () => {
    for (const c of calculators) {
      const rel = getRelatedCalculators(c);
      expect(rel.map((r) => r.slug)).not.toContain(c.slug);
      expect(rel.length).toBeGreaterThan(0);
    }
  });
  it("yeni araçlar aramayla bulunur", () => {
    const idx = getSearchIndex();
    expect(searchCalculators(idx, "ehliyet")[0].slug).toBe("ehliyet-maliyeti");
    expect(searchCalculators(idx, "doğalgaz")[0].slug).toBe("dogalgaz-maliyeti");
    expect(searchCalculators(idx, "elektrikli")[0].slug).toBe("elektrikli-mi-benzinli-mi");
  });
});
