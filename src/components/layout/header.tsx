import Link from "next/link";
import { Search } from "lucide-react";
import { categories } from "@/data/categories";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { navLinks } from "./site-nav";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav aria-label="Ana menü" className="hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/ara"
            aria-label="Hesaplama ara"
            className="inline-flex size-11 items-center justify-center rounded-lg text-slate-200 hover:bg-white/10 hover:text-white"
          >
            <Search className="size-5" />
          </Link>
          <MobileNav
            links={navLinks.map((l) => ({ href: l.href, label: l.label }))}
            categories={categories.map((c) => ({
              href: `/kategori/${c.slug}`,
              label: c.title,
            }))}
          />
        </div>
      </div>
    </header>
  );
}
