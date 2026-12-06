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

const price = (name: string, label: string, group: string, def: number): FieldSpec => ({
  name, label, group, unit: "₺", min: 0, max: MAX_AMOUNT, default: def, demo: true,
});

export const homeSetupFields: FieldSpec[] = [
  price("fridge", "buzdolabı", "Beyaz eşya", 25000),
  price("washer", "çamaşır makinesi", "Beyaz eşya", 20000),
  price("dishwasher", "bulaşık makinesi", "Beyaz eşya", 20000),
  price("cooker", "fırın, ocak ve davlumbaz", "Beyaz eşya", 15000),
  price("bedroom", "yatak ve yatak odası", "Mobilya", 30000),
  price("sofaSet", "oturma grubu", "Mobilya", 30000),
  price("diningSet", "mutfak masası ve sandalyeler", "Mobilya", 10000),
  price("storage", "gardırop ve dolaplar", "Mobilya", 15000),
  price("electronics", "televizyon ve elektronik", "Diğer kalemler", 20000),
  price("kitchenware", "mutfak eşyaları", "Diğer kalemler", 8000),
  price("textiles", "tekstil (nevresim, perde, halı)", "Diğer kalemler", 10000),
  price("lighting", "aydınlatma ve dekorasyon", "Diğer kalemler", 6000),
  price("smallAppliances", "küçük ev aletleri ve temizlik", "Diğer kalemler", 6000),
  { name: "contingency", label: "beklenmedik gider payı", group: "Plan", unit: "%", min: 0, max: 100, default: 10, hint: "Unutulan kalemler ve fiyat artışları için toplamın üzerine eklenir." },
  { name: "spreadMonths", label: "kaç ayda tamamlayacaksın?", group: "Plan", unit: "ay", min: 1, max: 120, integer: true, default: 12 },
];

export type HomeSetupResult = BaseResult & {
  whiteGoods: number;
  furniture: number;
  others: number;
  subtotal: number;
  contingencyAmount: number;
  total: number;
  monthlyBudget: number;
};

export function calculateHomeSetup(input: CalcInput): CalcOutcome<HomeSetupResult> {
  return runCalculation(input, homeSetupFields, (v) => {
    const whiteGoods = v.fridge + v.washer + v.dishwasher + v.cooker;
    const furniture = v.bedroom + v.sofaSet + v.diningSet + v.storage;
    const electronics = v.electronics;
    const kitchen = v.kitchenware + v.smallAppliances;
    const home = v.textiles + v.lighting;
    const others = electronics + kitchen + home;
    const subtotal = whiteGoods + furniture + others;
    const contingencyAmount = (subtotal * v.contingency) / 100;
    const total = subtotal + contingencyAmount;
    const monthlyBudget = total / v.spreadMonths;

    return {
      items: [
        item("whiteGoods", "Beyaz eşya", whiteGoods),
        item("furniture", "Mobilya", furniture),
        item("electronics", "Elektronik", electronics),
        item("kitchen", "Mutfak ve küçük aletler", kitchen),
        item("home", "Tekstil ve dekorasyon", home),
        item("contingency", "Beklenmedik gider payı", contingencyAmount),
      ],
      stats: [
        stat({ kind: "total", label: "Toplam maliyet", value: total, format: "currency", emphasis: true }),
        stat({ kind: "monthly", label: `${v.spreadMonths} ayda aylık ayıracağın tutar`, value: monthlyBudget, format: "currency" }),
        stat({ kind: "other", label: "Beklenmedik gider payı hariç", value: subtotal, format: "currency" }),
      ],
      notes: ["Taksit faizi ve nakliye/montaj ücretleri dahil değil; gerekiyorsa “diğer” kalemlere ekle."],
      whiteGoods, furniture, others, subtotal, contingencyAmount, total, monthlyBudget,
    };
  });
}
