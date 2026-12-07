import { SectionHeading } from "@/components/shared/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { liveCalculators } from "@/data/calculators";

export const faqs = [
  {
    q: "Kaç Yazar nedir?",
    a: "Araba almak, ev kurmak, tatile çıkmak gibi kararların toplam maliyetini kalem kalem görmeni sağlayan, Türkiye’ye odaklı bir hesaplama platformu.",
  },
  {
    q: "Hesaplayıcılar çalışıyor mu?",
    a: `${liveCalculators.length} hesaplayıcı kullanıma açık. Araç, ev ve yaşam, seyahat, alışveriş, özel günler, eğitim ve hobi konularındaki araçların tamamını Hesaplamalar sayfasında görebilirsin.`,
  },
  {
    q: "Sonuçlar ne kadar kesin?",
    a: "Sonuçlar, formda girdiğin tutarlar ve açıklanan formüller üzerinden üretilen tahminlerdir. Teklif, fatura veya resmi fiyat değildir; finansal karar öncesinde gerçek belgelerini ve koşullarını kontrol et.",
  },
  {
    q: "Girdiğim bilgiler kaydediliyor mu?",
    a: "Hesaplamalar tarayıcında yapılır. Girdiler, “Hesabıma kaydet” seçeneğini kullanmadığın sürece sunucuya gönderilmez. Kaydetme özelliği oturum açmış kullanıcı hesabına kayıt yapar.",
  },
  {
    q: "Sonucu nasıl paylaşabilirim?",
    a: "Hesaplama sonucundaki paylaşım düğmeleriyle bağlantıyı kopyalayabilir veya WhatsApp üzerinden gönderebilirsin. Bağlantı, sonucu yeniden oluşturmak için girdi değerlerini içerir; yalnızca paylaşmak istediğin kişilerle paylaş.",
  },
  {
    q: "Güncel fiyatlar nereden geliyor?",
    a: "Platform fiyatları otomatik güncellediğini iddia etmez. “Demo değer” etiketli tutarlar örnek girdilerdir; gerçek hesap için güncel fiyatı kendi teklif veya faturandan gir.",
  },
  {
    q: "Kaç Yazar ile nasıl iletişim kurabilirim?",
    a: "Şu anda herkese açık bir e-posta adresi veya iletişim formu bulunmuyor. Gerçekte tanımlanmamış iletişim bilgilerini yayınlamıyoruz.",
  },
];

export function Faq() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <section id="sss" aria-labelledby="sss-baslik" className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />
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
