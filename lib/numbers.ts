export type NumHit = { value: number; from: number; to: number };

const SKIP = new Set([
  "hai",
  "hain",
  "is",
  "of",
  "about",
  "around",
  "nearly",
  "approximately",
  "approx",
  "ke",
  "ki",
  "ka",
  "lagbhag",
  "rupees",
  "rupee",
  "rupaye",
  "rupaiye",
  "rs",
  "inr",
  "only",
  "a",
  "an",
  "the",
  "rupaye",
]);

const MULTIPLIERS: Record<string, number> = {
  hundred: 100,
  sau: 100,
  nooru: 100,
  vandalu: 100,
  "सौ": 100,
  "ನೂರು": 100,
  "நூறு": 100,
  "వంద": 100,
  thousand: 1000,
  thousands: 1000,
  hazaar: 1000,
  hazar: 1000,
  hajaar: 1000,
  hajjar: 1000,
  sahasra: 1000,
  saavira: 1000,
  savira: 1000,
  aayiram: 1000,
  veyyi: 1000,
  "हजार": 1000,
  "हज़ार": 1000,
  "ಸಾವಿರ": 1000,
  "ಆಯಿರ": 1000,
  "ஆயிரம்": 1000,
  "వెయ్యి": 1000,
  lakh: 100000,
  lakhs: 100000,
  lac: 100000,
  lacs: 100000,
  laksha: 100000,
  laksham: 100000,
  latcham: 100000,
  "लाख": 100000,
  "ಲಕ್ಷ": 100000,
  "லட்சம்": 100000,
  "లక్ష": 100000,
  crore: 10000000,
  crores: 10000000,
  karod: 10000000,
  "करोड़": 10000000,
  "ಕೋಟಿ": 10000000,
};

