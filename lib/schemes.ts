import { isPoor } from "./profile";
import { formatInr } from "./text";
import type { Lang, Profile, SchemeMatch, SchemeStatus } from "./types";

type Copy = { name: string; benefit: string; documents: string[] };
type LangCopy = Record<Lang, Copy>;

type Built = {
  id: string;
  source: string;
  nsap: boolean;
  status: SchemeStatus;
  copy: LangCopy;
  reason: Record<Lang, string>;
};

function docs(en: string[], hi: string[], kn: string[], ta: string[], te: string[]): LangCopy["en"]["documents"][] {
  return [en, hi, kn, ta, te];
}

const AADHAAR = docs(
  ["Aadhaar", "Bank passbook", "Passport photo"],
  ["आधार", "बैंक पासबुक", "पासपोर्ट फोटो"],
  ["ಆಧಾರ್", "ಬ್ಯಾಂಕ್ ಪಾಸ್ಬುಕ್", "ಪಾಸ್ಪೋರ್ಟ್ ಫೋಟೋ"],
  ["ஆதார்", "வங்கி பாஸ்புக்", "பாஸ்போர்ட் புகைப்படம்"],
  ["ఆధార్", "బ్యాంక్ పాస్‌బుక్", "పాస్‌పోర్ట్ ఫోటో"],
);

function withDocs(base: string[][], extra: string[][]): string[][] {
  return base.map((items, index) => [...items, ...extra[index]]);
}

const RATION = docs(
  ["Ration card or BPL proof"],
  ["राशन कार्ड या बीपीएल प्रमाण"],
  ["ಪಡಿತರ ಚೀಟಿ ಅಥವಾ ಬಿಪಿಎಲ್"],
  ["ரேஷன் கார்டு அல்லது பிபிஎல்"],
  ["రేషన్ కార్డు లేదా బిపిఎల్"],
);

const AGE_PROOF = docs(["Age proof"], ["उम्र का प्रमाण"], ["ವಯಸ್ಸಿನ ಪುರಾವೆ"], ["வயது சான்று"], ["వయస్సు రుజువు"]);

function line(en: string, hi: string, kn: string, ta: string, te: string): Record<Lang, string> {
  return { en, hi, kn, ta, te };
}

function money(profile: Profile): string {
  return profile.annualIncome !== undefined ? formatInr(profile.annualIncome) : "";
}

export function matchSchemes(profile: Profile, lang: Lang): SchemeMatch[] {
  const built = [
    widowPension(profile),
    oldAgePension(profile),
    disabilityPension(profile),
    pmKisan(profile),
    pmay(profile),
    ujjwala(profile),
    gruha(profile),
    svanidhi(profile),
    scholarship(profile),
    ayushman(profile),
  ].filter((item): item is Built => Boolean(item));

  const rank: Record<SchemeStatus, number> = { eligible: 0, conditional: 1 };
  built.sort((a, b) => rank[a.status] - rank[b.status]);

  return built.map((item) => ({
    id: item.id,
    status: item.status,
    reason: item.reason[lang],
    name: item.copy[lang].name,
    benefit: item.copy[lang].benefit,
    documents: item.copy[lang].documents,
    source: item.source,
    nsap: item.nsap,
  }));
}

export function hasNsapOverlap(matches: SchemeMatch[]): boolean {
  return matches.filter((item) => item.nsap && item.status === "eligible").length > 1;
}

function widowPension(profile: Profile): Built | null {
  if (!profile.isWidow || profile.gender === "male") return null;
  const age = profile.age ?? 0;
  if (age < 40 || age > 79 || !isPoor(profile)) return null;
  const documents = withDocs(withDocs(AADHAAR, RATION), [
    ["Husband death certificate", "Age proof"],
    ["पति का मृत्यु प्रमाण पत्र", "उम्र का प्रमाण"],
    ["ಗಂಡನ ಮರಣ ಪ್ರಮಾಣಪತ್ರ", "ವಯಸ್ಸಿನ ಪುರಾವೆ"],
    ["கணவர் இறப்புச் சான்று", "வயது சான்று"],
    ["భర్త మరణ ధృవీకరణ పత్రం", "వయస్సు రుజువు"],
  ]);
  return {
    id: "ignwps",
    source: "https://nsap.nic.in",
    nsap: true,
    status: "eligible",
    copy: names(
      "Indira Gandhi National Widow Pension",
      "Central share is Rs 300 a month. The state usually adds more.",
      "इंदिरा गांधी राष्ट्रीय विधवा पेंशन",
      "केंद्र का हिस्सा 300 रुपये महीना. राज्य अक्सर और जोड़ता है.",
      "ಇಂದಿರಾ ಗಾಂಧಿ ರಾಷ್ಟ್ರೀಯ ವಿಧವಾ ಪಿಂಚಣಿ",
      "ಕೇಂದ್ರದ ಪಾಲು ತಿಂಗಳಿಗೆ 300 ರೂಪಾಯಿ. ರಾಜ್ಯ ಸಾಮಾನ್ಯವಾಗಿ ಸೇರಿಸುತ್ತದೆ.",
      "இந்திரா காந்தி தேசிய விதவை ஓய்வூதியம்",
      "மத்திய பங்கு மாதம் 300 ரூபாய். மாநிலம் பெரும்பாலும் கூட்டுகிறது.",
      "ఇందిరా గాంధీ జాతీయ వితంతు పింఛను",
      "కేంద్రం వాటా నెలకు 300 రూపాయలు. రాష్ట్రం తరచు జోడిస్తుంది.",
      documents,
    ),
    reason: line(
      `You are a widow, age ${age}, and the household income ${money(profile)} sits in the poor range used here (at or below Rs 1,00,000 a year, unless you said you are not BPL). Widow pension runs from 40 to 79. You do not also draw the old age pension.`,
      `आप विधवा हैं, उम्र ${age} साल है, और आय ${money(profile)} यहां गरीब सीमा में है (सालाना 1,00,000 रुपये या कम, जब तक आपने बीपीएल नहीं कहा हो). विधवा पेंशन 40 से 79 तक चलती है. इसके साथ वृद्धावस्था पेंशन नहीं मिलती.`,
      `ನೀವು ವಿಧವೆ, ವಯಸ್ಸು ${age}, ಆದಾಯ ${money(profile)} ಇಲ್ಲಿ ಬಡ ಮಿತಿಯಲ್ಲಿದೆ. ವಿಧವಾ ಪಿಂಚಣಿ 40 ರಿಂದ 79. ಮುಪ್ಪಿನ ಪಿಂಚಣಿ ಜೊತೆಗೆ ಸಿಗುವುದಿಲ್ಲ.`,
      `நீங்கள் விதவை, வயது ${age}, வருமானம் ${money(profile)} இங்கு ஏழை வரம்பில் உள்ளது. விதவை ஓய்வூதியம் 40 முதல் 79 வரை. முதியோர் ஓய்வூதியம் சேர்த்து வராது.`,
      `మీరు వితంతువు, వయస్సు ${age}, ఆదాయం ${money(profile)} ఇక్కడ పేద పరిధిలో ఉంది. వితంతు పింఛను 40 నుంచి 79. ముదిమి పింఛను కలిసి రాదు.`,
    ),
  };
}

