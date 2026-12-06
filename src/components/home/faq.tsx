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
    q: "Hesaplayıcılar şu an çalışıyor mu?",
    a: "Henüz değil. Bu aşamada site altyapısı, arama ve sayfa yapısı hazır. Her hesaplama sayfasında neyin hesaplanacağını görebilirsin; hesaplayıcılar sonraki aşamalarda eklenecek.",
  },
  {
    q: "Sonuçlar ne kadar kesin olacak?",
    a: "Sonuçlar tahmindir. Fiyatları senin girdiğin rakamlara göre hesaplayacağız; bu yüzden güncel ve kendi durumuna uygun değerler girmen sonucu iyileştirir. Hesaplamalar finansal tavsiye değildir.",
  },
  {
    q: "Girdiğim bilgiler kaydediliyor mu?",
    a: "Şu anda hiçbir form verisi sunucuya gönderilmiyor. Arama, tarayıcında çalışır. Veri toplayan bir özellik eklenirse bunu açıkça belirteceğiz.",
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
