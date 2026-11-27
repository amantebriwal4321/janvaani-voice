import assert from "node:assert/strict";
import test from "node:test";
import { interpretConfirm } from "../lib/confirm";
import { findNumber } from "../lib/numbers";
import { extractField, extractProfile } from "../lib/parser";
import { applyInferences, nextMissing } from "../lib/profile";
import { matchSchemes } from "../lib/schemes";

const HINDI =
  "Mera naam Lakshmi hai, main vidhwa hoon, umar 62, Mandya se, saalana aay 40 hazaar";

const ENGLISH =
  "My name is Lakshmi. I am a widow, age 62, from Mandya, Karnataka. Annual income forty thousand. I am a farm labourer. I do not own a pucca house. I have no LPG connection. Aadhaar ends with 4821.";

test("roman Hindi widow sentence", () => {
  const profile = applyInferences(extractProfile(HINDI));
  assert.equal(profile.name, "Lakshmi");
  assert.equal(profile.isWidow, true);
  assert.equal(profile.gender, "female");
  assert.equal(profile.age, 62);
  assert.equal(profile.district, "Mandya");
  assert.equal(profile.state, "Karnataka");
  assert.equal(profile.annualIncome, 40000);
  assert.equal(profile.isBpl, true);
  assert.equal(nextMissing(profile), "occupation");
});

test("English Lakshmi path asks only disability", () => {
  let profile = applyInferences(extractProfile(ENGLISH));
  assert.equal(profile.occupation, "Farm labourer");
  assert.equal(profile.isFarmer, undefined);
  assert.equal(profile.hasHouse, false);
  assert.equal(profile.hasLpg, false);
  assert.equal(profile.aadhaarLast4, "4821");
  assert.equal(nextMissing(profile), "isDisabled");
  const patch = extractField("isDisabled", "no");
  assert.equal(patch?.isDisabled, false);
  profile = applyInferences({ ...profile, ...patch });
  assert.equal(nextMissing(profile), null);
  const ids = matchSchemes(profile, "en").map((item) => `${item.id}:${item.status}`);
  assert.ok(ids.includes("ignwps:eligible"));
  assert.ok(ids.includes("pmayg:eligible"));
  assert.ok(ids.includes("ujjwala:eligible"));
  assert.ok(ids.includes("gruha:eligible"));
  assert.ok(ids.includes("pmjay:conditional"));
  assert.equal(ids.some((item) => item.startsWith("pmkisan")), false);
  assert.equal(ids.some((item) => item.startsWith("ignoaps")), false);
});

test("number words across languages", () => {
  assert.equal(findNumber("chaalis hazaar")?.value, 40000);
  assert.equal(findNumber("forty thousand")?.value, 40000);
  assert.equal(findNumber("nalavattu saavira")?.value, 40000);
  assert.equal(findNumber("naarpathu aayiram")?.value, 40000);
  assert.equal(findNumber("nalabhai veyyi")?.value, 40000);
  assert.equal(findNumber("40 हजार")?.value, 40000);
  assert.equal(findNumber("dedh lakh")?.value, 150000);
  assert.equal(findNumber("sawa lakh")?.value, 125000);
  assert.equal(extractProfile("I earn 5000 per month").annualIncome, 60000);
});

test("Devanagari, Kannada, Tamil and Telugu cues", () => {
  const hi = extractProfile("मेरा नाम लक्ष्मी है मैं विधवा हूं उम्र 62 मंड्या से सालाना आय 40 हजार");
  assert.equal(hi.name, "लक्ष्मी");
  assert.equal(hi.isWidow, true);
  assert.equal(hi.age, 62);
  assert.equal(hi.district, "Mandya");
  assert.equal(hi.annualIncome, 40000);

  const kn = extractProfile("nanna hesaru Lakshmi. naanu vidhave. vayassu 62. Mandya Karnataka. varshada aadaya nalavattu saavira.");
  assert.equal(kn.name, "Lakshmi");
  assert.equal(kn.isWidow, true);
  assert.equal(kn.age, 62);
  assert.equal(kn.annualIncome, 40000);

  const ta = extractProfile("en peyar Lakshmi. naan vitavai. vayathu 62. Coimbatore. aandu varumanam naarpathu aayiram.");
  assert.equal(ta.name, "Lakshmi");
  assert.equal(ta.isWidow, true);
  assert.equal(ta.district, "Coimbatore");
  assert.equal(ta.state, "Tamil Nadu");
  assert.equal(ta.annualIncome, 40000);

  const te = extractProfile("naa peru Lakshmi. nenu vidhava. vayassu 62. Warangal. varshika aadayam nalabhai veyyi.");
  assert.equal(te.name, "Lakshmi");
  assert.equal(te.isWidow, true);
  assert.equal(te.district, "Warangal");
  assert.equal(te.state, "Telangana");
  assert.equal(te.annualIncome, 40000);
});

