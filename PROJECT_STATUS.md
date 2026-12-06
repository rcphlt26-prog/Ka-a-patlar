# PROJECT_STATUS

Son güncelleme: 7 Aralık 2026 · Aşama: **Kaç Yazar markası kodda güncellendi; Vercel ve Natro DNS doğrulaması bekliyor**

## Faz 1: tamamlandı

- Next.js 16 (App Router) + TypeScript strict + Tailwind CSS 4 + ESLint
- shadcn/ui yapısı (Button, Input, Badge, Accordion, Sheet), Inter Variable (Türkçe karakter destekli)
- Ana sayfa (8 bölüm), 7 kategori sayfası, `/hesaplamalar`, `/ara`, özel 404
- Header (mobil hamburger menü), Footer, Breadcrumb, SearchBar, CategoryCard, CalculatorCard, PopularCalculators
- Türkçe karakterlere duyarlı arama (`src/lib/search.ts`)

## Faz 2: tamamlananlar

- [x] 10 çalışan hesaplama aracı, her biri kendi saf TypeScript modülünde (`src/lib/calculators/`)
- [x] Ortak çekirdek (`shared.ts`): alan tanımları, Türkçe doğrulama mesajları, `parseNumber` (1.234,56 biçimi), sonuç türleri
- [x] Genel form + sonuç arayüzü (`CalculatorTool`): doğrulama, hesapla/yeniden hesapla, sıfırla, sonucu paylaş
- [x] Recharts grafikleri: gider dağılımı (halka + döküm listesi), aylık/yıllık karşılaştırma, alternatif karşılaştırması
- [x] Her araç için benzersiz URL, "Nasıl hesaplanıyor?" bölümü, ilgili hesaplama araçları
- [x] Paylaşım: değerler bağlantıda taşınır (`?monthlyKwh=500` gibi); bağlantıyı açan kişi sonucu hemen görür
- [x] Hesaplayıcısı olmayan konular "Yakında" olarak kalmaya devam ediyor; kartlarda "Hesapla" / "Yakında" ayrımı var
- [x] Ana sayfa metinleri gerçek duruma göre güncellendi (SSS, Nasıl çalışır?, bölüm açıklamaları)

### Araçlar

| # | Araç | URL | Modül | Gösterdiği sonuçlar |
| --- | --- | --- | --- | --- |
| 1 | Araba sahip olma maliyeti | `/hesapla/arac-sahipligi` | `carCost.ts` | aylık, yıllık, toplam, km başı |
| 2 | Yakıt maliyeti | `/hesapla/yakit-maliyeti` | `fuelCost.ts` | yolculuk, kişi başı (>1 yolcu), km başı, litre, aylık/yıllık (sefer girilirse) |
| 3 | Elektrikli mi, benzinli mi? | `/hesapla/elektrikli-mi-benzinli-mi` | `evVsGasoline.ts` | iki toplam, fark, km başı, başa baş süresi |
| 4 | Tek başına yaşama maliyeti | `/hesapla/tek-basina-yasam` | `livingCost.ts` | aylık, yıllık, günlük, gelirden kalan (gelir girilirse) |
| 5 | Ev kurma maliyeti | `/hesapla/ev-kurma` | `homeSetup.ts` | toplam, aylık ayırma tutarı |
| 6 | Elektrik faturası | `/hesapla/elektrik-faturasi` | `electricity.ts` | aylık, yıllık, kWh başı, kişi başı (>1 kişi) |
| 7 | Doğalgaz maliyeti | `/hesapla/dogalgaz-maliyeti` | `naturalGas.ts` | aylık ortalama, yıllık, m³ başı, m² başı, mevsimlik fatura grafiği |
| 8 | Tatil bütçesi | `/hesapla/tatil-maliyeti` | `vacation.ts` | toplam, kişi başı, kişi başı günlük, aylık birikim |
| 9 | Düğün maliyeti | `/hesapla/dugun-maliyeti` | `wedding.ts` | toplam, davetli başı, aylık birikim |
| 10 | Ehliyet maliyeti | `/hesapla/ehliyet-maliyeti` | `drivingLicense.ts` | toplam, tekrar ve ek derslerin payı, senaryo grafiği |

Her araç yalnızca anlamlı sonuçları gösterir (örn. tek kişilik evde "kişi başı" çıkmaz).

## Fiyat verisi politikası

Projede **kaynağı belgelenmiş resmi fiyat verisi yok.** Fiyat alanlarının varsayılan değerleri `demo: true` işaretli, kaynaksız örnek rakamlardır:

