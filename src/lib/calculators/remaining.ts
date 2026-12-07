import {
  type BaseResult,
  type CalcInput,
  type CalcOutcome,
  type FieldSpec,
  MAX_AMOUNT,
  item,
  runCalculation,
  stat,
} from "./shared";

const money = (name: string, label: string, group = "Giderler", hint?: string): FieldSpec => ({
  name,
  label,
  group,
  unit: "₺",
  min: 0,
  max: MAX_AMOUNT,
  default: 0,
  hint,
});

const monthlyMoney = (name: string, label: string, group = "Aylık giderler", hint?: string): FieldSpec => ({
  ...money(name, label, group, hint),
  unit: "₺/ay",
});

const count = (name: string, label: string, group: string, def: number, min = 1, max = 100000): FieldSpec => ({
  name, label, group, unit: "adet", min, max, integer: true, default: def,
});

function result(
  items: ReturnType<typeof item>[],
  stats: ReturnType<typeof stat>[],
  notes: string[],
): BaseResult {
  return { items, stats, notes };
}

export const usedCarFields: FieldSpec[] = [
  money("vehiclePrice", "araç bedeli"),
  money("transfer", "noter ve devir giderleri"),
  money("inspection", "ekspertiz"),
  money("insurance", "ilk sigorta"),
  money("maintenance", "ilk bakım ve yedek parça"),
];

export function calculateUsedCar(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, usedCarFields, (v) => {
    const items = [
      item("vehiclePrice", "Araç bedeli", v.vehiclePrice),
      item("transfer", "Noter ve devir", v.transfer),
      item("inspection", "Ekspertiz", v.inspection),
      item("insurance", "İlk sigorta", v.insurance),
      item("maintenance", "İlk bakım ve yedek parça", v.maintenance),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Toplam alım maliyeti", value: total, format: "currency", emphasis: true }),
      stat({ kind: "other", label: "Araç bedeli hariç ek gider", value: total - v.vehiclePrice, format: "currency" }),
    ], ["Bu hesap; kasko, kredi faizi, MTV ve ilerideki bakım giderlerini dahil etmez."]);
  });
}

export const transitFields: FieldSpec[] = [
  monthlyMoney("publicTransport", "toplu taşıma"),
  monthlyMoney("taxi", "taksi ve paylaşımlı araç"),
  monthlyMoney("fuel", "kendi aracın yakıt ve bakım"),
  monthlyMoney("parking", "otopark ve geçiş ücretleri"),
  monthlyMoney("insurance", "araç sigorta ve vergiler", "Araç gideri", "Aylık ortalamayı gir."),
];

export function calculateTransit(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, transitFields, (v) => {
    const publicTotal = v.publicTransport + v.taxi;
    const carTotal = v.fuel + v.parking + v.insurance;
    const items = [
      item("public", "Toplu taşıma seçeneği", publicTotal),
      item("car", "Kendi araç seçeneği", carTotal),
    ];
    const difference = carTotal - publicTotal;
    return result(items, [
      stat({ kind: "monthly", label: "Toplu taşıma aylık", value: publicTotal, format: "currency", emphasis: publicTotal <= carTotal }),
      stat({ kind: "monthly", label: "Kendi araç aylık", value: carTotal, format: "currency", emphasis: carTotal < publicTotal }),
      stat({ kind: "yearly", label: "Yıllık fark", value: Math.abs(difference) * 12, format: "currency", note: difference >= 0 ? "Araç seçeneği pahalı" : "Toplu taşıma pahalı" }),
    ], ["Araç için satın alma bedeli ve değer kaybı bu karşılaştırmaya dahil edilmez."]);
  });
}

export const movingFields: FieldSpec[] = [
  money("moving", "nakliyat"),
  money("packing", "paketleme malzemesi"),
  money("deposit", "depozito"),
  money("commission", "emlak komisyonu"),
  money("paint", "boya ve temizlik"),
  money("setup", "abonelik ve adres işlemleri"),
];

export function calculateMoving(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, movingFields, (v) => {
    const items = [
      item("moving", "Nakliyat", v.moving),
      item("packing", "Paketleme", v.packing),
      item("deposit", "Depozito", v.deposit),
      item("commission", "Emlak komisyonu", v.commission),
      item("paint", "Boya ve temizlik", v.paint),
      item("setup", "Abonelik ve adres işlemleri", v.setup),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Toplam taşınma maliyeti", value: total, format: "currency", emphasis: true }),
      stat({ kind: "other", label: "Depozito hariç nakit çıkışı", value: total - v.deposit, format: "currency" }),
    ], ["Depozito sahipten iade edildiğinde gerçek net maliyetten düşülmelidir."]);
  });
}