function oldAgePension(profile: Profile): Built | null {
  const age = profile.age ?? 0;
  if (!isPoor(profile) || age < 60) return null;
  if (profile.isWidow && age < 80) return null;
  const enhanced = age >= 80;
  const documents = withDocs(withDocs(AADHAAR, RATION), AGE_PROOF);
  return {
    id: "ignoaps",
    source: "https://nsap.nic.in",
    nsap: true,
    status: "eligible",
    copy: names(
      "Indira Gandhi National Old Age Pension",
      enhanced
        ? "Central share is Rs 500 a month from age 80."
        : "Central share is Rs 200 a month from 60 to 79. States add their own amount.",
      "इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन",
      enhanced
        ? "80 साल के बाद केंद्र का हिस्सा 500 रुपये महीना."
        : "60 से 79 तक केंद्र का हिस्सा 200 रुपये महीना. राज्य अपनी रकम जोड़ता है.",
      "ಇಂದಿರಾ ಗಾಂಧಿ ರಾಷ್ಟ್ರೀಯ ವೃದ್ಧಾಪ್ಯ ಪಿಂಚಣಿ",
      enhanced
        ? "80 ರ ನಂತರ ಕೇಂದ್ರದ ಪಾಲು ತಿಂಗಳಿಗೆ 500 ರೂಪಾಯಿ."
        : "60 ರಿಂದ 79 ರವರೆಗೆ ಕೇಂದ್ರದ ಪಾಲು 200 ರೂಪಾಯಿ. ರಾಜ್ಯ ಸೇರಿಸುತ್ತದೆ.",
      "இந்திரா காந்தி தேசிய முதியோர் ஓய்வூதியம்",
      enhanced
        ? "80க்குப் பின் மத்திய பங்கு மாதம் 500 ரூபாய்."
        : "60 முதல் 79 வரை மத்திய பங்கு மாதம் 200 ரூபாய். மாநிலம் சேர்க்கும்.",
      "ఇందిరా గాంధీ జాతీయ వృద్ధాప్య పింఛను",
      enhanced
        ? "80 తర్వాత కేంద్రం వాటా నెలకు 500 రూపాయలు."
        : "60 నుంచి 79 వరకు కేంద్రం వాటా 200 రూపాయలు. రాష్ట్రం కలుపుతుంది.",
      documents,
    ),
    reason: line(
      enhanced
        ? `You are ${age}, in the poor household range. From 80 the central old age pension is Rs 500 a month.`
        : `You are ${age}, in the poor household range, and not already on widow pension. From 60 to 79 the central share is Rs 200 a month.`,
      enhanced
        ? `आपकी उम्र ${age} है और परिवार गरीब सीमा में है. 80 के बाद केंद्र की वृद्धावस्था पेंशन 500 रुपये महीना है.`
        : `आपकी उम्र ${age} है, परिवार गरीब सीमा में है, और विधवा पेंशन पर नहीं हैं. 60 से 79 तक केंद्र का हिस्सा 200 रुपये महीना है.`,
      enhanced
        ? `ನಿಮ್ಮ ವಯಸ್ಸು ${age}, ಬಡ ಮಿತಿಯಲ್ಲಿ. 80 ರ ನಂತರ ಕೇಂದ್ರದ ವೃದ್ಧಾಪ್ಯ ಪಿಂಚಣಿ ತಿಂಗಳಿಗೆ 500 ರೂಪಾಯಿ.`
        : `ನಿಮ್ಮ ವಯಸ್ಸು ${age}, ಬಡ ಮಿತಿಯಲ್ಲಿ, ವಿಧವಾ ಪಿಂಚಣಿಯಲ್ಲಿ ಅಲ್ಲ. 60 ರಿಂದ 79 ರವರೆಗೆ ಕೇಂದ್ರದ ಪಾಲು 200 ರೂಪಾಯಿ.`,
      enhanced
        ? `வயது ${age}, ஏழை வரம்பில். 80க்குப் பின் மத்திய முதியோர் ஓய்வூதியம் மாதம் 500 ரூபாய்.`
        : `வயது ${age}, ஏழை வரம்பில், விதவை ஓய்வூதியத்தில் இல்லை. 60 முதல் 79 வரை மத்திய பங்கு மாதம் 200 ரூபாய்.`,
      enhanced
        ? `వయస్సు ${age}, పేద పరిధిలో. 80 తర్వాత కేంద్ర ముదిమి పింఛను నెలకు 500 రూపాయలు.`
        : `వయస్సు ${age}, పేద పరిధిలో, వితంతు పింఛనులో లేరు. 60 నుంచి 79 వరకు కేంద్రం వాటా 200 రూపాయలు.`,
    ),
  };
}

