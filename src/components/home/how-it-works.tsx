import { SectionHeading } from "@/components/shared/section-heading";

const steps = [
  {
    title: "Bir hesaplama seç",
    text: "Arama kutusunu kullan ya da kategorilerden birine gir.",
  },
  {
    title: "Kendi rakamlarını gir",
    text: "Formdaki demo değerleri kendi güncel fiyatlarınla değiştirirsin; sonuç senin durumuna göre çıkar.",
  },
  {
    title: "Dökümü incele",
    text: "Aylık, yıllık ve toplam maliyeti, kalemlerin payını ve grafikleri aynı sayfada gör; istersen sonucu paylaş.",
  },
];

export function HowItWorks() {
  return (
    <section id="nasil-calisir" aria-labelledby="nasil-calisir-baslik" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
      <SectionHeading
        id="nasil-calisir-baslik"
        title="Nasıl çalışır?"
        description="“Hesapla” etiketli araçlarda akış şöyle:"
      />
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4 rounded-xl border border-border bg-white p-5">
            <span
              aria-hidden
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white"
            >
              {i + 1}
            </span>
            <div>
              <h3 className="font-semibold text-navy">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
