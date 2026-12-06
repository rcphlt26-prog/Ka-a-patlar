"use client";

import type { ReactNode } from "react";
import { AdminForm } from "./admin-form";
import {
  saveArticle,
  saveCalculator,
  savePrice,
  savePriceSource,
  saveSiteSetting,
} from "@/app/yonetim/actions";

const inputClass =
  "mt-1.5 h-11 w-full rounded-lg border border-input bg-white px-3 text-sm text-navy";
const textAreaClass =
  "mt-1.5 w-full rounded-lg border border-input bg-white px-3 py-2.5 text-sm leading-relaxed text-navy";

type CategoryOption = { id: string; slug: string; title: string };

type CalculatorRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  category_id: string | null;
  status: string;
  seo_title: string;
  seo_description: string;
};

type PriceSourceRow = {
  id: string;
  name: string;
  source_type: string;
  source_url: string | null;
  region: string | null;
  is_published: boolean;
};

type PriceRow = {
  id: string;
  price_type: string;
  value: string;
  unit: string;
  city: string;
  source_id: string;
  source_name: string;
  source_url: string;
  valid_from: string;
  valid_until: string;
  verification_status: string;
  is_demo: boolean;
  is_published: boolean;
  notes: string;
};

type ArticleRow = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  body: string;
  category_id: string | null;
  seo_title: string;
  seo_description: string;
  status: string;
};

type SettingRow = {
  key: string;
  value: Record<string, unknown>;
  is_public: boolean;
};

function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-800">
        {label}
      </label>
      {children}
    </div>
  );
}

function CategorySelect({
  id,
  name = "category_id",
  value,
  categories,
}: {
  id: string;
  name?: string;
  value: string;
  categories: CategoryOption[];
}) {
  return (
    <select id={id} name={name} defaultValue={value} className={inputClass}>
      <option value="">Kategori seçilmedi</option>
      {categories.map((category) => (
        <option key={category.id} value={category.id}>
          {category.title}
        </option>
      ))}
    </select>
  );
}