function disabilityPension(profile: Profile): Built | null {
  if (!profile.isDisabled) return null;
  const age = profile.age ?? 0;
  if (age < 18 || age > 79 || !isPoor(profile)) return null;
  const percent = profile.disabilityPercent;
  if (percent !== undefined && percent < 80) return null;
  const status: SchemeStatus = percent !== undefined && percent >= 80 ? "eligible" : "conditional";
  const documents = withDocs(withDocs(AADHAAR, RATION), [
    ["Disability certificate from the medical board", "Age proof"],
    ["मेडिकल बोर्ड का दिव्यांगता प्रमाण पत्र", "उम्र का प्रमाण"],
    ["ವೈದ್ಯಕೀಯ ಮಂಡಳಿಯ ಅಂಗವೈಕಲ್ಯ ಪ್ರಮಾಣಪತ್ರ", "ವಯಸ್ಸಿನ ಪುರಾವೆ"],
    ["மருத்துவக் குழுவின் மாற்றுத்திறன் சான்று", "வயது சான்று"],
    ["వైద్య బోర్డు వికలాంగత ధృవీకరణ పత్రం", "వయస్సు రుజువు"],
  ]);
  return {
    id: "igndps",
    source: "https://nsap.nic.in",
    nsap: true,
    status,
    copy: names(
      "Indira Gandhi National Disability Pension",
      "Central share is Rs 300 a month when disability is about 80 percent.",
      "इंदिरा गांधी राष्ट्रीय दिव्यांग पेंशन",
      "लगभग 80 प्रतिशत दिव्यांगता पर केंद्र का हिस्सा 300 रुपये महीना.",
      "ಇಂದಿರಾ ಗಾಂಧಿ ರಾಷ್ಟ್ರೀಯ ಅಂಗವೈಕಲ್ಯ ಪಿಂಚಣಿ",
      "ಸುಮಾರು 80 ರಷ್ಟು ಅಂಗವೈಕಲ್ಯಕ್ಕೆ ಕೇಂದ್ರದ ಪಾಲು ತಿಂಗಳಿಗೆ 300 ರೂಪಾಯಿ.",
      "இந்திரா காந்தி தேசிய மாற்றுத்திறன் ஓய்வூதியம்",
      "சுமார் 80 சதவீத மாற்றுத்திறனுக்கு மத்திய பங்கு மாதம் 300 ரூபாய்.",
      "ఇందిరా గాంధీ జాతీయ వికలాంగ పింఛను",
      "దాదాపు 80 శాతం వికలాంగతకు కేంద్రం వాటా నెలకు 300 రూపాయలు.",
      documents,
    ),
    reason: line(
      status === "eligible"
        ? `You reported about ${percent} percent disability, age ${age}, in a poor household. The central disability pension is Rs 300 a month.`
        : `You reported a disability, age ${age}, in a poor household. This pays only if a medical board certifies about 80 percent disability. Carry the certificate and let the VLE check.`,
      status === "eligible"
        ? `आपने करीब ${percent} प्रतिशत दिव्यांगता बताई, उम्र ${age}, परिवार गरीब सीमा में है. केंद्र की दिव्यांग पेंशन 300 रुपये महीना है.`
        : `आपने दिव्यांगता बताई, उम्र ${age}, परिवार गरीब सीमा में है. मेडिकल बोर्ड लगभग 80 प्रतिशत माने तभी यह पेंशन बनती है. प्रमाण पत्र ले जाइए.`,
      status === "eligible"
        ? `ನೀವು ಸುಮಾರು ${percent} ರಷ್ಟು ಅಂಗವೈಕಲ್ಯ ಹೇಳಿದ್ದೀರಿ, ವಯಸ್ಸು ${age}, ಬಡ ಕುಟುಂಬ. ಕೇಂದ್ರದ ಪಿಂಚಣಿ ತಿಂಗಳಿಗೆ 300 ರೂಪಾಯಿ.`
        : `ನೀವು ಅಂಗವೈಕಲ್ಯ ಹೇಳಿದ್ದೀರಿ, ವಯಸ್ಸು ${age}, ಬಡ ಕುಟುಂಬ. ವೈದ್ಯಕೀಯ ಮಂಡಳಿ ಸುಮಾರು 80 ರಷ್ಟು ಎಂದರೆ ಮಾತ್ರ ಇದು ಸಿಗುತ್ತದೆ.`,
      status === "eligible"
        ? `சுமார் ${percent} சதவீத மாற்றுத்திறன், வயது ${age}, ஏழை குடும்பம். மத்திய ஓய்வூதியம் மாதம் 300 ரூபாய்.`
        : `மாற்றுத்திறன் சொன்னீர்கள், வயது ${age}, ஏழை குடும்பம். மருத்துவக் குழு சுமார் 80 சதவீதம் என்றால் மட்டுமே இது கிடைக்கும்.`,
      status === "eligible"
        ? `దాదాపు ${percent} శాతం వికలాంగత, వయస్సు ${age}, పేద కుటుంబం. కేంద్ర పింఛను నెలకు 300 రూపాయలు.`
        : `వికలాంగత చెప్పారు, వయస్సు ${age}, పేద కుటుంబం. వైద్య బోర్డు దాదాపు 80 శాతం అన్నప్పుడే ఇది వస్తుంది.`,
    ),
  };
}

function pmKisan(profile: Profile): Built | null {
  if (!profile.isFarmer || !profile.landAcres || profile.landAcres <= 0) return null;
  const rich = (profile.annualIncome ?? 0) >= 1200000;
  const documents = withDocs(AADHAAR, [
    ["Land record in the family name (RTC, 7/12, or the state equivalent)", "Bank passbook"],
    ["परिवार के नाम की जमीन का रिकॉर्ड (आरटीसी, 7/12, या राज्य का फॉर्म)", "बैंक पासबुक"],
    ["ಕುಟುಂಬದ ಹೆಸರಿನ ಜಮೀನಿನ ದಾಖಲೆ (ಆರ್‌ಟಿಸಿ)", "ಬ್ಯಾಂಕ್ ಪಾಸ್ಬುಕ್"],
    ["குடும்பப் பெயரில் நிலப் பதிவு", "வங்கி பாஸ்புக்"],
    ["కుటుంబం పేరిట భూమి రికార్డు", "బ్యాంక్ పాస్‌బుక్"],
  ]);
  return {
    id: "pmkisan",
    source: "https://pmkisan.gov.in",
    nsap: false,
    status: rich ? "conditional" : "eligible",
    copy: names(
      "PM-KISAN",
      "Rs 6,000 a year, paid in three instalments, for a landholding farmer family.",
      "पीएम किसान",
      "जमीन रखने वाले किसान परिवार को साल में 6,000 रुपये, तीन किस्तों में.",
      "ಪಿಎಂ ಕಿಸಾನ್",
      "ಜಮೀನುಳ್ಳ ರೈತ ಕುಟುಂಬಕ್ಕೆ ವರ್ಷಕ್ಕೆ 6,000 ರೂಪಾಯಿ, ಮೂರು ಕಂತುಗಳಲ್ಲಿ.",
      "பிஎம் கிசான்",
      "நிலம் உள்ள விவசாயக் குடும்பத்துக்கு ஆண்டுக்கு 6,000 ரூபாய், மூன்று தவணைகளில்.",
      "పీఎం కిసాన్",
      "భూమి ఉన్న రైతు కుటుంబానికి ఏడాదికి 6,000 రూపాయలు, మూడు విడతల్లో.",
      documents,
    ),
    reason: line(
      rich
        ? `You farm about ${profile.landAcres} acres. PM-KISAN excludes income tax payers. At this income the VLE must check that the family is not an income tax payer before filing.`
        : `You farm about ${profile.landAcres} acres in the family name. PM-KISAN pays Rs 6,000 a year if the land record matches and the family does not pay income tax.`,
      rich
        ? `आप करीब ${profile.landAcres} एकड़ जोतते हैं. पीएम किसान आयकर दाताओं को नहीं देता. इस आय पर वीएलई पहले यह देखे कि परिवार आयकर नहीं भरता.`
        : `आप परिवार के नाम पर करीब ${profile.landAcres} एकड़ जोतते हैं. जमीन का रिकॉर्ड मिले और परिवार आयकर न भरता हो तो साल में 6,000 रुपये मिलते हैं.`,
      rich
        ? `ನೀವು ಸುಮಾರು ${profile.landAcres} ಎಕರೆ ಬೆಳೆಯುತ್ತೀರಿ. ಆದಾಯ ತೆರಿಗೆ ಕಟ್ಟುವವರಿಗೆ ಪಿಎಂ ಕಿಸಾನ್ ಇಲ್ಲ. ವಿಎಲ್ಇ ಮೊದಲು ಪರಿಶೀಲಿಸಲಿ.`
        : `ಕುಟುಂಬದ ಹೆಸರಿನಲ್ಲಿ ಸುಮಾರು ${profile.landAcres} ಎಕರೆ. ದಾಖಲೆ ಹೊಂದಿದರೆ ಮತ್ತು ಆದಾಯ ತೆರಿಗೆ ಇಲ್ಲದಿದ್ದರೆ ವರ್ಷಕ್ಕೆ 6,000 ರೂಪಾಯಿ.`,
      rich
        ? `சுமார் ${profile.landAcres} ஏக்கர். வருமான வரி செலுத்துவோருக்கு பிஎம் கிசான் இல்லை. விஎல்இ முதலில் பார்க்கட்டும்.`
        : `குடும்பப் பெயரில் சுமார் ${profile.landAcres} ஏக்கர். பதிவு பொருந்தினால், வருமான வரி இல்லையென்றால் ஆண்டுக்கு 6,000 ரூபாய்.`,
      rich
        ? `దాదాపు ${profile.landAcres} ఎకరాలు. ఆదాయపు పన్ను కట్టేవారికి పీఎం కిసాన్ లేదు. విఎల్ఇ ముందు చూడాలి.`
        : `కుటుంబం పేరిట దాదాపు ${profile.landAcres} ఎకరాలు. రికార్డు కుదిరితే, ఆదాయపు పన్ను లేకపోతే ఏడాదికి 6,000 రూపాయలు.`,
    ),
  };
}