const UNITS: Record<string, number> = {
  zero: 0,
  shunya: 0,
  shoonya: 0,
  one: 1,
  ek: 1,
  two: 2,
  do: 2,
  three: 3,
  teen: 3,
  tin: 3,
  four: 4,
  char: 4,
  chaar: 4,
  five: 5,
  paanch: 5,
  panch: 5,
  six: 6,
  chhe: 6,
  chhah: 6,
  cheh: 6,
  seven: 7,
  saat: 7,
  saathh: 7,
  eight: 8,
  aath: 8,
  ath: 8,
  nine: 9,
  nau: 9,
  ten: 10,
  das: 10,
  eleven: 11,
  gyarah: 11,
  gyara: 11,
  twelve: 12,
  barah: 12,
  baarah: 12,
  thirteen: 13,
  terah: 13,
  fourteen: 14,
  chaudah: 14,
  fifteen: 15,
  pandrah: 15,
  sixteen: 16,
  solah: 16,
  seventeen: 17,
  satrah: 17,
  eighteen: 18,
  atharah: 18,
  nineteen: 19,
  unnis: 19,
  unnees: 19,
  twenty: 20,
  bees: 20,
  bis: 20,
  thirty: 30,
  tees: 30,
  forty: 40,
  chalis: 40,
  chaalis: 40,
  fifty: 50,
  pachas: 50,
  pachaas: 50,
  sixty: 60,
  saath: 60,
  sath: 60,
  seventy: 70,
  sattar: 70,
  eighty: 80,
  assi: 80,
  ninety: 90,
  nabbe: 90,
  ikkis: 21,
  bais: 22,
  baais: 22,
  teis: 23,
  chaubis: 24,
  pachis: 25,
  pachees: 25,
  chhabis: 26,
  sattais: 27,
  satais: 27,
  athais: 28,
  untees: 29,
  untis: 29,
  iktis: 31,
  battis: 32,
  taintis: 33,
  chautis: 34,
  paintis: 35,
  chhattis: 36,
  saintis: 37,
  adtis: 38,
  untalis: 39,
  iktalis: 41,
  bayalis: 42,
  bayaalis: 42,
  taintalis: 43,
  chavalis: 44,
  chawalis: 44,
  paintalis: 45,
  chhiyalis: 46,
  saintalis: 47,
  adtalis: 48,
  unchas: 49,
  ikyavan: 51,
  bavan: 52,
  baavan: 52,
  tirpan: 53,
  chauvan: 54,
  pachpan: 55,
  chhappan: 56,
  sattavan: 57,
  athavan: 58,
  unsath: 59,
  iksath: 61,
  basath: 62,
  baasath: 62,
  tirsath: 63,
  tresath: 63,
  chausath: 64,
  painsath: 65,
  chhiyasath: 66,
  sarsath: 67,
  adsath: 68,
  unhattar: 69,
  ikhattar: 71,
  bahattar: 72,
  tihattar: 73,
  chauhattar: 74,
  pachhattar: 75,
  chihattar: 76,
  satattar: 77,
  athhattar: 78,
  unasi: 79,
  ikyasi: 81,
  bayasi: 82,
  tirasi: 83,
  chaurasi: 84,
  pachasi: 85,
  chhiyasi: 86,
  satasi: 87,
  athasi: 88,
  nawasi: 89,
  ikyanve: 91,
  banve: 92,
  tiranve: 93,
  chauranve: 94,
  pachanve: 95,
  chhiyanve: 96,
  sattanve: 97,
  athhanve: 98,
  ninyanve: 99,
  ondu: 1,
  eradu: 2,
  mooru: 3,
  naalku: 4,
  nalaku: 4,
  aidu: 5,
  aaru: 6,
  elu: 7,
  entu: 8,
  ombattu: 9,
  hattu: 10,
  ippattu: 20,
  muvattu: 30,
  nalavattu: 40,
  nalvattu: 40,
  aivattu: 50,
  aravattu: 60,
  eppattu: 70,
  embattu: 80,
  tombattu: 90,
  onru: 1,
  oru: 1,
  irandu: 2,
  moondru: 3,
  moonru: 3,
  naangu: 4,
  naalu: 4,
  ainthu: 5,
  anju: 5,
  ezhu: 7,
  ettu: 8,
  onpathu: 9,
  onbathu: 9,
  pathu: 10,
  irupathu: 20,
  muppathu: 30,
  naarpathu: 40,
  naapathu: 40,
  aimpathu: 50,
  ampathu: 50,
  arupathu: 60,
  ezupathu: 70,
  enpathu: 80,
  thonnooru: 90,
  tonnooru: 90,
  okati: 1,
  rendu: 2,
  moodu: 3,
  naalugu: 4,
  edu: 7,
  enimidi: 8,
  tommidi: 9,
  padi: 10,
  iravai: 20,
  muppai: 30,
  nalabhai: 40,
  yabhai: 50,
  aravai: 60,
  debhai: 70,
  enabhai: 80,
  tombai: 90,
  "शून्य": 0,
  "एक": 1,
  "दो": 2,
  "तीन": 3,
  "चार": 4,
  "पांच": 5,
  "पाँच": 5,
  "छह": 6,
  "सात": 7,
  "आठ": 8,
  "नौ": 9,
  "दस": 10,
  "ग्यारह": 11,
  "बारह": 12,
  "बीस": 20,
  "तीस": 30,
  "चालीस": 40,
  "पचास": 50,
  "साठ": 60,
  "सत्तर": 70,
  "अस्सी": 80,
  "नब्बे": 90,
  "बासठ": 62,
  "इकसठ": 61,
  "तिरसठ": 63,
  "ಒಂದು": 1,
  "ಎರಡು": 2,
  "ಮೂರು": 3,
  "ನಾಲ್ಕು": 4,
  "ಐದು": 5,
  "ಆರು": 6,
  "ಏಳು": 7,
  "ಎಂಟು": 8,
  "ಒಂಬತ್ತು": 9,
  "ಹತ್ತು": 10,
  "ಇಪ್ಪತ್ತು": 20,
  "ಮೂವತ್ತು": 30,
  "ನಲವತ್ತು": 40,
  "ನಲ್ವತ್ತು": 40,
  "ಐವತ್ತು": 50,
  "ಅರವತ್ತು": 60,
  "ಎಪ್ಪತ್ತು": 70,
  "ಎಂಬತ್ತು": 80,
  "ತೊಂಬತ್ತು": 90,
  "ஒன்று": 1,
  "இரண்டு": 2,
  "மூன்று": 3,
  "நான்கு": 4,
  "ஐந்து": 5,
  "ஆறு": 6,
  "ஏழு": 7,
  "எட்டு": 8,
  "ஒன்பது": 9,
  "பத்து": 10,
  "இருபது": 20,
  "முப்பது": 30,
  "நாற்பது": 40,
  "ஐம்பது": 50,
  "அறுபது": 60,
  "எழுபது": 70,
  "எண்பது": 80,
  "தொண்ணூறு": 90,
  "ఒకటి": 1,
  "రెండు": 2,
  "మూడు": 3,
  "నాలుగు": 4,
  "అయిదు": 5,
  "ఆరు": 6,
  "ఏడు": 7,
  "ఎనిమిది": 8,
  "తొమ్మిది": 9,
  "పది": 10,
  "ఇరవై": 20,
  "ముప్పై": 30,
  "నలభై": 40,
  "యాభై": 50,
  "అరవై": 60,
  "డెబ్భై": 70,
  "ఎనభై": 80,
  "తొంభై": 90,
};

