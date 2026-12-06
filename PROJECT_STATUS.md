# PROJECT_STATUS

Son güncelleme: 6 Aralık 2026 · Aşama: **Faz 1 tamamlandı**

## Tamamlananlar

- [x] Next.js 16 (App Router) + TypeScript strict + Tailwind CSS 4 + ESLint kurulumu
- [x] shadcn/ui yapısı (`components.json`, `cn` yardımcısı, Button, Input, Badge, Accordion, Sheet)
- [x] Tasarım sistemi: lacivert `#111827`, turuncu `#F97316`, beyaz, açık gri `#F8FAFC`; Inter Variable (Türkçe karakter destekli)
- [x] Ana sayfa: Hero + canlı arama, Popüler hesaplamalar, Kategoriler, En çok kullanılan araçlar, Yeni eklenenler, Nasıl çalışır?, SSS, abonelik bilgi alanı, Footer
- [x] 7 kategori sayfası (`/kategori/[slug]`)
- [x] 22 hesaplama sayfası (`/hesapla/[slug]`), "Yakında" durumunda; kalem listesi ve benzer hesaplamalar içerir
- [x] `/hesaplamalar` listesi ve `/ara` arama sonuç sayfası
- [x] Özel 404 sayfası (doğru 404 durum koduyla)
- [x] Header (masaüstü menü + mobil hamburger/Sheet), Footer, Breadcrumb, SearchBar, CategoryCard, CalculatorCard, PopularCalculators
- [x] Erişilebilirlik: "İçeriğe geç" bağlantısı, odak halkası, `prefers-reduced-motion`, etiketli arama alanı, `aria-live` sonuç duyurusu

## Doğrulama

| Kontrol | Sonuç |
| --- | --- |
| `npm run lint` | Hatasız, uyarısız |
| `tsc --noEmit` | Hatasız |
| `npm run build` | Başarılı (37 statik sayfa) |
| İç bağlantı taraması (üretim sunucusunda) | 32 sayfa tarandı, kırık bağlantı yok; `#kategoriler`, `#nasil-calisir`, `#sss` çapaları mevcut |
| Arama (`kedi`, `SİGORTA`, `dugun`/`düğün`, `taksit`, olmayan sözcük) | Beklenen sonuçlar; sonuçsuz durum mesajı çalışıyor |
| Bilinmeyen `/kategori/x`, `/hesapla/x` | 404 |

**Henüz yapılmayanlar (doğrulama):** Gerçek tarayıcıda görsel kontrol ve mobil ekran testi yapılamadı (geliştirme ortamında tarayıcı yoktu). Duyarlı düzen Tailwind sınıflarıyla yazıldı ama 320px, 768px ve 1280px genişliklerinde elle bakılmalı. Canlı arama panelinin tarayıcı davranışı da elle denenmeli.

## Bilinçli kararlar

- Hiçbir hesaplayıcı çalışmıyor; sayfalar bunu açıkça belirtiyor.
- Hero'daki fiş kartı "Demo" etiketli uydurma örnektir.
- Abonelik formu yok (gönderim altyapısı olmadığı için); yerine durum bilgisi var.
- Inter, Google Fonts yerine `@fontsource-variable/inter` ile paketten yükleniyor (dış istek yok).
- Orijinal `#F97316` açık zeminde metin olarak yetersiz kontrast verdiği için metinde `#C2410C` (`brand-ink`) kullanıldı; `#F97316` arka plan ve lacivert üzerinde kullanılıyor.
- Footer'da yıl yok: Cache Components modunda `new Date()` kullanımı ek yapılandırma gerektiriyor.

## Dosya yapısı

```
src/
├── app/
│   ├── layout.tsx            Kök düzen: font, Header, Footer, "içeriğe geç"
│   ├── page.tsx              Ana sayfa
│   ├── globals.css           Tema belirteçleri, odak ve hareket kuralları
│   ├── not-found.tsx
│   ├── ara/page.tsx
│   ├── hesaplamalar/page.tsx
│   ├── hesapla/[slug]/page.tsx
│   └── kategori/[slug]/page.tsx
├── components/
│   ├── ui/                   button, input, badge, accordion, sheet
│   ├── layout/               header, footer, logo, mobile-nav, site-nav
│   ├── home/                 hero, receipt-demo, popular-calculators, categories-section,
│   │                         top-tools, new-calculators, how-it-works, faq, subscription-notice
│   ├── shared/               breadcrumb, category-card, calculator-card, page-header, section-heading
│   └── search-bar.tsx        Tek istemci bileşeni (arama) + mobile-nav, accordion, sheet
├── data/
│   ├── categories.ts         7 kategori
│   └── calculators.ts        22 hesaplama + yardımcı sorgular
└── lib/
    ├── search.ts             Türkçe duyarlı arama
    └── utils.ts              cn, formatTL, formatDate
```

İstemci bileşenleri yalnızca etkileşim gereken yerlerde: `search-bar`, `mobile-nav`, `ui/accordion`, `ui/sheet`.

## Teknolojiler

Next.js 16.5, React 19, TypeScript 5 (strict), Tailwind CSS 4, Radix UI, class-variance-authority, Lucide, `@fontsource-variable/inter`, ESLint 10.

## Sonraki aşama (Faz 2) için öneriler

- [ ] İlk hesaplayıcı: "Araba sahipliği maliyeti" (form, doğrulama, kalem kalem döküm)
- [ ] Ortak hesaplayıcı iskeleti (girdi alanları, sonuç tablosu, paylaşılabilir bağlantı)
- [ ] Hesaplama verilerinin kaynağı ve güncellik tarihi gösterimi
- [ ] Gizlilik, kullanım koşulları ve hakkında sayfaları (footer'a eklenecek)
- [ ] `sitemap.xml`, `robots.txt`, sayfa başına Open Graph bilgisi
- [ ] E-posta abonelik altyapısı seçilirse abonelik formu
- [ ] Gerçek cihazlarda mobil ve erişilebilirlik testi
