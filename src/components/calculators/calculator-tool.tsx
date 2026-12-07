"use client";

import { useSearchParams } from "next/navigation";
import { startTransition, useRef, useState } from "react";
import { AlertCircle, Calculator, Check, Link2, MessageCircle, Printer, RotateCcw, Share2 } from "lucide-react";
import { recordCalculatorUsage } from "@/app/actions/analytics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTool } from "@/lib/calculators/registry";
import {
  type BaseResult,
  type CalcInput,
  type FieldErrors,
  type FieldSpec,
  parseNumber,
} from "@/lib/calculators/shared";
import { cn } from "@/lib/utils";
import { SaveCalculationButton } from "./save-calculation-button";
import { ResultsView } from "./results-view";

type Values = Record<string, string>;

const defaultValues = (fields: FieldSpec[]): Values =>
  Object.fromEntries(fields.map((f) => [f.name, String(f.default)]));

const capitalize = (s: string) => s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);

function parseValues(fields: FieldSpec[], values: Values): { input: CalcInput; errors: FieldErrors } {
  const input: CalcInput = {};
  const errors: FieldErrors = {};
  for (const f of fields) {
    const raw = values[f.name] ?? "";
    const n = parseNumber(raw);
    input[f.name] = n;
    if (raw.trim() === "") continue;
    if (raw.trim().startsWith("-")) {
      errors[f.name] = `${capitalize(f.label)} negatif olamaz.`;
    } else if (Number.isNaN(n)) {
      errors[f.name] = `${capitalize(f.label)} için geçerli bir sayı yaz (örn. 1500 veya 12,5).`;
    }
  }
  return { input, errors };
}

function groupFields(fields: FieldSpec[]) {
  const groups: { title: string; fields: FieldSpec[] }[] = [];
  for (const f of fields) {
    const last = groups[groups.length - 1];
    if (last && last.title === f.group) last.fields.push(f);
    else groups.push({ title: f.group, fields: [f] });
  }
  return groups;
}

function buildShareParams(fields: FieldSpec[], values: Values): URLSearchParams {
  const p = new URLSearchParams();
  for (const f of fields) {
    const n = parseNumber(values[f.name] ?? "");
    if (!Number.isNaN(n)) p.set(f.name, String(n));
  }
  return p;
}

