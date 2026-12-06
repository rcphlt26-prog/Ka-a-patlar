import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight text-navy">
        Bu sayfa bulunamadı
      </h1>
      <p className="mt-3 text-slate-600">
        Aradığın sayfa taşınmış ya da hiç var olmamış olabilir.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Ana sayfaya dön
        </Link>
        <Link href="/hesaplamalar" className={buttonVariants({ size: "lg", variant: "outline" })}>
          Tüm hesaplamalar
        </Link>
      </div>
    </div>
  );
}
