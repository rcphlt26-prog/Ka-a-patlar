import "server-only";

import { createClient } from "./server";
import { logSupabaseError } from "./config";

export async function isAdmin() {
  const supabase = await createClient();
  if (!supabase) return false;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    logSupabaseError("admin_authentication", authError);
    return false;
  }
  if (!user) return false;

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    logSupabaseError("admin_authorization", error);
    return false;
  }

  return data?.role === "admin";
}

export async function requireAdmin() {
  if (!(await isAdmin())) {
    throw new Error("Bu işlem için yönetici yetkisi gerekiyor.");
  }
}