export function CalculatorTool({ slug, title }: { slug: string; title: string }) {
  const tool = getTool(slug);
  const searchParams = useSearchParams();

  // İlk durum: paylaşım bağlantısında değerler varsa forma yazılır ve sonuç hemen hesaplanır.
  const [initial] = useState(() => {
    if (!tool) return null;
    const values = defaultValues(tool.fields);
    let fromUrl = false;
    for (const f of tool.fields) {
      const v = searchParams.get(f.name);
      if (v !== null) {
        values[f.name] = v;
        fromUrl = true;
      }
    }
    if (!fromUrl) return { values, result: null as BaseResult | null, snapshot: "" };
    const { input, errors } = parseValues(tool.fields, values);
    if (Object.keys(errors).length > 0) return { values, result: null, snapshot: "" };
    const out = tool.calculate(input);
    return {
      values,
      result: out.ok ? out.result : null,
      snapshot: out.ok ? JSON.stringify(values) : "",
    };
  });

  const [values, setValues] = useState<Values>(initial?.values ?? {});
  const [result, setResult] = useState<BaseResult | null>(initial?.result ?? null);
  const [snapshot, setSnapshot] = useState(initial?.snapshot ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [shareStatus, setShareStatus] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  if (!tool) return null;

  const hasDemo = tool.fields.some((f) => f.demo);
  const stale = result !== null && snapshot !== JSON.stringify(values);
  const errorCount = Object.keys(errors).length;

  function scrollToResults() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!tool) return;
    const { input, errors: parseErrors } = parseValues(tool.fields, values);
    const out = tool.calculate(input);
    const merged: FieldErrors = { ...(out.ok ? {} : out.errors), ...parseErrors };

    if (Object.keys(merged).length > 0 || !out.ok) {
      setErrors(merged);
      setShareStatus("");
      const first = tool.fields.find((f) => merged[f.name]);
      if (first) document.getElementById(`f-${first.name}`)?.focus();
      return;
    }

    setErrors({});
    setResult(out.result);
    setSnapshot(JSON.stringify(values));
    setShareStatus("");
    setShareUrl("");
    startTransition(async () => {
      try {
        await recordCalculatorUsage(slug);
      } catch {
        console.error("[analytics] Calculator usage request failed");
      }
    });
    const params = buildShareParams(tool.fields, values);
    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
    // Mobilde sonuç formun altında kalır; kullanıcıyı oraya götür.
    requestAnimationFrame(() => {
      if (window.matchMedia("(max-width: 1023px)").matches) scrollToResults();
    });
  }

  function handleReset() {
    if (!tool) return;
    setValues(defaultValues(tool.fields));
    setErrors({});
    setResult(null);
    setSnapshot("");
    setShareStatus("");
    setShareUrl("");
    window.history.replaceState(null, "", window.location.pathname);
  }

  async function handleShare() {
    if (!tool || !result) return;
    const params = buildShareParams(tool.fields, JSON.parse(snapshot) as Values);
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    const headline = result.stats[0];
    const text = headline ? `${title}: ${headline.label} hesaplandı.` : title;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        setShareStatus("Paylaşım menüsü açıldı.");
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareUrl("");
      setShareStatus("Bağlantı kopyalandı. Bağlantıyı açan kişi aynı değerleri ve sonucu görür.");
    } catch {
      setShareUrl(url);
      setShareStatus("Bağlantıyı otomatik kopyalayamadık. Aşağıdaki bağlantıyı elle kopyalayabilirsin.");
    }
  }

  async function handleCopy() {
    if (!tool || !result) return;
    const params = buildShareParams(tool.fields, JSON.parse(snapshot) as Values);
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus("Bağlantı kopyalandı.");
    } catch {
      setShareUrl(url);
      setShareStatus("Bağlantıyı elle kopyalayabilirsin.");
    }
  }

  function handleWhatsApp() {
    if (!tool || !result) return;
    const params = buildShareParams(tool.fields, JSON.parse(snapshot) as Values);
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    const text = `${title} sonucunu incele: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  function setValue(name: string, v: string) {
    setValues((prev) => ({ ...prev, [name]: v }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
      <form onSubmit={handleSubmit} noValidate className="min-w-0 rounded-xl border border-border bg-white p-5 sm:p-6">
        {hasDemo && (
          <p className="mb-5 flex gap-2.5 rounded-lg bg-accent p-3 text-sm text-slate-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden />
            <span>
              <strong>Demo değerler:</strong> “Demo değer” etiketli alanlardaki rakamlar kaynaksız örnektir,
              güncel ya da resmi fiyat değildir. Kendi fiyatlarınla değiştir.
            </span>
          </p>
        )}

        {errorCount > 0 && (
          <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <p className="font-semibold">Hesaplamak için {errorCount} alanı düzeltmelisin:</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5">
              {tool.fields.filter((f) => errors[f.name]).map((f) => (
                <li key={f.name}>{errors[f.name]}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="space-y-7">
          {groupFields(tool.fields).map((g) => (
            <fieldset key={g.title} className="min-w-0">
              <legend className="mb-3 text-base font-semibold text-navy">{g.title}</legend>
              <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
                {g.fields.map((f) => {
                  const id = `f-${f.name}`;
                  const err = errors[f.name];
                  const raw = values[f.name] ?? "";
                  const isDemoValue = f.demo && raw === String(f.default);
                  const describedBy = [f.hint ? `${id}-hint` : "", err ? `${id}-err` : ""].filter(Boolean).join(" ");
                  return (
                    <div key={f.name} className="flex min-w-0 flex-col justify-end">
                      <label htmlFor={id} className="mb-1.5 text-sm font-medium text-slate-800">
                        {capitalize(f.label)}
                        {f.optional && <span className="font-normal text-slate-500"> (isteğe bağlı)</span>}
                      </label>
                      <div className="flex">
                        <input
                          id={id}
                          name={f.name}
                          type="text"
                          inputMode={f.integer ? "numeric" : "decimal"}
                          autoComplete="off"
                          value={raw}
                          onChange={(e) => setValue(f.name, e.target.value)}
                          aria-invalid={err ? true : undefined}
                          aria-describedby={describedBy || undefined}
                          className={cn(
                            "h-12 min-w-0 flex-1 rounded-l-lg border bg-white px-3 text-base text-navy tabular-nums",
                            f.unit ? "" : "rounded-r-lg",
                            err ? "border-red-500" : "border-input",
                          )}
                        />
                        {f.unit && (
                          <span
                            className={cn(
                              "flex items-center rounded-r-lg border border-l-0 bg-muted px-3 text-sm whitespace-nowrap text-slate-700",
                              err ? "border-red-500" : "border-input",
                            )}
                          >
                            {f.unit}
                          </span>
                        )}
                      </div>
                      {f.demo && (
                        <span className="mt-1.5">
                          <Badge variant={isDemoValue ? "default" : "muted"}>
                            {isDemoValue ? "Demo değer" : "Senin değerin"}
                          </Badge>
                        </span>
                      )}
                      {f.hint && (
                        <p id={`${id}-hint`} className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {f.hint}
                        </p>
                      )}
                      {err && (
                        <p id={`${id}-err`} className="mt-1.5 text-xs font-medium text-red-700">
                          {err}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button type="submit" size="lg" className="sm:flex-1">
            <Calculator aria-hidden />
            {result ? "Yeniden hesapla" : "Hesapla"}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={handleReset}>
            <RotateCcw aria-hidden />
            Sıfırla
          </Button>
        </div>
      </form>

      <div ref={resultRef} className="min-w-0 scroll-mt-20 space-y-4" aria-live="polite">
        {result ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-navy">Sonuç</h2>
              <div data-no-print className="flex flex-wrap items-center gap-2">
                {!stale && <SaveCalculationButton slug={slug} inputs={snapshot} />}
                <Button type="button" variant="outline" size="sm" onClick={handleShare}>
                  {shareStatus.startsWith("Bağlantı kopyalandı") ? <Check aria-hidden /> : <Share2 aria-hidden />}
                  Sonucu paylaş
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
                  <Link2 aria-hidden />
                  Bağlantıyı kopyala
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={handleWhatsApp}>
                  <MessageCircle aria-hidden />
                  WhatsApp
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                  <Printer aria-hidden />
                  PDF indir
                </Button>
              </div>
            </div>

            {stale && (
              <p className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900">
                Girdileri değiştirdin. Aşağıdaki sonuç eski değerlere ait; güncellemek için “Yeniden hesapla”ya bas.
              </p>
            )}
            {shareStatus && <p className="text-sm text-slate-700">{shareStatus}</p>}
            {shareUrl && (
              <div className="flex items-center gap-2">
                <Link2 className="size-4 shrink-0 text-slate-500" aria-hidden />
                <input
                  readOnly
                  value={shareUrl}
                  aria-label="Paylaşım bağlantısı"
                  onFocus={(e) => e.currentTarget.select()}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-white px-3 text-sm"
                />
              </div>
            )}

            <div className={cn(stale && "opacity-60")}>
              <ResultsView result={result} />
            </div>
          </>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <Calculator className="mx-auto size-8 text-slate-400" aria-hidden />
            <h2 className="mt-3 font-semibold text-navy">Sonuç burada görünecek</h2>
            <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-slate-600">
              Formu doldurup “Hesapla”ya bas. Sayfa yenilenmez; değerleri değiştirip istediğin kadar yeniden hesaplayabilirsin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
