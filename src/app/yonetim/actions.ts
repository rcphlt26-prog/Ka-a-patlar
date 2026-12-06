"use server";

import { revalidatePath } from "next/cache";
import { logSupabaseError } from "@/lib/supabase/config";
import { requireAdmin } from "@/lib/supabase/admin";
import { isIsoDate, isValidAdminSlug, isValidHttpUrl, parsePrice } from "@/lib/admin/validation";
import type { AdminActionState } from "./action-types";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ARTICLE_STATUSES = new Set(["draft", "published", "archived"]);
const CALCULATOR_STATUSES = new Set(["draft", "published", "archived"]);
const VERIFICATION_STATUSES = new Set(["unverified", "pending", "verified", "rejected"]);

function textField(formData: FormData, name: string, maxLength: number): string | null {
  const value = formData.get(name);
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length <= maxLength ? normalized : null;
}

function optionalTextField(formData: FormData, name: string, maxLength: number): string | null {
  const value = formData.get(name);
  if (value === null) return "";
  if (typeof value !== "string") return null;
  const normalized = value.trim();
  return normalized.length <= maxLength ? normalized : null;
}

function validId(id: string): boolean {
  return UUID_PATTERN.test(id);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function writeAdminLog(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  adminUserId: string,
  action: string,
  resourceTable: string,
  resourceId: string,
  details: Record<string, string>,
): Promise<boolean> {
  const { error } = await supabase.from("admin_logs").insert({
    admin_user_id: adminUserId,
    action,
    resource_table: resourceTable,
    resource_id: resourceId,
    details,
  });

  if (error) {
    logSupabaseError("admin_log_insert", error);
    return false;
  }
  return true;
}

function refreshAdminData() {
  revalidatePath("/yonetim", "layout");
  revalidatePath("/");
  revalidatePath("/hesaplamalar");
  revalidatePath("/kategori/[slug]", "page");
}

export async function saveCalculator(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { supabase, userId } = await requireAdmin();
  const id = optionalTextField(formData, "id", 36);
  const title = textField(formData, "title", 160);
  const slug = textField(formData, "slug", 120);
  const description = textField(formData, "description", 2000);
  const categoryId = optionalTextField(formData, "category_id", 36);
  const seoTitle = optionalTextField(formData, "seo_title", 100);
  const seoDescription = optionalTextField(formData, "seo_description", 200);
  const status = textField(formData, "status", 20);

  if (
    id === null ||
    (id !== "" && !validId(id)) ||
    !title ||
    !slug ||
    !isValidAdminSlug(slug) ||
    description === null ||
    categoryId === null ||
    (categoryId !== "" && !validId(categoryId)) ||
    seoTitle === null ||
    seoDescription === null ||
    !status ||
    !CALCULATOR_STATUSES.has(status)
  ) {
    return { error: "Hesaplama alanlarını kontrol edip tekrar dene." };
  }

  let metadata: Record<string, unknown> = {};
  if (id) {
    const { data: current, error: readError } = await supabase
      .from("calculators")
      .select("metadata")
      .eq("id", id)
      .maybeSingle();
    if (readError) {
      logSupabaseError("admin_calculator_read", readError);
      return { error: "Hesaplama bilgileri okunamadı." };
    }
    if (!current) return { error: "Düzenlenecek hesaplama bulunamadı." };
    if (isRecord(current.metadata)) metadata = current.metadata;
  }

  const payload = {
    title,
    slug,
    description,
    category_id: categoryId || null,
    status,
    metadata: { ...metadata, seo_title: seoTitle, seo_description: seoDescription },
  };
  const mutation = id
    ? await supabase.from("calculators").update(payload).eq("id", id).select("id").maybeSingle()
    : await supabase.from("calculators").insert(payload).select("id").single();

  if (mutation.error) {
    logSupabaseError("admin_calculator_save", mutation.error);
    return { error: "Hesaplama kaydedilemedi. Slug başka bir kayıtta kullanılıyor olabilir." };
  }
  if (!mutation.data) return { error: "Hesaplama kaydı bulunamadı." };

  const logged = await writeAdminLog(
    supabase,
    userId,
    id ? "update" : "create",
    "calculators",
    mutation.data.id,
    { status },
  );
  if (!logged) return { error: "Hesaplama kaydedildi ancak denetim kaydı oluşturulamadı." };

  refreshAdminData();
  return { success: id ? "Hesaplama güncellendi." : "Hesaplama oluşturuldu." };
}

export async function savePriceSource(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { supabase, userId } = await requireAdmin();
  const id = optionalTextField(formData, "id", 36);
  const name = textField(formData, "name", 160);
  const sourceType = textField(formData, "source_type", 40);
  const sourceUrl = optionalTextField(formData, "source_url", 2048);
  const region = optionalTextField(formData, "region", 120);
  const isPublished = formData.get("is_published") === "on";

  if (
    id === null ||
    (id !== "" && !validId(id)) ||
    !name ||
    !sourceType ||
    sourceUrl === null ||
    !isValidHttpUrl(sourceUrl) ||
    region === null
  ) {
    return { error: "Kaynak alanlarını kontrol et. Kaynak adresi HTTP veya HTTPS olmalı." };
  }

  const payload = {
    name,
    source_type: sourceType,
    source_url: sourceUrl || null,
    region: region || null,
    is_published: isPublished,
  };
  const mutation = id
    ? await supabase.from("price_sources").update(payload).eq("id", id).select("id").maybeSingle()
    : await supabase.from("price_sources").insert(payload).select("id").single();

  if (mutation.error) {
    logSupabaseError("admin_price_source_save", mutation.error);
    return { error: "Fiyat kaynağı kaydedilemedi." };
  }
  if (!mutation.data) return { error: "Düzenlenecek fiyat kaynağı bulunamadı." };

  const logged = await writeAdminLog(
    supabase,
    userId,
    id ? "update" : "create",
    "price_sources",
    mutation.data.id,
    { is_published: String(isPublished) },
  );
  if (!logged) return { error: "Kaynak kaydedildi ancak denetim kaydı oluşturulamadı." };

  refreshAdminData();
  revalidatePath("/yonetim/fiyatlar");
  return { success: id ? "Kaynak güncellendi." : "Kaynak eklendi." };
}

export async function savePrice(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { supabase, userId } = await requireAdmin();
  const id = optionalTextField(formData, "id", 36);
  const priceType = textField(formData, "price_type", 80);
  const rawValue = textField(formData, "value", 40);
  const unit = textField(formData, "unit", 40);
  const city = optionalTextField(formData, "city", 120);
  const sourceId = optionalTextField(formData, "source_id", 36);
  const sourceName = textField(formData, "source_name", 160);
  const sourceUrl = optionalTextField(formData, "source_url", 2048);
  const validFrom = textField(formData, "valid_from", 10);
  const validUntil = optionalTextField(formData, "valid_until", 10);
  const verificationStatus = textField(formData, "verification_status", 20);
  const notes = optionalTextField(formData, "notes", 2000);
  const value = rawValue === null ? null : parsePrice(rawValue);

  if (
    id === null ||
    (id !== "" && !validId(id)) ||
    !priceType ||
    value === null ||
    !unit ||
    city === null ||
    sourceId === null ||
    (sourceId !== "" && !validId(sourceId)) ||
    !sourceName ||
    sourceUrl === null ||
    !isValidHttpUrl(sourceUrl) ||
    !validFrom ||
    !isIsoDate(validFrom) ||
    validUntil === null ||
    (validUntil !== "" && !isIsoDate(validUntil)) ||
    (validUntil !== "" && validUntil < validFrom) ||
    !verificationStatus ||
    !VERIFICATION_STATUSES.has(verificationStatus) ||
    notes === null
  ) {
    return { error: "Fiyat alanlarını kontrol et. Değer, kaynak ve geçerlilik tarihleri geçerli olmalı." };
  }

  const payload = {
    price_type: priceType,
    value,
    unit,
    city: city || null,
    source_id: sourceId || null,
    source_name: sourceName,
    source_url: sourceUrl || null,
    valid_from: validFrom,
    valid_until: validUntil || null,
    verification_status: verificationStatus,
    is_demo: formData.get("is_demo") === "on",
    is_published: formData.get("is_published") === "on",
    notes: notes || null,
  };
  const mutation = id
    ? await supabase.from("price_data").update(payload).eq("id", id).select("id").maybeSingle()
    : await supabase.from("price_data").insert(payload).select("id").single();

  if (mutation.error) {
    logSupabaseError("admin_price_save", mutation.error);
    return { error: "Fiyat kaydedilemedi. Kaynağı ve geçerlilik tarihlerini kontrol et." };
  }
  if (!mutation.data) return { error: "Düzenlenecek fiyat kaydı bulunamadı." };

  const logged = await writeAdminLog(
    supabase,
    userId,
    id ? "update" : "create",
    "price_data",
    mutation.data.id,
    { verification_status: verificationStatus, is_demo: String(payload.is_demo) },
  );
  if (!logged) return { error: "Fiyat kaydedildi ancak denetim kaydı oluşturulamadı." };

  refreshAdminData();
  revalidatePath("/yonetim/fiyatlar");
  return { success: id ? "Fiyat güncellendi ve geçmişe kaydedildi." : "Fiyat eklendi." };
}

export async function saveArticle(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { supabase, userId } = await requireAdmin();
  const id = optionalTextField(formData, "id", 36);
  const title = textField(formData, "title", 180);
  const slug = textField(formData, "slug", 120);
  const summary = textField(formData, "summary", 500);
  const body = textField(formData, "body", 50000);
  const categoryId = optionalTextField(formData, "category_id", 36);
  const seoTitle = optionalTextField(formData, "seo_title", 100);
  const seoDescription = optionalTextField(formData, "seo_description", 200);
  const status = textField(formData, "status", 20);

  if (
    id === null ||
    (id !== "" && !validId(id)) ||
    !title ||
    !slug ||
    !isValidAdminSlug(slug) ||
    summary === null ||
    body === null ||
    categoryId === null ||
    (categoryId !== "" && !validId(categoryId)) ||
    seoTitle === null ||
    seoDescription === null ||
    !status ||
    !ARTICLE_STATUSES.has(status)
  ) {
    return { error: "Yazı alanlarını kontrol et. Başlık, slug ve durum zorunludur." };
  }

  let publishedAt: string | null = null;
  if (status === "published") {
    publishedAt = new Date().toISOString();
    if (id) {
      const { data: current, error: readError } = await supabase
        .from("articles")
        .select("published_at")
        .eq("id", id)
        .maybeSingle();
      if (readError) {
        logSupabaseError("admin_article_read", readError);
        return { error: "Yazı bilgileri okunamadı." };
      }
      if (!current) return { error: "Düzenlenecek yazı bulunamadı." };
      publishedAt = current.published_at ?? publishedAt;
    }
  }

  const payload = {
    title,
    slug,
    summary,
    body,
    category_id: categoryId || null,
    seo_title: seoTitle,
    seo_description: seoDescription,
    status,
    published_at: publishedAt,
  };
  const mutation = id
    ? await supabase.from("articles").update(payload).eq("id", id).select("id").maybeSingle()
    : await supabase.from("articles").insert(payload).select("id").single();

  if (mutation.error) {
    logSupabaseError("admin_article_save", mutation.error);
    return { error: "Yazı kaydedilemedi. Slug başka bir yazıda kullanılıyor olabilir." };
  }
  if (!mutation.data) return { error: "Düzenlenecek yazı bulunamadı." };

  const logged = await writeAdminLog(
    supabase,
    userId,
    id ? "update" : "create",
    "articles",
    mutation.data.id,
    { status },
  );
  if (!logged) return { error: "Yazı kaydedildi ancak denetim kaydı oluşturulamadı." };

  refreshAdminData();
  revalidatePath("/yonetim/yazilar");
  return { success: id ? "Yazı güncellendi." : "Yazı oluşturuldu." };
}

export async function saveSiteSetting(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const { supabase, userId } = await requireAdmin();
  const key = textField(formData, "key", 100);
  const rawValue = textField(formData, "value", 10000);
  if (!key || !/^[a-z0-9][a-z0-9._-]*$/.test(key) || rawValue === null) {
    return { error: "Ayar anahtarı ve JSON alanını kontrol et." };
  }

  let value: unknown;
  try {
    value = JSON.parse(rawValue);
  } catch {
    return { error: "Ayar değeri geçerli JSON değil." };
  }
  if (!isRecord(value)) return { error: "Ayar değeri bir JSON nesnesi olmalı." };

  const isPublic = formData.get("is_public") === "on";
  const { error } = await supabase.from("site_settings").upsert(
    { key, value, is_public: isPublic },
    { onConflict: "key" },
  );
  if (error) {
    logSupabaseError("admin_site_setting_save", error);
    return { error: "Site ayarı kaydedilemedi." };
  }

  const logged = await writeAdminLog(
    supabase,
    userId,
    "upsert",
    "site_settings",
    key,
    { is_public: String(isPublic) },
  );
  if (!logged) return { error: "Ayar kaydedildi ancak denetim kaydı oluşturulamadı." };

  refreshAdminData();
  revalidatePath("/yonetim/ayarlar");
  return { success: "Site ayarı kaydedildi." };
}
