import assert from "node:assert/strict";
import test from "node:test";
import { interpretConfirm } from "../lib/confirm";
import { extractField, extractProfile } from "../lib/parser";
import { applyInferences, mergeProfiles, nextMissing } from "../lib/profile";
import { makeReference } from "../lib/reference";
import { matchSchemes } from "../lib/schemes";
import { maskAadhaar } from "../lib/text";

test("typed fallback finishes and builds a stable reference", () => {
  const answers: Record<string, string> = {
    occupation: "farm labourer",
    isDisabled: "no",
    hasHouse: "no",
    hasLpg: "no",
    aadhaarLast4: "4821",
  };
  let profile = applyInferences(
    extractProfile("Mera naam Lakshmi hai, main vidhwa hoon, umar 62, Mandya se, saalana aay 40 hazaar"),
  );
  let guard = 0;
  while (nextMissing(profile) && guard < 8) {
    const field = nextMissing(profile)!;
    const patch = extractField(field, answers[field] ?? "no");
    assert.ok(patch, `could not answer ${field}`);
    profile = applyInferences(mergeProfiles(profile, patch));
    guard += 1;
  }
  assert.equal(nextMissing(profile), null);
  const schemes = matchSchemes(profile, "hi");
  assert.ok(schemes.some((item) => item.id === "ignwps"));
  const correction = interpretConfirm("nahi, umar 63 hai");
  profile = applyInferences(mergeProfiles(profile, correction.patch));
  assert.equal(profile.age, 63);
  assert.equal(interpretConfirm("haan").accept, true);
  const reference = makeReference(profile, new Date("2026-11-27T00:00:00Z"));
  assert.match(reference, /^JV20261127[A-Z0-9]{4}$/);
  assert.equal(makeReference(profile, new Date("2026-11-27T00:00:00Z")), reference);
  assert.equal(maskAadhaar(profile.aadhaarLast4), "XXXX XXXX 4821");
});
