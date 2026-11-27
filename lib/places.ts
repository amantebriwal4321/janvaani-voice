export type District = { name: string; names: string[] };

export type StatePlace = {
  name: string;
  names: string[];
  districts: District[];
};

function district(name: string, extra: string[] = []): District {
  return { name, names: [name.toLowerCase(), ...extra.map((item) => item.toLowerCase())] };
}

export const PLACES: StatePlace[] = [
  {
    name: "Karnataka",
    names: ["karnataka", "कर्नाटक", "ಕರ್ನಾಟಕ", "கர்நாடகா", "కర్ణాటక"],
    districts: [
      district("Bengaluru Urban", ["bengaluru", "bangalore", "bengaluru urban", "बेंगलुरु", "बेंगलूरु"]),
      district("Mysuru", ["mysore", "mysuru", "मैसूर", "ಮೈಸೂರು"]),
      district("Mandya", ["mandya", "मंड्या", "ಮಂಡ್ಯ", "மண்டியா", "మండ్య"]),
      district("Hassan", ["hassan"]),
      district("Tumakuru", ["tumkur", "tumakuru"]),
      district("Belagavi", ["belgaum", "belagavi"]),
      district("Dharwad", ["dharwad", "hubli", "hubballi"]),
      district("Kalaburagi", ["gulbarga", "kalaburagi"]),
      district("Ballari", ["bellary", "ballari"]),
      district("Raichur", ["raichur"]),
      district("Shivamogga", ["shimoga", "shivamogga"]),
      district("Davangere", ["davanagere", "davangere"]),
      district("Vijayapura", ["bijapur", "vijayapura"]),
      district("Udupi", ["udupi"]),
      district("Dakshina Kannada", ["mangalore", "mangaluru", "dakshina kannada"]),
      district("Kodagu", ["madikeri", "coorg", "kodagu"]),
      district("Kolar", ["kolar"]),
      district("Chikkamagaluru", ["chikmagalur", "chikkamagaluru"]),
      district("Chamarajanagar", ["chamarajanagar"]),
      district("Ramanagara", ["ramanagara", "ramanagar"]),
      district("Bidar", ["bidar"]),
      district("Koppal", ["koppal"]),
      district("Gadag", ["gadag"]),
      district("Haveri", ["haveri"]),
      district("Chitradurga", ["chitradurga"]),
      district("Bagalkot", ["bagalkot"]),
      district("Yadgir", ["yadgir"]),
    ],
  },
  {
    name: "Tamil Nadu",
    names: ["tamil nadu", "tamilnadu", "तमिलनाडु", "தமிழ்நாடு", "తమిళనాడు"],
    districts: [
      district("Chennai", ["chennai", "madras", "चेन्नई"]),
      district("Coimbatore", ["coimbatore"]),
      district("Madurai", ["madurai"]),
      district("Tiruchirappalli", ["trichy", "tiruchirappalli"]),
      district("Salem", ["salem"]),
      district("Tirunelveli", ["tirunelveli"]),
      district("Erode", ["erode"]),
      district("Vellore", ["vellore"]),
      district("Thanjavur", ["tanjore", "thanjavur"]),
      district("Thoothukudi", ["tuticorin", "thoothukudi"]),
    ],
  },
  {
    name: "Telangana",
    names: ["telangana", "तेलंगाना", "తెలంగాణ", "தெலங்கானா"],
    districts: [
      district("Hyderabad", ["hyderabad", "हैदराबाद", "హైదరాబాద్"]),
      district("Warangal", ["warangal"]),
      district("Nizamabad", ["nizamabad"]),
      district("Karimnagar", ["karimnagar"]),
      district("Khammam", ["khammam"]),
      district("Nalgonda", ["nalgonda"]),
      district("Mahabubnagar", ["mahabubnagar"]),
      district("Adilabad", ["adilabad"]),
      district("Rangareddy", ["ranga reddy", "rangareddy"]),
    ],
  },
  {
    name: "Andhra Pradesh",
    names: ["andhra pradesh", "andhra", "आंध्र प्रदेश", "ఆంధ్రప్రదేశ్"],
    districts: [
      district("Visakhapatnam", ["vizag", "visakhapatnam"]),
      district("Vijayawada", ["vijayawada", "bezawada"]),
      district("Guntur", ["guntur"]),
      district("Nellore", ["nellore"]),
      district("Kurnool", ["kurnool"]),
      district("Tirupati", ["tirupati"]),
      district("Kadapa", ["cuddapah", "kadapa"]),
      district("Anantapur", ["anantapur"]),
      district("Srikakulam", ["srikakulam"]),
      district("East Godavari", ["east godavari", "rajahmundry"]),
      district("West Godavari", ["west godavari"]),
      district("Krishna", ["krishna"]),
      district("Prakasam", ["ongole", "prakasam"]),
    ],
  },
  {
    name: "Maharashtra",
    names: ["maharashtra", "महाराष्ट्र", "மகாராஷ்டிரா"],
    districts: [
      district("Mumbai", ["mumbai", "bombay", "मुंबई"]),
      district("Pune", ["pune", "पुणे"]),
      district("Nagpur", ["nagpur"]),
      district("Nashik", ["nasik", "nashik"]),
      district("Thane", ["thane"]),
      district("Chhatrapati Sambhajinagar", ["aurangabad", "sambhajinagar"]),
      district("Solapur", ["sholapur", "solapur"]),
      district("Kolhapur", ["kolhapur"]),
      district("Amravati", ["amravati"]),
      district("Nanded", ["nanded"]),
      district("Satara", ["satara"]),
      district("Ahilyanagar", ["ahmednagar", "ahilyanagar"]),
      district("Ratnagiri", ["ratnagiri"]),
    ],
  },
  {
    name: "Gujarat",
    names: ["gujarat", "गुजरात"],
    districts: [
      district("Ahmedabad", ["ahmedabad", "amdavad"]),
      district("Surat", ["surat"]),
      district("Vadodara", ["baroda", "vadodara"]),
      district("Rajkot", ["rajkot"]),
      district("Bhavnagar", ["bhavnagar"]),
      district("Jamnagar", ["jamnagar"]),
      district("Junagadh", ["junagadh"]),
      district("Kutch", ["kutch", "kachchh"]),
      district("Gandhinagar", ["gandhinagar"]),
    ],
  },
  {
    name: "Rajasthan",
    names: ["rajasthan", "राजस्थान"],
    districts: [
      district("Jaipur", ["jaipur", "जयपुर"]),
      district("Jodhpur", ["jodhpur"]),
      district("Udaipur", ["udaipur"]),
      district("Kota", ["kota"]),
      district("Ajmer", ["ajmer"]),
      district("Bikaner", ["bikaner"]),
      district("Alwar", ["alwar"]),
      district("Bharatpur", ["bharatpur"]),
      district("Sikar", ["sikar"]),
    ],
  },
  {
    name: "Uttar Pradesh",
    names: ["uttar pradesh", "उत्तर प्रदेश"],
    districts: [
      district("Lucknow", ["lucknow", "लखनऊ"]),
      district("Kanpur", ["kanpur"]),
      district("Varanasi", ["varanasi", "banaras", "benares", "वाराणसी"]),
      district("Prayagraj", ["prayagraj", "allahabad"]),
      district("Agra", ["agra"]),
      district("Meerut", ["meerut"]),
      district("Gorakhpur", ["gorakhpur"]),
      district("Bareilly", ["bareilly"]),
      district("Gautam Buddha Nagar", ["noida", "gautam buddha nagar"]),
      district("Ghaziabad", ["ghaziabad"]),
      district("Jhansi", ["jhansi"]),
      district("Mathura", ["mathura"]),
      district("Ayodhya", ["ayodhya", "faizabad"]),
    ],
  },
  {
    name: "Bihar",
    names: ["bihar", "बिहार"],
    districts: [
      district("Patna", ["patna", "पटना"]),
      district("Gaya", ["gaya"]),
      district("Muzaffarpur", ["muzaffarpur"]),
      district("Bhagalpur", ["bhagalpur"]),
      district("Darbhanga", ["darbhanga"]),
      district("Purnia", ["purnea", "purnia"]),
      district("Nalanda", ["nalanda"]),
      district("Begusarai", ["begusarai"]),
      district("Bhojpur", ["bhojpur"]),
      district("Saran", ["chapra", "saran"]),
    ],
  },
  {
    name: "West Bengal",
    names: ["west bengal", "पश्चिम बंगाल"],
    districts: [
      district("Kolkata", ["kolkata", "calcutta", "कोलकाता"]),
      district("Howrah", ["howrah"]),
      district("Darjeeling", ["darjeeling", "siliguri"]),
      district("Nadia", ["nadia", "krishnanagar"]),
      district("Murshidabad", ["murshidabad"]),
      district("Birbhum", ["birbhum"]),
      district("Malda", ["malda"]),
      district("North 24 Parganas", ["north 24 parganas"]),
      district("South 24 Parganas", ["south 24 parganas"]),
      district("Paschim Bardhaman", ["asansol", "bardhaman", "burdwan"]),
    ],
  },
  {
    name: "Madhya Pradesh",
    names: ["madhya pradesh", "मध्य प्रदेश"],
    districts: [
      district("Bhopal", ["bhopal"]),
      district("Indore", ["indore"]),
      district("Jabalpur", ["jabalpur"]),
      district("Gwalior", ["gwalior"]),
      district("Ujjain", ["ujjain"]),
      district("Sagar", ["sagar"]),
      district("Rewa", ["rewa"]),
      district("Satna", ["satna"]),
    ],
  },
  {
    name: "Odisha",
    names: ["odisha", "orissa", "ओडिशा"],
    districts: [
      district("Khordha", ["bhubaneswar", "khordha", "khurda"]),
      district("Cuttack", ["cuttack"]),
      district("Puri", ["puri"]),
      district("Ganjam", ["berhampur", "ganjam"]),
      district("Sambalpur", ["sambalpur"]),
      district("Balasore", ["balasore", "baleswar"]),
      district("Mayurbhanj", ["baripada", "mayurbhanj"]),
    ],
  },
  {
    name: "Kerala",
    names: ["kerala", "केरल"],
    districts: [
      district("Thiruvananthapuram", ["trivandrum", "thiruvananthapuram"]),
      district("Ernakulam", ["kochi", "cochin", "ernakulam"]),
      district("Kozhikode", ["calicut", "kozhikode"]),
      district("Thrissur", ["trichur", "thrissur"]),
      district("Kollam", ["quilon", "kollam"]),
      district("Kannur", ["cannanore", "kannur"]),
      district("Alappuzha", ["alleppey", "alappuzha"]),
      district("Palakkad", ["palghat", "palakkad"]),
    ],
  },
  {
    name: "Punjab",
    names: ["punjab", "पंजाब"],
    districts: [
      district("Ludhiana", ["ludhiana"]),
      district("Amritsar", ["amritsar"]),
      district("Jalandhar", ["jalandhar"]),
      district("Patiala", ["patiala"]),
      district("Bathinda", ["bhatinda", "bathinda"]),
    ],
  },
  {
    name: "Haryana",
    names: ["haryana", "हरियाणा"],
    districts: [
      district("Gurugram", ["gurgaon", "gurugram"]),
      district("Faridabad", ["faridabad"]),
      district("Hisar", ["hissar", "hisar"]),
      district("Karnal", ["karnal"]),
      district("Panipat", ["panipat"]),
      district("Ambala", ["ambala"]),
    ],
  },
  {
    name: "Jharkhand",
    names: ["jharkhand", "झारखंड"],
    districts: [
      district("Ranchi", ["ranchi"]),
      district("East Singhbhum", ["jamshedpur", "east singhbhum"]),
      district("Dhanbad", ["dhanbad"]),
      district("Bokaro", ["bokaro"]),
      district("Hazaribagh", ["hazaribagh"]),
    ],
  },
  {
    name: "Chhattisgarh",
    names: ["chhattisgarh", "chattisgarh", "छत्तीसगढ़"],
    districts: [
      district("Raipur", ["raipur"]),
      district("Bilaspur", ["bilaspur"]),
      district("Durg", ["bhilai", "durg"]),
      district("Bastar", ["jagdalpur", "bastar"]),
      district("Korba", ["korba"]),
    ],
  },
  {
    name: "Assam",
    names: ["assam", "असम"],
    districts: [
      district("Kamrup Metropolitan", ["guwahati", "kamrup"]),
      district("Dibrugarh", ["dibrugarh"]),
      district("Cachar", ["silchar", "cachar"]),
      district("Jorhat", ["jorhat"]),
    ],
  },
  {
    name: "Delhi",
    names: ["delhi", "new delhi", "दिल्ली", "nct"],
    districts: [
      district("New Delhi", ["new delhi"]),
      district("South Delhi", ["south delhi"]),
      district("North Delhi", ["north delhi"]),
      district("East Delhi", ["east delhi"]),
      district("West Delhi", ["west delhi"]),
      district("Central Delhi", ["central delhi"]),
    ],
  },
  {
    name: "Himachal Pradesh",
    names: ["himachal pradesh", "himachal"],
    districts: [
      district("Shimla", ["shimla", "simla"]),
      district("Kangra", ["dharamshala", "kangra"]),
      district("Mandi", ["mandi"]),
      district("Kullu", ["kullu", "manali"]),
    ],
  },
  {
    name: "Uttarakhand",
    names: ["uttarakhand", "uttaranchal"],
    districts: [
      district("Dehradun", ["dehradun"]),
      district("Nainital", ["nainital"]),
      district("Haridwar", ["haridwar"]),
      district("Almora", ["almora"]),
    ],
  },
  {
    name: "Goa",
    names: ["goa"],
    districts: [
      district("North Goa", ["panaji", "panjim", "north goa"]),
      district("South Goa", ["margao", "south goa"]),
    ],
  },
  {
    name: "Jammu and Kashmir",
    names: ["jammu and kashmir", "jammu & kashmir", "j&k"],
    districts: [
      district("Srinagar", ["srinagar"]),
      district("Jammu", ["jammu"]),
      district("Anantnag", ["anantnag"]),
      district("Baramulla", ["baramulla"]),
    ],
  },
  {
    name: "Ladakh",
    names: ["ladakh"],
    districts: [district("Leh", ["leh"]), district("Kargil", ["kargil"])],
  },
  {
    name: "Tripura",
    names: ["tripura"],
    districts: [district("West Tripura", ["agartala", "west tripura"])],
  },
  {
    name: "Meghalaya",
    names: ["meghalaya"],
    districts: [district("East Khasi Hills", ["shillong", "east khasi hills"])],
  },
  {
    name: "Manipur",
    names: ["manipur"],
    districts: [district("Imphal West", ["imphal", "imphal west"])],
  },
  {
    name: "Nagaland",
    names: ["nagaland"],
    districts: [district("Kohima", ["kohima"]), district("Dimapur", ["dimapur"])],
  },
  {
    name: "Mizoram",
    names: ["mizoram"],
    districts: [district("Aizawl", ["aizawl"])],
  },
  {
    name: "Sikkim",
    names: ["sikkim"],
    districts: [district("Gangtok", ["gangtok"])],
  },
  {
    name: "Arunachal Pradesh",
    names: ["arunachal pradesh", "arunachal"],
    districts: [district("Papum Pare", ["itanagar", "papum pare"])],
  },
  {
    name: "Puducherry",
    names: ["puducherry", "pondicherry"],
    districts: [district("Puducherry", ["puducherry", "pondicherry"])],
  },
];