function StatusSelect({
  id,
  name,
  value,
  options,
}: {
  id: string;
  name: string;
  value: string;
  options: { value: string; label: string }[];
}) {
  return (
    <select id={id} name={name} defaultValue={value} className={inputClass}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

function Checkbox({
  id,
  name,
  label,
  checked = false,
}: {
  id: string;
  name: string;
  label: string;
  checked?: boolean;
}) {
  return (
    <label htmlFor={id} className="inline-flex min-h-11 items-center gap-2 text-sm text-slate-700">
      <input id={id} name={name} type="checkbox" defaultChecked={checked} className="size-4 accent-orange-600" />
      {label}
    </label>
  );
}

export function CalculatorAdminForm({
  categories,
  calculator,
}: {
  categories: CategoryOption[];
  calculator?: CalculatorRow;
}) {
  const prefix = calculator?.id ?? "new";
  return (
    <AdminForm
      action={saveCalculator}
      submitLabel={calculator ? "Hesaplamayı kaydet" : "Hesaplama ekle"}
      className="space-y-4"
    >
      {calculator && <input type="hidden" name="id" value={calculator.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Başlık" htmlFor={`calc-title-${prefix}`}>
          <input id={`calc-title-${prefix}`} name="title" required maxLength={160} defaultValue={calculator?.title ?? ""} className={inputClass} />
        </Field>
        <Field label="Slug (URL parçası)" htmlFor={`calc-slug-${prefix}`}>
          <input id={`calc-slug-${prefix}`} name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={calculator?.slug ?? ""} className={inputClass} />
        </Field>
      </div>
      <Field label="Açıklama" htmlFor={`calc-description-${prefix}`}>
        <textarea id={`calc-description-${prefix}`} name="description" rows={3} maxLength={2000} defaultValue={calculator?.description ?? ""} className={textAreaClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kategori" htmlFor={`calc-category-${prefix}`}>
          <CategorySelect id={`calc-category-${prefix}`} value={calculator?.category_id ?? ""} categories={categories} />
        </Field>
        <Field label="Yayın durumu" htmlFor={`calc-status-${prefix}`}>
          <StatusSelect
            id={`calc-status-${prefix}`}
            name="status"
            value={calculator?.status ?? "draft"}
            options={[
              { value: "draft", label: "Taslak" },
              { value: "published", label: "Yayında" },
              { value: "archived", label: "Yayından kaldırıldı" },
            ]}
          />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="SEO başlığı" htmlFor={`calc-seo-title-${prefix}`}>
          <input id={`calc-seo-title-${prefix}`} name="seo_title" maxLength={100} defaultValue={calculator?.seo_title ?? ""} className={inputClass} />
        </Field>
        <Field label="SEO açıklaması" htmlFor={`calc-seo-description-${prefix}`}>
          <textarea id={`calc-seo-description-${prefix}`} name="seo_description" rows={2} maxLength={200} defaultValue={calculator?.seo_description ?? ""} className={textAreaClass} />
        </Field>
      </div>
      <p className="text-xs leading-relaxed text-slate-500">
        Yeni kayıt katalog içeriğini yönetir. Çalışan hesaplama formülü gerekiyorsa ayrıca hesaplama modülü eklenmelidir.
      </p>
    </AdminForm>
  );
}

export function PriceSourceAdminForm({ source }: { source?: PriceSourceRow }) {
  const prefix = source?.id ?? "new";
  return (
    <AdminForm action={savePriceSource} submitLabel={source ? "Kaynağı kaydet" : "Kaynak ekle"} className="space-y-4">
      {source && <input type="hidden" name="id" value={source.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kaynak adı" htmlFor={`source-name-${prefix}`}>
          <input id={`source-name-${prefix}`} name="name" required maxLength={160} defaultValue={source?.name ?? ""} className={inputClass} />
        </Field>
        <Field label="Kaynak türü" htmlFor={`source-type-${prefix}`}>
          <input id={`source-type-${prefix}`} name="source_type" required maxLength={40} defaultValue={source?.source_type ?? "official"} className={inputClass} />
        </Field>
        <Field label="Kaynak URL" htmlFor={`source-url-${prefix}`}>
          <input id={`source-url-${prefix}`} name="source_url" type="url" maxLength={2048} defaultValue={source?.source_url ?? ""} className={inputClass} />
        </Field>
        <Field label="Bölge" htmlFor={`source-region-${prefix}`}>
          <input id={`source-region-${prefix}`} name="region" maxLength={120} defaultValue={source?.region ?? ""} className={inputClass} />
        </Field>
      </div>
      <Checkbox id={`source-published-${prefix}`} name="is_published" label="Kaynağı herkese açık listede göster" checked={source?.is_published ?? false} />
    </AdminForm>
  );
}

export function PriceAdminForm({
  price,
  sources,
}: {
  price?: PriceRow;
  sources: PriceSourceRow[];
}) {
  const prefix = price?.id ?? "new";
  return (
    <AdminForm action={savePrice} submitLabel={price ? "Fiyatı kaydet" : "Fiyat ekle"} className="space-y-4">
      {price && <input type="hidden" name="id" value={price.id} />}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Field label="Fiyat türü" htmlFor={`price-type-${prefix}`}>
          <input id={`price-type-${prefix}`} name="price_type" required maxLength={80} defaultValue={price?.price_type ?? ""} className={inputClass} />
        </Field>
        <Field label="Değer" htmlFor={`price-value-${prefix}`}>
          <input id={`price-value-${prefix}`} name="value" type="text" inputMode="decimal" required defaultValue={price?.value ?? ""} className={inputClass} />
        </Field>
        <Field label="Birim" htmlFor={`price-unit-${prefix}`}>
          <input id={`price-unit-${prefix}`} name="unit" required maxLength={40} defaultValue={price?.unit ?? ""} className={inputClass} />
        </Field>
        <Field label="Şehir / bölge" htmlFor={`price-city-${prefix}`}>
          <input id={`price-city-${prefix}`} name="city" maxLength={120} defaultValue={price?.city ?? ""} className={inputClass} />
        </Field>
        <Field label="Kaynak kaydı" htmlFor={`price-source-id-${prefix}`}>
          <select id={`price-source-id-${prefix}`} name="source_id" defaultValue={price?.source_id ?? ""} className={inputClass}>
            <option value="">Kaynak seçilmedi</option>
            {sources.map((source) => (
              <option key={source.id} value={source.id}>{source.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Kaynak adı" htmlFor={`price-source-name-${prefix}`}>
          <input id={`price-source-name-${prefix}`} name="source_name" required maxLength={160} defaultValue={price?.source_name ?? ""} className={inputClass} />
        </Field>
        <Field label="Kaynak URL" htmlFor={`price-source-url-${prefix}`}>
          <input id={`price-source-url-${prefix}`} name="source_url" type="url" maxLength={2048} defaultValue={price?.source_url ?? ""} className={inputClass} />
        </Field>
        <Field label="Geçerlilik başlangıcı" htmlFor={`price-from-${prefix}`}>
          <input id={`price-from-${prefix}`} name="valid_from" type="date" required defaultValue={price?.valid_from ?? new Date().toISOString().slice(0, 10)} className={inputClass} />
        </Field>
        <Field label="Geçerlilik bitişi" htmlFor={`price-until-${prefix}`}>
          <input id={`price-until-${prefix}`} name="valid_until" type="date" defaultValue={price?.valid_until ?? ""} className={inputClass} />
        </Field>
        <Field label="Doğrulama" htmlFor={`price-verification-${prefix}`}>
          <StatusSelect
            id={`price-verification-${prefix}`}
            name="verification_status"
            value={price?.verification_status ?? "unverified"}
            options={[
              { value: "unverified", label: "Doğrulanmadı" },
              { value: "pending", label: "İncelemede" },
              { value: "verified", label: "Doğrulandı" },
              { value: "rejected", label: "Reddedildi" },
            ]}
          />
        </Field>
      </div>
      <Field label="Notlar" htmlFor={`price-notes-${prefix}`}>
        <textarea id={`price-notes-${prefix}`} name="notes" rows={2} maxLength={2000} defaultValue={price?.notes ?? ""} className={textAreaClass} />
      </Field>
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        <Checkbox id={`price-demo-${prefix}`} name="is_demo" label="Demo verisi olarak işaretle" checked={price?.is_demo ?? false} />
        <Checkbox id={`price-published-${prefix}`} name="is_published" label="Yayınla" checked={price?.is_published ?? false} />
      </div>
    </AdminForm>
  );
}

export function ArticleAdminForm({
  categories,
  article,
}: {
  categories: CategoryOption[];
  article?: ArticleRow;
}) {
  const prefix = article?.id ?? "new";
  return (
    <AdminForm action={saveArticle} submitLabel={article ? "Yazıyı kaydet" : "Yazı oluştur"} className="space-y-4">
      {article && <input type="hidden" name="id" value={article.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Başlık" htmlFor={`article-title-${prefix}`}>
          <input id={`article-title-${prefix}`} name="title" required maxLength={180} defaultValue={article?.title ?? ""} className={inputClass} />
        </Field>
        <Field label="Slug" htmlFor={`article-slug-${prefix}`}>
          <input id={`article-slug-${prefix}`} name="slug" required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" defaultValue={article?.slug ?? ""} className={inputClass} />
        </Field>
        <Field label="Kategori" htmlFor={`article-category-${prefix}`}>
          <CategorySelect id={`article-category-${prefix}`} value={article?.category_id ?? ""} categories={categories} />
        </Field>
        <Field label="Yayın durumu" htmlFor={`article-status-${prefix}`}>
          <StatusSelect
            id={`article-status-${prefix}`}
            name="status"
            value={article?.status ?? "draft"}
            options={[
              { value: "draft", label: "Taslak" },
              { value: "published", label: "Yayında" },
              { value: "archived", label: "Arşivlendi" },
            ]}
          />
        </Field>
      </div>
      <Field label="Özet" htmlFor={`article-summary-${prefix}`}>
        <textarea id={`article-summary-${prefix}`} name="summary" rows={2} maxLength={500} defaultValue={article?.summary ?? ""} className={textAreaClass} />
      </Field>
      <Field label="Yazı içeriği" htmlFor={`article-body-${prefix}`}>
        <textarea id={`article-body-${prefix}`} name="body" rows={8} maxLength={50000} defaultValue={article?.body ?? ""} className={textAreaClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="SEO başlığı" htmlFor={`article-seo-title-${prefix}`}>
          <input id={`article-seo-title-${prefix}`} name="seo_title" maxLength={100} defaultValue={article?.seo_title ?? ""} className={inputClass} />
        </Field>
        <Field label="SEO açıklaması" htmlFor={`article-seo-description-${prefix}`}>
          <textarea id={`article-seo-description-${prefix}`} name="seo_description" rows={2} maxLength={200} defaultValue={article?.seo_description ?? ""} className={textAreaClass} />
        </Field>
      </div>
    </AdminForm>
  );
}

export function SiteSettingAdminForm({ setting }: { setting?: SettingRow }) {
  const key = setting?.key ?? "";
  const prefix = key || "new";
  return (
    <AdminForm action={saveSiteSetting} submitLabel={setting ? "Ayarı kaydet" : "Ayar ekle"} className="space-y-4">
      <Field label="Ayar anahtarı" htmlFor={`setting-key-${prefix}`}>
        <input id={`setting-key-${prefix}`} name="key" required maxLength={100} pattern="[a-z0-9][a-z0-9._-]*" defaultValue={key} readOnly={Boolean(setting)} className={`${inputClass} read-only:bg-muted`} />
      </Field>
      <Field label="JSON değeri" htmlFor={`setting-value-${prefix}`}>
        <textarea
          id={`setting-value-${prefix}`}
          name="value"
          required
          rows={8}
          maxLength={10000}
          defaultValue={setting ? JSON.stringify(setting.value, null, 2) : "{\n  \"site_name\": \"\",\n  \"description\": \"\",\n  \"logo_url\": \"\",\n  \"contact_email\": \"\",\n  \"social\": {},\n  \"ads\": {}\n}"}
          className={`${textAreaClass} font-mono`}
        />
      </Field>
      <Checkbox id={`setting-public-${prefix}`} name="is_public" label="Bu ayar anonim ziyaretçilere okunabilir olsun" checked={setting?.is_public ?? false} />
      <p className="text-xs leading-relaxed text-slate-500">
        `site`, `contact`, `social` ve `ads` gibi anahtarlar kullan. Logo, iletişim, sosyal medya ve reklam alanlarını JSON nesnesinde sakla.
      </p>
    </AdminForm>
  );
}