function pmay(profile: Profile): Built | null {
  if (profile.hasHouse !== false || !isPoor(profile)) return null;
  const documents = withDocs(withDocs(AADHAAR, RATION), [
    ["Awaas list print if the VLE can pull it"],
    ["आवास सूची की पर्ची, वीएलई निकाल सके तो"],
    ["ಆವಾಸ್ ಪಟ್ಟಿ, ವಿಎಲ್ಇ ತೆಗೆಯಬಹುದಾದರೆ"],
    ["ஆவாஸ் பட்டியல், விஎல்இ எடுக்க முடியுமானால்"],
    ["ఆవాస్ జాబితా, విఎల్ఇ తీయగలిగితే"],
  ]);
  return {
    id: "pmayg",
    source: "https://pmayg.nic.in",
    nsap: false,
    status: "eligible",
    copy: names(
      "PMAY-G rural house",
      "About Rs 1.20 lakh in the plains and Rs 1.30 lakh in hill and difficult areas, if the family is on the housing list.",
      "पीएमएवाई ग्रामीण आवास",
      "मैदान में करीब 1.20 लाख और पहाड़ी या कठिन इलाके में 1.30 लाख, अगर परिवार आवास सूची में हो.",
      "ಪಿಎಂಎವೈ ಗ್ರಾಮೀಣ ಮನೆ",
      "ಬಯಲಿನಲ್ಲಿ ಸುಮಾರು 1.20 ಲಕ್ಷ, ಗುಡ್ಡ ಮತ್ತು ಕಠಿಣ ಪ್ರದೇಶದಲ್ಲಿ 1.30 ಲಕ್ಷ, ಪಟ್ಟಿಯಲ್ಲಿದ್ದರೆ.",
      "பிஎம்ஏவை கிராம வீடு",
      "சமவெளியில் சுமார் 1.20 லட்சம், மலை மற்றும் கடின பகுதியில் 1.30 லட்சம், பட்டியலில் இருந்தால்.",
      "పీఎంఏవై గ్రామీణ ఇల్లు",
      "మైదానంలో దాదాపు 1.20 లక్షలు, కొండ మరియు కఠిన ప్రాంతంలో 1.30 లక్షలు, జాబితాలో ఉంటే.",
      documents,
    ),
    reason: line(
      "You said there is no pucca house, and the income is in the poor range. PMAY-G is for rural families on the SECC or Awaas list. The VLE checks that list before anyone is sanctioned.",
      "आपने कहा पक्का घर नहीं है, और आय गरीब सीमा में है. पीएमएवाई ग्रामीण उन परिवारों के लिए है जो एसईसीसी या आवास सूची में हैं. मंजूरी से पहले वीएलई वह सूची देखता है.",
      "ಪಕ್ಕಾ ಮನೆ ಇಲ್ಲ ಎಂದು ಹೇಳಿದ್ದೀರಿ, ಆದಾಯ ಬಡ ಮಿತಿಯಲ್ಲಿ. ಪಿಎಂಎವೈ ಗ್ರಾಮೀಣವು ಎಸ್‌ಇಸಿಸಿ ಅಥವಾ ಆವಾಸ್ ಪಟ್ಟಿಯ ಕುಟುಂಬಗಳಿಗೆ. ಅನುಮೋದನೆಗೆ ಮುನ್ನ ವಿಎಲ್ಇ ಪಟ್ಟಿ ನೋಡುತ್ತಾರೆ.",
      "பக்கா வீடு இல்லை என்றீர்கள், வருமானம் ஏழை வரம்பில். பிஎம்ஏவை கிராமம் எஸ்இசிசி அல்லது ஆவாஸ் பட்டியல் குடும்பங்களுக்கு. அனுமதிக்கு முன் விஎல்இ பட்டியலைப் பார்ப்பார்.",
      "పక్కా ఇల్లు లేదు అన్నారు, ఆదాయం పేద పరిధిలో. పీఎంఏవై గ్రామీణం ఎస్ఇసిసి లేదా ఆవాస్ జాబితా కుటుంబాలకు. ఆమోదానికి ముందు విఎల్ఇ జాబితా చూస్తారు.",
    ),
  };
}