- Formda alanın yanında "Demo değer" etiketi görünür; kullanıcı değiştirince "Senin değerin" olur.
- Formun başında demo uyarısı vardır; SSS bu durumu açıklar.
- Elektrik, doğalgaz, vergi/fon oranı ve ehliyet sınav ücretleri gibi resmi tarifeye bağlı alanlar kullanıcıdan alınır, "faturandan/kurumdan doğrula" ipucu taşır.
- Resmi veri eklenecekse: kaynak adı, bağlantı ve geçerlilik tarihiyle `FieldSpec` içine ayrı bir alan olarak eklenmeli (bkz. sonraki aşama).

## Doğrulama

| Kontrol | Sonuç |
| --- | --- |
| `npm test` | 210 test, 15 dosya, hepsi geçiyor |
| `npm run lint` | Hatasız, uyarısız |
| `npm run typecheck` | Hatasız |
| `npm run build` | Başarılı (53 rota üretildi; Auth, yönetim ve yazılar dahil) |
| Üretim sunucusunda tarama | Faz 2 baz çizgisi: 37 sayfa, kırık bağlantı yok; Faz 3 rotaları build ile doğrulandı |

### Testler

- **Her modül için ayrı dosya** (`src/lib/calculators/__tests__/*.test.ts`): elle hesaplanmış beklenen değerler, sıfır, negatif, ondalıklı, aşırı büyük ve sınır değerler, gereksiz sonuç alanının gizlenmesi.
- **`all-tools.test.ts`** (100 test): 10 aracın tamamında her alan için negatif, üst sınır aşımı, alt/üst sınır değeri, boş alan, sonsuz değer, saflık (aynı girdi aynı sonuç) kontrolleri.
- **`shared.test.ts`**: `parseNumber` (1.234,56 / 12,5 / geçersiz metin) ve doğrulama mesajları.
- **`calculator-tool.test.tsx`** (jsdom): yazma, hata mesajları, hesaplama, "eski sonuç" uyarısı, sıfırlama, demo etiketi, paylaşım bağlantısından açılış, panoya kopyalama; 10 aracın tamamının arayüzde hatasız hesaplanması.
- **`src/data/calculators.test.ts`**: `live` işaretleri ile kayıt defteri tutarlılığı.

Testler ilk çalıştırmada geçti; hesaplamaların beklenen değerleri bağımsız olarak elle çıkarılmıştı.

### Henüz doğrulanmayanlar (açık söylüyorum)

- **Gerçek tarayıcıda görsel kontrol yapılmadı** (ortamda tarayıcı yok). Grafikler (Recharts) jsdom'da boyut olmadığı için çizilmiyor; çizim ve mobil düzen elle 320 / 768 / 1280 px genişliklerinde kontrol edilmeli.
- `navigator.share` (mobil paylaşım menüsü) gerçek cihazda denenmedi; yalnızca pano yolu test edildi.
- Hesaplama formülleri doğru çalışıyor ama içerdiği varsayımlar (örn. vergi oranının tek yüzde olarak girilmesi, değer kaybının doğrusal olması) sadeleştirmedir; her araçta "Nasıl hesaplanıyor?" ve notlar bunu belirtir.

## Bilinçli kararlar

- Hesaplama mantığı arayüzden bağımsız saf fonksiyon; arayüz yalnızca `FieldSpec` + `calculate` sözleşmesini kullanır. Yeni araç = yeni modül + `registry.ts` kaydı + `data/calculators.ts` girdisi.
- Girdiler tarayıcıda işlenir, sunucuya gönderilmez.
- Alan sınırları: tutarlar en fazla 1 milyar ₺; sayılar kendi mantıklı üst sınırlarıyla (örn. yıl ≤ 30). Sınırı aşan değer hata verir, sessizce kırpılmaz.
- Değer kaybı alış fiyatını aşan satış değerinde 0 sayılır ve kullanıcıya not düşülür.
- Aylık/yıllık karşılaştırma grafiği yalnızca aracın hem aylık hem yıllık sonucu varsa gösterilir.

## Dosya yapısı (Faz 2 eklemeleri)

