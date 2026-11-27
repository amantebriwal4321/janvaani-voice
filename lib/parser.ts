import { findNumber, type NumHit } from "./numbers";
import { matchPlace } from "./places";
import { clean, findPhrase, hasPhrase, isNegatedAt, titleCaseName } from "./text";
import type { Category, FieldId, Gender, Profile } from "./types";

const NAME_TRIGGERS = [
  "my name is",
  "i am called",
  "mera naam",
  "meri naam",
  "mera nam",
  "naam hai",
  "nanna hesaru",
  "nanna hesaru",
  "nan hesaru",
  "en peyar",
  "en peru",
  "naa peru",
  "na peru",
  "मेरा नाम",
  "ನನ್ನ ಹೆಸರು",
  "என் பெயர்",
  "నా పేరు",
];

const NAME_STOP = new Set([
  "hai",
  "hain",
  "hoon",
  "hun",
  "hu",
  "ho",
  "from",
  "se",
  "i",
  "am",
  "is",
  "with",
  "and",
  "my",
  "this",
  "she",
  "he",
  "her",
  "his",
  "naanu",
  "nenu",
  "naan",
  "main",
  "umar",
  "umr",
  "age",
  "who",
  "and",
  "aur",
  "main",
  "mein",
  "the",
  "a",
  "an",
  "widow",
  "vidhwa",
  "vidhava",
  "farmer",
  "kisan",
  "aadhaar",
  "aadhar",
  "आधार",
  "income",
  "annual",
  "yearly",
  "years",
  "year",
  "old",
  "age",
  "woman",
  "man",
  "female",
  "male",
  "aged",
  "years",
  "saal",
  "है",
  "हूं",
  "से",
  "उम्र",
]);

const FEMALE = [
  "woman",
  "women",
  "female",
  "mahila",
  "mahilaa",
  "aurat",
  "stree",
  "stri",
  "ladki",
  "girl",
  "hendathi",
  "mahile",
  "penn",
  "penngal",
  "adadi",
  "mahila",
  "स्त्री",
  "महिला",
  "औरत",
  "ಮಹಿಳೆ",
  "பெண்",
  "మహిళ",
];

const MALE = [
  "male",
  "man",
  "purush",
  "aadmi",
  "admi",
  "ladka",
  "boy",
  "ganda",
  "purusha",
  "aan",
  "magadu",
  "पुरुष",
  "आदमी",
  "ಪುರುಷ",
  "ஆண்",
  "పురుషుడు",
];

const WIDOW = [
  "vidhwa",
  "vidhva",
  "vidhava",
  "vidhave",
  "vitantu",
  "vitavai",
  "vidavai",
  "widow",
  "विधवा",
  "ವಿಧವೆ",
  "விதவை",
  "వితంతువు",
  "విధవ",
];

const DISABILITY = [
  "divyang",
  "viklang",
  "viklaang",
  "disabled",
  "disability",
  "apang",
  "angavikalya",
  "handicap",
  "handicapped",
  "दिव्यांग",
  "विकलांग",
  "ಅಂಗವೈಕಲ್ಯ",
  "மாற்றுத்திறன்",
  "వికలాంగ",
];

const INCOME_KEYS = [
  "annual income",
  "yearly income",
  "saalana aay",
  "salana aay",
  "varshik aay",
  "varshik aamdani",
  "varshada aadaya",
  "varshika aadayam",
  "aandu varumanam",
  "सालाना आय",
  "वार्षिक आय",
  "ವಾರ್ಷಿಕ ಆದಾಯ",
  "ஆண்டு வருமானம்",
  "వార్షిక ఆదాయం",
  "income",
  "aamdani",
  "earnings",
  "earn",
  "kamai",
  "kamaai",
  "aadaya",
  "aay",
  "आय",
];

const AGE_KEYS = [
  "umar",
  "umra",
  "umr",
  "age",
  "vayassu",
  "vayasu",
  "vayathu",
  "praya",
  "उम्र",
  "ವಯಸ್ಸು",
  "வயது",
  "వయస్సు",
];