function ujjwala(profile: Profile): Built | null {
  if (profile.gender !== "female" || profile.hasLpg !== false || !isPoor(profile)) return null;
  if ((profile.age ?? 0) < 18) return null;
  const documents = withDocs(withDocs(AADHAAR, RATION), [
    ["Address proof", "Photo of the woman applicant"],
    ["पते का प्रमाण", "आवेदक महिला की फोटो"],
    ["ವಿಳಾಸದ ಪುರಾವೆ", "ಅರ್ಜಿದಾರ ಮಹಿಳೆಯ ಫೋಟೋ"],
    ["முகவரி சான்று", "விண்ணப்ப பெண்ணின் புகைப்படம்"],
    ["చిరునామా రుజువు", "దరఖాస్తు మహిళ ఫోటో"],
  ]);
  return {
    id: "ujjwala",
    source: "https://www.pmuy.gov.in",
    nsap: false,
    status: "eligible",
    copy: names(
      "PM Ujjwala",
      "An LPG connection in the woman's name for a poor household that does not have one.",
      "पीएम उज्जवला",
      "गरीब परिवार की महिला के नाम पर एलपीजी कनेक्शन, जहां कनेक्शन नहीं है.",
      "ಪಿಎಂ ಉಜ್ವಲ",
      "ಗ್ಯಾಸ್ ಇಲ್ಲದ ಬಡ ಕುಟುಂಬದ ಮಹಿಳೆಯ ಹೆಸರಿನಲ್ಲಿ ಎಲ್‌ಪಿಜಿ ಸಂಪರ್ಕ.",
      "பிஎம் உஜ்ஜ்வலா",
      "கேஸ் இல்லாத ஏழை குடும்பப் பெண் பெயரில் எல்பிஜி இணைப்பு.",
      "పీఎం ఉజ్వల",
      "గ్యాస్ లేని పేద కుటుంబ మహిళ పేరిట ఎల్పీజీ కనెక్షన్.",
      documents,
    ),
    reason: line(
      "You are a woman in a poor household and there is no LPG connection. Ujjwala issues the connection in the woman's name. The distributor still checks the deprivation list.",
      "आप गरीब परिवार की महिला हैं और एलपीजी कनेक्शन नहीं है. उज्जवला कनेक्शन महिला के नाम पर बनता है. वितरक वंचन सूची फिर भी देखता है.",
      "ನೀವು ಬಡ ಕುಟುಂಬದ ಮಹಿಳೆ, ಎಲ್‌ಪಿಜಿ ಇಲ್ಲ. ಉಜ್ವಲ ಸಂಪರ್ಕ ಮಹಿಳೆಯ ಹೆಸರಿನಲ್ಲಿ ಬರುತ್ತದೆ. ವಿತರಕರು ಪಟ್ಟಿ ನೋಡುತ್ತಾರೆ.",
      "ஏழை குடும்பப் பெண், எல்பிஜி இல்லை. உஜ்ஜ்வலா இணைப்பு பெண் பெயரில் வரும். விநியோகஸ்தர் பட்டியலைப் பார்ப்பார்.",
      "పేద కుటుంబ మహిళ, ఎల్పీజీ లేదు. ఉజ్వల కనెక్షన్ మహిళ పేరిట వస్తుంది. పంపిణీదారు జాబితా చూస్తారు.",
    ),
  };
}

function gruha(profile: Profile): Built | null {
  if (profile.state !== "Karnataka" || profile.gender !== "female" || !isPoor(profile)) return null;
  if (!profile.isWidow && !profile.isWomanHead) return null;
  const documents = withDocs(AADHAAR, [
    ["Ration card with the woman as head of family", "Bank passbook in her name"],
    ["राशन कार्ड जिसमें महिला परिवार की मुखिया हो", "उन्हीं के नाम की बैंक पासबुक"],
    ["ಮಹಿಳೆ ಕುಟುಂಬ ಮುಖ್ಯಸ್ಥೆಯಾಗಿರುವ ಪಡಿತರ ಚೀಟಿ", "ಆಕೆಯ ಹೆಸರಿನ ಬ್ಯಾಂಕ್ ಪಾಸ್ಬುಕ್"],
    ["குடும்பத் தலைவியாக பெண் இருக்கும் ரேஷன் கார்டு", "அவர் பெயரில் வங்கி பாஸ்புக்"],
    ["కుటుంబ పెద్దగా మహిళ ఉన్న రేషన్ కార్డు", "ఆమె పేరిట బ్యాంక్ పాస్‌బుక్"],
  ]);
  return {
    id: "gruha",
    source: "https://gruhalakshmi.karnataka.gov.in",
    nsap: false,
    status: "eligible",
    copy: names(
      "Karnataka Gruha Lakshmi",
      "Rs 2,000 a month to the woman head of an eligible Karnataka ration card household.",
      "कर्नाटक गृह लक्ष्मी",
      "कर्नाटक के पात्र राशन कार्ड पर परिवार की मुखिया को 2,000 रुपये महीना.",
      "ಕರ್ನಾಟಕ ಗೃಹ ಲಕ್ಷ್ಮಿ",
      "ಅರ್ಹ ಪಡಿತರ ಚೀಟಿಯ ಕುಟುಂಬ ಮುಖ್ಯಸ್ಥೆಗೆ ತಿಂಗಳಿಗೆ 2,000 ರೂಪಾಯಿ.",
      "கர்நாடக கிருஹ லட்சுமி",
      "தகுதியான ரேஷன் குடும்பத் தலைவிக்கு மாதம் 2,000 ரூபாய்.",
      "కర్ణాటక గృహ లక్ష్మి",
      "అర్హ రేషన్ కార్డు కుటుంబ పెద్దకు నెలకు 2,000 రూపాయలు.",
      documents,
    ),
    reason: line(
      profile.isWidow
        ? "You live in Karnataka, you are a widow, and the income is in the poor range. Gruha Lakshmi pays the woman head of an eligible ration card household Rs 2,000 a month. A widow is treated here as the head. The counter still matches the ration card."
        : "You live in Karnataka, you said you head the family, and the income is in the poor range. Gruha Lakshmi pays Rs 2,000 a month if the ration card names you as head.",
      profile.isWidow
        ? "आप कर्नाटक में रहती हैं, विधवा हैं, और आय गरीब सीमा में है. गृह लक्ष्मी पात्र राशन कार्ड की मुखिया को 2,000 रुपये महीना देती है. यहां विधवा को मुखिया माना गया है. काउंटर राशन कार्ड मिलाता है."
        : "आप कर्नाटक में रहती हैं, परिवार की मुखिया हैं, और आय गरीब सीमा में है. राशन कार्ड पर आपका नाम मुखिया के रूप में हो तो 2,000 रुपये महीना.",
      profile.isWidow
        ? "ನೀವು ಕರ್ನಾಟಕದಲ್ಲಿ, ವಿಧವೆ, ಆದಾಯ ಬಡ ಮಿತಿಯಲ್ಲಿ. ಗೃಹ ಲಕ್ಷ್ಮಿ ಅರ್ಹ ಪಡಿತರ ಚೀಟಿಯ ಮುಖ್ಯಸ್ಥೆಗೆ ತಿಂಗಳಿಗೆ 2,000 ರೂಪಾಯಿ. ಇಲ್ಲಿ ವಿಧವೆಯನ್ನು ಮುಖ್ಯಸ್ಥೆ ಎಂದು ಇಟ್ಟಿದ್ದೇವೆ. ಕೌಂಟರ್ ಚೀಟಿ ಹೋಲಿಸುತ್ತದೆ."
        : "ನೀವು ಕರ್ನಾಟಕದಲ್ಲಿ, ಕುಟುಂಬ ಮುಖ್ಯಸ್ಥೆ, ಆದಾಯ ಬಡ ಮಿತಿಯಲ್ಲಿ. ಪಡಿತರ ಚೀಟಿಯಲ್ಲಿ ನಿಮ್ಮ ಹೆಸರು ಮುಖ್ಯಸ್ಥೆಯಾಗಿದ್ದರೆ ತಿಂಗಳಿಗೆ 2,000 ರೂಪಾಯಿ.",
      profile.isWidow
        ? "கர்நாடகத்தில் வசிக்கிறீர்கள், விதவை, வருமானம் ஏழை வரம்பில். கிருஹ லட்சுமி தகுதியான ரேஷன் தலைவிக்கு மாதம் 2,000 ரூபாய். இங்கு விதவையைத் தலைவியாக வைத்தோம். கவுண்டர் அட்டையைப் பொருத்தும்."
        : "கர்நாடகத்தில், குடும்பத் தலைவி, வருமானம் ஏழை வரம்பில். ரேஷன் கார்டில் தலைவியாக பெயர் இருந்தால் மாதம் 2,000 ரூபாய்.",
      profile.isWidow
        ? "కర్ణాటకలో ఉన్నారు, వితంతువు, ఆదాయం పేద పరిధిలో. గృహ లక్ష్మి అర్హ రేషన్ పెద్దకు నెలకు 2,000 రూపాయలు. ఇక్కడ వితంతువును పెద్దగా పెట్టాం. కౌంటర్ కార్డు సరిచూస్తుంది."
        : "కర్ణాటకలో, కుటుంబ పెద్ద, ఆదాయం పేద పరిధిలో. రేషన్ కార్డులో పెద్దగా పేరు ఉంటే నెలకు 2,000 రూపాయలు.",
    ),
  };
}

