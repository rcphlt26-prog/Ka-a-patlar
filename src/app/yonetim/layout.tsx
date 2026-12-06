import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowUpRight,
  FileText,
  Gauge,
  LayoutDashboard,
  SlidersHorizontal,
  Tags,
} from "lucide-react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { isAdmin } from "@/lib/supabase/admin";

const navigation = [
  { href: "/yonetim", label: "Genel bakış", icon: LayoutDashboard },
  { href: "/yonetim/hesaplamalar", label: "Hesaplamalar", icon: Gauge },
  { href: "/yonetim/fiyatlar", label: "Fiyatlar", icon: Tags },
  { href: "/yonetim/yazilar", label: "Blog yazıları", icon: FileText },
  { href: "/yonetim/ayarlar", label: "Site ayarları", icon: SlidersHorizontal },
];

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 text-sm text-slate-600 sm:px-6 lg:py-9">
          Yönetim paneli yükleniyor…
        </div>
      }
    >
      <AdminAccessLayout>{children}</AdminAccessLayout>
    </Suspense>
  );
}

async function AdminAccessLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  if (!(await isAdmin())) notFound();

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:py-9">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-ink">Kaç Yazar</p>
          <h1 className="mt-1 text-2xl font-bold text-navy sm:text-3xl">Yönetim paneli</h1>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-muted"
        >
          Siteyi görüntüle
          <ArrowUpRight className="size-4" aria-hidden />
        </Link>
      </header>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        <nav
          aria-label="Yönetim menüsü"
          className="flex min-w-0 gap-2 overflow-x-auto rounded-xl border border-border bg-white p-2 lg:sticky lg:top-24 lg:h-fit lg:flex-col lg:overflow-visible"
        >
          {navigation.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="inline-flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-accent hover:text-navy"
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
