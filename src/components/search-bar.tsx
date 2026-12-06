"use client";

import Form from "next/form";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { searchCalculators, type SearchEntry } from "@/lib/search";
import { cn } from "@/lib/utils";

const PANEL_LIMIT = 6;

export function SearchBar({
  entries,
  defaultValue = "",
  placeholder = "Ne kadar tutacağını merak ediyorsun?",
  showResults = true,
  className,
}: {
  entries: SearchEntry[];
  defaultValue?: string;
  placeholder?: string;
  /** false ise sadece form gönderilir; sonuçlar /ara sayfasında listelenir. */
  showResults?: boolean;
  className?: string;
}) {
  const [query, setQuery] = useState(defaultValue);
  const inputId = useId();
  const statusId = useId();

  const trimmed = query.trim();
  const results = useMemo(
    () => (showResults ? searchCalculators(entries, query) : []),
    [entries, query, showResults],
  );
  const visible = results.slice(0, PANEL_LIMIT);

  return (
    <div className={className}>
      <Form action="/ara" role="search" className="relative">
        <label htmlFor={inputId} className="sr-only">
          Hesaplama ara
        </label>
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-500"
        />
        <input
          id={inputId}
          name="q"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQuery("");
          }}
          placeholder={placeholder}
          autoComplete="off"
          enterKeyHint="search"
          aria-describedby={showResults ? statusId : undefined}
          className="h-14 w-full rounded-xl border border-transparent bg-white pr-28 pl-12 text-base text-navy shadow-sm placeholder:text-slate-500 [&::-webkit-search-cancel-button]:hidden"
        />
        {trimmed && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Aramayı temizle"
            className="absolute top-1/2 right-[5.25rem] inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-muted hover:text-navy"
          >
            <X className="size-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute top-1.5 right-1.5 inline-flex h-11 items-center rounded-lg bg-brand px-5 text-sm font-semibold text-navy transition-colors hover:bg-orange-400"
        >
          Ara
        </button>
      </Form>

      {showResults && (
        <>
          <p id={statusId} role="status" className="sr-only">
            {trimmed
              ? results.length > 0
                ? `${results.length} sonuç bulundu`
                : "Sonuç bulunamadı"
              : ""}
          </p>

          {trimmed && (
            <div className="mt-3 overflow-hidden rounded-xl bg-white text-navy shadow-lg">
              {visible.length > 0 ? (
                <>
                  <ul className="divide-y divide-border">
                    {visible.map((r) => (
                      <li key={r.slug}>
                        <Link
                          href={`/hesapla/${r.slug}`}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-muted"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold">{r.title}</span>
                            <span className="block truncate text-sm text-slate-600">
                              {r.categoryTitle}
                            </span>
                          </span>
                          <Badge variant={r.live ? "solid" : "muted"}>{r.live ? "Hesapla" : "Yakında"}</Badge>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {results.length > PANEL_LIMIT && (
                    <Link
                      href={`/ara?q=${encodeURIComponent(trimmed)}`}
                      className={cn(
                        "flex items-center justify-between border-t border-border bg-muted px-4 py-3 text-sm font-semibold text-brand-ink hover:underline",
                      )}
                    >
                      {results.length} sonucun tamamını gör
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  )}
                </>
              ) : (
                <div className="px-4 py-5 text-sm text-slate-700">
                  <p className="font-semibold text-navy">
                    “{trimmed}” için sonuç bulunamadı.
                  </p>
                  <p className="mt-1">
                    Farklı bir sözcük dene ya da{" "}
                    <Link href="/hesaplamalar" className="font-semibold text-brand-ink underline">
                      tüm hesaplamalara göz at
                    </Link>
                    .
                  </p>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
