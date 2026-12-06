"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import type { AdminActionState } from "@/app/yonetim/action-types";

type AdminAction = (
  previousState: AdminActionState,
  formData: FormData,
) => Promise<AdminActionState>;

export function AdminForm({
  action,
  children,
  submitLabel,
  className = "",
}: {
  action: AdminAction;
  children: React.ReactNode;
  submitLabel: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className={className}>
      {children}
      {state.error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="mt-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-900">
          {state.success}
        </p>
      )}
      <div className="mt-5">
        <Button type="submit" disabled={pending}>
          {pending ? "Kaydediliyor..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
