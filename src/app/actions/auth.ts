"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/config";

export type AuthActionState = {
  error?: string;
  success?: string;
};

function readAuthFields(formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string") return null;

  const normalizedEmail = email.trim().toLocaleLowerCase("en-US");
  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
    password.length < 8 ||
    password.length > 128
  ) {
    return null;
  }

  return { email: normalizedEmail, password };
}

export async function signIn(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const credentials = readAuthFields(formData);
  if (!credentials) {
    return { error: "Geçerli e-posta ve en az 8 karakterli bir parola gir." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Hesap servisi yapılandırılmamış. Lütfen daha sonra tekrar dene." };
  }

  const { error } = await supabase.auth.signInWithPassword(credentials);
  if (error) {
    logSupabaseError("sign_in", error);
    return { error: "Giriş yapılamadı. E-posta ve parolanı kontrol et." };
  }

  redirect("/kaydedilenler");
}

export async function signUp(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const credentials = readAuthFields(formData);
  const displayName = formData.get("display_name");

  if (
    !credentials ||
    typeof displayName !== "string" ||
    displayName.trim().length < 2 ||
    displayName.trim().length > 80
  ) {
    return { error: "Adını, geçerli e-postanı ve en az 8 karakterli bir parola gir." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Hesap servisi yapılandırılmamış. Lütfen daha sonra tekrar dene." };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    ...credentials,
    options: {
      data: { display_name: displayName.trim() },
      emailRedirectTo: new URL("/auth/callback?next=/kaydedilenler", siteUrl).toString(),
    },
  });

  if (error) {
    logSupabaseError("sign_up", error);
    return { error: "Kayıt oluşturulamadı. Bilgilerini kontrol edip tekrar dene." };
  }

  if (data.session) redirect("/kaydedilenler");
  return { success: "Kayıt tamamlandı. Giriş bağlantısı için e-postanı kontrol et." };
}

export async function signOut() {
  const supabase = await createClient();
  if (!supabase) {
    redirect("/giris?durum=baglanti");
  }

  const { error } = await supabase.auth.signOut();
  if (error) {
    logSupabaseError("sign_out", error);
    redirect("/giris?durum=hata");
  }

  redirect("/giris?durum=cikis");
}
