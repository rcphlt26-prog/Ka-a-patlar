import { CategoryCard } from "@/components/shared/category-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { categories } from "@/data/categories";

export function CategoriesSection() {
  return (
    <section id="kategoriler" aria-labelledby="kategoriler-baslik" className="border-y border-border bg-white">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <SectionHeading
          id="kategoriler-baslik"
          title="Kategoriler"
          description="Merak ettiğin konuyu seç, o konudaki tüm hesaplamaları gör."
        />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.slug}>
              <CategoryCard category={c} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
