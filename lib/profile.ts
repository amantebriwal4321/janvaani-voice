import { matchPlace } from "./places";
import { titleCaseName } from "./text";
import type { Category, FieldId, Gender, Profile } from "./types";

const GENDERS = new Set<Gender>(["female", "male", "other"]);
const CATEGORIES = new Set<Category>(["SC", "ST", "OBC", "GEN"]);

export function applyInferences(input: Partial<Profile>): Profile {
  const profile: Profile = { ...input };
  if (profile.isWidow && !profile.gender) profile.gender = "female";
  if (profile.isWidow && profile.isWomanHead === undefined) profile.isWomanHead = true;
  if (profile.landAcres !== undefined && profile.landAcres > 0) profile.isFarmer = true;
  if (
    profile.isBpl === undefined &&
    profile.annualIncome !== undefined &&
    profile.annualIncome <= 100000
  ) {
    profile.isBpl = true;
  }
  return profile;
}

export function nextMissing(profile: Profile): FieldId | null {
  if (!profile.name) return "name";
  if (profile.age === undefined) return "age";
  if (!profile.gender) return "gender";
  if (!profile.state) return "state";
  if (!profile.district) return "district";
  if (profile.annualIncome === undefined) return "annualIncome";
  if (!profile.occupation) return "occupation";
  if (profile.gender === "female" && (profile.age ?? 0) >= 18 && profile.isWidow === undefined) {
    return "isWidow";
  }
  if (profile.isDisabled === undefined) return "isDisabled";
  if (profile.isFarmer && profile.landAcres === undefined) return "landAcres";
  const poor = isPoor(profile);
  if (poor && profile.hasHouse === undefined) return "hasHouse";
  if (profile.gender === "female" && poor && profile.hasLpg === undefined) return "hasLpg";
  if (profile.isStudent && !profile.category) return "category";
  if (
    profile.state === "Karnataka" &&
    profile.gender === "female" &&
    !profile.isWidow &&
    profile.isWomanHead === undefined
  ) {
    return "isWomanHead";
  }
  if (!profile.aadhaarLast4 && !profile.aadhaarSkipped) return "aadhaarLast4";
  return null;
}

export function isPoor(profile: Profile): boolean {
  if (profile.isBpl === true) return true;
  if (profile.isBpl === false) return false;
  return profile.annualIncome !== undefined && profile.annualIncome <= 100000;
}

export function mergeProfiles(local: Partial<Profile>, extra: Partial<Profile> | null): Partial<Profile> {
  if (!extra) return { ...local };
  const merged: Partial<Profile> = { ...local };
  for (const key of Object.keys(extra) as (keyof Profile)[]) {
    const value = extra[key];
    if (value !== undefined && value !== "") {
      merged[key] = value as never;
    }
  }
  return merged;
}

function text(value: unknown, max = 60): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().replace(/\s+/g, " ");
  if (!trimmed || trimmed.length > max) return undefined;
  return trimmed;
}

function bool(value: unknown): boolean | undefined {
  if (typeof value === "boolean") return value;
  return undefined;
}

export function sanitizeModelProfile(input: unknown): Partial<Profile> | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  const out: Partial<Profile> = {};

  const name = text(raw.name, 80);
  if (name && name.split(/\s+/).length <= 4) out.name = titleCaseName(name);

  if (typeof raw.age === "number" && raw.age >= 1 && raw.age <= 120) out.age = Math.round(raw.age);
  if (typeof raw.gender === "string" && GENDERS.has(raw.gender as Gender)) out.gender = raw.gender as Gender;

  const stateText = text(raw.state, 40);
  if (stateText) out.state = matchPlace(stateText).state ?? titleCaseName(stateText);
  const districtText = text(raw.district, 40);
  if (districtText) {
    const place = matchPlace(`${districtText} ${out.state ?? ""}`);
    out.district = place.district ?? titleCaseName(districtText);
    if (!out.state && place.state) out.state = place.state;
  }

  if (typeof raw.annualIncome === "number" && raw.annualIncome >= 0 && raw.annualIncome <= 50000000) {
    out.annualIncome = Math.round(raw.annualIncome);
  }
  const occupation = text(raw.occupation, 40);
  if (occupation) out.occupation = titleCaseName(occupation);

  const widow = bool(raw.isWidow);
  const disabled = bool(raw.isDisabled);
  const farmer = bool(raw.isFarmer);
  const vendor = bool(raw.isStreetVendor);
  const student = bool(raw.isStudent);
  const house = bool(raw.hasHouse);
  const lpg = bool(raw.hasLpg);
  const bpl = bool(raw.isBpl);
  const head = bool(raw.isWomanHead);
  if (widow !== undefined) out.isWidow = widow;
  if (disabled !== undefined) out.isDisabled = disabled;
  if (farmer !== undefined) out.isFarmer = farmer;
  if (vendor !== undefined) out.isStreetVendor = vendor;
  if (student !== undefined) out.isStudent = student;
  if (house !== undefined) out.hasHouse = house;
  if (lpg !== undefined) out.hasLpg = lpg;
  if (bpl !== undefined) out.isBpl = bpl;
  if (head !== undefined) out.isWomanHead = head;

  if (typeof raw.disabilityPercent === "number" && raw.disabilityPercent >= 0 && raw.disabilityPercent <= 100) {
    out.disabilityPercent = Math.round(raw.disabilityPercent);
  }
  if (typeof raw.landAcres === "number" && raw.landAcres >= 0 && raw.landAcres <= 500) {
    out.landAcres = Math.round(raw.landAcres * 100) / 100;
  }
  if (typeof raw.category === "string" && CATEGORIES.has(raw.category as Category)) {
    out.category = raw.category as Category;
  }

  const last4 = text(raw.aadhaarLast4, 4);
  if (last4 && /^\d{4}$/.test(last4)) out.aadhaarLast4 = last4;
  const full = text(raw.aadhaar, 12);
  if (!out.aadhaarLast4 && full && /^\d{12}$/.test(full)) out.aadhaarLast4 = full.slice(-4);

  return out;
}
