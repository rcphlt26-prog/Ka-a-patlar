import { expect } from "vitest";
import type { CalcOutcome } from "../shared";

export function ok<R>(outcome: CalcOutcome<R>): R {
  if (!outcome.ok) throw new Error("Hesaplama başarısız: " + JSON.stringify(outcome.errors));
  return outcome.result;
}

export function errors<R>(outcome: CalcOutcome<R>): Record<string, string> {
  expect(outcome.ok).toBe(false);
  return outcome.ok ? {} : outcome.errors;
}
