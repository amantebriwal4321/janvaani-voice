import { formatInr, maskAadhaar } from "./text";
import type { FieldId, Lang, Profile } from "./types";

export const LOCALE: Record<Lang, string> = {
  en: "en-IN",
  hi: "hi-IN",
  kn: "kn-IN",
  ta: "ta-IN",
  te: "te-IN",
};

export const LANG_LABEL: Record<Lang, string> = {
  en: "English",
  hi: "हिन्दी",
  kn: "ಕನ್ನಡ",
  ta: "தமிழ்",
  te: "తెలుగు",
};

type Pack = Record<Lang, string>;

function pack(en: string, hi: string, kn: string, ta: string, te: string): Pack {
  return { en, hi, kn, ta, te };
}

export const UI = {
  speak: pack("Speak", "बोलिए", "ಮಾತನಾಡಿ", "பேசுங்கள்", "మాట్లాడండి"),
  details: pack("Details", "विवरण", "ವಿವರ", "விவரம்", "వివరాలు"),
  schemes: pack("Schemes", "योजनाएं", "ಯೋಜನೆಗಳು", "திட்டங்கள்", "పథకాలు"),
  confirm: pack("Confirm", "पुष्टि", "ಖಚಿತ", "உறுதி", "నిర్ధారణ"),
  slip: pack("Slip", "पर्ची", "ಚೀಟಿ", "சீட்டு", "స్లిప్"),
  useThis: pack("Use this", "इसे लो", "ಇದನ್ನು ಇಡಿ", "இதை வையுங்கள்", "దీన్ని వాడండి"),
  listening: pack("Listening", "सुन रहा हूं", "ಕೇಳುತ್ತಿದ್ದೇನೆ", "கேட்டுக் கொண்டிருக்கிறேன்", "వింటున్నాను"),
  tapMic: pack("Tap the mic and speak", "माइक दबाकर बोलिए", "ಮೈಕ್ ಒತ್ತಿ ಮಾತನಾಡಿ", "மைக்கைத் தொட்டுப் பேசுங்கள்", "మైక్ నొక్కి మాట్లాడండి"),
  typeInstead: pack("Or type", "या टाइप करें", "ಅಥವಾ ಟೈಪ್ ಮಾಡಿ", "அல்லது தட்டச்சு செய்யுங்கள்", "లేదా టైప్ చేయండి"),
  replay: pack("Say it again", "फिर से बोलो", "ಮತ್ತೆ ಹೇಳಿ", "மீண்டும் சொல்லுங்கள்", "మళ్ళీ చెప్పండి"),
  missed: pack(
    "I did not catch that. Try the example under the box.",
    "समझ नहीं आया. नीचे दिए उदाहरण की तरह बोलिए.",
    "ಅರ್ಥವಾಗಲಿಲ್ಲ. ಕೆಳಗಿನ ಉದಾಹರಣೆಯಂತೆ ಹೇಳಿ.",
    "புரியவில்லை. கீழே உள்ள எடுத்துக்காட்டு போல சொல்லுங்கள்.",
    "అర్థం కాలేదు. కింది ఉదాహరణలా చెప్పండి.",
  ),
  noSpeech: pack(
    "This browser has no speech recognition. Type instead. The rest of the flow is the same.",
    "इस ब्राउजर में स्पीच पहचान नहीं है. टाइप कीजिए. बाकी तरीका वही है.",
    "ಈ ಬ್ರೌಸರಿನಲ್ಲಿ ಮಾತು ಗುರುತಿಸುವುದಿಲ್ಲ. ಟೈಪ್ ಮಾಡಿ. ಉಳಿದ ಹಾದಿ ಅಷ್ಟೇ.",
    "இந்த உலாவியில் பேச்சு அறிதல் இல்லை. தட்டச்சு செய்யுங்கள். மற்ற பாதை அதே.",
    "ఈ బ్రౌజరులో మాట గుర్తింపు లేదు. టైప్ చేయండి. మిగతా దారి అదే.",
  ),
  empty: pack(
    "Say or type a sentence first.",
    "पहले एक वाक्य बोलिए या लिखिए.",
    "ಮೊದಲು ಒಂದು ವಾಕ್ಯ ಹೇಳಿ ಅಥವಾ ಬರೆಯಿರಿ.",
    "முதலில் ஒரு வாக்கியம் சொல்லுங்கள் அல்லது எழுதுங்கள்.",
    "ముందు ఒక వాక్యం చెప్పండి లేదా రాయండి.",
  ),
  caught: pack("Heard", "सुना", "ಕೇಳಿದ್ದು", "கேட்டது", "విన్నది"),
  readBack: pack("Read it back", "पढ़कर सुनाओ", "ಓದಿ ಹೇಳಿ", "படித்துச் சொல்லுங்கள்", "చదివి చెప్పండి"),
  yesSlip: pack("Haan, sahi hai", "हां, सही है", "ಹೌದು, ಸರಿ", "ஆம், சரி", "అవును, సరే"),
  noFix: pack("Nahi, suno", "नहीं, सुनो", "ಇಲ್ಲ, ಕೇಳಿ", "இல்லை, கேளுங்கள்", "కాదు, వినండి"),
  changeWhat: pack(
    "What should I change?",
    "क्या बदलना है?",
    "ಏನು ಬದಲಾಯಿಸಲಿ?",
    "எதை மாற்றவேண்டும்?",
    "ఏమి మార్చాలి?",
  ),
  notHeard: pack(
    "Say haan if this is right, or say the fact to change.",
    "सही हो तो हां बोलिए, वरना जो बदलना है वह बोलिए.",
    "ಸರಿಯಿದ್ದರೆ ಹೌದು ಹೇಳಿ, ಇಲ್ಲದಿದ್ದರೆ ತಪ್ಪನ್ನು ಹೇಳಿ.",
    "சரி என்றால் ஆம் சொல்லுங்கள், இல்லையென்றால் தவறைச் சொல்லுங்கள்.",
    "సరిగ్గా ఉంటే అవును అనండి, లేకపోతే తప్పు చెప్పండి.",
  ),
  eligible: pack("Eligible", "पात्र", "ಅರ್ಹ", "தகுதி", "అర్హత"),
  check: pack("Confirm at the counter", "काउंटर पर जांच", "ಕೌಂಟರಿನಲ್ಲಿ ಪರಿಶೀಲನೆ", "கவுண்டரில் சரிபார்ப்பு", "కౌంటర్లో పరిశీలన"),
  documents: pack("Carry these", "ये कागज ले जाएं", "ಈ ಕಾಗದಗಳನ್ನು ತೆಗೆದುಕೊಂಡು ಹೋಗಿ", "இந்த ஆவணங்களை எடுத்துச் செல்லுங்கள்", "ఈ పత్రాలు తీసుకెళ్లండి"),
  none: pack(
    "No scheme in this list matches. You can still print a slip and ask the VLE about state schemes.",
    "इस सूची की कोई योजना नहीं बनी. पर्ची छापकर वीएलई से राज्य योजनाओं के बारे में पूछिए.",
    "ಈ ಪಟ್ಟಿಯಲ್ಲಿ ಯಾವ ಯೋಜನೆಯೂ ಸಿಗಲಿಲ್ಲ. ಚೀಟಿ ಮುದ್ರಿಸಿ ವಿಎಲ್ಇ ಅವರನ್ನು ಕೇಳಿ.",
    "இந்த பட்டியலில் திட்டம் இல்லை. சீட்டை அச்சிட்டு விஎல்இ இடம் கேளுங்கள்.",
    "ఈ జాబితాలో పథకం కాలేదు. స్లిప్ ముద్రించి విఎల్ఇని అడగండి.",
  ),
  nsap: pack(
    "NSAP pays one pension to one person. If two pensions match, the VLE keeps the one your state tops up.",
    "एनएसएपी एक व्यक्ति को एक पेंशन देता है. दो पेंशन बनें तो वीएलई वही रखेगा जिसमें राज्य ज्यादा जोड़ता है.",
    "ಎನ್ಎಸ್ಎಪಿ ಒಬ್ಬರಿಗೆ ಒಂದು ಪಿಂಚಣಿ. ಎರಡು ಬಂದರೆ ರಾಜ್ಯ ಹೆಚ್ಚು ಸೇರಿಸುವುದನ್ನು ವಿಎಲ್ಇ ಇಡುತ್ತಾರೆ.",
    "என்எஸ்ஏபி ஒருவருக்கு ஒரு ஓய்வூதியம். இரண்டு வந்தால் மாநிலம் அதிகம் சேர்ப்பதை விஎல்இ வைப்பார்.",
    "ఎన్ఎస్ఏపి ఒకరికి ఒక పెన్షన్. రెండు వస్తే రాష్ట్రం ఎక్కువ కలిపేది విఎల్ఇ ఉంచుతారు.",
  ),
  download: pack("Download PDF", "पीडीएफ डाउनलोड", "ಪಿಡಿಎಫ್ ಇಳಿಸಿ", "பிடிஎஃப் இறக்கு", "పిడిఎఫ్ దించండి"),
  print: pack("Print", "छापें", "ಮುದ್ರಿಸಿ", "அச்சிடு", "ముద్రించండి"),
  another: pack("New person", "नया व्यक्ति", "ಹೊಸ ವ್ಯಕ್ತಿ", "புதிய நபர்", "కొత్త వ్యక్తి"),
  home: pack("Home", "होम", "ಮುಖಪುಟ", "முகப்பு", "హోమ్"),
  working: pack("Checking", "जांच रहा हूं", "ಪರಿಶೀಲಿಸುತ್ತಿದ್ದೇನೆ", "சரிபார்க்கிறேன்", "చూస్తున్నాను"),
  keyOff: pack(
    "GROQ_API_KEY and GEMINI_API_KEY are not set. Extraction uses the built in parser.",
    "GROQ_API_KEY और GEMINI_API_KEY सेट नहीं हैं. निकालने का काम अंदर के पार्सर के पास है.",
    "GROQ_API_KEY ಮತ್ತು GEMINI_API_KEY ಇಲ್ಲ. ಒಳಗಿನ ಪಾರ್ಸರ್ ಬಳಸುತ್ತೇವೆ.",
    "GROQ_API_KEY மற்றும் GEMINI_API_KEY இல்லை. உள்ளமைந்த பாகுபடுத்தி பயன்படும்.",
    "GROQ_API_KEY మరియు GEMINI_API_KEY లేవు. లోపలి పార్సర్ వాడతాం.",
  ),
  keyOn: pack(
    "A model key is set. JanVaani will try it, then fall back to the built in parser.",
    "मॉडल की चाबी लगी है. पहले वह चलेगी, नहीं तो अंदर का पार्सर.",
    "ಮಾದರಿ ಕೀ ಇದೆ. ಮೊದಲು ಅದು, ಆಗದಿದ್ದರೆ ಒಳಗಿನ ಪಾರ್ಸರ್.",
    "மாதிரி சாவி உள்ளது. முதலில் அது, இல்லையென்றால் உள்ளமைந்த பாகுபடுத்தி.",
    "మోడల్ కీ ఉంది. ముందు అది, కాకపోతే లోపలి పార్సర్.",
  ),
  disclaimer: pack(
    "This slip prepares the CSC visit. It is not a government sanction.",
    "यह पर्ची सीएससी की तैयारी है. सरकारी मंजूरी नहीं.",
    "ಈ ಚೀಟಿ ಸಿಎಸ್ಸಿ ಭೇಟಿಗೆ. ಸರ್ಕಾರಿ ಅನುಮೋದನೆ ಅಲ್ಲ.",
    "இந்த சீட்டு சிஎஸ்சி வருகைக்கு. அரசு அனுமதி அல்ல.",
    "ఈ స్లిప్ సిఎస్సి సందర్శనకు. ప్రభుత్వ ఆమోదం కాదు.",
  ),
  yourDetails: pack("Your details", "आपका विवरण", "ನಿಮ್ಮ ವಿವರ", "உங்கள் விவரம்", "మీ వివరాలు"),
  exampleLead: pack("Example", "उदाहरण", "ಉದಾಹರಣೆ", "எடுத்துக்காட்டு", "ఉదాహరణ"),
};