export const petFields: FieldSpec[] = [
  money("adoption", "sahiplenme veya satın alma"),
  money("initialSupplies", "ilk kap, yatak ve tasma"),
  monthlyMoney("food", "aylık mama"),
  monthlyMoney("care", "kum, bakım ve hijyen"),
  monthlyMoney("vet", "aylık veteriner ve ilaç ortalaması"),
  count("years", "sahiplik süresi", "Plan", 1, 1, 30),
];

export function calculatePet(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, petFields, (v) => {
    const firstYear = v.adoption + v.initialSupplies + (v.food + v.care + v.vet) * 12;
    const laterYearly = (v.food + v.care + v.vet) * 12;
    const total = v.adoption + v.initialSupplies + laterYearly * v.years;
    const monthly = total / (v.years * 12);
    const items = [
      item("adoption", "Sahiplenme ve ilk ekipman", v.adoption + v.initialSupplies),
      item("food", "Mama", v.food * v.years * 12),
      item("care", "Bakım ve hijyen", v.care * v.years * 12),
      item("vet", "Veteriner ve ilaç", v.vet * v.years * 12),
    ];
    return result(items, [
      stat({ kind: "total", label: "Belirtilen süre toplam", value: total, format: "currency", emphasis: true }),
      stat({ kind: "monthly", label: "Aylık ortalama", value: monthly, format: "currency" }),
      stat({ kind: "yearly", label: "İlk yıl", value: firstYear, format: "currency" }),
    ], ["Aşı, kısırlaştırma, acil tedavi ve kuşpansiyon dahil değildir."]);
  });
}

export const tripFields: FieldSpec[] = [
  money("flight", "kişi başı uçak bileti"),
  count("people", "kişi sayısı", "Seyahat", 2),
  money("visa", "kişi başı vize ve sigorta"),
  count("nights", "konaklama gecesi", "Seyahat", 7),
  money("accommodation", "gece başı konaklama"),
  money("transport", "şehir içi ulaşım"),
  monthlyMoney("dailySpending", "günlük yeme-içme ve aktivite"),
  money("shopping", "alışveriş ve diğer"),
];

export function calculateTrip(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, tripFields, (v) => {
    const flight = v.flight * v.people;
    const visa = v.visa * v.people;
    const accommodation = v.accommodation * v.nights;
    const days = v.nights + 1;
    const spending = v.dailySpending * days;
    const items = [
      item("flight", "Uçuş", flight),
      item("visa", "Vize ve sigorta", visa),
      item("accommodation", "Konaklama", accommodation),
      item("transport", "Yerel ulaşım", v.transport),
      item("spending", "Yeme-içme ve aktiviteler", spending),
      item("shopping", "Diğer", v.shopping),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Toplam seyahat maliyeti", value: total, format: "currency", emphasis: true }),
      stat({ kind: "perPerson", label: "Kişi başı", value: total / v.people, format: "currency" }),
      stat({ kind: "perUnit", label: "Gün başı", value: total / days, format: "currency" }),
    ], ["Kur farkı, bagaj ücreti ve beklenmedik harcamalar dahil değildir."]);
  });
}

export const weekendFields: FieldSpec[] = [
  money("transport", "ulaşım veya yakıt"),
  money("accommodation", "konaklama"),
  count("people", "kişi sayısı", "Hafta sonu", 2),
  count("days", "gün sayısı", "Hafta sonu", 2),
  money("food", "kişi başı günlük yeme-içme"),
  money("activities", "kişi başı aktiviteler"),
  money("other", "alışveriş ve beklenmedik"),
];

export function calculateWeekend(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, weekendFields, (v) => {
    const food = v.food * v.people * v.days;
    const activities = v.activities * v.people;
    const items = [
      item("transport", "Ulaşım", v.transport),
      item("accommodation", "Konaklama", v.accommodation),
      item("food", "Yeme-içme", food),
      item("activities", "Aktiviteler", activities),
      item("other", "Diğer", v.other),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Hafta sonu toplam", value: total, format: "currency", emphasis: true }),
      stat({ kind: "perPerson", label: "Kişi başı", value: total / v.people, format: "currency" }),
    ], ["Konaklama gecesi ve gün sayısını aynı planla uyumlu girmeni tavsiye ederiz."]);
  });
}

