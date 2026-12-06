import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { getTool } from "@/lib/calculators/registry";
import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/config";

type SavedCalculation = {
  id: string;
  inputs: unknown;
  result: unknown;
  created_at: string;
  calculators: { title: string; slug: string }[] | null;
};

type SavedStat = { label: string; value: number; format?: string; suffix?: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getStats(result: unknown): SavedStat[] {
  if (!result || typeof result !== "object" || !("stats" in result)) return [];
  const stats = result.stats;
  if (!Array.isArray(stats)) return [];
  return stats.filter(
    (stat): stat is SavedStat =>
      isRecord(stat) &&
      typeof stat.label === "string" &&
      typeof stat.value === "number" &&
      Number.isFinite(stat.value),
  );
}

function formatStat(stat: SavedStat) {
  const amount = new Intl.NumberFormat("tr-TR", {
    style: stat.format === "currency" || stat.format === "currency2" ? "currency" : "decimal",
    currency: "TRY",
    maximumFractionDigits: 2,
  }).format(stat.value);
  return `${amount}${stat.suffix ? ` ${stat.suffix}` : ""}`;
}

function getInputEntries(slug: string | undefined, inputs: unknown) {
  const tool = slug ? getTool(slug) : undefined;
  if (!tool || !isRecord(inputs)) return [];

  return tool.fields.flatMap((field) => {
    const value = inputs[field.name];
    if (typeof value !== "number" || !Number.isFinite(value)) return [];
    return [{
      label: field.label,
      value: new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value),
      unit: field.unit,
    }];
  });
}

async function SavedCalculations() {
  const supabase = await createClient();
  if (!supabase) {
    return (
      <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
        Supabase bağlantısı yapılandırılmamış. Kayıtlı hesaplamalar için .env.example dosyasındaki bilgileri ayarla.
      </p>
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) {
    logSupabaseError("saved_calculations_authentication", authError);
    return (
      <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
        Oturum doğrulanamadı. Lütfen yeniden giriş yap.
      </p>
    );
  }
  if (!user) redirect("/giris");

  const { data, error } = await supabase
    .from("saved_calculations")
    .select("id, inputs, result, created_at, calculators(title, slug)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    logSupabaseError("saved_calculations_read", error);
    return (
      <p role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
        Kayıtlı hesaplamalar yüklenemedi. Lütfen sayfayı yenileyip tekrar dene.
      </p>
    );
  }

  const calculations: SavedCalculation[] = data ?? [];
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">{user.email}</p>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="sm">Çıkış yap</Button>
        </form>
      </div>
      {calculations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="font-semibold text-navy">Henüz kayıtlı hesaplaman yok</h2>
          <p className="mt-2 text-sm text-slate-600">
            Bir hesaplayıcıda sonuç aldıktan sonra “Hesabıma kaydet” seçeneğini kullan.
          </p>
          <Link href="/hesaplamalar" className="mt-4 inline-block font-semibold text-brand-ink underline">
            Hesaplamaları keşfet
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {calculations.map((calculation) => {
            const calculator = calculation.calculators?.[0];
            const stats = getStats(calculation.result);
            const inputs = getInputEntries(calculator?.slug, calculation.inputs);
            return (
              <li key={calculation.id} className="rounded-xl border border-border bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold text-navy">
                      {calculator?.title ?? "Hesaplama"}
                    </h2>
                  </div>
                  <time dateTime={calculation.created_at} className="text-xs text-slate-500">
                    {new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" }).format(
                      new Date(calculation.created_at),
                    )}
                  </time>
                </div>
                {stats.length > 0 ? (
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                    {stats.map((stat, index) => (
                      <div key={`${stat.label}-${index}`} className="rounded-lg bg-muted p-3">
                        <dt className="text-xs text-slate-600">{stat.label}</dt>
                        <dd className="mt-1 font-semibold text-navy">{formatStat(stat)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">Kayıtlı hesaplama sonucu</p>
                )}
                {inputs.length > 0 && (
                  <details className="mt-4 rounded-lg border border-border p-3">
                    <summary className="cursor-pointer text-sm font-medium text-navy">
                      Girilen değerleri göster
                    </summary>
                    <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                      {inputs.map((input) => (
                        <div key={input.label} className="flex justify-between gap-3 text-sm">
                          <dt className="text-slate-600">{input.label}</dt>
                          <dd className="font-medium text-navy">
                            {input.value}{input.unit ? ` ${input.unit}` : ""}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                )}
                {calculator?.slug && (
                  <Link
                    href={`/hesapla/${calculator.slug}`}
                    className="mt-3 inline-block text-sm font-semibold text-brand-ink underline"
                  >
                    Hesaplayıcıyı aç
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

export default function SavedCalculationsPage() {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-navy">Kayıtlı hesaplamalarım</h1>
      <p className="mt-2 mb-6 text-sm leading-relaxed text-slate-600">
        Yalnızca hesabına ait kayıtları görebilirsin. Hesaplamalar üyelik olmadan da çalışır.
      </p>
      <Suspense
        fallback={<div className="h-36 animate-pulse rounded-xl border border-border bg-white" aria-label="Kayıtlar yükleniyor" />}
      >
        <SavedCalculations />
      </Suspense>
    </section>
  );
}
