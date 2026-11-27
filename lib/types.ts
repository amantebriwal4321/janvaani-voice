export const LANGS = ["en", "hi", "kn", "ta", "te"] as const;
export type Lang = (typeof LANGS)[number];

export type Gender = "female" | "male" | "other";
export type Category = "SC" | "ST" | "OBC" | "GEN";

export type Profile = {
  name?: string;
  age?: number;
  gender?: Gender;
  state?: string;
  district?: string;
  annualIncome?: number;
  occupation?: string;
  isWidow?: boolean;
  isDisabled?: boolean;
  disabilityPercent?: number;
  isFarmer?: boolean;
  landAcres?: number;
  isStreetVendor?: boolean;
  isStudent?: boolean;
  category?: Category;
  hasHouse?: boolean;
  hasLpg?: boolean;
  isBpl?: boolean;
  aadhaarLast4?: string;
  aadhaarSkipped?: boolean;
  isWomanHead?: boolean;
};

export const FIELD_ORDER = [
  "name",
  "age",
  "gender",
  "state",
  "district",
  "annualIncome",
  "occupation",
  "isWidow",
  "isDisabled",
  "landAcres",
  "hasHouse",
  "hasLpg",
  "category",
  "isWomanHead",
  "aadhaarLast4",
] as const;

export type FieldId = (typeof FIELD_ORDER)[number];

export type SchemeStatus = "eligible" | "conditional";

export type SchemeMatch = {
  id: string;
  status: SchemeStatus;
  reason: string;
  name: string;
  benefit: string;
  documents: string[];
  source: string;
  nsap: boolean;
};