function svanidhi(profile: Profile): Built | null {
  if (!profile.isStreetVendor) return null;
  const documents = withDocs(AADHAAR, [
    ["Street vendor certificate or a letter from the urban local body", "Bank passbook"],
    ["स्ट्रीट वेंडर प्रमाण पत्र या शहरी निकाय का पत्र", "बैंक पासबुक"],
    ["ಬೀದಿ ವ್ಯಾಪಾರಿ ಪ್ರಮಾಣಪತ್ರ ಅಥವಾ ನಗರ ಸಂಸ್ಥೆಯ ಪತ್ರ", "ಬ್ಯಾಂಕ್ ಪಾಸ್ಬುಕ್"],
    ["தெரு வியாபாரி சான்று அல்லது நகர அமைப்பின் கடிதம்", "வங்கி பாஸ்புக்"],
    ["వీధి వ్యాపారి ధృవీకరణ పత్రం లేదా నగర సంస్థ లేఖ", "బ్యాంక్ పాస్‌బుక్"],
  ]);
  return {
    id: "svanidhi",
    source: "https://pmsvanidhi.mohua.gov.in",
    nsap: false,
    status: "eligible",
    copy: names(
      "PM SVANidhi",
      "A working capital loan of Rs 10,000 first, then Rs 20,000, then Rs 50,000, with an interest subsidy. This is a loan, not a grant.",
      "पीएम स्वनिधि",
      "पहले 10,000, फिर 20,000, फिर 50,000 रुपये का कार्यशील कर्ज, ब्याज सब्सिडी के साथ. यह कर्ज है, अनुदान नहीं.",
      "ಪಿಎಂ ಸ್ವನಿಧಿ",
      "ಮೊದಲು 10,000, ನಂತರ 20,000, ನಂತರ 50,000 ರೂಪಾಯಿ ಬಂಡವಾಳ ಸಾಲ, ಬಡ್ಡಿ ಸಹಾಯಧನದೊಂದಿಗೆ. ಇದು ಸಾಲ, ಅನುದಾನವಲ್ಲ.",
      "பிஎம் ஸ்வநிதி",
      "முதலில் 10,000, பின் 20,000, பின் 50,000 ரூபாய் மூலதனக் கடன், வட்டி மானியத்துடன். இது கடன், மானியம் அல்ல.",
      "పీఎం స్వనిధి",
      "మొదట 10,000, తర్వాత 20,000, తర్వాత 50,000 రూపాయల పని మూలధన రుణం, వడ్డీ సబ్సిడీతో. ఇది రుణం, గ్రాంటు కాదు.",
      documents,
    ),
    reason: line(
      "You sell as a street vendor. PM SVANidhi can lend working capital if the city recognises you as a vendor. The first loan is Rs 10,000.",
      "आप सड़क पर बेचते हैं. शहर आपको विक्रेता माने तो पीएम स्वनिधि कार्यशील कर्ज दे सकता है. पहला कर्ज 10,000 रुपये का है.",
      "ನೀವು ಬೀದಿಯಲ್ಲಿ ಮಾರಾಟ ಮಾಡುತ್ತೀರಿ. ನಗರ ನಿಮ್ಮನ್ನು ವ್ಯಾಪಾರಿ ಎಂದು ಗುರುತಿಸಿದರೆ ಪಿಎಂ ಸ್ವನಿಧಿ ಬಂಡವಾಳ ಸಾಲ ಕೊಡಬಹುದು. ಮೊದಲ ಸಾಲ 10,000 ರೂಪಾಯಿ.",
      "தெருவில் விற்கிறீர்கள். நகரம் உங்களை வியாபாரியாக ஏற்றால் பிஎம் ஸ்வநிதி மூலதனக் கடன் தரும். முதல் கடன் 10,000 ரூபாய்.",
      "వీధిలో అమ్ముతారు. నగరం మిమ్మల్ని వ్యాపారిగా గుర్తిస్తే పీఎం స్వనిధి మూలధన రుణం ఇవ్వగలదు. మొదటి రుణం 10,000 రూపాయలు.",
    ),
  };
}

