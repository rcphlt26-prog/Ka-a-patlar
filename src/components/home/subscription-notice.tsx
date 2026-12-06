import Link from "next/link";
import { BellRing } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * E-posta gönderim altyapısı olmadığı için form içermez;
 * çalışıyormuş izlenimi vermemek için durumu açıkça söyler.
 */
export function SubscriptionNotice() {
  return (
    <section aria-labelledby="abonelik" className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      <div className="flex flex-col gap-6 rounded-2xl bg-navy p-6 text-white sm:p-8 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-brand">
            <BellRing className="size-5" aria-hidden />
          </span>
          <div>
            <h2 id="abonelik" className="text-lg font-semibold">
              Yeni hesaplamalardan haberdar ol
            </h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-300">
              E-posta aboneliği henüz aktif değil. Gönderim altyapısı hazır
              olduğunda abonelik formu burada yer alacak.
            </p>
          </div>
        </div>
        <Link
          href="/hesaplamalar"
          className={cn(buttonVariants({ size: "lg" }), "shrink-0")}
        >
          Hazırlanan hesaplamalara bak
        </Link>
      </div>
    </section>
  );
}