export const QUESTIONS: Record<FieldId, Pack> = {
  name: pack(
    "What is your name?",
    "आपका नाम क्या है?",
    "ನಿಮ್ಮ ಹೆಸರೇನು?",
    "உங்கள் பெயர் என்ன?",
    "మీ పేరు ఏమిటి?",
  ),
  age: pack(
    "How old are you?",
    "आपकी उम्र कितनी है?",
    "ನಿಮ್ಮ ವಯಸ್ಸು ಎಷ್ಟು?",
    "உங்கள் வயது என்ன?",
    "మీ వయస్సు ఎంత?",
  ),
  gender: pack(
    "Are you a woman or a man?",
    "आप महिला हैं या पुरुष?",
    "ನೀವು ಮಹಿಳೆಯೇ ಅಥವಾ ಪುರುಷರೇ?",
    "நீங்கள் பெண்ணா, ஆணா?",
    "మీరు మహిళా, పురుషులా?",
  ),
  state: pack(
    "Which state are you from?",
    "आप किस राज्य से हैं?",
    "ನೀವು ಯಾವ ರಾಜ್ಯದವರು?",
    "நீங்கள் எந்த மாநிலம்?",
    "మీరు ఏ రాష్ట్రం?",
  ),
  district: pack(
    "Which district?",
    "कौन सा जिला?",
    "ಯಾವ ಜಿಲ್ಲೆ?",
    "எந்த மாவட்டம்?",
    "ఏ జిల్లా?",
  ),
  annualIncome: pack(
    "What is the yearly household income?",
    "सालाना आय कितनी है?",
    "ವಾರ್ಷಿಕ ಆದಾಯ ಎಷ್ಟು?",
    "ஆண்டு வருமானம் எவ்வளவு?",
    "సంవత్సర ఆదాయం ఎంత?",
  ),
  occupation: pack(
    "What work do you do?",
    "आप क्या काम करते हैं?",
    "ನೀವು ಏನು ಕೆಲಸ ಮಾಡುತ್ತೀರಿ?",
    "நீங்கள் என்ன வேலை செய்கிறீர்கள்?",
    "మీరు ఏం పని చేస్తారు?",
  ),
  isWidow: pack(
    "Are you a widow?",
    "क्या आप विधवा हैं?",
    "ನೀವು ವಿಧವೆಯೇ?",
    "நீங்கள் விதவையா?",
    "మీరు వితంతువా?",
  ),
  isDisabled: pack(
    "Do you have a disability?",
    "क्या आप दिव्यांग हैं?",
    "ನಿಮಗೆ ಅಂಗವೈಕಲ್ಯವಿದೆಯೇ?",
    "உங்களுக்கு மாற்றுத்திறன் உள்ளதா?",
    "మీకు వికలాంగత ఉందా?",
  ),
  landAcres: pack(
    "How many acres of land?",
    "कितनी एकड़ जमीन है?",
    "ಎಷ್ಟು ಎಕರೆ ಜಮೀನು?",
    "எத்தனை ஏக்கர் நிலம்?",
    "ఎన్ని ఎకరాల భూమి?",
  ),
  hasHouse: pack(
    "Do you have a pucca house?",
    "क्या आपके पास पक्का घर है?",
    "ನಿಮ್ಮ ಬಳಿ ಪಕ್ಕಾ ಮನೆ ಇದೆಯೇ?",
    "பக்கா வீடு உள்ளதா?",
    "మీకు పక్కా ఇల్లు ఉందా?",
  ),
  hasLpg: pack(
    "Is there an LPG connection at home?",
    "क्या घर में एलपीजी कनेक्शन है?",
    "ಮನೆಯಲ್ಲಿ ಗ್ಯಾಸ್ ಸಂಪರ್ಕ ಇದೆಯೇ?",
    "வீட்டில் கேஸ் இணைப்பு உள்ளதா?",
    "ఇంట్లో గ్యాస్ కనెక్షన్ ఉందా?",
  ),
  category: pack(
    "Are you SC, ST, OBC, or general?",
    "आप एससी, एसटी, ओबीसी या जनरल हैं?",
    "ನೀವು SC, ST, OBC ಅಥವಾ ಸಾಮಾನ್ಯ?",
    "நீங்கள் SC, ST, OBC அல்லது பொதுவா?",
    "మీరు SC, ST, OBC లేదా జనరల్?",
  ),
  isWomanHead: pack(
    "Are you the head of the family?",
    "क्या आप परिवार की मुखिया हैं?",
    "ನೀವು ಕುಟುಂಬದ ಮುಖ್ಯಸ್ಥೆಯೇ?",
    "நீங்கள் குடும்பத் தலைவியா?",
    "మీరు కుటుంబ పెద్దరా?",
  ),
  aadhaarLast4: pack(
    "What are the last four digits of Aadhaar? Say skip if you do not have them.",
    "आधार के आखिरी चार अंक क्या हैं? नहीं पता तो स्किप बोलिए.",
    "ಆಧಾರ್ ನ ಕೊನೆಯ ನಾಲ್ಕು ಅಂಕೆ? ಗೊತ್ತಿಲ್ಲದಿದ್ದರೆ ಸ್ಕಿಪ್ ಹೇಳಿ.",
    "ஆதாரின் கடைசி நான்கு இலக்கம்? தெரியாவிட்டால் ஸ்கிப் சொல்லுங்கள்.",
    "ఆధార్ చివరి నాలుగు అంకెలు? తెలియకపోతే స్కిప్ అనండి.",
  ),
};

