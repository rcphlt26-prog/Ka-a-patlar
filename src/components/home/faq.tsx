import { SectionHeading } from "@/components/shared/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "KaçaPatlar? nedir?",
    a: "Araba almak, ev kurmak, tatile çıkmak gibi kararların toplam maliyetini kalem kalem görmeni sağlayan, Türkiye’ye odaklı bir hesaplama platformu.",
  },
  {
    q: "Hesaplayıcılar çalışıyor mu?",
    a: "10 hesaplayıcı çalışıyor: araba sahipliği, yakıt, elektrikli mi benzinli mi, tek başına yaşam, ev kurma, elektrik faturası, doğalgaz, tatil, düğün ve ehliyet. “Yakında” etiketli diğer konular sırayla eklenecek.",
  },
  {
    q: "Sonuçlar ne kadar kesin?",
    a: "Sonuçlar tahmindir ve tamamen senin girdiğin rakamlara dayanır. Formlardaki varsayılan fiyatlar kaynaksız demo değerlerdir; güncel fiyatları kendin girmelisin. Hesaplamalar finansal tavsiye değildir.",
  },
  {
    q: "Girdiğim bilgiler kaydediliyor mu?",
    a: "Hayır. Hesaplamalar tarayıcında çalışır; girdiler sunucuya gönderilmez ve saklanmaz. “Sonucu paylaş”a bastığında değerler yalnızca oluşan bağlantının içinde yer alır.",
  },
  {
    q: "Ana sayfadaki rakamlar gerçek mi?",
    a: "Hayır. Sayfada “Demo” etiketi taşıyan örnekler tasarımı göstermek için uydurulmuştur. Gerçek fiyat ya da kullanıcı istatistiği içermez.",
  },
];

export function Faq() {
  return (
    <section id="sss" aria-labelledby="sss-baslik" className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <SectionHeading id="sss-baslik" title="Sık sorulan sorular" />
      <Accordion type="single" collapsible className="mt-6 border-t border-border">
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`soru-${i}`}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
