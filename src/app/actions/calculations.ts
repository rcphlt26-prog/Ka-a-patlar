"use server";

import { revalidatePath } from "next/cache";
import { getTool } from "@/lib/calculators/registry";
import { normalizeInput, parseNumber, type CalcInput } from "@/lib/calculators/shared";
import { createClient } from "@/lib/supabase/server";
import { logSupabaseError } from "@/lib/supabase/config";

export type SaveCalculationState = {
  error?: string;
  success?: string;
  requiresLogin?: boolean;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function saveCalculation(
  _previousState: SaveCalculationState,
  formData: FormData,
): Promise<SaveCalculationState> {
  const slug = formData.get("slug");
  const serializedInputs = formData.get("inputs");

  if (typeof slug !== "string" || typeof serializedInputs !== "string") {
    return { error: "Hesaplama bilgileri geçersiz." };
  }

  const tool = getTool(slug);
  if (!tool) return { error: "Bu hesaplama aracı bulunamadı." };

  let submittedInputs: unknown;
  try {
    submittedInputs = JSON.parse(serializedInputs);
  } catch {
    return { error: "Hesaplama bilgileri okunamadı. Lütfen yeniden hesapla." };
  }
  if (!isRecord(submittedInputs)) {
    return { error: "Hesaplama bilgileri geçersiz." };
  }

  const input: CalcInput = {};
  for (const field of tool.fields) {
    const raw = submittedInputs[field.name];
    if (typeof raw !== "string") {
      return { error: "Hesaplama bilgileri geçersiz. Lütfen yeniden hesapla." };
    }
    input[field.name] = raw.trim() === "" ? Number.NaN : parseNumber(raw);
  }

  const outcome = tool.calculate(input);
  if (!outcome.ok) {
    return { error: "Hesaplama bilgileri artık geçerli değil. Lütfen yeniden hesapla." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Kayıt servisi şu anda kullanılamıyor. Lütfen daha sonra tekrar dene." };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) {
    logSupabaseError("save_calculation_authentication", authError);
    return { error: "Oturum doğrulanamadı. Lütfen yeniden giriş yap." };
  }
  if (!user) {
    return { error: "Hesaplamanı kaydetmek için giriş yap.", requiresLogin: true };
  }

  const { data: calculator, error: calculatorError } = await supabase
    .from("calculators")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();

  if (calculatorError) {
    logSupabaseError("save_calculation_lookup", calculatorError);
    return { error: "Hesaplama kaydedilemedi. Lütfen daha sonra tekrar dene." };
  }
  if (!calculator) {
    return { error: "Hesaplama kataloğu henüz hazır değil. Lütfen daha sonra tekrar dene." };
  }

  const { error } = await supabase.from("saved_calculations").insert({
    user_id: user.id,
    calculator_id: calculator.id,
    inputs: normalizeInput(input, tool.fields),
    result: outcome.result,
  });

  if (error) {
    logSupabaseError("save_calculation_insert", error);
    return { error: "Hesaplama kaydedilemedi. Lütfen daha sonra tekrar dene." };
  }

  revalidatePath("/kaydedilenler");
  return { success: "Hesaplama hesabına kaydedildi." };
}
