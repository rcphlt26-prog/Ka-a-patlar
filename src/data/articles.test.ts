import { describe, expect, it } from "vitest";
import { editorialArticles } from "./articles";
import { getCalculator } from "./calculators";

describe("editoryal yazılar", () => {
  it("en az beş özgün ve SEO bilgileri tamam yazı sunar", () => {
    expect(editorialArticles.length).toBeGreaterThanOrEqual(5);
    expect(new Set(editorialArticles.map((article) => article.slug)).size).toBe(editorialArticles.length);

    for (const article of editorialArticles) {
      expect(article.seoTitle.trim()).not.toBe("");
      expect(article.seoDescription.trim()).not.toBe("");
      expect(article.sections.length).toBeGreaterThanOrEqual(2);
      expect(article.sections.flatMap((section) => section.paragraphs).join(" ").split(/\s+/).length).toBeGreaterThan(100);
      const calculatorSlug = article.calculatorHref.split("/").pop();
      expect(getCalculator(calculatorSlug ?? "")?.live).toBe(true);
    }
  });
});
