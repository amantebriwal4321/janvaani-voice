const DIGIT_BLOCKS: number[] = [0x0966, 0x0ce6, 0x0be6, 0x0c66];

export function foldDigits(input: string): string {
  let out = "";
  for (const ch of input) {
    const code = ch.codePointAt(0) ?? 0;
    let mapped = ch;
    for (const base of DIGIT_BLOCKS) {
      if (code >= base && code <= base + 9) {
        mapped = String(code - base);
        break;
      }
    }
    out += mapped;
  }
  return out;
}

export function clean(raw: string): string {
  return foldDigits(raw)
    .replace(/[\u200c\u200d\ufeff]/g, "")
    .replace(/हूँ/g, "हूं")
    .replace(/['’]/g, "")
    .replace(/[।!?]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function escapeRe(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function findPhrase(text: string, phrase: string): number {
  const re = new RegExp(
    `(?<![\\p{L}\\p{N}])${escapeRe(phrase)}(?![\\p{L}\\p{N}])`,
    "iu",
  );
  const match = re.exec(text);
  return match ? match.index : -1;
}

export function hasPhrase(text: string, phrase: string): boolean {
  return findPhrase(text, phrase) >= 0;
}

const NEG_WORD =
  "(?:no|not|nahi|nahin|naheen|without|bina|bin|illa|illai|ledu|ledhu|kadhu|alla|dont|never|illa)";

export function negatedBefore(text: string, at: number): boolean {
  let from = Math.max(0, at - 40);
  const comma = text.lastIndexOf(",", at - 1);
  const period = Math.max(text.lastIndexOf(".", at - 1), text.lastIndexOf(";", at - 1));
  from = Math.max(from, comma + 1, period + 1);
  const before = text.slice(from, at);
  const re = new RegExp(`(?<![\\p{L}\\p{N}])${NEG_WORD}(?![\\p{L}\\p{N}])`, "iu");
  return re.test(before);
}

export function negatedAfter(text: string, end: number): boolean {
  const after = text.slice(end, end + 14);
  return new RegExp(
    `^(?:[\\s,]+|hai|hain|is|a|an)*${NEG_WORD}(?![\\p{L}\\p{N}])`,
    "iu",
  ).test(after);
}

export function isNegatedAt(text: string, at: number, length: number): boolean {
  return negatedBefore(text, at) || negatedAfter(text, at + length);
}

export function detectScript(text: string): "hi" | "kn" | "ta" | "te" | null {
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn";
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
  if (/[\u0C00-\u0C7F]/.test(text)) return "te";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  return null;
}

export function titleCaseName(value: string): string {
  if (/[^\u0000-\u024f\s.'-]/.test(value)) return value;
  return value
    .split(/\s+/)
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(" ");
}

export function formatInr(amount: number): string {
  return `Rs ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

export function maskAadhaar(last4?: string, skipped?: boolean): string {
  if (skipped || !last4) return "Not provided";
  return `XXXX XXXX ${last4}`;
}
