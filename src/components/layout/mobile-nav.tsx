"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu } from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type NavItem = { href: string; label: string };

export function MobileNav({
  links,
  categories,
}: {
  links: NavItem[];
  categories: NavItem[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Menüyü aç"
          className="inline-flex size-11 items-center justify-center rounded-lg text-white hover:bg-white/10 md:hidden"
        >
          <Menu className="size-6" />
        </button>
      </SheetTrigger>
      <SheetContent>
        <div className="px-6 pt-6 pb-4">
          <SheetTitle className="text-lg font-bold">Menü</SheetTitle>
          <SheetDescription className="sr-only">
            Sitedeki sayfalara ve kategorilere giden bağlantılar
          </SheetDescription>
        </div>
        <nav aria-label="Mobil menü" className="flex flex-col px-3 pb-8">
          {links.map((l) => (
            <SheetClose asChild key={l.href}>
              <Link
                href={l.href}
                className="rounded-lg px-3 py-3 text-base font-medium text-slate-100 hover:bg-white/10"
              >
                {l.label}
              </Link>
            </SheetClose>
          ))}
          <p className="mt-6 mb-2 px-3 text-sm font-semibold text-slate-400">
            Kategoriler
          </p>
          {categories.map((c) => (
            <SheetClose asChild key={c.href}>
              <Link
                href={c.href}
                className="rounded-lg px-3 py-2.5 text-base text-slate-200 hover:bg-white/10"
              >
                {c.label}
              </Link>
            </SheetClose>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
