import "server-only";

import { createClient } from "./server";
import { logSupabaseError } from "./config";

export async function getAdminContext() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    logSupabaseError("admin_authentication", authError);
    return null;
  }
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    logSupabaseError("admin_authorization", error);
    return null;
  }

  if (data?.role !== "admin") return null;

  return { supabase, userId: user.id };
}

export async function isAdmin() {
  return Boolean(await getAdminContext());
}

export async function requireAdmin() {
  const context = await getAdminContext();
  if (!context) {
    throw new Error("Bu işlem için yönetici yetkisi gerekiyor.");
  }
  return context;
}
