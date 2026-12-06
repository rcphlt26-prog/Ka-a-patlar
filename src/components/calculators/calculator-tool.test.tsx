// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { tools } from "@/lib/calculators/registry";

let params = new URLSearchParams();
vi.mock("next/navigation", () => ({ useSearchParams: () => params }));

import { CalculatorTool } from "./calculator-tool";

beforeAll(() => {
  class RO {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", RO);
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as typeof window.matchMedia;
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  params = new URLSearchParams();
});

describe("CalculatorTool", () => {
  it("sayfa yenilenmeden hesaplar ve sonucu aynı sayfada gösterir", async () => {
    const user = userEvent.setup();
    render(<CalculatorTool slug="arac-sahipligi" title="Araba sahipliği maliyeti" />);
    expect(screen.getByText("Sonuç burada görünecek")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Hesapla" }));
    expect(screen.getByText("Aylık maliyet")).toBeTruthy();
    expect(screen.getByText(/15\.883/)).toBeTruthy();
    expect(screen.getByText("Gider dağılımı")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Yeniden hesapla/ })).toBeTruthy();
  });

  it("boş ve geçersiz alanlar için Türkçe hata gösterir ve hesaplamaz", async () => {
    const user = userEvent.setup();
    render(<CalculatorTool slug="arac-sahipligi" title="Araba sahipliği maliyeti" />);
    const price = screen.getByLabelText(/Araç alış fiyatı/);
    await user.clear(price);
    const km = screen.getByLabelText(/Yıllık yol/);
    await user.clear(km);
    await user.type(km, "abc");
    await user.click(screen.getByRole("button", { name: "Hesapla" }));
    const alert = screen.getByRole("alert");
    expect(within(alert).getByText(/Araç alış fiyatı boş bırakılamaz/)).toBeTruthy();
    expect(within(alert).getByText(/Yıllık yol için geçerli bir sayı yaz/)).toBeTruthy();
    expect(screen.queryByText("Aylık maliyet")).toBeNull();
    expect(price.getAttribute("aria-invalid")).toBe("true");
  });

  it("negatif ve sınır dışı değerleri reddeder", async () => {
    const user = userEvent.setup();
    render(<CalculatorTool slug="arac-sahipligi" title="Araba sahipliği maliyeti" />);
    const price = screen.getByLabelText(/Araç alış fiyatı/);
    await user.clear(price);
    await user.type(price, "-5");
    const years = screen.getByLabelText(/Kullanım süresi/);
    await user.clear(years);
    await user.type(years, "99");
    await user.click(screen.getByRole("button", { name: "Hesapla" }));
    const alert = screen.getByRole("alert");
    expect(within(alert).getByText(/negatif olamaz/)).toBeTruthy();
    expect(within(alert).getByText(/en fazla 30 olabilir/)).toBeTruthy();
  });

  it("Türkçe ondalık ve binlik biçimini kabul eder", async () => {
    const user = userEvent.setup();
    render(<CalculatorTool slug="yakit-maliyeti" title="Yakıt maliyeti" />);
    const dist = screen.getByLabelText(/Yolculuk mesafesi/);
    await user.clear(dist);
    await user.type(dist, "1.000,5");
    await user.click(screen.getByRole("button", { name: "Hesapla" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Yolculuğun toplam maliyeti")).toBeTruthy();
  });

  it("girdi değişince sonucu eski olarak işaretler, yeniden hesaplayınca günceller", async () => {
    const user = userEvent.setup();
    render(<CalculatorTool slug="elektrik-faturasi" title="Elektrik faturası" />);
    await user.click(screen.getByRole("button", { name: "Hesapla" }));
    expect(screen.getByText(/1\.200 ₺|₺1\.200/)).toBeTruthy();
    const kwh = screen.getByLabelText(/Aylık elektrik tüketimi/);
    await user.clear(kwh);
    await user.type(kwh, "500");
    expect(screen.getByText(/eski değerlere ait/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Yeniden hesapla/ }));
    expect(screen.queryByText(/eski değerlere ait/)).toBeNull();
    expect(screen.getByText(/2\.400 ₺|₺2\.400/)).toBeTruthy();
  });

  it("Sıfırla demo değerlere döner ve sonucu temizler", async () => {
    const user = userEvent.setup();
    render(<CalculatorTool slug="elektrik-faturasi" title="Elektrik faturası" />);
    await user.click(screen.getByRole("button", { name: "Hesapla" }));
    await user.click(screen.getByRole("button", { name: /Sıfırla/ }));
    expect(screen.getByText("Sonuç burada görünecek")).toBeTruthy();
    expect((screen.getByLabelText(/Aylık elektrik tüketimi/) as HTMLInputElement).value).toBe("250");
  });

  it("demo değeri değişince etiket 'Senin değerin' olur", async () => {
    const user = userEvent.setup();
    render(<CalculatorTool slug="elektrik-faturasi" title="Elektrik faturası" />);
    expect(screen.getAllByText("Demo değer").length).toBeGreaterThan(0);
    const price = screen.getByLabelText(/Enerji bedeli/);
    await user.clear(price);
    await user.type(price, "4");
    expect(screen.getAllByText("Senin değerin")).toHaveLength(1);
  });

  it("paylaşım bağlantısındaki değerlerle açılınca sonuç hemen hesaplanır", () => {
    params = new URLSearchParams({ monthlyKwh: "500" });
    render(<CalculatorTool slug="elektrik-faturasi" title="Elektrik faturası" />);
    expect(screen.queryByText("Sonuç burada görünecek")).toBeNull();
    expect((screen.getByLabelText(/Aylık elektrik tüketimi/) as HTMLInputElement).value).toBe("500");
    expect(screen.getByText(/2\.400 ₺|₺2\.400/)).toBeTruthy();
  });

  it("paylaşım: panoya kopyalar ve durum mesajı verir", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    render(<CalculatorTool slug="elektrik-faturasi" title="Elektrik faturası" />);
    await user.click(screen.getByRole("button", { name: "Hesapla" }));
    await user.click(screen.getByRole("button", { name: /Sonucu paylaş/ }));
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(String(writeText.mock.calls[0][0])).toContain("monthlyKwh=250");
    expect(screen.getByText(/Bağlantı kopyalandı/)).toBeTruthy();
  });

  it("tüm araçlar varsayılan değerlerle arayüzde hatasız hesaplanır", () => {
    for (const t of tools) {
      cleanup();
      render(<CalculatorTool slug={t.slug} title={t.slug} />);
      fireEvent.click(screen.getByRole("button", { name: "Hesapla" }));
      expect(screen.queryByRole("alert"), `${t.slug} hata verdi`).toBeNull();
      expect(screen.getByText("Sonuç"), `${t.slug} sonuç göstermedi`).toBeTruthy();
    }
  });
});
