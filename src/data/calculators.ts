import {
  Baby,
  BatteryCharging,
  Flame,
  IdCard,
  Zap,
  Bus,
  Cake,
  Camera,
  Car,
  CreditCard,
  Fuel,
  Globe,
  GraduationCap,
  Heart,
  Languages,
  Luggage,
  Monitor,
  PawPrint,
  Plane,
  Smartphone,
  Sofa,
  Sprout,
  TreePalm,
  Truck,
  Video,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { SearchEntry } from "@/lib/search";
import { getCategory } from "./categories";

export type Calculator = {
  slug: string;
  title: string;
  description: string;
  categorySlug: string;
  icon: LucideIcon;
  /** Hesaplayıcı hazır olduğunda dökümde yer alacak kalemler. */
  items: string[];
  keywords: string[];
  /** Listeye eklendiği tarih (ISO). */
  addedAt: string;
  /** "Popüler hesaplamalar" bölümünde editör seçkisi olarak gösterilir. */
  popular?: boolean;
  /** "En çok kullanılan araçlar" bölümünde editör seçkisi olarak gösterilir. */
  tool?: boolean;
  /** Hesaplayıcı çalışıyor mu? (lib/calculators/registry.ts ile aynı olmalı; testte doğrulanır.) */
  live: boolean;
};

const ADDED = "2026-12-06";

const rawCalculators: Omit<Calculator, "live">[] = [
  // Araç ve Ulaşım
  {
    slug: "arac-sahipligi",
    title: "Araba sahipliği maliyeti",
    description: "Bir arabanın aylık ve yıllık toplam masrafı, kalem kalem.",
    categorySlug: "arac-ve-ulasim",
    icon: Car,
    items: ["Yakıt", "Sigorta ve kasko", "MTV", "Bakım ve lastik", "Muayene", "Değer kaybı", "Otopark ve geçiş ücretleri"],
    keywords: ["araba", "otomobil", "yakıt", "benzin", "kasko", "sigorta", "mtv"],
    addedAt: ADDED,
    popular: true,
    tool: true,
  },
  {
    slug: "ikinci-el-arac-alim",
    title: "İkinci el araç alım maliyeti",
    description: "Etiket fiyatının üstüne eklenen devir, ekspertiz ve ilk bakım giderleri.",
    categorySlug: "arac-ve-ulasim",
    icon: Fuel,
    items: ["Araç bedeli", "Noter ve devir giderleri", "Ekspertiz", "Sigorta", "İlk bakım ve yedek parça"],
    keywords: ["ikinci el", "araba alma", "oto", "ekspertiz", "noter"],
    addedAt: ADDED,
  },
  {
    slug: "toplu-tasima-ya-da-arac",
    title: "Toplu taşıma mı, kendi aracım mı?",
    description: "Aynı güzergâh için iki seçeneğin aylık maliyetini karşılaştır.",
    categorySlug: "arac-ve-ulasim",
    icon: Bus,
    items: ["Aylık ulaşım kartı", "Taksi ve paylaşımlı araç", "Araç yakıt ve bakım", "Otopark"],
    keywords: ["otobüs", "metro", "ulaşım", "işe gidiş", "karşılaştırma"],
    addedAt: ADDED,
    tool: true,
  },

  // Ev ve Yaşam
  {
    slug: "tek-basina-yasam",
    title: "Tek başına yaşamanın maliyeti",
    description: "Kiradan markete, faturalardan ulaşıma aylık yaşam bütçesi.",
    categorySlug: "ev-ve-yasam",
    icon: Wallet,
    items: ["Kira", "Aidat", "Elektrik, su, doğalgaz", "İnternet ve telefon", "Market", "Ulaşım", "Sosyal harcamalar"],
    keywords: ["ev", "kira", "bütçe", "faturalar", "market", "bekar", "taşınmak"],
    addedAt: ADDED,
    popular: true,
    tool: true,
  },
  {
    slug: "ev-kurma",
    title: "Ev kurma maliyeti",
    description: "Boş bir evi yaşanır hale getirmenin beyaz eşya, mobilya ve ufak eşya bütçesi.",
    categorySlug: "ev-ve-yasam",
    icon: Sofa,
    items: ["Beyaz eşya", "Mobilya", "Yatak ve tekstil", "Mutfak eşyaları", "Aydınlatma ve dekorasyon"],
    keywords: ["eşya", "mobilya", "beyaz eşya", "çeyiz", "yeni ev", "dekorasyon"],
    addedAt: ADDED,
    popular: true,
  },
  {
    slug: "ev-tasima",
    title: "Ev taşıma maliyeti",
    description: "Nakliyat, depozito ve taşınma sonrası küçük giderlerin toplamı.",
    categorySlug: "ev-ve-yasam",
    icon: Truck,
    items: ["Nakliyat", "Paketleme malzemesi", "Depozito ve komisyon", "Boya ve temizlik", "Abonelik işlemleri"],
    keywords: ["taşınma", "nakliyat", "depozito", "kiralık", "emlak"],
    addedAt: ADDED,
  },
  {
    slug: "evcil-hayvan-sahiplenme",
    title: "Evcil hayvan sahiplenme maliyeti",
    description: "Kedi ya da köpek için ilk ay ve yıllık bakım giderleri.",
    categorySlug: "ev-ve-yasam",
    icon: PawPrint,
    items: ["Mama", "Kum ve temizlik", "Kap, yatak, tasma", "Veteriner ve aşılar", "Bakım ve oyuncak"],
    keywords: ["kedi", "köpek", "hayvan", "veteriner", "mama", "pet"],
    addedAt: ADDED,
    tool: true,
  },

  // Seyahat
  {
    slug: "tatil-maliyeti",
    title: "Tatil maliyeti",
    description: "Ulaşım, konaklama ve yeme-içme dahil yurt içi tatil bütçesi.",
    categorySlug: "seyahat",
    icon: TreePalm,
    items: ["Ulaşım", "Konaklama", "Yeme-içme", "Aktiviteler", "Hediyelik ve beklenmedik giderler"],
    keywords: ["tatil", "otel", "yaz", "bodrum", "antalya", "gezi"],
    addedAt: ADDED,
    popular: true,
    tool: true,
  },
  {
    slug: "yurt-disi-seyahat",
    title: "Yurt dışı seyahat maliyeti",
    description: "Uçak, vize, sigorta ve döviz kuru farkıyla gerçek gezi bütçesi.",
    categorySlug: "seyahat",
    icon: Plane,
    items: ["Uçak bileti", "Vize ve sigorta", "Konaklama", "Şehir içi ulaşım", "Döviz kuru etkisi"],
    keywords: ["yurt dışı", "uçak", "vize", "avrupa", "döviz", "bilet"],
    addedAt: ADDED,
  },
  {
    slug: "hafta-sonu-kacamagi",
    title: "Hafta sonu kaçamağı maliyeti",
    description: "İki günlük kısa bir gezinin yol, konaklama ve yemek toplamı.",
    categorySlug: "seyahat",
    icon: Luggage,
    items: ["Yol ve yakıt", "Bir gece konaklama", "Yemekler", "Giriş ücretleri"],
    keywords: ["kaçamak", "hafta sonu", "kısa gezi", "butik otel"],
    addedAt: ADDED,
  },

  // Alışveriş
  {
    slug: "taksitli-alisveris",
    title: "Taksitli alışverişin gerçek maliyeti",
    description: "Peşin fiyatla taksit toplamı arasındaki farkı gör.",
    categorySlug: "alisveris",
    icon: CreditCard,
    items: ["Peşin fiyat", "Taksit sayısı ve tutarı", "Vade farkı", "Toplam ödenecek tutar"],
    keywords: ["taksit", "kredi kartı", "vade farkı", "borç", "faiz"],
    addedAt: ADDED,
    popular: true,
    tool: true,
  },
  {
    slug: "telefon-sahipligi",
    title: "Telefon sahipliği maliyeti",
    description: "Cihaz bedeli, aksesuar, tarife ve sigortayla birlikte toplam gider.",
    categorySlug: "alisveris",
    icon: Smartphone,
    items: ["Cihaz bedeli", "Kılıf ve ekran koruyucu", "Hat ve tarife", "Sigorta ve onarım"],
    keywords: ["telefon", "cep telefonu", "iphone", "android", "tarife"],
    addedAt: ADDED,
  },
  {
    slug: "bilgisayar-toplama",
    title: "Bilgisayar toplama maliyeti",
    description: "Parça parça bilgisayar kurmanın ve çevre birimlerinin toplam bütçesi.",
    categorySlug: "alisveris",
    icon: Monitor,
    items: ["İşlemci ve anakart", "Ekran kartı", "Bellek ve depolama", "Kasa ve güç kaynağı", "Monitör ve çevre birimleri"],
    keywords: ["bilgisayar", "pc", "oyun bilgisayarı", "laptop", "donanım"],
    addedAt: ADDED,
  },

  // Özel Günler
  {
    slug: "dugun-maliyeti",
    title: "Düğün maliyeti",
    description: "Salondan gelinliğe, davetiyeden balayına düğün bütçesi.",
    categorySlug: "ozel-gunler",
    icon: Heart,
    items: ["Salon ve yemek", "Kıyafet ve kuaför", "Fotoğraf ve video", "Müzik ve organizasyon", "Davetiye ve ikramlar", "Balayı"],
    keywords: ["düğün", "evlilik", "nişan", "gelinlik", "salon", "balayı"],
    addedAt: ADDED,
    popular: true,
    tool: true,
  },
  {
    slug: "dogum-gunu-partisi",
    title: "Doğum günü partisi maliyeti",
    description: "Mekân, pasta ve ikramlarla birlikte parti bütçesi.",
    categorySlug: "ozel-gunler",
    icon: Cake,
    items: ["Mekân", "Pasta ve yiyecek", "Süsleme", "Animasyon ve eğlence", "Hediye ve davetiye"],
    keywords: ["doğum günü", "parti", "pasta", "çocuk partisi", "kutlama"],
    addedAt: ADDED,
  },
  {
    slug: "bebek-ilk-yil",
    title: "Bebeğin ilk yıl maliyeti",
    description: "Hazırlıktan ilk yaşa kadar bebek giderlerinin toplamı.",
    categorySlug: "ozel-gunler",
    icon: Baby,
    items: ["Bebek odası ve ekipman", "Bez ve mama", "Giyim", "Sağlık kontrolleri", "Bakım desteği"],
    keywords: ["bebek", "hamilelik", "bez", "mama", "çocuk", "doğum"],
    addedAt: ADDED,
  },

  // Eğitim ve Kariyer
  {
    slug: "universite-yasam-maliyeti",
    title: "Üniversite okumanın maliyeti",
    description: "Harç, barınma ve günlük giderlerle aylık öğrenci bütçesi.",
    categorySlug: "egitim-ve-kariyer",
    icon: GraduationCap,
    items: ["Harç veya burs farkı", "Yurt veya kira", "Yemek", "Kitap ve malzeme", "Ulaşım"],
    keywords: ["üniversite", "öğrenci", "yurt", "harç", "okul", "kampüs"],
    addedAt: ADDED,
    tool: true,
  },
  {
    slug: "kurs-ve-sertifika",
    title: "Kurs ve sertifika maliyeti",
    description: "Yabancı dil, yazılım ya da mesleki kurslar için toplam yatırım.",
    categorySlug: "egitim-ve-kariyer",
    icon: Languages,
    items: ["Kurs ücreti", "Sınav ve sertifika ücreti", "Kaynak kitap", "Ulaşım ve zaman maliyeti"],
    keywords: ["kurs", "ingilizce", "dil", "sertifika", "sınav", "yazılım"],
    addedAt: ADDED,
  },
  {
    slug: "yurt-disi-egitim",
    title: "Yurt dışında eğitim maliyeti",
    description: "Eğitim ücreti, yaşam gideri ve vize masraflarıyla bir yıllık bütçe.",
    categorySlug: "egitim-ve-kariyer",
    icon: Globe,
    items: ["Eğitim ücreti", "Konaklama", "Yaşam giderleri", "Vize ve sağlık sigortası", "Uçak bileti"],
    keywords: ["yurt dışı", "erasmus", "master", "yüksek lisans", "burs", "vize"],
    addedAt: ADDED,
  },

  // Hobiler ve Projeler
  {
    slug: "fotografcilik-baslangic",
    title: "Fotoğrafçılığa başlama maliyeti",
    description: "Makine, lens ve temel ekipmanla ilk bütçeyi çıkar.",
    categorySlug: "hobiler-ve-projeler",
    icon: Camera,
    items: ["Makine gövdesi", "Lens", "Hafıza kartı ve çanta", "Tripod ve aksesuar", "Düzenleme yazılımı"],
    keywords: ["fotoğraf", "kamera", "lens", "hobi", "ekipman"],
    addedAt: ADDED,
  },
  {
    slug: "youtube-kanali-kurma",
    title: "YouTube kanalı kurma maliyeti",
    description: "Ekipman, yazılım ve üretim giderleriyle bir kanalın başlangıç bütçesi.",
    categorySlug: "hobiler-ve-projeler",
    icon: Video,
    items: ["Kamera ve mikrofon", "Işık", "Kurgu yazılımı", "Bilgisayar ihtiyacı", "Müzik ve görsel lisansları"],
    keywords: ["youtube", "video", "içerik üretici", "mikrofon", "podcast", "kanal"],
    addedAt: ADDED,
  },
  {
    slug: "balkon-bahcesi",
    title: "Balkon bahçesi kurma maliyeti",
    description: "Saksı, toprak, fide ve sulama için küçük ölçekli bahçe bütçesi.",
    categorySlug: "hobiler-ve-projeler",
    icon: Sprout,
    items: ["Saksı ve jardiniyer", "Toprak ve gübre", "Fide veya tohum", "Sulama ekipmanı", "Aylık bakım"],
    keywords: ["bahçe", "balkon", "bitki", "çiçek", "sebze", "saksı"],
    addedAt: ADDED,
  },
  // Faz 2: yeni araçlar
  {
    slug: "yakit-maliyeti",
    title: "Yakıt maliyeti",
    description: "Bir yolculuğun ya da aylık yolun yakıt ve geçiş ücretini hesapla.",
    categorySlug: "arac-ve-ulasim",
    icon: Fuel,
    items: ["Yakıt", "Köprü ve otoyol ücreti", "Kişi başı pay"],
    keywords: ["benzin", "mazot", "dizel", "yakıt", "yol masrafı", "tüketim", "otoyol"],
    addedAt: ADDED,
    tool: true,
  },
  {
    slug: "elektrikli-mi-benzinli-mi",
    title: "Elektrikli mi, benzinli mi?",
    description: "İki aracın toplam sahip olma maliyetini ve fiyat farkının çıkma süresini karşılaştır.",
    categorySlug: "arac-ve-ulasim",
    icon: BatteryCharging,
    items: ["Alış fiyatı", "Yakıt veya elektrik", "Bakım"],
    keywords: ["elektrikli araç", "ev", "tesla", "togg", "şarj", "benzinli", "karşılaştırma"],
    addedAt: ADDED,
    popular: true,
  },
  {
    slug: "elektrik-faturasi",
    title: "Elektrik faturası",
    description: "Tüketim ve birim fiyatlarla aylık ve yıllık elektrik faturanı hesapla.",
    categorySlug: "ev-ve-yasam",
    icon: Zap,
    items: ["Enerji bedeli", "Dağıtım bedeli", "Sabit bedeller", "Vergi ve fonlar"],
    keywords: ["elektrik", "fatura", "kwh", "kilovat", "tarife", "enerji"],
    addedAt: ADDED,
  },
  {
    slug: "dogalgaz-maliyeti",
    title: "Doğalgaz maliyeti",
    description: "Kış ve yaz tüketimine göre yıllık doğalgaz giderini ve mevsimlik faturayı gör.",
    categorySlug: "ev-ve-yasam",
    icon: Flame,
    items: ["Doğalgaz bedeli", "Sabit bedeller", "Vergi ve fonlar"],
    keywords: ["doğalgaz", "gaz", "kombi", "ısınma", "kalorifer", "fatura", "m3"],
    addedAt: ADDED,
  },
  {
    slug: "ehliyet-maliyeti",
    title: "Ehliyet maliyeti",
    description: "Kurs, sınav, harç ve olası tekrarlarla ehliyet almanın toplam bedeli.",
    categorySlug: "arac-ve-ulasim",
    icon: IdCard,
    items: ["Sürücü kursu", "Sağlık raporu", "Sınav ücretleri", "Ek direksiyon dersleri", "Belge ve harç"],
    keywords: ["ehliyet", "sürücü belgesi", "direksiyon", "kurs", "sınav", "b sınıfı"],
    addedAt: ADDED,
  },
];

/** Hesaplayıcısı çalışan araçlar. */
const LIVE_SLUGS = new Set([
  "arac-sahipligi",
  "yakit-maliyeti",
  "elektrikli-mi-benzinli-mi",
  "tek-basina-yasam",
  "ev-kurma",
  "elektrik-faturasi",
  "dogalgaz-maliyeti",
  "tatil-maliyeti",
  "dugun-maliyeti",
  "ehliyet-maliyeti",
  "ikinci-el-arac-alim",
  "toplu-tasima-ya-da-arac",
  "ev-tasima",
  "evcil-hayvan-sahiplenme",
  "yurt-disi-seyahat",
  "hafta-sonu-kacamagi",
  "taksitli-alisveris",
  "telefon-sahipligi",
  "bilgisayar-toplama",
  "dogum-gunu-partisi",
  "bebek-ilk-yil",
  "universite-yasam-maliyeti",
  "kurs-ve-sertifika",
  "yurt-disi-egitim",
  "fotografcilik-baslangic",
  "youtube-kanali-kurma",
  "balkon-bahcesi",
]);

/** İlgili hesaplamalar (sayfa altında gösterilir). */
const RELATED: Record<string, string[]> = {
  "arac-sahipligi": ["yakit-maliyeti", "elektrikli-mi-benzinli-mi", "ehliyet-maliyeti"],
  "yakit-maliyeti": ["arac-sahipligi", "elektrikli-mi-benzinli-mi", "tatil-maliyeti"],
  "elektrikli-mi-benzinli-mi": ["arac-sahipligi", "yakit-maliyeti", "elektrik-faturasi"],
  "tek-basina-yasam": ["ev-kurma", "elektrik-faturasi", "dogalgaz-maliyeti"],
  "ev-kurma": ["tek-basina-yasam", "elektrik-faturasi", "dogalgaz-maliyeti"],
  "elektrik-faturasi": ["dogalgaz-maliyeti", "tek-basina-yasam", "elektrikli-mi-benzinli-mi"],
  "dogalgaz-maliyeti": ["elektrik-faturasi", "tek-basina-yasam", "ev-kurma"],
  "tatil-maliyeti": ["yakit-maliyeti", "dugun-maliyeti", "tek-basina-yasam"],
  "dugun-maliyeti": ["ev-kurma", "tatil-maliyeti", "tek-basina-yasam"],
  "ehliyet-maliyeti": ["arac-sahipligi", "yakit-maliyeti", "elektrikli-mi-benzinli-mi"],
};

export const calculators: Calculator[] = rawCalculators.map((c) => ({
  ...c,
  live: LIVE_SLUGS.has(c.slug),
}));

export function getCalculator(slug: string): Calculator | undefined {
  return calculators.find((c) => c.slug === slug);
}

export function getCalculatorsByCategory(categorySlug: string): Calculator[] {
  return calculators.filter((c) => c.categorySlug === categorySlug);
}

export const popularCalculators = calculators.filter((c) => c.popular);
export const topTools = calculators.filter((c) => c.tool);

/** Eklenme tarihine göre (yeniden eskiye); aynı tarihte dosya sırası korunur. */
export function getNewestCalculators(limit: number): Calculator[] {
  return [...calculators]
    .reverse()
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    .slice(0, limit);
}

export const liveCalculators = calculators.filter((c) => c.live);

export function getRelatedCalculators(calculator: Calculator, limit = 3) {
  const curated = (RELATED[calculator.slug] ?? [])
    .map((slug) => getCalculator(slug))
    .filter((c): c is Calculator => Boolean(c));
  if (curated.length > 0) return curated.slice(0, limit);
  return calculators
    .filter(
      (c) => c.categorySlug === calculator.categorySlug && c.slug !== calculator.slug,
    )
    .slice(0, limit);
}

/** İstemci tarafı arama için sadece serileştirilebilir alanlar. */
export function getSearchIndex(): SearchEntry[] {
  return calculators.map((c) => ({
    slug: c.slug,
    title: c.title,
    description: c.description,
    categorySlug: c.categorySlug,
    categoryTitle: getCategory(c.categorySlug)?.title ?? "",
    keywords: c.keywords,
    live: c.live,
  }));
}