function scholarship(profile: Profile): Built | null {
  if (!profile.isStudent) return null;
  if (profile.category !== "SC" && profile.category !== "ST") return null;
  if ((profile.annualIncome ?? 0) > 250000) return null;
  const documents = withDocs(AADHAAR, [
    ["Caste certificate", "Income certificate", "Previous marksheet", "Institute bonafide"],
    ["जाति प्रमाण पत्र", "आय प्रमाण पत्र", "पिछली मार्कशीट", "संस्थान का बोनाफाइड"],
    ["ಜಾತಿ ಪ್ರಮಾಣಪತ್ರ", "ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ", "ಹಿಂದಿನ ಅಂಕಪಟ್ಟಿ", "ಕಾಲೇಜು ಬೋನಾಫೈಡ್"],
    ["சாதி சான்று", "வருமான சான்று", "முந்தைய மதிப்பெண்", "கல்லூரி போனாபைட்"],
    ["కుల ధృవీకరణ పత్రం", "ఆదాయ ధృవీకరణ పత్రం", "మునుపటి మార్కులు", "కళాశాల బోనాఫైడ్"],
  ]);
  return {
    id: "scholarship",
    source: "https://scholarships.gov.in",
    nsap: false,
    status: "eligible",
    copy: names(
      "Pre and post matric scholarship for SC and ST students",
      "Fee support and a maintenance allowance when family income is at or below Rs 2,50,000 a year. Apply on the National Scholarship Portal.",
      "एससी और एसटी छात्रों की प्री और पोस्ट मैट्रिक छात्रवृत्ति",
      "परिवार की सालाना आय 2,50,000 रुपये या कम हो तो फीस सहायता और भरण पोषण. राष्ट्रीय छात्रवृत्ति पोर्टल पर आवेदन.",
      "ಎಸ್‌ಸಿ ಮತ್ತು ಎಸ್‌ಟಿ ವಿದ್ಯಾರ್ಥಿಗಳ ಪೂರ್ವ ಮತ್ತು ನಂತರದ ಮೆಟ್ರಿಕ್ ವಿದ್ಯಾರ್ಥಿವೇತನ",
      "ಕುಟುಂಬದ ವಾರ್ಷಿಕ ಆದಾಯ 2,50,000 ರೂಪಾಯಿ ಅಥವಾ ಕಡಿಮೆ ಇದ್ದರೆ ಶುಲ್ಕ ಸಹಾಯ. ರಾಷ್ಟ್ರೀಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ಪೋರ್ಟಲ್.",
      "எஸ்சி மற்றும் எஸ்டி மாணவர் முன் மற்றும் பின் மெட்ரிக் உதவித்தொகை",
      "குடும்ப ஆண்டு வருமானம் 2,50,000 ரூபாய் அல்லது குறைவு என்றால் கட்டண உதவி. தேசிய புலமைப்பரிசில் தளம்.",
      "ఎస్సీ మరియు ఎస్టీ విద్యార్థుల ప్రీ మరియు పోస్ట్ మెట్రిక్ స్కాలర్‌షిప్",
      "కుటుంబ వార్షిక ఆదాయం 2,50,000 రూపాయలు లేదా తక్కువైతే ఫీజు సాయం. జాతీయ స్కాలర్‌షిప్ పోర్టల్.",
      documents,
    ),
    reason: line(
      `You are a student in the ${profile.category} category and family income is ${money(profile)}, within the Rs 2,50,000 ceiling used by the central SC and ST scholarships.`,
      `आप ${profile.category} वर्ग के छात्र हैं और परिवार की आय ${money(profile)} है, जो केंद्रीय एससी और एसटी छात्रवृत्ति की 2,50,000 रुपये की सीमा के अंदर है.`,
      `ನೀವು ${profile.category} ವರ್ಗದ ವಿದ್ಯಾರ್ಥಿ, ಕುಟುಂಬದ ಆದಾಯ ${money(profile)}, ಕೇಂದ್ರ ಎಸ್‌ಸಿ ಮತ್ತು ಎಸ್‌ಟಿ ವಿದ್ಯಾರ್ಥಿವೇತನದ 2,50,000 ರೂಪಾಯಿ ಮಿತಿಯೊಳಗೆ.`,
      `நீங்கள் ${profile.category} பிரிவு மாணவர், குடும்ப வருமானம் ${money(profile)}, மத்திய எஸ்சி மற்றும் எஸ்டி உதவித்தொகையின் 2,50,000 ரூபாய் வரம்புக்குள்.`,
      `మీరు ${profile.category} వర్గం విద్యార్థి, కుటుంబ ఆదాయం ${money(profile)}, కేంద్ర ఎస్సీ మరియు ఎస్టీ స్కాలర్‌షిప్ 2,50,000 రూపాయల పరిమితిలో.`,
    ),
  };
}

