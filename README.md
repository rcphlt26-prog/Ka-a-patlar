# Kaç Yazar

> Bir şey yapmadan önce, kaça patlayacağını öğren.

Türkiye odaklı maliyet hesaplama platformu. Araba sahipliği, ev kurma, tatil, düğün gibi kararların toplam maliyetini kalem kalem görmek için tasarlanıyor. Hedef alan adı: [kacyazar.com.tr](https://kacyazar.com.tr).

**Durum:** Faz 1–4 uygulama kodu hazır. Supabase ve Vercel canlı ayarları dağıtım öncesi ayrıca doğrulanmalı. 10 hesaplama aracı çalışıyor; diğer konular "Yakında" durumunda.

## Teknolojiler

| Alan | Kullanılan |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, Cache Components) |
| Dil | TypeScript (strict) |
| Stil | Tailwind CSS 4 |
| Bileşenler | shadcn/ui yapısı (Radix UI üzerinde: Accordion, Sheet), class-variance-authority |
| İkonlar | Lucide |
| Font | Inter Variable (`@fontsource-variable/inter`, kendi sunucundan; `latin` + `latin-ext` ile Türkçe karakterler) |
| Grafikler | Recharts |
| Kalite | ESLint, `tsc --noEmit`, Vitest (birim + arayüz testleri) |

## Çalıştırma

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # birim ve arayüz testleri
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
| `/hesapla/[slug]` | 27 konu: 10'u çalışan hesaplayıcı, 17'si "Yakında" |
| `/hesaplamalar` | Kategoriye göre tüm hesaplamalar |
| `/giris`, `/kayit` | E-posta/parola ile Supabase Auth |
| `/kaydedilenler` | Oturum açmış kullanıcının kendi hesaplamaları |
| `/ara?q=` | Arama sonuçları (JavaScript olmadan da çalışır) |

## Arama nasıl çalışır?

`src/lib/search.ts` içindeki `searchCalculators` fonksiyonu hem ana sayfadaki canlı sonuç panelinde (istemci) hem `/ara` sayfasında (sunucu) kullanılır. Sorguyu ve metinleri Türkçe karakterlere duyarsız hale getirir (`düğün` = `dugun`, `SİGORTA` = `sigorta`), her sözcüğün bir yerde eşleşmesini ister ve başlık > anahtar sözcük > kategori > açıklama sırasıyla puanlar.

## Hesaplama mimarisi

Her araç `src/lib/calculators/` altında ayrı bir saf TypeScript modülüdür: alan tanımları (`FieldSpec`: etiket, birim, sınırlar, varsayılan) ve `calculateX(input)` fonksiyonu. Fonksiyon girdiyi doğrular (Türkçe hata mesajlarıyla) ve `{ ok, result | errors }` döner; arayüz ya da sunucu bilgisi içermez, bu yüzden doğrudan test edilir. Arayüz (`CalculatorTool`) formu alan tanımlarından üretir.

## Yeni hesaplama eklemek

1. `src/lib/calculators/<ad>.ts` modülünü yaz (`FieldSpec[]` + `calculate`), `__tests__/` altına testini ekle.
2. `registry.ts` içine kaydet (alanlar, fonksiyon, "Nasıl hesaplanıyor?" formülleri).
3. `src/data/calculators.ts` içinde konunun `slug` değerini `LIVE_SLUGS` listesine ekle (ve gerekiyorsa `RELATED`).

Sayfa, kategori listesi, arama ve bağlantılar otomatik oluşur. `npm test` kayıt defteri ile veri dosyasının tutarlılığını da doğrular.

## Fiyat verisi

Projede kaynağı belgelenmiş resmi fiyat verisi yoktur. `demo: true` işaretli alanların varsayılanları kaynaksız örnek rakamlardır; arayüz bunları "Demo değer" olarak etiketler. Kullanıcı kendi fiyatını girer.

## Supabase kurulumu (Faz 3)