export const phoneFields: FieldSpec[] = [
  money("device", "cihaz bedeli"),
  money("accessories", "kılıf ve ekran koruyucu"),
  monthlyMoney("plan", "tarife"),
  count("months", "sahiplik süresi", "Plan", 24),
  money("insurance", "cihaz sigortası"),
  money("repair", "beklenen onarım"),
];

export function calculatePhone(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, phoneFields, (v) => {
    const plan = v.plan * v.months;
    const items = [
      item("device", "Cihaz", v.device),
      item("accessories", "Aksesuar", v.accessories),
      item("plan", "Tarife", plan),
      item("insurance", "Sigorta", v.insurance),
      item("repair", "Onarım", v.repair),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Sahiplik toplamı", value: total, format: "currency", emphasis: true }),
      stat({ kind: "monthly", label: "Aylık ortalama", value: total / v.months, format: "currency" }),
    ], ["Değer kaybı ve taksit faizi dahil değildir."]);
  });
}

export const pcFields: FieldSpec[] = [
  money("cpu", "işlemci ve anakart"),
  money("gpu", "ekran kartı"),
  money("memory", "RAM ve depolama"),
  money("case", "kasa ve güç kaynağı"),
  money("peripherals", "monitor ve çevre birimleri"),
  money("software", "lisans ve yazılım"),
];

export function calculatePc(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, pcFields, (v) => {
    const items = [
      item("cpu", "İşlemci ve anakart", v.cpu),
      item("gpu", "Ekran kartı", v.gpu),
      item("memory", "RAM ve depolama", v.memory),
      item("case", "Kasa ve güç kaynağı", v.case),
      item("peripherals", "Monitör ve çevre birimleri", v.peripherals),
      item("software", "Lisans ve yazılım", v.software),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Bilgisayar toplamı", value: total, format: "currency", emphasis: true }),
      stat({ kind: "other", label: "Kurulum ve montaj hariç", value: total, format: "currency" }),
    ], ["Kurulum, montaj, taşıma ve nakit ücretleri dahil değildir."]);
  });
}

export const birthdayFields: FieldSpec[] = [
  count("people", "davetli sayısı", "Kutlama", 20),
  money("venue", "mekân"),
  money("cake", "pasta"),
  money("food", "kişi başı yiyecek ve içecek"),
  money("decoration", "süsleme"),
  money("entertainment", "animasyon veya eğlence"),
  money("invites", "davetiye, hediyelik ve diğer"),
];

export function calculateBirthday(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, birthdayFields, (v) => {
    const food = v.food * v.people;
    const items = [
      item("venue", "Mekân", v.venue),
      item("cake", "Pasta", v.cake),
      item("food", "Yiyecek ve içecek", food),
      item("decoration", "Süsleme", v.decoration),
      item("entertainment", "Animasyon ve eğlence", v.entertainment),
      item("invites", "Davetiye ve hediyelik", v.invites),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Parti toplamı", value: total, format: "currency", emphasis: true }),
      stat({ kind: "perPerson", label: "Davetli başı", value: total / v.people, format: "currency" }),
    ], ["Vergi, servis ücreti ve beklenmedik giderler eklenmemiştir."]);
  });
}

export const babyFields: FieldSpec[] = [
  money("room", "bebek odası ve ekipman"),
  monthlyMoney("diapers", "bez"),
  monthlyMoney("formula", "mama"),
  monthlyMoney("clothing", "giyim"),
  monthlyMoney("health", "sağlık kontrolleri"),
  monthlyMoney("care", "bakım desteği"),
];

export function calculateBaby(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, babyFields, (v) => {
    const monthly = v.diapers + v.formula + v.clothing + v.health + v.care;
    const items = [
      item("room", "Bebek odası ve ekipman", v.room),
      item("diapers", "Bez", v.diapers * 12),
      item("formula", "Mama", v.formula * 12),
      item("clothing", "Giyim", v.clothing * 12),
      item("health", "Sağlık", v.health * 12),
      item("care", "Bakım desteği", v.care * 12),
    ];
    const total = v.room + monthly * 12;
    return result(items, [
      stat({ kind: "total", label: "İlk yıl toplamı", value: total, format: "currency", emphasis: true }),
      stat({ kind: "monthly", label: "Aylık ortalama", value: total / 12, format: "currency" }),
      stat({ kind: "yearly", label: "İlk yıl tekrar eden gider", value: monthly * 12, format: "currency" }),
    ], ["Anne/babanın işten ayrılma etkisi, doğum masrafları ve eğitim harcamaları hesap dışıdır."]);
  });
}

