import type { Profile } from "./types";

export function makeReference(profile: Profile, now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const raw = `${profile.name ?? ""}|${profile.aadhaarLast4 ?? ""}|${profile.district ?? ""}|${year}${month}${day}`;
  let hash = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(4, "0").slice(-4);
  return `JV${year}${month}${day}${code}`;
}
