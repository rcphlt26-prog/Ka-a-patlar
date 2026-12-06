import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/config";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next");
  const destination =
    next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\")
      ? next
      : "/kaydedilenler";

  if (!code) {
    return NextResponse.redirect(new URL("/giris?durum=dogrulama", url.origin));
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.redirect(new URL("/giris?durum=baglanti", url.origin));
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    logSupabaseError("auth_callback", error);
    return NextResponse.redirect(new URL("/giris?durum=dogrulama", url.origin));
  }

  return NextResponse.redirect(new URL(destination, url.origin));
}