export const universityFields: FieldSpec[] = [
  count("months", "eğitim süresi", "Plan", 12),
  monthlyMoney("housing", "yurt veya kira"),
  monthlyMoney("meals", "yemek"),
  monthlyMoney("transport", "ulaşım"),
  monthlyMoney("personal", "kişisel gider"),
  money("tuition", "dönemlik harç veya eğitim ücreti"),
  money("books", "kitap ve malzeme"),
];

export function calculateUniversity(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, universityFields, (v) => {
    const feeTerms = v.months >= 12 ? 2 : 1;
    const tuition = v.tuition * feeTerms;
    const items = [
      item("tuition", "Harç veya eğitim ücreti", tuition),
      item("housing", "Barınma", v.housing * v.months),
      item("meals", "Yemek", v.meals * v.months),
      item("transport", "Ulaşım", v.transport * v.months),
      item("personal", "Kişisel gider", v.personal * v.months),
      item("books", "Kitap ve malzeme", v.books),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Belirtilen dönem toplamı", value: total, format: "currency", emphasis: true }),
      stat({ kind: "monthly", label: "Aylık ortalama", value: total / v.months, format: "currency" }),
      stat({ kind: "yearly", label: "12 ay tahmini", value: v.months === 12 ? total : (total / v.months) * 12, format: "currency" }),
    ], [`Harç "dönemlik" alındığı için ${feeTerms} dönem olarak eklenmiştir.`]);
  });
}

export const courseFields: FieldSpec[] = [
  money("course", "kurs ücreti"),
  count("months", "kurs süresi", "Plan", 3),
  money("exam", "sınav ücreti"),
  count("examAttempts", "sınav giriş sayısı", "Plan", 1),
  money("books", "kaynak kitap"),
  monthlyMoney("transport", "aylık ulaşım"),
];

export function calculateCourse(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, courseFields, (v) => {
    const items = [
      item("course", "Kurs", v.course),
      item("exam", "Sınavlar", v.exam * v.examAttempts),
      item("books", "Kaynak", v.books),
      item("transport", "Ulaşım", v.transport * v.months),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Kurs toplamı", value: total, format: "currency", emphasis: true }),
      stat({ kind: "monthly", label: "Aylık ortalama", value: total / v.months, format: "currency" }),
    ], ["Harcanan zamanın fırsat maliyeti hesap dışıdır."]);
  });
}

export const abroadEducationFields: FieldSpec[] = [
  count("months", "eğitim süresi", "Plan", 12),
  money("tuition", "eğitim ücreti"),
  monthlyMoney("housing", "konaklama"),
  monthlyMoney("living", "yaşam gideri"),
  money("visa", "vize ve sağlık sigortası"),
  money("flight", "uçak bileti"),
  money("other", "kitap, sınav ve diğer"),
];

export function calculateAbroadEducation(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, abroadEducationFields, (v) => {
    const items = [
      item("tuition", "Eğitim ücreti", v.tuition),
      item("housing", "Konaklama", v.housing * v.months),
      item("living", "Yaşam gideri", v.living * v.months),
      item("visa", "Vize ve sağlık sigortası", v.visa),
      item("flight", "Uçak bileti", v.flight),
      item("other", "Diğer", v.other),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Yurt dışı eğitim toplamı", value: total, format: "currency", emphasis: true }),
      stat({ kind: "monthly", label: "Aylık ortalama", value: total / v.months, format: "currency" }),
      stat({ kind: "yearly", label: "12 ay tahmini", value: v.months === 12 ? total : (total / v.months) * 12, format: "currency" }),
    ], ["Kur farkı, burs, vize ret riski ve seyahat ek giderleri hesaplanmamıştır."]);
  });
}

export const photographyFields: FieldSpec[] = [
  money("camera", "makine gövdesi"),
  money("lens", "lens"),
  money("memory", "hafıza kartı ve depolama"),
  money("bag", "çanta ve tripod"),
  money("lighting", "ışık ve temel aksesuar"),
  money("software", "düzenleme yazılımı"),
];