const SAWA = new Set(["sawa", "sava", "सवा"]);
const SAADE = new Set(["saade", "sade", "saadhe", "sadhe", "साढ़े", "साढे"]);
const DEDH = new Set(["dedh", "derh", "डेढ़", "देढ़"]);
const DHAI = new Set(["dhai", "ढाई"]);

type Tok = { raw: string; key: string; from: number; to: number };

const TOKEN_RE = /(?:[\p{L}\p{N}][\p{M}]*)+(?:[.,](?:[\p{N}][\p{M}]*)+)*/gu;

function tokensIn(text: string, start: number, end: number): Tok[] {
  const slice = text.slice(start, end);
  const re = new RegExp(TOKEN_RE.source, "gu");
  const out: Tok[] = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(slice))) {
    out.push({
      raw: match[0],
      key: match[0].toLowerCase(),
      from: start + match.index,
      to: start + match.index + match[0].length,
    });
  }
  return out;
}

function wordNumber(raw: string): number | null {
  const key = raw.toLowerCase();
  if (Object.prototype.hasOwnProperty.call(UNITS, key)) return UNITS[key];
  const digits = key.replace(/,/g, "");
  if (/^\d+(?:\.\d+)?$/.test(digits)) {
    const value = Number(digits);
    return Number.isFinite(value) ? value : null;
  }
  return null;
}

function parseAt(tokens: Tok[], index: number): { value: number; end: number } | null {
  let total = 0;
  let current = 0;
  let saw = false;
  let pending: "sawa" | "saade" | null = null;
  let j = index;

  for (; j < tokens.length; j += 1) {
    const key = tokens[j].key;
    if (SKIP.has(key)) {
      if (!saw) return null;
      continue;
    }
    if (SAWA.has(key)) {
      pending = "sawa";
      saw = true;
      continue;
    }
    if (SAADE.has(key)) {
      pending = "saade";
      saw = true;
      continue;
    }
    if (DEDH.has(key)) {
      current = 1.5;
      pending = null;
      saw = true;
      continue;
    }
    if (DHAI.has(key)) {
      current = 2.5;
      pending = null;
      saw = true;
      continue;
    }
    const multiplier = MULTIPLIERS[key];
    if (multiplier) {
      let base = current === 0 ? 1 : current;
      if (pending === "sawa") base = current === 0 ? 1.25 : current + 0.25;
      if (pending === "saade") base = current === 0 ? 1.5 : current + 0.5;
      pending = null;
      if (multiplier >= 1000) {
        total += base * multiplier;
        current = 0;
      } else {
        current = base * multiplier;
      }
      saw = true;
      continue;
    }
    const unit = wordNumber(tokens[j].raw);
    if (unit !== null) {
      if (pending === "sawa") {
        current = unit + 0.25;
        pending = null;
      } else if (pending === "saade") {
        current = unit + 0.5;
        pending = null;
      } else if (current === 0) {
        current = unit;
      } else if (current >= 20 && current < 100 && current % 10 === 0 && unit < 10) {
        current += unit;
      } else if (unit < 100 && current >= 100) {
        current += unit;
      } else if (unit >= 100 && current > 0 && current < 100) {
        current *= unit;
      } else if (unit >= 1000 && current >= 1000) {
        break;
      } else {
        break;
      }
      saw = true;
      continue;
    }
    break;
  }

  if (!saw) return null;
  const value = total + current;
  if (!Number.isFinite(value) || value < 0 || value > 1e12) return null;
  const rounded = Math.abs(value - Math.round(value)) < 1e-6 ? Math.round(value) : value;
  if (j === index) return null;
  return { value: rounded, end: j };
}

export function findNumber(text: string, start = 0, end = text.length): NumHit | null {
  const tokens = tokensIn(text, start, Math.min(end, text.length));
  for (let i = 0; i < tokens.length; i += 1) {
    const parsed = parseAt(tokens, i);
    if (!parsed) continue;
    const last = tokens[parsed.end - 1];
    return { value: parsed.value, from: tokens[i].from, to: last.to };
  }
  return null;
}

export function findAllNumbers(text: string, start = 0, end = text.length): NumHit[] {
  const hits: NumHit[] = [];
  let cursor = start;
  while (cursor < end) {
    const hit = findNumber(text, cursor, end);
    if (!hit) break;
    hits.push(hit);
    cursor = hit.to;
  }
  return hits;
}
