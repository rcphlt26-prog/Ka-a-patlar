export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function logSupabaseError(
  operation: string,
  error: { code?: string; status?: number },
) {
  console.error("[supabase] Request failed", {
    operation,
    code: error.code ?? "unknown",
    status: error.status ?? null,
  });
}
