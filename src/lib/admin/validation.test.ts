import { describe, expect, it } from "vitest";
import {
  isIsoDate,
  isValidAdminSlug,
  isValidHttpUrl,
  parsePrice,
} from "./validation";

describe("admin input validation", () => {
  it("accepts URL-safe slugs and rejects malformed ones", () => {
    expect(isValidAdminSlug("elektrik-faturasi")).toBe(true);
    expect(isValidAdminSlug("Elektrik faturası")).toBe(false);
    expect(isValidAdminSlug("-fiyat")).toBe(false);
  });

  it("accepts only HTTP(S) source links", () => {
    expect(isValidHttpUrl("https://example.com/data")).toBe(true);
    expect(isValidHttpUrl("http://example.com/data")).toBe(true);
    expect(isValidHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isValidHttpUrl("not a url")).toBe(false);
  });

  it("parses Turkish and English price formats without accepting invalid ranges", () => {
    expect(parsePrice("1.234,56")).toBe(1234.56);
    expect(parsePrice("1,234.56")).toBe(1234.56);
    expect(parsePrice("3,25")).toBe(3.25);
    expect(parsePrice("-1")).toBeNull();
    expect(parsePrice("10.000.000.000")).toBeNull();
  });

  it("rejects impossible dates", () => {
    expect(isIsoDate("2026-12-06")).toBe(true);
    expect(isIsoDate("2026-02-31")).toBe(false);
    expect(isIsoDate("06-12-2026")).toBe(false);
  });
});
