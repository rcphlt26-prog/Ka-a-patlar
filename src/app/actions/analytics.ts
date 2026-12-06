"use server";

import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/config";

const PRIVATE_PATHS = ["/yonetim", "/giris", "/kayit", "/kaydedilenler", "/auth"];

function isTrackablePath(path: unknown): path is string {
  return (
    typeof path === "string" &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    path.length <= 512 &&
    !/[\u0000-\u001f]/.test(path) &&
    !PRIVATE_PATHS.some((privatePath) => path === privatePath || path.startsWith(`${privatePath}/`))
  );
}

export async function recordPageView(path: string): Promise<void> {
  if (!isTrackablePath(path)) {
    console.warn("[analytics] Rejected page view", { reason: "invalid_or_private_path" });
    return;
  }

  const supabase = await createClient();
  if (!supabase) {
    logSupabaseError("page_view_configuration", {});
    return;
  }

  const { error } = await supabase.from("page_views").insert({ path });
  if (error) logSupabaseError("record_page_view", error);
}

export async function recordCalculatorUsage(slug: string): Promise<void> {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120) {
    console.warn("[analytics] Rejected calculator usage", { reason: "invalid_slug" });
    return;
  }

  const supabase = await createClient();
  if (!supabase) {
    logSupabaseError("calculator_usage_configuration", {});
    return;
  }

  const { data: calculator, error: lookupError } = await supabase
    .from("calculators")
    .select("id")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (lookupError) {
    logSupabaseError("calculator_usage_lookup", lookupError);
    return;
  }
  if (!calculator) {
    console.warn("[analytics] Published calculator not found", { slug });
    return;
  }

  const { error } = await supabase
    .from("calculator_usage")
    .insert({ calculator_id: calculator.id, inputs: {} });

  if (error) logSupabaseError("record_calculator_usage", error);
}
