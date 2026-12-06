import {
  Car,
  GraduationCap,
  Hammer,
  House,
  PartyPopper,
  Plane,
  ShoppingBag,
  type LucideIcon,
} from "lucide-react";

export type Category = {
  slug: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

export const categories: Category[] = [
  {
    slug: "arac-ve-ulasim",
    title: "Araç ve Ulaşım",
    description: "Araç sahipliği, ikinci el alım ve günlük ulaşım giderleri.",
    icon: Car,
  },
  {
    slug: "ev-ve-yasam",
    title: "Ev ve Yaşam",
    description: "Tek başına yaşamak, ev kurmak, taşınmak ve evcil hayvan bakmak.",
    icon: House,
  },
  {
    slug: "seyahat",
    title: "Seyahat",
    description: "Tatil, yurt dışı gezisi ve hafta sonu kaçamaklarının bütçesi.",
    icon: Plane,
  },
  {
    slug: "alisveris",
    title: "Alışveriş",
    description: "Taksitli alışverişin gerçek bedeli, teknoloji ve cihaz alımları.",
    icon: ShoppingBag,
  },
  {
    slug: "ozel-gunler",
    title: "Özel Günler",
    description: "Düğün, doğum günü ve bebek hazırlığı gibi büyük günlerin bütçesi.",
    icon: PartyPopper,
  },
  {
    slug: "egitim-ve-kariyer",
    title: "Eğitim ve Kariyer",
    description: "Üniversite, kurs, sertifika ve yurt dışı eğitim maliyetleri.",
    icon: GraduationCap,
  },
  {
    slug: "hobiler-ve-projeler",
    title: "Hobiler ve Projeler",
    description: "Yeni bir hobiye ya da kişisel projeye başlamanın ilk bütçesi.",
    icon: Hammer,
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
