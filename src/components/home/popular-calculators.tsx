import { CalculatorCard } from "@/components/shared/calculator-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { popularCalculators } from "@/data/calculators";

export function PopularCalculators() {
  return (
    <section aria-labelledby="populer" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
      <SectionHeading
        id="populer"
        title="Popüler hesaplamalar"
        description="Henüz kullanım verisi toplanmadığı için bu liste editör seçkisidir. Hesaplayıcılar hazırlandıkça yayına alınacak."
      />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {popularCalculators.map((c) => (
          <li key={c.slug}>
            <CalculatorCard calculator={c} />
          </li>
        ))}
      </ul>
    </section>
  );
}
