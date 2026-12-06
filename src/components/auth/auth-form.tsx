"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, type AuthActionState } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

const initialState: AuthActionState = {};

export function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const action = mode === "signin" ? signIn : signUp;
  const [state, formAction, pending] = useActionState(action, initialState);
  const isSignup = mode === "signup";

  return (
    <form action={formAction} className="space-y-5">
      {isSignup && (
        <div>
          <label htmlFor="display_name" className="mb-1.5 block text-sm font-medium text-slate-800">
            Adın
          </label>
          <input
            id="display_name"
            name="display_name"
            type="text"
            autoComplete="name"
            minLength={2}
            maxLength={80}
            required
            className="h-12 w-full rounded-lg border border-input bg-white px-3 text-base text-navy"
          />
        </div>
      )}
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-800">
          E-posta
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          className="h-12 w-full rounded-lg border border-input bg-white px-3 text-base text-navy"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-800">
          Parola
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          minLength={8}
          maxLength={128}
          required
          className="h-12 w-full rounded-lg border border-input bg-white px-3 text-base text-navy"
        />
      </div>

      {state.error && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-900">
          {state.success}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "Lütfen bekle..." : isSignup ? "Hesap oluştur" : "Giriş yap"}
      </Button>

      <p className="text-center text-sm text-slate-600">
        {isSignup ? "Zaten hesabın var mı? " : "Henüz hesabın yok mu? "}
        <Link href={isSignup ? "/giris" : "/kayit"} className="font-semibold text-brand-ink underline">
          {isSignup ? "Giriş yap" : "Ücretsiz hesap oluştur"}
        </Link>
      </p>
    </form>
  );
}