const MONTHLY = /per month|a month|monthly|mahine|mahina|masika|masam|\/month|per mensem/iu;
const ANNUAL = /annual|yearly|saalana|salana|varshik|varshada|varshika|aandu|सालाना|वार्षिक|per year|a year/iu;

type Job = {
  re: RegExp;
  label: string;
  farmer?: boolean;
  vendor?: boolean;
  student?: boolean;
};

const JOBS: Job[] = [
  {
    re: /farm\s*labour|farm\s*labor|krishi\s*mazdoor|agricultural\s*labour|agri(?:cultural)?\s*labour|coolie|cooli/iu,
    label: "Farm labourer",
  },
  {
    re: /street\s*vendor|thela|rehri|pheriwala|pheri wala|hawker|footpath|vegetable vendor|\bvendor\b/iu,
    label: "Street vendor",
    vendor: true,
  },
  {
    re: /student|vidyarthi|vidyarthini|studying|college/iu,
    label: "Student",
    student: true,
  },
  { re: /homemaker|housewife|house wife|grihini/iu, label: "Homemaker" },
  { re: /tailor|darzi|darji/iu, label: "Tailor" },
  { re: /\bdriver\b|chalak/iu, label: "Driver" },
  { re: /shopkeeper|dukaan|dukan|shop owner/iu, label: "Shopkeeper" },
  { re: /domestic worker|kaamwali|housemaid/iu, label: "Domestic worker" },
  { re: /weaver|bunkar|handloom/iu, label: "Weaver" },
  { re: /fisher|machhuara|fisherman/iu, label: "Fisher" },
  { re: /mason|mistri|construction worker/iu, label: "Construction worker" },
  { re: /daily wage|mazdoor|majdoor|\blabour\b|\blaborer\b|kuli/iu, label: "Daily wage worker" },
  {
    re: /kisan|farmer|raitha|raitharu|raitu|rythu|rytu|krishik|ರೈತ|விவசாயி|రైతు/iu,
    label: "Farmer",
    farmer: true,
  },
];

function firstPhrase(text: string, phrases: string[]): { phrase: string; at: number } | null {
  let best: { phrase: string; at: number } | null = null;
  for (const phrase of phrases) {
    const at = findPhrase(text, phrase);
    if (at < 0) continue;
    if (!best || phrase.length > best.phrase.length || (phrase.length === best.phrase.length && at < best.at)) {
      best = { phrase, at };
    }
  }
  return best;
}