export type PlaceHit = { state?: string; district?: string };

type Hit = { start: number; length: number; state: string; district?: string };

function phraseHits(text: string, phrase: string, state: string, district?: string): Hit | null {
  const index = indexOfPhrase(text, phrase);
  if (index < 0) return null;
  return { start: index, length: phrase.length, state, district };
}

function indexOfPhrase(text: string, phrase: string): number {
  const source = text.toLowerCase();
  const needle = phrase.toLowerCase();
  const re = new RegExp(
    `(?<![\\p{L}\\p{N}])${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`,
    "iu",
  );
  const match = re.exec(source);
  return match ? match.index : -1;
}

export function matchPlace(text: string): PlaceHit {
  const hits: Hit[] = [];
  for (const state of PLACES) {
    for (const name of state.names) {
      const hit = phraseHits(text, name, state.name);
      if (hit) hits.push(hit);
    }
    for (const item of state.districts) {
      for (const name of item.names) {
        const hit = phraseHits(text, name, state.name, item.name);
        if (hit) hits.push(hit);
      }
    }
  }
  if (!hits.length) return {};

  const stateHits = hits.filter((hit) => !hit.district).sort((a, b) => b.length - a.length);
  const districtHits = hits.filter((hit) => hit.district).sort((a, b) => b.length - a.length);

  const state = stateHits[0]?.state;
  const districtPool = state
    ? districtHits.filter((hit) => hit.state === state)
    : districtHits;
  const districtHit = (districtPool[0] ?? districtHits[0]) || undefined;

  return {
    state: state ?? districtHit?.state,
    district: districtHit?.district,
  };
}
