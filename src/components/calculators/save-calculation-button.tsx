"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BookmarkCheck } from "lucide-react";
import { saveCalculation, type SaveCalculationState } from "@/app/actions/calculations";
import { Button } from "@/components/ui/button";

const initialState: SaveCalculationState = {};

export function SaveCalculationButton({
  slug,
  inputs,
}: {
  slug: string;
  inputs: string;
}) {
  const [state, formAction, pending] = useActionState(saveCalculation, initialState);

  return (
    <div className="space-y-2">
      <form action={formAction}>
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="inputs" value={inputs} />
        <Button type="submit" variant="outline" size="sm" disabled={pending}>
          <BookmarkCheck aria-hidden />
          {pending ? "Kaydediliyor..." : "Hesabıma kaydet"}
        </Button>
      </form>
      {state.error && (
        <p role="alert" className="text-sm text-slate-700">
          {state.error}
          {state.requiresLogin && (
            <>
              {" "}
              <Link href="/giris" className="font-semibold text-brand-ink underline">
                Giriş yap
              </Link>
              {" veya "}
              <Link href="/kayit" className="font-semibold text-brand-ink underline">
                hesap oluştur
              </Link>
              .
            </>
          )}
        </p>
      )}
      {state.success && <p role="status" className="text-sm text-green-800">{state.success}</p>}
    </div>
  );
}
