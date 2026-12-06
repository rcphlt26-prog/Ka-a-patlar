import { CalculatorCard } from "@/components/shared/calculator-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { topTools } from "@/data/calculators";

export function TopTools() {
  return (
    <section aria-labelledby="en-cok-kullanilan" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
      <SectionHeading
        id="en-cok-kullanilan"
        title="En çok kullanılan araçlar"
        description="Kullanım istatistiği henüz yok; sıralama gerçek veriye değil, editör seçimine dayanıyor. “Hesapla” etiketli araçlar kullanıma açık."
      />
      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {topTools.map((c) => (
          <li key={c.slug}>
            <CalculatorCard calculator={c} variant="compact" />
          </li>
        ))}
      </ul>
    </section>
  );
}