test("aadhaar keeps only the last four", () => {
  const profile = extractProfile("My name is Raju. aadhaar 123456789012");
  assert.equal(profile.aadhaarLast4, "9012");
  assert.equal(JSON.stringify(profile).includes("123456789012"), false);
});

test("farmer, vendor, student and disabled rules", () => {
  const farmer = applyInferences(
    extractProfile("My name is Raju. I am a man, age 45, from Pune, Maharashtra. Annual income 90000. I am a farmer with 2 acre land. Aadhaar ends with 1111."),
  );
  const farmerDone = applyInferences({ ...farmer, ...extractField("isDisabled", "no"), hasHouse: true });
  const farmerIds = matchSchemes(farmerDone, "en").map((item) => item.id);
  assert.ok(farmerIds.includes("pmkisan"));
  assert.equal(farmerIds.includes("ignwps"), false);

  const vendor = applyInferences(
    extractProfile("My name is Salim. I am a man age 34 from Lucknow Uttar Pradesh. Annual income 80000. I am a street vendor."),
  );
  assert.equal(vendor.isStreetVendor, true);
  const vendorIds = matchSchemes(
    applyInferences({ ...vendor, isDisabled: false, hasHouse: true, aadhaarSkipped: true }),
    "en",
  ).map((item) => item.id);
  assert.ok(vendorIds.includes("svanidhi"));

  const student = applyInferences(
    extractProfile("My name is Anitha. I am a woman age 19 from Madurai Tamil Nadu. I am a student. category SC. Annual income 120000."),
  );
  const studentIds = matchSchemes(
    applyInferences({ ...student, isWidow: false, isDisabled: false, hasHouse: true, hasLpg: true, aadhaarLast4: "2222" }),
    "en",
  ).map((item) => item.id);
  assert.ok(studentIds.includes("scholarship"));

  const senior = applyInferences(
    extractProfile("My name is Gopal. I am a man age 81 from Jaipur Rajasthan. Annual income 50000. I am a homemaker."),
  );
  const seniorIds = matchSchemes(
    applyInferences({ ...senior, isDisabled: false, hasHouse: true, aadhaarLast4: "3333" }),
    "hi",
  );
  assert.ok(seniorIds.some((item) => item.id === "ignoaps" && item.status === "eligible"));
  assert.ok(seniorIds.some((item) => item.id === "pmjay" && item.status === "eligible"));
  assert.equal(seniorIds.find((item) => item.id === "ignoaps")?.reason.includes("500"), true);
});

test("corrections and a rich household", () => {
  const read = interpretConfirm("nahi, umar 63 hai");
  assert.equal(read.accept, false);
  assert.equal(read.correction, true);
  assert.equal(read.patch.age, 63);
  assert.equal(interpretConfirm("haan").accept, true);
  assert.equal(interpretConfirm("yes").accept, true);

  const rich = applyInferences(
    extractProfile("My name is Arun. I am a man age 30 from Bengaluru Urban Karnataka. Annual income 20 lakh. I am a driver. I have a pucca house. I have LPG."),
  );
  const done = applyInferences({ ...rich, isDisabled: false, aadhaarSkipped: true });
  assert.equal(nextMissing(done), null);
  const matches = matchSchemes(done, "en");
  assert.equal(matches.length, 0);
});

test("field answers fill one fact", () => {
  assert.equal(extractField("age", "basath")?.age, 62);
  assert.equal(extractField("gender", "mahila")?.gender, "female");
  assert.equal(extractField("annualIncome", "chaalis hazaar")?.annualIncome, 40000);
  assert.equal(extractField("hasLpg", "nahi")?.hasLpg, false);
  assert.equal(extractField("aadhaarLast4", "skip")?.aadhaarSkipped, true);
  assert.equal(extractField("landAcres", "2 acre")?.landAcres, 2);
});