export function calculatePhotography(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, photographyFields, (v) => {
    const items = [
      item("camera", "Makine", v.camera),
      item("lens", "Lens", v.lens),
      item("memory", "Hafıza ve depolama", v.memory),
      item("bag", "Çanta ve tripod", v.bag),
      item("lighting", "Işık ve aksesuar", v.lighting),
      item("software", "Yazılım", v.software),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Başlangıç ekipmanı", value: total, format: "currency", emphasis: true }),
    ], ["Yedek parça, sigorta ve eğitim giderleri dahil değildir."]);
  });
}

export const youtubeFields: FieldSpec[] = [
  money("camera", "kamera"),
  money("audio", "mikrofon ve ses ekipmanı"),
  money("lighting", "ışık ve dekor"),
  money("computer", "bilgisayar ihtiyacı"),
  monthlyMoney("software", "yazılım ve lisans"),
  monthlyMoney("production", "müzik, görsel ve üretim"),
  count("months", "başlangıç süresi", "Plan", 6),
];

export function calculateYoutube(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, youtubeFields, (v) => {
    const recurring = (v.software + v.production) * v.months;
    const items = [
      item("camera", "Kamera", v.camera),
      item("audio", "Ses ekipmanı", v.audio),
      item("lighting", "Işık ve dekor", v.lighting),
      item("computer", "Bilgisayar", v.computer),
      item("software", "Yazılım ve lisans", v.software * v.months),
      item("production", "Üretim giderleri", v.production * v.months),
    ];
    const total = items.reduce((sum, i) => sum + i.amount, 0);
    return result(items, [
      stat({ kind: "total", label: "Başlangıç toplamı", value: total, format: "currency", emphasis: true }),
      stat({ kind: "monthly", label: "Aylık ortalama", value: total / v.months, format: "currency" }),
      stat({ kind: "other", label: "Tekrarlayan başlangıç gideri", value: recurring, format: "currency" }),
    ], ["Zamanın değer kaybı, veri maliyeti ve pazarlama bütçesi dahil değildir."]);
  });
}

export const balconyFields: FieldSpec[] = [
  money("planters", "saksı ve jardiniyer"),
  money("soil", "toprak ve gübre"),
  money("seeds", "fide veya tohum"),
  money("watering", "sulama ekipmanı"),
  monthlyMoney("maintenance", "aylık bakım"),
  count("months", "bakım süresi", "Plan", 12),
];

export function calculateBalcony(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, balconyFields, (v) => {
    const setup = v.planters + v.soil + v.seeds + v.watering;
    const maintenance = v.maintenance * v.months;
    const items = [
      item("setup", "Kurulum ekipmanı", setup),
      item("maintenance", "Bakım", maintenance),
    ];
    const total = setup + maintenance;
    return result(items, [
      stat({ kind: "total", label: "Balkon bahçesi toplamı", value: total, format: "currency", emphasis: true }),
      stat({ kind: "monthly", label: "Aylık ortalama", value: total / v.months, format: "currency" }),
    ], ["Su, elektrik ve bitki kayıp giderleri kullanıcı girdiği aylık bakıma eklenmelidir."]);
  });
}

export const installmentFields: FieldSpec[] = [
  money("cashPrice", "peşin fiyat"),
  count("installments", "taksit sayısı", "Ödeme", 3),
  money("installmentAmount", "tek taksit tutarı"),
  money("downPayment", "peşinat"),
  money("fees", "dosya masrafı, sigorta veya diğer"),
];

export function calculateInstallment(input: CalcInput): CalcOutcome<BaseResult> {
  return runCalculation(input, installmentFields, (v) => {
    const installments = v.installmentAmount * v.installments;
    const total = v.downPayment + installments + v.fees;
    const extra = total - v.cashPrice;
    const items = [
      item("cashPrice", "Peşin fiyat karşılığı", v.cashPrice),
      item("installments", "Toplam taksitler", installments),
      item("downPayment", "Peşinat", v.downPayment),
      item("fees", "Ek masraflar", v.fees),
    ];
    return result(items, [
      stat({ kind: "total", label: "Gerçek toplam ödeme", value: total, format: "currency", emphasis: true }),
      stat({ kind: "monthly", label: "Aylık taksit", value: v.installmentAmount, format: "currency" }),
      stat({ kind: "other", label: "Peşin fiyata göre fark", value: extra, format: "currency", note: extra > 0 ? "Ek maliyet" : "İndirim veya düşük toplam" }),
    ], ["Gerçek borçlanma maliyet oranı ve faiz oranı sözleşmedeki resmi oranla ayrı hesaplanmalıdır."]);
  });
}