1. `.env.example` dosyasını `.env.local` olarak kopyala ve Supabase projesinden `Project URL` ile `Publishable key` (veya legacy `anon` public API key) değerlerini gir. Uygulama bu public anahtarı `NEXT_PUBLIC_SUPABASE_ANON_KEY` değişkeninden okur.
   PowerShell: `Copy-Item .env.example .env.local`
2. `NEXT_PUBLIC_SITE_URL` değerini yerel veya dağıtım adresine ayarla. Production için `https://kacyazar.com.tr` kullan. Supabase Dashboard > Authentication > URL Configuration içindeki Site URL ve Redirect URLs değerlerini eşleştir.
3. Supabase SQL Editor'de önce `supabase/migrations/20261206210000_initial_schema.sql`, ardından `supabase/seed.sql` dosyalarını çalıştır.
4. `npm run dev` ile çalıştır. Bağlantı bilgileri yoksa auth ve kaydedilenler sayfaları bunu anlaşılır şekilde belirtir; üye olmadan hesaplama çalışmaya devam eder.

Yalnızca public `anon`/`publishable` key kullanılır; `service_role` anahtarı frontend'e gönderilmez ve uygulama sunucusunda da gerekli değildir. Kayıtlı hesaplamalar kullanıcı oturumuyla sunucuda yeniden hesaplanır; RLS hem kaydetme hem okuma işlemlerinde kullanıcı sahipliğini doğrular. Tablolar, indeksler, tetikleyiciler ve RLS politikaları migration içindedir. Örnek fiyat satırlarının tümü `is_demo = true` olarak işaretlidir ve gerçek/güncel fiyat değildir.

İlk yönetici hesabı, e-posta doğrulaması ve kullanıcı kaydı tamamlandıktan sonra Supabase SQL Editor'den atanmalıdır:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.com');
```

Yönetici rolü kullanıcı profil güncelleme API'siyle yükseltilemez; sunucu rolü veritabanındaki `profiles` kaydından doğrular.

## Vercel ve alan adı

1. Vercel projesine `kacyazar.com.tr` Production domain olarak eklendi. DNS doğrulaması henüz tamamlanmadı.
2. Natro DNS yönetiminde Vercel'in gösterdiği kaydı ekle: `A`, host `@`, değer `216.198.79.1`. Çakışan kök `A` kayıtlarını kaldır; kayıtların yayılması zaman alabilir.
3. Vercel Production ortamında `NEXT_PUBLIC_SITE_URL=https://kacyazar.com.tr` ayarlı. Uygulamanın Supabase bağlantısı için ayrıca `NEXT_PUBLIC_SUPABASE_URL` ve `NEXT_PUBLIC_SUPABASE_ANON_KEY` adlarında environment variable gerekir. Supabase değerlerini Vercel'de ayarla; mevcut farklı isimli değişkenler uygulama tarafından okunmaz.
4. Supabase **Authentication > URL Configuration** içinde Site URL'i `https://kacyazar.com.tr`, izinli Redirect URL'lerden birini `https://kacyazar.com.tr/auth/callback` yap. Geliştirme ve preview URL'lerini gerekiyorsa ayrıca koru.
5. Vercel'de yeni bir deployment başlat. DNS ve environment variable'lar doğru olduğunda domain `Valid Configuration` olmalı.

Alan adı Vercel'e eklenmeden önce alan adı kaydının kullanıcıya ait olması ve DNS yönetimine erişimin bulunması gerekir. DNS doğrulanmıyorsa Natro'da alan adının nameserver'larının aktif olduğunu ve Vercel'in gösterdiği kaydın birebir girildiğini kontrol et.

## Dürüstlük kuralları

- Sahte kullanıcı sayısı, istatistik ya da çalışıyormuş gibi görünen buton yok.
- Hero'daki fiş kartı ve form varsayılanları "Demo" etiketlidir; rakamlar kaynaksız örnektir.
- "Popüler" ve "En çok kullanılan" bölümleri kullanım verisine değil editör seçimine dayanır ve bunu söyler.
- Abonelik için gönderim altyapısı yok; form yerine durum bilgisi gösterilir.

## Klasör yapısı

Ayrıntı için `PROJECT_STATUS.md` dosyasına bak.
