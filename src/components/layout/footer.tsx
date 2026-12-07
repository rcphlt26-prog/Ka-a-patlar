import Link from "next/link";
import { categories } from "@/data/categories";
import { Logo } from "./logo";
import { navLinks } from "./site-nav";

export function Footer() {
  return (
    <footer className="mt-auto bg-navy text-slate-300">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Bir şey yapmadan önce, kaça patlayacağını öğren.
          </p>
          <p className="mt-6 max-w-sm text-xs leading-relaxed text-slate-400">
            Site geliştirme aşamasındadır. Gösterilen örnek içerikler demodur;
            hesaplamalar tahmini bilgi amaçlıdır ve finansal tavsiye
            niteliği taşımaz.
          </p>
        </div>

        <nav aria-label="Kategoriler">
          <h2 className="text-sm font-semibold text-white">Kategoriler</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/kategori/${c.slug}`}
                  className="hover:text-white hover:underline"
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Site bağlantıları">
          <h2 className="text-sm font-semibold text-white">Keşfet</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/ara" className="hover:text-white hover:underline">
                Hesaplama ara
              </Link>
            </li>
            <li><Link href="/hakkimizda" className="hover:text-white hover:underline">Hakkımızda</Link></li>
            <li><Link href="/iletisim" className="hover:text-white hover:underline">İletişim</Link></li>
            <li><Link href="/hesaplama-yontemleri" className="hover:text-white hover:underline">Hesaplama yöntemleri</Link></li>
            <li><Link href="/sss" className="hover:text-white hover:underline">Sıkça sorulan sorular</Link></li>
            <li><Link href="/gizlilik" className="hover:text-white hover:underline">Gizlilik</Link></li>
            <li><Link href="/cerezler" className="hover:text-white hover:underline">Çerez politikası</Link></li>
            <li><Link href="/kullanim-kosullari" className="hover:text-white hover:underline">Kullanım koşulları</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 text-xs text-slate-400 sm:px-6">
          © Kaç Yazar. Tüm hakları saklıdır.
        </p>
      </div>
    </footer>
  );
}