function takeNameAfter(text: string, trigger: string, at: number): string | undefined {
  const rest = text.slice(at + trigger.length).trim();
  const words = rest.split(/[\s,.;:!?।]+/).filter(Boolean);
  const kept: string[] = [];
  for (const word of words) {
    const bare = word.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, "");
    if (!bare) continue;
    if (NAME_STOP.has(bare) || /\d/.test(bare) || !/^[\p{L}\p{M}'.-]+$/u.test(bare)) break;
    kept.push(bare);
    if (kept.length === 3) break;
  }
  if (!kept.length) return undefined;
  return titleCaseName(kept.join(" "));
}

function extractName(text: string): string | undefined {
  for (const trigger of NAME_TRIGGERS) {
    const at = findPhrase(text, trigger);
    if (at < 0) continue;
    const name = takeNameAfter(text, trigger, at);
    if (name) return name;
  }
  const iAm = text.match(/(?<![\p{L}\p{N}])i am\s+([\p{L}][\p{L}\p{M}'.-]{1,30})(?![\p{L}\p{N}])/iu);
  if (iAm) {
    const word = iAm[1].toLowerCase();
    if (!NAME_STOP.has(word)) return titleCaseName(word);
  }
  return undefined;
}

function inAgeRange(value: number): boolean {
  return value >= 1 && value <= 120;
}

function extractAge(text: string): number | undefined {
  const keyed = firstPhrase(text, AGE_KEYS);
  if (keyed) {
    const after = findNumber(text, keyed.at + keyed.phrase.length, keyed.at + keyed.phrase.length + 24);
    if (after && inAgeRange(after.value)) return after.value;
    const before = findNumber(text, Math.max(0, keyed.at - 16), keyed.at);
    if (before && inAgeRange(before.value)) return before.value;
  }
  const saal = text.match(/(?<![\p{L}\p{N}])(\d{1,3})\s*(?:years?\s*old|year old|saal(?!ana)|varsha|varsh)(?![\p{L}\p{N}])/iu);
  if (saal && inAgeRange(Number(saal[1]))) return Number(saal[1]);
  const iAmAge = text.match(/(?<![\p{L}\p{N}])i am\s+(\d{1,3})(?![\p{L}\p{N}])/iu);
  if (iAmAge && inAgeRange(Number(iAmAge[1]))) return Number(iAmAge[1]);
  return undefined;
}

function scaleIncome(text: string, hit: NumHit): number | undefined {
  if (hit.value <= 0 || hit.value > 50000000) return undefined;
  const window = text.slice(Math.max(0, hit.from - 32), Math.min(text.length, hit.to + 28));
  const monthly = MONTHLY.test(window) && !ANNUAL.test(window);
  if (monthly && hit.value <= 500000) return Math.round(hit.value * 12);
  return Math.round(hit.value);
}

function extractIncome(text: string): number | undefined {
  const keyed = firstPhrase(text, INCOME_KEYS);
  if (!keyed) return undefined;
  const afterStart = keyed.at + keyed.phrase.length;
  const after = findNumber(text, afterStart, afterStart + 36);
  if (after) return scaleIncome(text, after);
  const before = findNumber(text, Math.max(0, keyed.at - 24), keyed.at);
  if (before) return scaleIncome(text, before);
  return undefined;
}

function phraseFlag(text: string, phrases: string[]): boolean | undefined {
  const hit = firstPhrase(text, phrases);
  if (!hit) return undefined;
  return !isNegatedAt(text, hit.at, hit.phrase.length);
}

function extractGender(text: string): Gender | undefined {
  const female = phraseFlag(text, FEMALE);
  const male = phraseFlag(text, MALE);
  if (female === true && male !== true) return "female";
  if (male === true && female !== true) return "male";
  if (hasPhrase(text, "other") || hasPhrase(text, "transgender") || hasPhrase(text, "kinnar")) return "other";
  return undefined;
}

function extractOccupation(text: string): Partial<Profile> {
  for (const job of JOBS) {
    if (!job.re.test(text)) continue;
    const patch: Partial<Profile> = { occupation: job.label };
    if (job.farmer) patch.isFarmer = true;
    if (job.vendor) patch.isStreetVendor = true;
    if (job.student) patch.isStudent = true;
    return patch;
  }
  return {};
}

function extractLand(text: string): Partial<Profile> {
  const landless = text.match(/landless|no land|bina zameen|bina jameen|zameen nahi|jameen nahi|land nahi|jameen illa|bhoomi ledu/iu);
  if (landless) {
    return { landAcres: 0, isFarmer: false };
  }
  const acre = text.search(/acre|ekad|ekar|ಎಕರೆ|ஏக்கர்|ఎకరా/iu);
  if (acre < 0) return {};
  const hit =
    findNumber(text, Math.max(0, acre - 18), acre) ??
    findNumber(text, acre, Math.min(text.length, acre + 16));
  if (!hit || hit.value < 0 || hit.value > 500) return {};
  return { landAcres: hit.value, isFarmer: hit.value > 0 };
}

function extractHouse(text: string): boolean | undefined {
  if (
    /homeless|beghar|be ghar|no pucca|not own a pucca|do not own|dont own|kutcha|kaccha|kacha house|no house|house nahi|ghar nahi|makan nahi|pucca nahi|maneya illa|illu ledu|veedu illai|no pucca house/iu.test(
      text,
    )
  ) {
    return false;
  }
  const owned = text.match(/pucca\s+(?:house|makan|ghar|mane)|own\s+(?:a\s+)?(?:pucca\s+)?house|have\s+(?:a\s+)?(?:pucca\s+)?house|ghar hai|makan hai/iu);
  if (!owned || owned.index === undefined) return undefined;
  return !isNegatedAt(text, owned.index, owned[0].length);
}

function extractLpg(text: string): boolean | undefined {
  if (/no lpg|lpg nahi|without lpg|no gas|gas nahi|no cylinder|cylinder nahi|gas illa|gas ledu|gas illai|no connection|connection nahi/iu.test(text)) {
    return false;
  }
  const owned = text.match(/\blpg\b|ujjwala|gas connection|cylinder hai|gas hai|gas connection undi|gas ide/iu);
  if (!owned || owned.index === undefined) return undefined;
  return !isNegatedAt(text, owned.index, owned[0].length);
}

function extractAadhaar(text: string): string | undefined {
  const twelve = text.match(/(?<!\d)(\d{12})(?!\d)/);
  if (twelve) return twelve[1].slice(-4);
  const contextual = text.match(
    /(?:aadhaar|aadhar|आधार|ಆಧಾರ|ஆதார்|ఆధార|uid)[^\d]{0,24}(\d{4})(?!\d)/iu,
  );
  if (contextual) return contextual[1];
  const tail = text.match(
    /(?:ends with|ending|last four|last 4|aakhri chaar|aakhri char|akri chaar|kona nalku|chivari nalugu)[^\d]{0,12}(\d{4})(?!\d)/iu,
  );
  if (tail) return tail[1];
  return undefined;
}

function extractCategory(text: string): Category | undefined {
  if (hasPhrase(text, "scheduled tribe") || hasPhrase(text, "st") || hasPhrase(text, "janjati")) return "ST";
  if (hasPhrase(text, "scheduled caste") || hasPhrase(text, "sc") || hasPhrase(text, "anusuuchit jati") || hasPhrase(text, "anusuchit jati")) {
    return "SC";
  }
  if (hasPhrase(text, "obc") || hasPhrase(text, "other backward")) return "OBC";
  if (hasPhrase(text, "general") || hasPhrase(text, "gen")) return "GEN";
  return undefined;
}

function extractDisability(text: string): Partial<Profile> {
  const flag = phraseFlag(text, DISABILITY);
  if (flag === undefined) return {};
  if (flag === false) return { isDisabled: false };
  const percent = text.match(/(\d{1,3})\s*(?:%|percent|pratishat|shatamsha)/iu);
  const patch: Partial<Profile> = { isDisabled: true };
  if (percent) {
    const value = Number(percent[1]);
    if (value >= 0 && value <= 100) patch.disabilityPercent = value;
  }
  return patch;
}

function extractBpl(text: string): boolean | undefined {
  if (/\bapl\b|not bpl|above poverty/iu.test(text)) return false;
  if (/\bbpl\b|below poverty|antyodaya|antayodaya|priority household|poor household/iu.test(text)) return true;
  return undefined;
}

function extractWomanHead(text: string): boolean | undefined {
  if (/not the head|not head of|nahi mukhiya|head illa/iu.test(text)) return false;
  if (/head of (?:the )?family|family head|woman head|mukhiya|kutumba mukhya|gruhasthe/iu.test(text)) return true;
  return undefined;
}

export function extractProfile(raw: string): Partial<Profile> {
  const text = clean(raw);
  if (!text) return {};
  const place = matchPlace(text);
  const occupation = extractOccupation(text);
  const land = extractLand(text);
  const widow = phraseFlag(text, WIDOW);
  const profile: Partial<Profile> = {
    ...occupation,
    ...land,
    ...extractDisability(text),
  };
  const name = extractName(text);
  const age = extractAge(text);
  const gender = extractGender(text);
  const income = extractIncome(text);
  const house = extractHouse(text);
  const lpg = extractLpg(text);
  const aadhaar = extractAadhaar(text);
  const category = extractCategory(text);
  const bpl = extractBpl(text);
  const head = extractWomanHead(text);
  if (name) profile.name = name;
  if (age !== undefined) profile.age = age;
  if (gender) profile.gender = gender;
  if (place.state) profile.state = place.state;
  if (place.district) profile.district = place.district;
  if (income !== undefined) profile.annualIncome = income;
  if (widow !== undefined) profile.isWidow = widow;
  if (house !== undefined) profile.hasHouse = house;
  if (lpg !== undefined) profile.hasLpg = lpg;
  if (aadhaar) profile.aadhaarLast4 = aadhaar;
  if (category) profile.category = category;
  if (bpl !== undefined) profile.isBpl = bpl;
  if (head !== undefined) profile.isWomanHead = head;
  if (widow) profile.gender = profile.gender ?? "female";
  return profile;
}

const YES = /^(haan|han|ha|yes|yeah|yep|sahi|sahi hai|correct|ok|okay|houdu|haudu|howdu|aam|aama|sari|seri|avunu|aamaam|ji|ji haan|houdu|ಹೌದು|ஆம்|అవును)[.! ]*$/iu;
const NO = /^(no|nope|nahi|nahin|na|galat|wrong|illa|illai|ledu|ledhu|kadhu|alla|vendam|ಇಲ್ಲ|இல்லை|లేదు)[.! ]*$/iu;
const NO_START = /^(no|nope|nahi|nahin|galat|wrong|illa|illai|ledu)\b/iu;

export function isYesUtterance(raw: string): boolean {
  const text = clean(raw);
  if (!text || isNoUtterance(text)) return false;
  return YES.test(text);
}

export function isNoUtterance(raw: string): boolean {
  const text = clean(raw);
  if (!text) return false;
  return NO.test(text) || NO_START.test(text);
}

function leadingBit(text: string): boolean | undefined {
  if (/^(no|nope|nahi|nahin|na|galat|wrong|illa|illai|ledu|ledhu|kadhu|alla|ಇಲ್ಲ|இல்லை|లేదు)\b/iu.test(text)) {
    return false;
  }
  if (/^(haan|han|ha|yes|yeah|yep|sahi|houdu|haudu|howdu|aam|aama|sari|seri|avunu|ಹೌದು|ஆம்|అవును)\b/iu.test(text)) {
    return true;
  }
  return undefined;
}

function skipAadhaar(text: string): boolean {
  return /skip|pata nahi|nahi pata|dont know|not sure|yaad nahi|gota illa|theriyathu|teliyadu|no aadhaar|aadhaar nahi|illa aadhaar/iu.test(
    text,
  );
}

export function extractField(field: FieldId, raw: string): Partial<Profile> | null {
  const text = clean(raw);
  if (!text) return null;
  if (field === "aadhaarLast4" && skipAadhaar(text)) return { aadhaarSkipped: true };

  const focused = focusField(field, text);
  const broad = extractProfile(text);
  const merged: Partial<Profile> = { ...broad, ...stripEmpty(focused) };
  if (!answersField(merged, field)) return null;
  return merged;
}

function stripEmpty(patch: Partial<Profile>): Partial<Profile> {
  const out: Partial<Profile> = {};
  for (const [key, value] of Object.entries(patch) as [keyof Profile, Profile[keyof Profile]][]) {
    if (value !== undefined) out[key] = value as never;
  }
  return out;
}

function answersField(profile: Partial<Profile>, field: FieldId): boolean {
  switch (field) {
    case "name":
      return Boolean(profile.name);
    case "age":
      return profile.age !== undefined;
    case "gender":
      return Boolean(profile.gender);
    case "state":
      return Boolean(profile.state);
    case "district":
      return Boolean(profile.district);
    case "annualIncome":
      return profile.annualIncome !== undefined;
    case "occupation":
      return Boolean(profile.occupation);
    case "isWidow":
      return profile.isWidow !== undefined;
    case "isDisabled":
      return profile.isDisabled !== undefined;
    case "landAcres":
      return profile.landAcres !== undefined;
    case "hasHouse":
      return profile.hasHouse !== undefined;
    case "hasLpg":
      return profile.hasLpg !== undefined;
    case "category":
      return Boolean(profile.category);
    case "isWomanHead":
      return profile.isWomanHead !== undefined;
    case "aadhaarLast4":
      return Boolean(profile.aadhaarLast4) || Boolean(profile.aadhaarSkipped);
    default:
      return false;
  }
}

function focusField(field: FieldId, text: string): Partial<Profile> {
  if (field === "name") {
    const named = extractName(text) ?? bareName(text);
    return named ? { name: named } : {};
  }
  if (field === "age") {
    const age = extractAge(text) ?? loneNumber(text, 1, 120);
    return age !== undefined ? { age } : {};
  }
  if (field === "gender") {
    const gender = extractGender(text);
    return gender ? { gender } : {};
  }
  if (field === "state" || field === "district") {
    return matchPlace(text);
  }
  if (field === "annualIncome") {
    const income = extractIncome(text) ?? loneNumber(text, 1, 50000000);
    return income !== undefined ? { annualIncome: income } : {};
  }
  if (field === "occupation") {
    const job = extractOccupation(text);
    if (job.occupation) return job;
    if (isYesUtterance(text) || isNoUtterance(text)) return {};
    const words = text.split(/\s+/);
    if (words.length <= 6) return { occupation: titleCaseName(text) };
    return {};
  }
  if (field === "isWidow") {
    const known = phraseFlag(text, WIDOW);
    if (known !== undefined) return { isWidow: known };
    const bit = leadingBit(text);
    return bit === undefined ? {} : { isWidow: bit };
  }
  if (field === "isDisabled") {
    const known = extractDisability(text);
    if (known.isDisabled !== undefined) return known;
    const bit = leadingBit(text);
    if (bit === undefined) return {};
    const percent = text.match(/(\d{1,3})\s*(?:%|percent|pratishat)/iu);
    return {
      isDisabled: bit,
      disabilityPercent: percent ? Number(percent[1]) : undefined,
    };
  }
  if (field === "landAcres") {
    const land = extractLand(text);
    if (land.landAcres !== undefined) return land;
    const lone = loneNumber(text, 0, 500);
    return lone === undefined ? {} : { landAcres: lone, isFarmer: lone > 0 };
  }
  if (field === "hasHouse") {
    const house = extractHouse(text);
    if (house !== undefined) return { hasHouse: house };
    const bit = leadingBit(text);
    return bit === undefined ? {} : { hasHouse: bit };
  }
  if (field === "hasLpg") {
    const lpg = extractLpg(text);
    if (lpg !== undefined) return { hasLpg: lpg };
    const bit = leadingBit(text);
    return bit === undefined ? {} : { hasLpg: bit };
  }
  if (field === "category") {
    const category = extractCategory(text);
    return category ? { category } : {};
  }
  if (field === "isWomanHead") {
    const head = extractWomanHead(text);
    if (head !== undefined) return { isWomanHead: head };
    const bit = leadingBit(text);
    return bit === undefined ? {} : { isWomanHead: bit };
  }
  if (field === "aadhaarLast4") {
    const aadhaar = extractAadhaar(text) ?? text.match(/(?<!\d)(\d{4})(?!\d)/)?.[1];
    return aadhaar ? { aadhaarLast4: aadhaar } : {};
  }
  return {};
}

function bareName(text: string): string | undefined {
  if (!/^[\p{L}][\p{L}\p{M} .'-]{0,40}$/u.test(text)) return undefined;
  const words = text.split(/\s+/);
  if (words.length > 3) return undefined;
  if (words.some((word) => NAME_STOP.has(word))) return undefined;
  return titleCaseName(text);
}

function loneNumber(text: string, min: number, max: number): number | undefined {
  const hit = findNumber(text);
  if (!hit) return undefined;
  const leftover = `${text.slice(0, hit.from)} ${text.slice(hit.to)}`.trim();
  const noise = leftover.split(/\s+/).filter((word) => word && !["rupees", "rs", "inr", "acre", "acres", "saal"].includes(word));
  if (noise.length > 2) return undefined;
  if (hit.value < min || hit.value > max) return undefined;
  return hit.value;
}