```
src/
├── lib/calculators/
│   ├── shared.ts            Türler, doğrulama, parseNumber, runCalculation
│   ├── registry.ts          10 aracın alanları, hesaplama fonksiyonu ve formül açıklamaları
│   ├── carCost.ts  fuelCost.ts  evVsGasoline.ts  livingCost.ts  homeSetup.ts
│   ├── electricity.ts  naturalGas.ts  vacation.ts  wedding.ts  drivingLicense.ts
│   └── __tests__/           Her modül için test + all-tools + shared
├── components/calculators/
│   ├── calculator-tool.tsx  Form, doğrulama, hesaplama, paylaşım (istemci)
│   ├── results-view.tsx     İstatistik kartları, grafikler, notlar
│   └── charts.tsx           Recharts: dağılım, karşılaştırma, aylık/yıllık
├── data/calculators.ts      27 konu; 10'u canlı (`live`), ilgili araçlar (`RELATED`)
└── app/hesapla/[slug]/page.tsx   Canlı araç ya da "Yakında" sayfası
```

İstemci bileşenleri: `search-bar`, `mobile-nav`, `ui/accordion`, `ui/sheet`, `calculator-tool`, `results-view`, `charts`.

## Teknolojiler

Next.js 16.5, React 19, TypeScript 5 (strict), Tailwind CSS 4, Recharts 3, Radix UI, Lucide, Vitest 5 + Testing Library + jsdom, ESLint.

## Faz 3: Supabase ve veritabanı

- [x] Server/browser Supabase client ayrımı; yalnızca public URL ve anon key istemciye açılır, service-role key kullanılmaz.
- [x] E-posta/parola kayıt, giriş, çıkış ve doğrulama callback'i; oturum yenileme `proxy.ts` üzerinden.
- [x] `profiles`, `categories`, `calculators`, `price_data`, `price_sources`, `price_history`, `articles`, `faq`, `site_settings`, `calculator_usage`, `saved_calculations`, `feedback`, `admin_logs` tabloları; ilişkiler, indeksler, güncelleme ve fiyat geçmişi tetikleyicileri.
- [x] Bütün tablolarda RLS. Kullanıcı kayıtları sahiplik politikalarıyla sınırlı; admin rolü sunucuda veritabanından doğrulanıyor.
- [x] Demo veri seed'i; örnek fiyatlar `is_demo = true` ve doğrulanmamış olarak işaretli.
- [x] Sonucu açık kullanıcı onayıyla kaydetme; sunucu girdiyi doğrulayıp sonucu tekrar hesaplıyor. Üyelik olmadan araçlar çalışmaya devam ediyor.
- [x] `.env.example`, README kurulum adımları ve bu durum belgesi güncellendi.
- [x] Canlı Supabase doğrulaması: 13 public tablo ve tamamında RLS etkin; toplam 26 politika doğrulandı.
- [x] Seed doğrulaması: 7 kategori, 10 yayımlanmış hesaplayıcı ve 3 demo fiyat kaydı bulundu. Üç fiyatın tamamı `is_demo = true` ve `verification_status = 'unverified'`.
- [x] Supabase Auth Site URL ve Redirect URL'leri üretim ve localhost callback adresleriyle yapılandırıldı.
- [x] `.env.local` yerel Supabase URL'si, public publishable key ve localhost site adresiyle hazırlandı.
- [ ] Canlı kayıt/giriş ve kayıtlı hesaplama akışı henüz sınanmadı; üretim Vercel ortam değişkenleri ayrıca doğrulanmalı.

### Bağlantı durumu

- Yerel `.env.local`: Supabase Project URL, public publishable key (`NEXT_PUBLIC_SUPABASE_ANON_KEY` değişkeninde) ve `http://localhost:3000`.
- Supabase Auth Site URL: `https://kacyazar.com.tr` olarak güncellenmeli; izinli callback'lere production ve localhost `/auth/callback` eklenmeli.
- Vercel `kacyazar` projesine `kacyazar.com.tr` Production domain'i eklendi; durum `Invalid Configuration`. Vercel'in istediği Natro kaydı: `A`, host `@`, değer `216.198.79.1`.
- Vercel Production'da `NEXT_PUBLIC_SITE_URL=https://kacyazar.com.tr` ayarlandı. `NEXT_PUBLIC_SUPABASE_URL` ve `NEXT_PUBLIC_SUPABASE_ANON_KEY` ise projede görünmüyor; mevcut eski isimli `SUPABASE_URL` / `SUPABASE_ANON_KEY` değişkenleri uygulamanın beklediği adlarla eşleşmiyor.
- `connection()` ile admin yetki kontrolü istek zamanına alındı; Vercel'de eksik Supabase env nedeniyle oluşan derleme hatası için düzeltme yapıldı. Son push sonrası yeni deployment henüz doğrulanmadı.