export const EXAMPLES: Record<FieldId, Pack> = {
  name: pack("Lakshmi", "लक्ष्मी", "ಲಕ್ಷ್ಮಿ", "லட்சுமி", "లక్ష్మి"),
  age: pack("62", "62", "62", "62", "62"),
  gender: pack("woman", "महिला", "ಮಹಿಳೆ", "பெண்", "మహిళ"),
  state: pack("Karnataka", "कर्नाटक", "ಕರ್ನಾಟಕ", "கர்நாடகா", "కర్ణాటక"),
  district: pack("Mandya", "मंड्या", "ಮಂಡ್ಯ", "மண்டியா", "మండ్య"),
  annualIncome: pack("40 thousand", "40 हजार", "ನಲವತ್ತು ಸಾವಿರ", "நாற்பதாயிரம்", "నలభై వెయ్యి"),
  occupation: pack("farm labourer", "खेती मजदूर", "ಕೃಷಿ ಕೂಲಿ", "விவசாயக் கூலி", "వ్యవసాయ కూలీ"),
  isWidow: pack("haan", "हां", "ಹೌದು", "ஆம்", "అవును"),
  isDisabled: pack("nahi", "नहीं", "ಇಲ್ಲ", "இல்லை", "లేదు"),
  landAcres: pack("2 acre", "2 एकड़", "2 ಎಕರೆ", "2 ஏக்கர்", "2 ఎకరాలు"),
  hasHouse: pack("nahi", "नहीं", "ಇಲ್ಲ", "இல்லை", "లేదు"),
  hasLpg: pack("nahi", "नहीं", "ಇಲ್ಲ", "இல்லை", "లేదు"),
  category: pack("SC", "एससी", "SC", "SC", "SC"),
  isWomanHead: pack("haan", "हां", "ಹೌದು", "ஆம்", "అవును"),
  aadhaarLast4: pack("4821", "4821", "4821", "4821", "4821"),
};

