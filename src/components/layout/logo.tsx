import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="KaçaPatlar? ana sayfa"
      className={cn("inline-flex items-center gap-2.5 text-white", className)}
    >
      <span
        aria-hidden
        className="flex size-8 items-center justify-center rounded-lg bg-brand text-lg leading-none font-bold text-navy"
      >
        ₺
      </span>
      <span className="text-lg font-bold tracking-tight">
        KaçaPatlar<span className="text-brand">?</span>
      </span>
    </Link>
  );
}
