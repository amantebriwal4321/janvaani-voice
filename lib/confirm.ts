import { extractProfile, isNoUtterance, isYesUtterance } from "./parser";
import type { Profile } from "./types";

export type ConfirmRead = {
  accept: boolean;
  correction: boolean;
  patch: Partial<Profile>;
};

function hasFact(patch: Partial<Profile>): boolean {
  return Object.values(patch).some((value) => value !== undefined && value !== "");
}

export function interpretConfirm(raw: string): ConfirmRead {
  const patch = extractProfile(raw);
  const facts = hasFact(patch);
  if (isYesUtterance(raw) && !facts) {
    return { accept: true, correction: false, patch: {} };
  }
  if (facts) return { accept: false, correction: true, patch };
  if (isNoUtterance(raw)) return { accept: false, correction: true, patch: {} };
  return { accept: false, correction: false, patch: {} };
}