function genderWord(profile: Profile, lang: Lang): string {
  const table: Record<Lang, Record<string, string>> = {
    en: { female: "Woman.", male: "Man.", other: "Other." },
    hi: { female: "महिला.", male: "पुरुष.", other: "अन्य." },
    kn: { female: "ಮಹಿಳೆ.", male: "ಪುರುಷ.", other: "ಇತರೆ." },
    ta: { female: "பெண்.", male: "ஆண்.", other: "மற்றவர்." },
    te: { female: "మహిళ.", male: "పురుషుడు.", other: "ఇతరులు." },
  };
  if (!profile.gender) return "";
  return table[lang][profile.gender] ?? "";
}

export function readback(profile: Profile, lang: Lang): string {
  const name = profile.name ?? "";
  const age = profile.age !== undefined ? String(profile.age) : "";
  const place = [profile.district, profile.state].filter(Boolean).join(", ");
  const income = profile.annualIncome !== undefined ? formatInr(profile.annualIncome) : "";
  const work = profile.occupation ?? "";
  const bits: string[] = [];
  if (lang === "hi") {
    if (name) bits.push(`आपका नाम ${name} है.`);
    if (age) bits.push(`उम्र ${age} साल.`);
    const g = genderWord(profile, lang);
    if (g) bits.push(g);
    if (place) bits.push(`${place}.`);
    if (income) bits.push(`सालाना आय ${income}.`);
    if (work) bits.push(`काम ${work}.`);
    if (profile.isWidow) bits.push("विधवा.");
    if (profile.isDisabled) bits.push("दिव्यांगता दर्ज है.");
    if (profile.hasHouse === false) bits.push("पक्का घर नहीं है.");
    if (profile.hasLpg === false) bits.push("एलपीजी नहीं है.");
    if (profile.landAcres) bits.push(`जमीन ${profile.landAcres} एकड़.`);
  } else if (lang === "kn") {
    if (name) bits.push(`ನಿಮ್ಮ ಹೆಸರು ${name}.`);
    if (age) bits.push(`ವಯಸ್ಸು ${age}.`);
    const g = genderWord(profile, lang);
    if (g) bits.push(g);
    if (place) bits.push(`${place}.`);
    if (income) bits.push(`ವಾರ್ಷಿಕ ಆದಾಯ ${income}.`);
    if (work) bits.push(`ಕೆಲಸ ${work}.`);
    if (profile.isWidow) bits.push("ವಿಧವೆ.");
    if (profile.isDisabled) bits.push("ಅಂಗವೈಕಲ್ಯ ದಾಖಲಾಗಿದೆ.");
    if (profile.hasHouse === false) bits.push("ಪಕ್ಕಾ ಮನೆ ಇಲ್ಲ.");
    if (profile.hasLpg === false) bits.push("ಗ್ಯಾಸ್ ಇಲ್ಲ.");
  } else if (lang === "ta") {
    if (name) bits.push(`உங்கள் பெயர் ${name}.`);
    if (age) bits.push(`வயது ${age}.`);
    const g = genderWord(profile, lang);
    if (g) bits.push(g);
    if (place) bits.push(`${place}.`);
    if (income) bits.push(`ஆண்டு வருமானம் ${income}.`);
    if (work) bits.push(`வேலை ${work}.`);
    if (profile.isWidow) bits.push("விதவை.");
    if (profile.isDisabled) bits.push("மாற்றுத்திறன் பதிவாகியுள்ளது.");
    if (profile.hasHouse === false) bits.push("பக்கா வீடு இல்லை.");
    if (profile.hasLpg === false) bits.push("கேஸ் இல்லை.");
  } else if (lang === "te") {
    if (name) bits.push(`మీ పేరు ${name}.`);
    if (age) bits.push(`వయస్సు ${age}.`);
    const g = genderWord(profile, lang);
    if (g) bits.push(g);
    if (place) bits.push(`${place}.`);
    if (income) bits.push(`సంవత్సర ఆదాయం ${income}.`);
    if (work) bits.push(`పని ${work}.`);
    if (profile.isWidow) bits.push("వితంతువు.");
    if (profile.isDisabled) bits.push("వికలాంగత నమోదైంది.");
    if (profile.hasHouse === false) bits.push("పక్కా ఇల్లు లేదు.");
    if (profile.hasLpg === false) bits.push("గ్యాస్ లేదు.");
  } else {
    if (name) bits.push(`Your name is ${name}.`);
    if (age) bits.push(`Age ${age}.`);
    const g = genderWord(profile, lang);
    if (g) bits.push(g);
    if (place) bits.push(`${place}.`);
    if (income) bits.push(`Yearly income ${income}.`);
    if (work) bits.push(`Work: ${work}.`);
    if (profile.isWidow) bits.push("Widow.");
    if (profile.isDisabled) bits.push("Disability noted.");
    if (profile.hasHouse === false) bits.push("No pucca house.");
    if (profile.hasLpg === false) bits.push("No LPG.");
    if (profile.landAcres) bits.push(`${profile.landAcres} acres.`);
    if (profile.aadhaarLast4) bits.push(`Aadhaar ${maskAadhaar(profile.aadhaarLast4)}.`);
  }
  return bits.join(" ");
}

export function confirmAsk(lang: Lang): string {
  return pack(
    "Is this right? Say haan, or say what to change.",
    "क्या यह सही है? हां बोलिए, या जो गलत है वह बताइए.",
    "ಇದು ಸರಿಯೇ? ಹೌದು ಹೇಳಿ, ಅಥವಾ ತಪ್ಪನ್ನು ಹೇಳಿ.",
    "இது சரியானதா? ஆம் சொல்லுங்கள், அல்லது தவறைச் சொல்லுங்கள்.",
    "ఇది సరిగ్గా ఉందా? అవును అనండి, లేదా తప్పు చెప్పండి.",
  )[lang];
}
