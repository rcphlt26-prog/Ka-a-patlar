import Link from "next/link";
import { SearchBar } from "@/components/search-bar";
import { getSearchIndex } from "@/data/calculators";
import { ReceiptDemo } from "./receipt-demo";

const quickLinks = [
  { href: "/hesapla/arac-sahipligi", label: "Araba sahipliği" },
  { href: "/hesapla/tek-basina-yasam", label: "Tek başına yaşam" },
  { href: "/hesapla/tatil-maliyeti", label: "Tatil" },
  { href: "/hesapla/dugun-maliyeti", label: "Düğün" },
];

export function Hero() {
  const entries = getSearchIndex();

  return (
    <section aria-labelledby="hero-baslik" className="overflow-x-clip bg-navy text-white">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16 lg:pt-20 lg:pb-24">
        <div>
          <h1
            id="hero-baslik"
            className="text-4xl font-bold tracking-[-0.03em] text-balance sm:text-5xl lg:text-6xl"
          >
            Gerçek maliyetini öğren.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
            Araba almaktan ev kurmaya, tatile çıkmaktan tek başına yaşamaya
            kadar merak ettiğin her şeyi hesapla.
          </p>

          <SearchBar entries={entries} className="mt-8 max-w-xl" />

          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-400">Şunlara bakabilirsin:</span>
            {quickLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full border border-white/20 px-3 py-1.5 text-slate-100 transition-colors hover:border-brand hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        <ReceiptDemo />
      </div>
    </section>
  );
}
