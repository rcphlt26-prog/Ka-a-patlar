import { CalculatorCard } from "@/components/shared/calculator-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { getNewestCalculators } from "@/data/calculators";

export function NewCalculators() {
  const items = getNewestCalculators(4);

  return (
    <section aria-labelledby="yeni-eklenenler" className="border-y border-border bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          id="yeni-eklenenler"
          title="Yeni eklenen hesaplamalar"
          description="Listeye en son eklenen konular. Hepsi hazırlık aşamasında."
        />
        <ul className="mt-8 grid gap-3 md:grid-cols-2">
          {items.map((c) => (
            <li key={c.slug}>
              <CalculatorCard calculator={c} variant="compact" showDate />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
