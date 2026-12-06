# KaçaPatlar?

> Bir şey yapmadan önce, kaça patlayacağını öğren.

Türkiye odaklı maliyet hesaplama platformu. Araba sahipliği, ev kurma, tatil, düğün gibi kararların toplam maliyetini kalem kalem görmek için tasarlanıyor.

**Durum:** Faz 1 tamamlandı (altyapı, tasarım sistemi, ana sayfa, kategori ve hesaplama sayfaları, arama). Hesaplayıcıların kendisi henüz yok; her hesaplama sayfası "Yakında" durumunda ve neyin hesaplanacağını listeler.

## Teknolojiler

| Alan | Kullanılan |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components) |
| Dil | TypeScript (strict) |
| Stil | Tailwind CSS 4 |
| Bileşenler | shadcn/ui yapısı (Radix UI üzerinde: Accordion, Sheet), class-variance-authority |
| İkonlar | Lucide |
| Font | Inter Variable (`@fontsource-variable/inter`, kendi sunucundan; `latin` + `latin-ext` ile Türkçe karakterler) |
| Kalite | ESLint, `tsc --noEmit` |

## Çalıştırma

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build    # üretim derlemesi
npm start        # derlenmiş siteyi çalıştır
```

Node.js 20.9 veya üzeri gerekir.

## Sayfalar

| Yol | Açıklama |
| --- | --- |
| `/` | Ana sayfa (8 bölüm) |
| `/kategori/[slug]` | 7 kategori sayfası |
| `/hesapla/[slug]` | 22 hesaplama sayfası ("Yakında" durumunda) |
| `/hesaplamalar` | Kategoriye göre tüm hesaplamalar |
| `/ara?q=` | Arama sonuçları (JavaScript olmadan da çalışır) |

## Arama nasıl çalışır?

`src/lib/search.ts` içindeki `searchCalculators` fonksiyonu hem ana sayfadaki canlı sonuç panelinde (istemci) hem `/ara` sayfasında (sunucu) kullanılır. Sorguyu ve metinleri Türkçe karakterlere duyarsız hale getirir (`düğün` = `dugun`, `SİGORTA` = `sigorta`), her sözcüğün bir yerde eşleşmesini ister ve başlık > anahtar sözcük > kategori > açıklama sırasıyla puanlar.

## Yeni hesaplama eklemek

`src/data/calculators.ts` dosyasına bir kayıt ekle (`slug`, `title`, `description`, `categorySlug`, `icon`, `items`, `keywords`, `addedAt`). Hesaplama sayfası, kategori listesi, arama ve ilgili tüm bağlantılar otomatik oluşur.

## Dürüstlük kuralları

- Sahte kullanıcı sayısı, istatistik ya da çalışıyormuş gibi görünen buton yok.
- Hero'daki fiş kartı "Demo" etiketlidir; rakamlar uydurma örnektir.
- "Popüler" ve "En çok kullanılan" bölümleri kullanım verisine değil editör seçimine dayanır ve bunu söyler.
- Abonelik için gönderim altyapısı yok; form yerine durum bilgisi gösterilir.

## Klasör yapısı

Ayrıntı için `PROJECT_STATUS.md` dosyasına bak.