function ayushman(profile: Profile): Built | null {
  const age = profile.age ?? 0;
  const senior = age >= 70;
  const poor = isPoor(profile);
  if (!senior && !poor) return null;
  const documents = withDocs(AADHAAR, [
    ["Ration card", "Mobile number for the Ayushman card check"],
    ["राशन कार्ड", "आयुष्मान कार्ड जांच के लिए मोबाइल नंबर"],
    ["ಪಡಿತರ ಚೀಟಿ", "ಆಯುಷ್ಮಾನ್ ಕಾರ್ಡ್ ಪರಿಶೀಲನೆಗೆ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ"],
    ["ரேஷன் கார்டு", "ஆயுஷ்மான் அட்டை சரிபார்ப்புக்கு கைபேசி எண்"],
    ["రేషన్ కార్డు", "ఆయుష్మాన్ కార్డు పరిశీలనకు మొబైల్ నంబర్"],
  ]);
  return {
    id: "pmjay",
    source: "https://pmjay.gov.in",
    nsap: false,
    status: senior ? "eligible" : "conditional",
    copy: names(
      "Ayushman Bharat PM-JAY",
      senior
        ? "Hospital cover up to Rs 5 lakh a year. From October 2024, people aged 70 and above are covered even without the income test."
        : "Hospital cover up to Rs 5 lakh a year if the family is on the PM-JAY list.",
      "आयुष्मान भारत पीएम जय",
      senior
        ? "अस्पताल कवर साल में 5 लाख रुपये तक. अक्टूबर 2024 से 70 और उससे ऊपर वालों को आय परीक्षा के बिना भी कवर है."
        : "परिवार पीएम जय सूची में हो तो अस्पताल कवर साल में 5 लाख रुपये तक.",
      "ಆಯುಷ್ಮಾನ್ ಭಾರತ್ ಪಿಎಂ ಜೆಎವೈ",
      senior
        ? "ಆಸ್ಪತ್ರೆ ರಕ್ಷಣೆ ವರ್ಷಕ್ಕೆ 5 ಲಕ್ಷದವರೆಗೆ. ಅಕ್ಟೋಬರ್ 2024 ರಿಂದ 70 ಮತ್ತು ಮೇಲ್ಪಟ್ಟವರಿಗೆ ಆದಾಯ ಪರೀಕ್ಷೆ ಇಲ್ಲದೆ."
        : "ಕುಟುಂಬ ಪಿಎಂ ಜೆಎವೈ ಪಟ್ಟಿಯಲ್ಲಿದ್ದರೆ ಆಸ್ಪತ್ರೆ ರಕ್ಷಣೆ ವರ್ಷಕ್ಕೆ 5 ಲಕ್ಷದವರೆಗೆ.",
      "ஆயுஷ்மான் பாரத் பிஎம் ஜேஏஒய்",
      senior
        ? "மருத்துவமனை கவர் ஆண்டுக்கு 5 லட்சம் வரை. அக்டோபர் 2024 முதல் 70 மற்றும் அதற்கு மேல் உள்ளோருக்கு வருமான சோதனை இல்லாமல்."
        : "குடும்பம் பிஎம் ஜேஏஒய் பட்டியலில் இருந்தால் மருத்துவமனை கவர் ஆண்டுக்கு 5 லட்சம் வரை.",
      "ఆయుష్మాన్ భారత్ పీఎం జేఏవై",
      senior
        ? "ఆసుపత్రి కవర్ ఏడాదికి 5 లక్షల వరకు. అక్టోబర్ 2024 నుంచి 70 మరియు పైబడిన వారికి ఆదాయ పరీక్ష లేకుండా."
        : "కుటుంబం పీఎం జేఏవై జాబితాలో ఉంటే ఆసుపత్రి కవర్ ఏడాదికి 5 లక్షల వరకు.",
      documents,
    ),
    reason: line(
      senior
        ? `You are ${age}. Ayushman Bharat covers citizens aged 70 and above for hospital care up to Rs 5 lakh a year, without the old income test. The VLE still generates or finds the card.`
        : `Income ${money(profile)} is in the poor range, so the family may be on the PM-JAY list. That list, not this form, decides the Rs 5 lakh hospital cover. Ask the VLE to search the name.`,
      senior
        ? `आपकी उम्र ${age} है. आयुष्मान भारत 70 और उससे ऊपर के नागरिकों को साल में 5 लाख रुपये तक अस्पताल कवर देता है, पुरानी आय परीक्षा के बिना. वीएलई कार्ड निकालता या ढूंढता है.`
        : `आय ${money(profile)} गरीब सीमा में है, इसलिए परिवार पीएम जय सूची में हो सकता है. 5 लाख का अस्पताल कवर वही सूची तय करती है, यह फॉर्म नहीं. वीएलई से नाम खोजवाइए.`,
      senior
        ? `ನಿಮ್ಮ ವಯಸ್ಸು ${age}. ಆಯುಷ್ಮಾನ್ ಭಾರತ್ 70 ಮತ್ತು ಮೇಲ್ಪಟ್ಟವರಿಗೆ ವರ್ಷಕ್ಕೆ 5 ಲಕ್ಷದವರೆಗೆ ಆಸ್ಪತ್ರೆ ರಕ್ಷಣೆ ಕೊಡುತ್ತದೆ. ವಿಎಲ್ಇ ಕಾರ್ಡ್ ಹುಡುಕುತ್ತಾರೆ.`
        : `ಆದಾಯ ${money(profile)} ಬಡ ಮಿತಿಯಲ್ಲಿ ಇದೆ, ಆದ್ದರಿಂದ ಕುಟುಂಬ ಪಿಎಂ ಜೆಎವೈ ಪಟ್ಟಿಯಲ್ಲಿರಬಹುದು. 5 ಲಕ್ಷದ ರಕ್ಷಣೆಯನ್ನು ಆ ಪಟ್ಟಿ ನಿರ್ಧರಿಸುತ್ತದೆ. ವಿಎಲ್ಇ ಹೆಸರು ಹುಡುಕಲಿ.`,
      senior
        ? `வயது ${age}. ஆயுஷ்மான் பாரத் 70 மற்றும் அதற்கு மேல் உள்ளோருக்கு ஆண்டுக்கு 5 லட்சம் வரை மருத்துவமனை கவர் தரும். விஎல்இ அட்டையைத் தேடுவார்.`
        : `வருமானம் ${money(profile)} ஏழை வரம்பில் உள்ளது, எனவே குடும்பம் பிஎம் ஜேஏஒய் பட்டியலில் இருக்கலாம். 5 லட்ச கவரை அந்தப் பட்டியல் முடிவு செய்கிறது. விஎல்இ பெயரைத் தேடட்டும்.`,
      senior
        ? `వయస్సు ${age}. ఆయుష్మాన్ భారత్ 70 మరియు పైబడిన వారికి ఏడాదికి 5 లక్షల వరకు ఆసుపత్రి కవర్ ఇస్తుంది. విఎల్ఇ కార్డు వెతకాలి.`
        : `ఆదాయం ${money(profile)} పేద పరిధిలో ఉంది, కాబట్టి కుటుంబం పీఎం జేఏవై జాబితాలో ఉండవచ్చు. 5 లక్షల కవర్ ఆ జాబితా నిర్ణయిస్తుంది. విఎల్ఇ పేరు వెతకాలి.`,
    ),
  };
}

function names(
  enName: string,
  enBenefit: string,
  hiName: string,
  hiBenefit: string,
  knName: string,
  knBenefit: string,
  taName: string,
  taBenefit: string,
  teName: string,
  teBenefit: string,
  documents: string[][],
): LangCopy {
  const langs: Lang[] = ["en", "hi", "kn", "ta", "te"];
  const labels = [
    [enName, enBenefit],
    [hiName, hiBenefit],
    [knName, knBenefit],
    [taName, taBenefit],
    [teName, teBenefit],
  ];
  const copy = {} as LangCopy;
  langs.forEach((lang, index) => {
    copy[lang] = {
      name: labels[index][0],
      benefit: labels[index][1],
      documents: documents[index],
    };
  });
  return copy;
}