`supabase/migrations/20261206210000_initial_schema.sql` migration'ı SQL Editor'de bir kez çalıştırıldı; `CREATE TABLE` ifadeleri idempotent olmadığından tekrar çalıştırılmamalı. Canlı kontrol salt-okunur sorguyla 13 tablonun tamamında RLS'i ve 26 politikayı doğruladı. Seed'in 7 kategori, 10 yayımlanmış hesaplayıcı ve 3 demo fiyat kaydı da doğrulandı; fiyatların hepsi `is_demo = true` ve `unverified`. `.env.local` yerel geliştirme için hazır, ancak Vercel production env ayarları ve kayıt/giriş/kaydedilen hesaplama e2e denemesi ayrıca tamamlanmalı.

## Faz 4: yönetim paneli

- [x] `/yonetim` ve alt sayfalar sunucu tarafında `profiles.role = 'admin'` kontrolüyle korunuyor; her Server Action da kendi yetkisini ayrıca doğruluyor.
- [x] Dashboard gerçek `calculator_usage`, sayfa görüntülenme ve fiyat kayıtlarını kullanıyor; veri yokken örnek istatistik üretmiyor.
- [x] Hesaplama katalog kayıtları, fiyat kaynakları/fiyatlar, blog yazıları ve site ayarları için doğrulamalı CRUD formları; değişiklikler `admin_logs`'a yazılıyor.
- [x] Fiyat değişiklik geçmişi mevcut veritabanı tetikleyicisiyle tutuluyor; doğrulama durumu, demo işareti, kaynak ve geçerlilik tarihleri yönetilebiliyor.
- [x] Blog yazıları için SEO alanları ve yayımlanmış yazıların `/yazilar` liste/detay sayfaları eklendi.
- [x] Dashboard sayfa görüntülenme kaydı ve başarılı hesaplama kullanım telemetrisi eklendi. Hesaplama girdileri ve kullanıcı kimliği analytics'e kaydedilmiyor; yönetim ve auth yolları görüntülenme sayımından hariç.
- [x] Mobil uyumlu yönetim menüsü ve formlar; veritabanına bağlı bölümler yükleme sırasında Next.js Suspense ile sunuluyor.
- [x] `20261206220000_admin_dashboard.sql` migration'ı: blog SEO alanları, RLS etkin `page_views` tablosu ve admin-only dashboard RPC.
- [x] Girdi doğrulama testleri dahil `npm test` (210), `npm run lint`, `npm run typecheck` ve `npm run build` başarılı.

### Canlıya alma / bilinen sınırlar

- [ ] `20261206220000_admin_dashboard.sql` henüz canlı Supabase projesine uygulanmadı. İlk şema migration'ını tekrar çalıştırma; yalnızca bu yeni migration'ı SQL Editor'de uygula.
- [ ] Güvenilir admin hesabı oluşturulduktan sonra SQL Editor'de ilgili kullanıcıyı `profiles.role = 'admin'` yap. Başka kullanıcılara admin rolü verme; arayüzden rol yükseltme özelliği yok.
- [ ] Yeni hesaplama kayıtları katalog içeriğini yönetir; çalışan yeni hesaplama algoritması için ayrıca `src/lib/calculators/` modülü ve kayıt defteri girdisi gerekir.
- [ ] Site ayarları DB'de JSON nesneleri olarak saklanır. Logo/iletişim/reklam ayarlarının bütün public site bileşenlerine bağlanması bu aşamada yapılmadı.
- [ ] Dashboard kullanım verileri migration ve kod dağıtıldıktan sonra birikmeye başlar; geçmiş için sahte kayıt oluşturulmaz.
- [ ] Canlı migration, admin rolü, Supabase Auth ve admin CRUD akışları production ortamında henüz uçtan uca doğrulanmadı. Vercel production env değişkenleri de ayrıca kontrol edilmeli.

## Sonraki aşamalar

- [ ] Gerçek tarayıcıda görsel ve mobil kontrol; grafiklerin ve paylaşım menüsünün cihaz testi
- [ ] Kaynaklı/gerçek fiyat verisi: örnek kayıtlar doğrulanmış kaynaklarla değiştirilmeden demo etiketleri korunmalı
- [ ] Kalan 17 konunun hesaplayıcıları (ikinci el araç, taşınma, evcil hayvan, bebek, üniversite vb.)
- [ ] Gizlilik, kullanım koşulları, hakkında sayfaları
- [ ] `sitemap.xml`, `robots.txt`, Open Graph görselleri
- [ ] İsteğe bağlı: sonucu PDF/görsel olarak dışa aktarma, sonuç karşılaştırma
