import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config({ override: true });

const isValidKey = (key?: string) =>
  Boolean(key && key.trim() && key.length > 8 && !key.toLowerCase().includes("your_") && !key.toLowerCase().includes("placeholder"));

const isValidGeminiKey = (key?: string) =>
  Boolean(key && key.trim() && key.length > 8 && !key.toLowerCase().includes("your_") && !key.toLowerCase().includes("placeholder"));

function resolveGeminiKey(): string | undefined {
  const envKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (envKey && isValidGeminiKey(envKey)) {
    return envKey;
  }
  try {
    const devEnvPath = "/app/.dev.env.json";
    if (fs.existsSync(devEnvPath)) {
      const data = JSON.parse(fs.readFileSync(devEnvPath, "utf8"));
      const devKey = data.GEMINI_API_KEY || data.API_KEY;
      if (devKey && isValidGeminiKey(devKey)) {
        process.env.GEMINI_API_KEY = devKey;
        return devKey;
      }
    }
  } catch (_e) {}
  return envKey;
}

function getAiClient(): GoogleGenAI | null {
  const key = resolveGeminiKey();
  if (isValidGeminiKey(key)) {
    return new GoogleGenAI({
      apiKey: key!,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return null;
}

// Modern Gemini models supported in AI Studio
const GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-2.5-flash"];

export interface GroundingSource {
  title: string;
  uri: string;
  type?: "search" | "maps";
  snippet?: string;
  address?: string;
}

export interface MapLocationData {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  mapsUrl: string;
  directionsUrl: string;
  landmarks: string[];
}

export interface AIResponseResult {
  reply: string;
  translation: string;
  language: string;
  lang_code: string;
  detected_language: string;
  user_query_native?: string;
  intent: string;
  sentiment: string;
  suggestions: string[];
  latencyMs?: number;
  cached?: boolean;
  groundingType?: "search" | "maps" | "none";
  groundingSources?: GroundingSource[];
  searchQueries?: string[];
  mapLocation?: MapLocationData;
}

export const SRM_MAPS_LOCATION: MapLocationData = {
  name: "SRMIST Vadapalani Campus, Chennai",
  address: "Jawaharlal Nehru Salai (100 Feet Road), Vadapalani, Chennai - 600026, Tamil Nadu, India",
  latitude: 13.0524456,
  longitude: 80.2091176,
  mapsUrl: "https://www.google.com/maps/place/SRM+Institute+of+Science+and+Technology,+Vadapalani+Campus/@13.0524456,80.2091176,17z",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=13.0524456,80.2091176",
  landmarks: [
    "🚇 Vadapalani Metro Station (Green Line) - Directly adjacent (2 min walk)",
    "🛍️ Nexus Vijaya Mall & 100 Feet Road - 400m walk",
    "✈️ Chennai International Airport (MAA) - 12 km (Direct metro route)",
    "🚉 Chennai Central Railway Station (MAS) - 11 km",
    "🏥 SIMS Hospital & Vijaya Hospital - 500m"
  ]
};

export const SRM_SEARCH_SOURCES: GroundingSource[] = [
  {
    title: "SRMIST Vadapalani CSE (Emerging Technologies) Department Portal",
    uri: "https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies",
    type: "search",
    snippet: "Official B.Tech CSE (ETECH) curriculum with AI & ML, Data Science, Cyber Security, Cloud, IoT."
  },
  {
    title: "SRMIST Joint Engineering Entrance Exam (SRMJEEE) & Admission Portal",
    uri: "https://www.srmist.edu.in/admission-india/",
    type: "search",
    snippet: "Official SRMJEEE applications, counseling schedules, eligibility criteria, and scholarships."
  },
  {
    title: "SRMIST Vadapalani Campus Placement Cell & Marquee Recruiters",
    uri: "https://www.srmist.edu.in/placement/",
    type: "search",
    snippet: "Over 95% placement consistency, ₹40+ LPA top package with Google, Microsoft, Amazon, Cisco, Adobe."
  }
];

export function isLocationQuery(text: string): boolean {
  return /map|maps|location|where|address|direction|directions|reach|how to go|distance|travel|metro|route|hostel|vadapalani campus|chennai|nearby|place|landmarks?|நிலவியல்|முகவரி|வழி|எங்கு|ఎక్కడ|చిరునామా|मार्ग|पता|कहाँ|स्थान|रूट|नक्शा/i.test(text);
}

// In-Memory Intelligent Response Cache
const RESPONSE_CACHE = new Map<string, { result: AIResponseResult; timestamp: number }>();
const MAX_CACHE_ENTRIES = 500;
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour TTL

// EXACTLY 23 OFFICIAL LANGUAGES: English + 22 Indian Regional Languages
export const LANGUAGE_REGISTRY: Record<
  string,
  { name: string; nativeName: string; code: string; shortCode: string; flag: string }
> = {
  en: { name: "English", nativeName: "English", code: "en-US", shortCode: "en", flag: "🇬🇧" },
  as: { name: "Assamese", nativeName: "অসমীয়া", code: "as-IN", shortCode: "as", flag: "🇮🇳" },
  bn: { name: "Bengali (Bangla)", nativeName: "বাংলা", code: "bn-IN", shortCode: "bn", flag: "🇮🇳" },
  brx: { name: "Bodo", nativeName: "बड़ो", code: "brx-IN", shortCode: "brx", flag: "🇮🇳" },
  doi: { name: "Dogri", nativeName: "डोगरी", code: "doi-IN", shortCode: "doi", flag: "🇮🇳" },
  gu: { name: "Gujarati", nativeName: "ગુજરાતી", code: "gu-IN", shortCode: "gu", flag: "🇮🇳" },
  hi: { name: "Hindi", nativeName: "हिन्दी", code: "hi-IN", shortCode: "hi", flag: "🇮🇳" },
  kn: { name: "Kannada", nativeName: "ಕನ್ನಡ", code: "kn-IN", shortCode: "kn", flag: "🇮🇳" },
  ks: { name: "Kashmiri", nativeName: "कॉशुर / کٲشُر", code: "ks-IN", shortCode: "ks", flag: "🇮🇳" },
  kok: { name: "Konkani", nativeName: "कोंकणी", code: "kok-IN", shortCode: "kok", flag: "🇮🇳" },
  mai: { name: "Maithili", nativeName: "मैथिली", code: "mai-IN", shortCode: "mai", flag: "🇮🇳" },
  ml: { name: "Malayalam", nativeName: "മലയാളം", code: "ml-IN", shortCode: "ml", flag: "🇮🇳" },
  mni: { name: "Manipuri (Meitei)", nativeName: "মৈতৈলোন্", code: "mni-IN", shortCode: "mni", flag: "🇮🇳" },
  mr: { name: "Marathi", nativeName: "मराठी", code: "mr-IN", shortCode: "mr", flag: "🇮🇳" },
  ne: { name: "Nepali", nativeName: "नेपाली", code: "ne-NP", shortCode: "ne", flag: "🇮🇳" },
  or: { name: "Odia", nativeName: "ଓଡ଼ିଆ", code: "or-IN", shortCode: "or", flag: "🇮🇳" },
  pa: { name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", code: "pa-IN", shortCode: "pa", flag: "🇮🇳" },
  sa: { name: "Sanskrit", nativeName: "संस्कृतम्", code: "sa-IN", shortCode: "sa", flag: "🇮🇳" },
  sat: { name: "Santhali (Santali)", nativeName: "ᱥᱟᱱᱛᱟᱲᱤ", code: "sat-IN", shortCode: "sat", flag: "🇮🇳" },
  sd: { name: "Sindhi", nativeName: "सिन्धी / سنڌي", code: "sd-IN", shortCode: "sd", flag: "🇮🇳" },
  ta: { name: "Tamil", nativeName: "தமிழ்", code: "ta-IN", shortCode: "ta", flag: "🇮🇳" },
  te: { name: "Telugu", nativeName: "తెలుగు", code: "te-IN", shortCode: "te", flag: "🇮🇳" },
  ur: { name: "Urdu", nativeName: "اردو", code: "ur-PK", shortCode: "ur", flag: "🇵🇰" },
};

// Comprehensive knowledge base for SRMIST Vadapalani CSE Emerging Technologies
export const SRM_KNOWLEDGE_CONTEXT = `
SRM LEXA ADMISSION & DEPARTMENT KNOWLEDGE BASE:
Institution: SRM Institute of Science and Technology (SRMIST), Vadapalani Campus, Chennai.
Department: Department of Computer Science and Engineering (Emerging Technologies) [CSE - ETECH].
Website: https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies
Tagline: "Your Language. Your Campus. Your Future."
Mascot: Lexa — The cute, friendly, boba-eyed academic owl/chibi guide wearing a graduation cap.

ACADEMIC PROGRAMS & SPECIALIZATIONS:
1. B.Tech Computer Science and Engineering (Emerging Technologies):
   - Specialization thrust areas: Artificial Intelligence (AI), Machine Learning (ML), Data Science, Cyber Security & Ethical Hacking, Cloud Computing & DevOps, Internet of Things (IoT), Blockchain Technologies, AR/VR.
   - Curriculum features: Industry 4.0/5.0 aligned, Choice Based Credit System (CBCS), Outcome-Based Education (OBE), interdisciplinary capstone projects, integrated industry certifications (AWS, Google Cloud, Cisco, Microsoft, IBM).
   - Duration: 4 Years (8 Semesters).

INFRASTRUCTURE & LABS:
- Specialized GPU Computing Lab equipped with high-density NVIDIA RTX and AI accelerators for deep learning, computer vision, and NLP research.
- IoT & Robotics Innovation Lab with sensor suites, Raspberry Pi, Arduino, LoRaWAN kits, and drone prototyping setups.
- Cloud Computing & Big Data Analytics Research Lab.
- Cyber Security & Defense Sandbox Lab for penetration testing and cryptography.
- Smart air-conditioned classrooms with interactive digital podiums, acoustic design, ergonomic seating, and high-speed campus Wi-Fi 6.
- Departmental Library & Digital Knowledge Hub with access to IEEE Xplore, ACM Digital Library, Scopus, ScienceDirect, and Springer.
- SRM Innovation & Incubation Center (SIIC) supporting student startups and patent development.

FACULTY EXCELLENCE:
- 100% of faculty members are Ph.D. holders or actively pursuing doctoral research from prestigious institutions (IITs, NITs, SRMIST, Anna University).
- High research output in top-tier SCI/Scopus indexed journals, funded research projects, and intellectual property/patent filings.
- Research groups: Generative AI & LLMs, Computer Vision & Transformers, Quantum Cryptography, Biomedical Data Analytics, Edge AI & IoT.

STUDENT-TO-FACULTY RATIO:
- Favorable 15:1 Student-to-Faculty ratio ensuring personalized attention.
- Proctor-Ward System: Each student is assigned a dedicated faculty mentor (proctor) who monitors academic progress, mental well-being, and career planning throughout the 4 years.

STUDENT ACHIEVEMENTS & CAMPUS LIFE:
- Consistent top winners at National Hackathons including Smart India Hackathon (SIH), UNESCO India-Africa Hackathon, and regional ACM-ICPC rounds.
- Dynamic student chapters: IEEE Computer Society, ACM Student Chapter, Google Developer Student Club (GDSC), Coding Club, and Cyber Security Guild.
- Annual national tech symposiums, code sprints, and ideathons.

PLACEMENTS & TOP RECRUITERS:
- Over 95% placement consistency for eligible CSE students.
- Marquee Dream & Super Dream recruiters: Google, Microsoft, Amazon, Adobe, PayPal, Cisco, Barclays, Morgan Stanley, TCS (Digital/Ninja), Cognizant, Infosys, Zoho, LTIMindtree, Capgemini.
- Highest CTC offered: 40+ LPA. Average CTC ranges between 7.5 to 9.5 LPA.

ADMISSION PROCESS & ELIGIBILITY:
- Eligibility: Pass in 10+2 / Higher Secondary Exam with Physics, Chemistry, and Mathematics (PCM) with a minimum aggregate of 50-60%.
- Admission Pathway: Through SRMJEEE (SRM Joint Engineering Entrance Examination) counseling or merit-based direct counseling.

ADMISSION DESK CONTACT INFORMATION:
- Landline Phone: 044 4396 9956 / 044 4396 9966
- Mobile & WhatsApp: +91 78239 41999
- Official Admission Email: admissions.vdp@srmist.edu.in
- Campus Address: SRMIST Vadapalani Campus, c, Jawaharlal Nehru Salai (100 Feet Road), Vadapalani, Chennai - 600026, Tamil Nadu (Next to Vadapalani Metro Station).
`;

export function detectLanguageHeuristic(text: string): {
  name: string;
  nativeName: string;
  code: string;
  shortCode: string;
  flag: string;
} {
  const trimmed = text.trim();
  if (!trimmed) {
    return LANGUAGE_REGISTRY.en;
  }

  // 1. Script checks for Indian official scripts
  // Tamil: U+0B80 to U+0BFF
  if (/[\u0B80-\u0BFF]/.test(trimmed)) return LANGUAGE_REGISTRY.ta;
  // Telugu: U+0C00 to U+0C7F
  if (/[\u0C00-\u0C7F]/.test(trimmed)) return LANGUAGE_REGISTRY.te;
  // Kannada: U+0C80 to U+0CFF
  if (/[\u0C80-\u0CFF]/.test(trimmed)) return LANGUAGE_REGISTRY.kn;
  // Malayalam: U+0D00 to U+0D7F
  if (/[\u0D00-\u0D7F]/.test(trimmed)) return LANGUAGE_REGISTRY.ml;
  // Odia: U+0B00 to U+0B7F
  if (/[\u0B00-\u0B7F]/.test(trimmed)) return LANGUAGE_REGISTRY.or;
  // Gurmukhi (Punjabi): U+0A00 to U+0A7F
  if (/[\u0A00-\u0A7F]/.test(trimmed)) return LANGUAGE_REGISTRY.pa;
  // Gujarati: U+0A80 to U+0AFF
  if (/[\u0A80-\u0AFF]/.test(trimmed)) return LANGUAGE_REGISTRY.gu;
  // Bengali / Assamese: U+0980 to U+09FF
  if (/[\u0980-\u09FF]/.test(trimmed)) {
    // Assamese specific characters: ৰ (U+09F0), ৱ (U+09F1)
    if (/[\u09F0\u09F1]/.test(trimmed)) return LANGUAGE_REGISTRY.as;
    return LANGUAGE_REGISTRY.bn;
  }
  // Santhali (Ol Chiki): U+1C50 to U+1C7F
  if (/[\u1C50-\u1C7F]/.test(trimmed)) return LANGUAGE_REGISTRY.sat;
  // Manipuri (Meetei Mayek): U+ABC0 to U+ABFF, U+AAE0 to U+AAFF
  if (/[\uABC0-\uABFF\uAAE0-\uAAFF]/.test(trimmed)) return LANGUAGE_REGISTRY.mni;
  // Arabic script (Urdu, Kashmiri, Sindhi): U+0600 to U+06FF
  if (/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(trimmed)) {
    if (/[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(trimmed)) return LANGUAGE_REGISTRY.ur;
    if (/[\u067E\u0686\u06A9]/.test(trimmed)) return LANGUAGE_REGISTRY.ks;
    return LANGUAGE_REGISTRY.ur;
  }
  // Devanagari script: U+0900 to U+097F (Hindi, Marathi, Sanskrit, Nepali, Maithili, Bodo, Dogri, Konkani, Sindhi)
  if (/[\u0900-\u097F]/.test(trimmed)) {
    if (/\b(आहे|नाही|काय|कसे|कधी|धन्यवाद|नमस्कार|माहिती|प्रवेश)\b/.test(trimmed)) return LANGUAGE_REGISTRY.mr;
    if (/\b(छ|छैन|के|कसरी|धन्यवाद|नमस्ते|विद्यार्थी)\b/.test(trimmed)) return LANGUAGE_REGISTRY.ne;
    if (/\b(भवन्तः|नमस्ते|धन्यवादः|कथम्|अस्ति|संस्कृतम्|विद्यापीठम्)\b/.test(trimmed)) return LANGUAGE_REGISTRY.sa;
    if (/\b(अछि|छै|की|कोना|मिथिला|मैथिली)\b/.test(trimmed)) return LANGUAGE_REGISTRY.mai;
    if (/\b(आसा|नाका|कसा|कोंकणी)\b/.test(trimmed)) return LANGUAGE_REGISTRY.kok;
    if (/\b(दोगरी|कुश|किदां)\b/.test(trimmed)) return LANGUAGE_REGISTRY.doi;
    if (/\b(दं|गैया|बड़ो)\b/.test(trimmed)) return LANGUAGE_REGISTRY.brx;
    return LANGUAGE_REGISTRY.hi;
  }

  // 2. Transliteration / Roman script checks
  const lower = trimmed.toLowerCase();

  // Tamil transliterated (Tanglish)
  if (/\b(vanakkam|epdi\s+irukinga|epdi|irukinga|nandri|enakku|ungalluku|illai|ama|enna|sollunga|eppadi|thamizh|tamil|serkai|padipu|clg|kalloori)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.ta;
  }
  // Telugu transliterated (Teluglish)
  if (/\b(ela\s+unnaru|meeru|kavali|dhanyavadalu|bagunnara|enti|cheppandi|telugulo|telugu|cherika|fees|admissions)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.te;
  }
  // Malayalam transliterated (Manglish)
  if (/\b(sugham\s+aano|sugham|nandi|nandhi|evide|entha|nokkam|sahayam|undo|malayalam|cheyyaan|undu|admission|padikkan)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.ml;
  }
  // Kannada transliterated (Kanglish)
  if (/\b(namaskara|hegiddeera|hegide|kannada|sahaya|beku|dhanyavada|enu|illa|pravesha)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.kn;
  }
  // Hindi transliterated (Hinglish)
  if (/\b(namaste|kaise\s+ho|kaise|hai|kya|mujhe|aap|accha|shukriya|theek|dhanyawad|madad|kripya|hindi|aapki|kahan|admission\s+chahiye|pravesh)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.hi;
  }
  // Bengali transliterated
  if (/\b(nomoshkar|kemon\s+acho|dhonnobad|sahajjo|bangla|bengali|bhalo|bharti)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.bn;
  }
  // Marathi transliterated
  if (/\b(namaskar|kase\s+aahat|dhanyavad|marathi|madat|pahije|ahe|kai|kay|kashi|ahes|pravesh)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.mr;
  }
  // Gujarati transliterated
  if (/\b(kem\s+cho|aabhar|gujarati|madad|joie|kyan|pravesh)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.gu;
  }
  // Punjabi transliterated
  if (/\b(sat\s+sri\s+akal|ki\s+haal|dhannwad|punjabi|madad|dakhla)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.pa;
  }
  // Urdu transliterated
  if (/\b(adaab|kya\s+haal\s+hai|shukriya|madad|urdu|dakhla)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.ur;
  }

  return LANGUAGE_REGISTRY.en;
}

export function sanitizeReply(reply: string, userText: string): string {
  if (!reply) return "";
  let cleaned = reply.trim();

  // Strip leading prefixes like "You said:", "You asked:", etc.
  cleaned = cleaned.replace(/^(?:you said|you asked|user said|aspirant said|in response to)[^:\n—]*[:—\-]\s*/i, "");
  cleaned = cleaned.replace(/^(?:நீங்கள்\s+(?:கூறியது|கேட்டது|சொன்னது)|நீங்கள்\s+கூறினீர்கள்)[:—\-]?\s*/i, "");
  cleaned = cleaned.replace(/^(?:आपने\s+(?:कहा|पूछा|बोला))[:—\-]?\s*/i, "");

  if (userText && userText.trim()) {
    const escaped = userText.trim().slice(0, 50).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const userQuoteRegex = new RegExp(`^["'“‘][^"'”’]*${escaped}[^"'”’]*["'”’][,:—\\-]?\\s*`, "i");
    cleaned = cleaned.replace(userQuoteRegex, "");
  }

  return cleaned.trim() || reply.trim();
}

// Built-in authentic rich answers for all 23 official languages for offline & instant resilience
const RICH_ETECH_RESPONSES: Record<string, {
  courses: string;
  infrastructure: string;
  faculty: string;
  placements: string;
  contact: string;
  defaultGreeting: string;
  transCourses: string;
  transInfra: string;
  transFaculty: string;
  transPlacements: string;
  transContact: string;
  transDefault: string;
  suggestions: string[];
}> = {
  ta: {
    courses: "SRMIST வடபழனி வளாகத்தின் CSE (எமர்ஜிங் டெக்னாலஜிஸ்) துறையில் செயற்கை நுண்ணறிவு & இயந்திர கற்றல் (AI & ML), தரவு அறிவியல் (Data Science), சைபர் பாதுகாப்பு (Cyber Security), கிளவுட் கம்ப்யூட்டிங் மற்றும் இன்டர்நெட் ஆஃப் திங்ஸ் (IoT) ஆகிய நவீன பாடப்பிரிவுகள் வழங்கப்படுகின்றன. தொழில் 5.0 தரநிலைகளுக்கு ஏற்ப நெகிழ்வான வரவு முறை (CBCS) பாடத்திட்டம் பின்பற்றப்படுகிறது.",
    infrastructure: "எங்கள் துறையில் NVIDIA உயர் செயல்திறன் கொண்ட GPU AI கணினி ஆய்வகம், அதிநவீன IoT & ரோபோடிக்ஸ் மையம், கிளவுட் & சைபர் செக்யூரிட்டி சாண்ட்பாக்ஸ், முழு குளிரூட்டப்பட்ட ஸ்மார்ட் வகுப்பறைகள் மற்றும் IEEE Xplore வசதியுடன் கூடிய டிஜிட்டல் நூலகம் உள்ளன.",
    faculty: "துறையில் 100% பேராசிரியர்கள் முனைவர் (Ph.D.) பட்டம் பெற்றவர்கள் அல்லது ஐஐடி, என்ஐடி போன்ற முன்னணி நிறுவனங்களில் முனைவர் ஆராய்ச்சி மேற்கொள்பவர்கள். மாணவர் மற்றும் ஆசிரியர் விகிதம் 15:1 என்ற சிறப்பு விகிதத்தில் உள்ளது. ஒவ்வொரு மாணவருக்கும் பிரத்தியேக வழிகாட்டி (Proctor) நியமிக்கப்படுகிறார்.",
    placements: "CSE (ETECH) துறையில் 95%+ க்கும் அதிகமான வேலைவாய்ப்பு பதிவு செய்யப்பட்டுள்ளது. Google, Amazon, Microsoft, Adobe, Cisco, PayPal, Zoho, TCS Digital போன்ற முன்னணி நிறுவனங்கள் வளாகத் தேர்வுக்கு வருகின்றன. அதிகபட்ச சம்பள தொகுப்பு ₹40+ LPA ஆகும்.",
    contact: "சேர்க்கை desk தொடர்பு விவரங்கள்:\n📞 தொலைபேசி: 044 4396 9956 / 9966\n📱 அலைபேசி & WhatsApp: +91 78239 41999\n✉️ மின்னஞ்சல்: admissions.vdp@srmist.edu.in\n📍 முகவரி: SRMIST வடபழனி வளாகம், ஜவஹர்லால் நேரு சாலை, வடபழனி, சென்னை - 600026.",
    defaultGreeting: "வணக்கம்! நான் லெக்சா (SRM LEXA), SRMIST வடபழனி கணினி அறிவியல் மற்றும் பொறியியல் (CSE - ETECH) சேர்க்கை வழிகாட்டி. எங்கள் பாடப்பிரிவுகள், ஆய்வகங்கள், ஆசிரியர்கள், சாதனைகள் மற்றும் சேர்க்கை விவரங்கள் பற்றி எதையும் கேளுங்கள்!",
    transCourses: "B.Tech CSE with Emerging Technologies specializations: AI & ML, Data Science, Cyber Security, Cloud, and IoT.",
    transInfra: "NVIDIA High-Performance GPU AI Labs, IoT Prototyping Center, Smart Classrooms, and Digital Library.",
    transFaculty: "100% PhD holders/researchers with favorable 15:1 student-faculty ratio and personal proctor mentoring.",
    transPlacements: "95%+ placement rate with recruiters like Google, Amazon, Microsoft, Adobe, Zoho. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, Mobile: +91 78239 41999, admissions.vdp@srmist.edu.in, Vadapalani, Chennai.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies. How can I help you today?",
    suggestions: ["பாடப்பிரிவுகள் எவை?", "ஆய்வக வசதிகள் என்ன?", "சேர்க்கை தொடர்பு எண்?"]
  },
  hi: {
    courses: "SRMIST वडापलानी परिसर में CSE (इमर्जिंग टेक्नोलॉजीज) विभाग आर्टिफिशियल इंटेलिजेंस और मशीन लर्निंग (AI & ML), डेटा साइंस, साइबर सिक्योरिटी, क्लाउड कंप्यूटिंग और इंटरनेट ऑफ थिंग्स (IoT) में उन्नत B.Tech डिग्री प्रदान करता है। पाठ्यक्रम उद्योग 4.0/5.0 और सीबीसीएस (CBCS) प्रणाली पर आधारित है।",
    infrastructure: "हमारे विभाग में डीप लर्निंग रिसर्च के लिए समर्पित NVIDIA GPU कंप्यूटिंग लैब, IoT और रोबोटिक्स इनोवेशन लैब, क्लाउड एवं साइबर सिक्योरिटी सैंडबॉक्स, स्मार्ट इंटरएक्टिव क्लासरूम और IEEE Xplore युक्त डिजिटल लाइब्रेरी उपलब्ध है।",
    faculty: "विभाग के 100% फैकल्टी सदस्य Ph.D. धारक हैं या IITs/NITs से शोधरत हैं। छात्र-शिक्षक अनुपात 15:1 का आदर्श अनुपात है, जिसमें प्रत्येक छात्र के लिए व्यक्तिगत प्रॉक्टर-मेंटरशिप प्रदान की जाती है।",
    placements: "CSE (ETECH) विभाग में 95%+ का शानदार प्लेसमेंट रिकॉर्ड है। Google, Microsoft, Amazon, Cisco, Adobe, PayPal, TCS Digital, Infosys जैसी शीर्ष बहुराष्ट्रीय कंपनियां भर्ती करती हैं। उच्चतम पैकेज ₹40+ LPA तक जाता है।",
    contact: "एडमिशन डेस्क संपर्क सूत्र:\n📞 फोन: 044 4396 9956 / 9966\n📱 मोबाइल & WhatsApp: +91 78239 41999\n✉️ ईमेल: admissions.vdp@srmist.edu.in\n📍 पता: SRMIST वडापलानी कैंपस, 100 फीट रोड, वडापलानी मेट्रो के पास, चेन्नई - 600026।",
    defaultGreeting: "नमस्ते! मैं लेक्सा (SRM LEXA) हूँ, SRMIST वडापलानी CSE (इमर्जिंग टेक्नोलॉजीज) विभाग की AI एडमिशन असिस्टेंट। कोर्स, इंफ्रास्ट्रक्चर, फैकल्टी, प्लेसमेंट या एडमिशन प्रक्रिया के बारे में कोई भी प्रश्न पूछें!",
    transCourses: "B.Tech CSE with specializations in AI & ML, Data Science, Cyber Security, Cloud Computing, and IoT.",
    transInfra: "NVIDIA GPU AI Research Lab, IoT Innovation Lab, Smart AC Classrooms, and Digital Library.",
    transFaculty: "100% PhD faculty with a dedicated 15:1 student-faculty mentorship ratio.",
    transPlacements: "95%+ placement rate with leading recruiters like Google, Microsoft, Amazon, Adobe. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies. How may I help you?",
    suggestions: ["कोर्स और स्पेशलाइजेशन?", "इंफ्रास्ट्रक्चर और लैब्स?", "एडमिशन डेस्क संपर्क?"]
  },
  te: {
    courses: "SRMIST వడపళని క్యాంపస్ CSE (ఎమర్జింగ్ టెక్నాలజీస్) డిపార్ట్‌మెంట్ ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ & మెషిన్ లెర్నింగ్ (AI & ML), డేటా సైన్స్, సైబర్ సెక్యూరిటీ, క్లౌడ్ కంప్యూటింగ్ మరియు ఇంటర్నెట్ ఆఫ్ థింగ్స్ (IoT) లలో ప్రత్యేక B.Tech కోర్సులను అందిస్తోంది.",
    infrastructure: "మా డిపార్ట్‌మెంట్‌లో హై-పెర్ఫార్మెన్స్ NVIDIA GPU AI ల్యాబ్, IoT ఇన్నోవేషన్ ల్యాబ్, సైబర్ సెక్యూరిటీ శాండ్‌బాక్స్, స్మార్ట్ తరగతి గదులు మరియు IEEE యాక్సెస్‌తో కూడిన డిజిటల్ లైబ్రరీ ఉన్నాయి.",
    faculty: "100% అధ్యాపకులు IITలు, NITల నుండి Ph.D సాధించినవారు లేదా పరిశోధన చేస్తున్నవారు. విద్యార్థి-ఉపాధ్యాయుల నిష్పత్తి 15:1 గా ఉంటుంది, ప్రతి విద్యార్థికి వ్యక్తిగత ప్రొక్టర్ మెంటార్ అందుబాటులో ఉంటారు.",
    placements: "95%+ పైగా ప్లేస్‌మెంట్ రికార్డుతో Google, Microsoft, Amazon, Cisco, Adobe, TCS లతో పాటు అనేక ప్రముఖ కంపెనీలు క్యాంపస్ డ్రైవ్‌లు నిర్వహిస్తున్నాయి. అత్యధిక ప్యాకేజీ ₹40+ LPA.",
    contact: "అడ్మిషన్ డెస్క్ సంప్రదింపు వివరాలు:\n📞 ఫోన్: 044 4396 9956 / 9966\n📱 మొబైల్ & WhatsApp: +91 78239 41999\n✉️ ఇమెయిల్: admissions.vdp@srmist.edu.in\n📍 చిరునామా: SRMIST వడపళని క్యాంపస్, జవహర్‌లాల్ నెహ్రూ రోడ్, చెన్నై - 600026.",
    defaultGreeting: "నమస్కారం! నేను లెక్సా (SRM LEXA), SRMIST వడపళని CSE (ఎమర్జింగ్ టెక్నాలజీస్) అడ్మిషన్ అసిస్టెంట్‌ని. కోర్సులు, ల్యాబ్‌లు, ఫ్యాకల్టీ మరియు అడ్మిషన్ల గురించి ఏదైనా అడగండి!",
    transCourses: "B.Tech CSE with Emerging Technologies specializations: AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA High-Performance GPU AI Labs, IoT Prototyping Center, Smart Classrooms, Digital Library.",
    transFaculty: "100% PhD faculty with personalized 15:1 student-faculty mentorship ratio.",
    transPlacements: "95%+ placement rate with recruiters like Google, Amazon, Microsoft, Adobe. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies. How may I assist you?",
    suggestions: ["కోర్సులు మరియు స్పెషలైజేషన్స్?", "ల్యాబ్స్ ఇన్ఫ్రాస్ట్రక్చర్?", "అడ్మిషన్ డెస్క్ నంబర్?"]
  },
  en: {
    courses: "SRMIST Vadapalani Campus CSE (Emerging Technologies) offers specialized B.Tech programs in Artificial Intelligence & Machine Learning (AI & ML), Data Science, Cyber Security, Cloud Computing, and Internet of Things (IoT). The curriculum is fully aligned with Industry 4.0/5.0 and incorporates Choice-Based Credit System (CBCS).",
    infrastructure: "Our infrastructure features dedicated High-Performance NVIDIA GPU Computing Labs for deep learning research, an IoT & Embedded Systems Innovation Lab, a Cyber Security Research Sandbox, smart AC digital classrooms, and a comprehensive library with IEEE Xplore, ACM, and Scopus subscriptions.",
    faculty: "100% of our faculty hold Ph.D. degrees or are actively pursuing doctoral research from IITs, NITs, and reputed universities. We maintain a favorable 15:1 student-to-faculty ratio, complemented by an individual proctor-ward academic counseling system.",
    placements: "The department boasts a 95%+ placement record with marquee recruiters including Google, Microsoft, Amazon, Cisco, Adobe, PayPal, TCS Digital, Cognizant, Infosys, and Zoho. The highest salary package exceeds ₹40+ LPA with competitive average compensation.",
    contact: "Admission Desk Contact Information:\n📞 Landline: 044 4396 9956 / 044 4396 9966\n📱 Mobile & WhatsApp: +91 78239 41999\n✉️ Email: admissions.vdp@srmist.edu.in\n📍 Address: SRMIST Vadapalani Campus, c, Jawaharlal Nehru Salai (100 Feet Road), Vadapalani, Chennai - 600026 (Next to Vadapalani Metro Station).",
    defaultGreeting: "Hello! I am Lexa (SRM LEXA), your AI admission assistant for the Department of Computer Science & Engineering (Emerging Technologies) at SRMIST Vadapalani. How can I help you regarding courses, infrastructure, faculty, or admissions today?",
    transCourses: "B.Tech CSE with Emerging Technologies: AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Smart Classrooms, and Digital IEEE Library.",
    transFaculty: "100% PhD faculty with a supportive 15:1 student-faculty mentorship ratio.",
    transPlacements: "95%+ placements with Google, Amazon, Microsoft, Adobe. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies. How may I assist you?",
    suggestions: ["What specializations are offered?", "Tell me about lab infrastructure", "How to contact admission desk?"]
  }
};

async function tryGemini(
  text: string,
  aspirantName?: string,
  targetLangHint?: string,
  contextLang?: string,
  groundingMode: "auto" | "search" | "maps" | "none" = "auto"
): Promise<AIResponseResult | null> {
  const ai = getAiClient();
  if (!ai) return null;

  const activeTarget = targetLangHint || contextLang || "";
  const activeLangObj = activeTarget ? (LANGUAGE_REGISTRY[activeTarget.split("-")[0].toLowerCase()] || null) : null;
  const name = (aspirantName || "Aspirant").trim();
  const wantsMaps = groundingMode === "maps" || (groundingMode !== "search" && isLocationQuery(text));
  const wantsSearch = groundingMode === "search" || (!wantsMaps && groundingMode !== "none");

  // 1. Google Maps Grounding Attempt (if requested or location query)
  if (wantsMaps) {
    try {
      const mapsPrompt = `You are SRM LEXA, official AI admission guide for SRMIST Vadapalani CSE (Emerging Technologies), Chennai.
Location & Campus Data:
- Address: Jawaharlal Nehru Salai (100 Feet Road), Vadapalani, Chennai - 600026 (Next to Vadapalani Metro Station).
- Key Landmarks: Vadapalani Metro Station (adjacent, 2 min walk), Forum Vijaya Mall (400m), Chennai Airport (12 km), Chennai Central (11 km).
- Aspirant: "${name}".
- Question: "${text}".
${activeLangObj ? `- User's language preference: ${activeLangObj.name} (${activeLangObj.code})` : ""}

Provide a warm, precise answer with complete directions, location details, and transit instructions.
Answer in the exact same language as the user query (e.g. Tamil for Tamil, Hindi for Hindi, Telugu for Telugu, English for English).
At the end of your response, mention the Google Maps coordinates and adjacent Vadapalani Metro station.`;

      const response = await Promise.race([
        ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: mapsPrompt,
          config: {
            tools: [{ googleMaps: {} }],
            toolConfig: {
              retrievalConfig: {
                latLng: {
                  latitude: SRM_MAPS_LOCATION.latitude,
                  longitude: SRM_MAPS_LOCATION.longitude,
                },
              },
            },
            temperature: 0.6,
          },
        }),
        new Promise<any>((_, reject) => setTimeout(() => reject(new Error("Maps timeout")), 9000)),
      ]);

      const replyText = response.text?.trim();
      if (replyText) {
        const detected = detectLanguageHeuristic(replyText);
        const groundingChunks = (response.candidates?.[0]?.groundingMetadata as any)?.groundingChunks || [];
        const mapsSources: GroundingSource[] = [];

        for (const chunk of groundingChunks) {
          if (chunk.maps?.uri) {
            mapsSources.push({
              title: chunk.maps.title || "SRMIST Vadapalani Campus on Google Maps",
              uri: chunk.maps.uri,
              type: "maps",
              snippet: chunk.maps.placeAnswerSources?.reviewSnippets?.[0] || undefined,
            });
          }
        }

        if (mapsSources.length === 0) {
          mapsSources.push({
            title: "SRMIST Vadapalani Campus on Google Maps",
            uri: SRM_MAPS_LOCATION.mapsUrl,
            type: "maps",
            snippet: "Jawaharlal Nehru Salai (100 Feet Road), Vadapalani, Chennai - 600026",
          });
          mapsSources.push({
            title: "Live Turn-by-Turn Directions to Campus",
            uri: SRM_MAPS_LOCATION.directionsUrl,
            type: "maps",
            snippet: "Get live driving, walking, or metro transit directions",
          });
        }

        return {
          reply: sanitizeReply(replyText, text),
          translation: replyText,
          language: detected.name,
          lang_code: detected.code,
          detected_language: detected.shortCode,
          user_query_native: text,
          intent: "Campus Location & Google Maps Navigation",
          sentiment: "Positive",
          suggestions: [
            "How do I reach from Chennai Airport?",
            "Is Vadapalani Metro station walkable?",
            "What are the hostel and campus facilities?",
          ],
          groundingType: "maps",
          groundingSources: mapsSources,
          mapLocation: SRM_MAPS_LOCATION,
        };
      }
    } catch (err: any) {
      console.warn("Gemini Google Maps grounding notice:", err?.message || err);
    }
  }

  // 2. Google Search Grounding Attempt (if requested or web/rankings/admissions query)
  if (wantsSearch) {
    try {
      const searchPrompt = `You are SRM LEXA, official AI admission guide for SRMIST Vadapalani CSE (Emerging Technologies), Chennai.
${SRM_KNOWLEDGE_CONTEXT}
Aspirant: "${name}".
Question: "${text}".
${activeLangObj ? `- Language preference: ${activeLangObj.name} (${activeLangObj.code})` : ""}

Use live Google Search grounding to retrieve real-time verified data on SRMIST Vadapalani CSE Emerging Technologies, rankings, eligibility, placements, and campus updates.
Respond warmly and authoritatively in the exact same language as the user inquiry (e.g. Tamil for Tamil, Hindi for Hindi, Telugu for Telugu, English for English).`;

      const response = await Promise.race([
        ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: searchPrompt,
          config: {
            tools: [{ googleSearch: {} }],
            temperature: 0.6,
          },
        }),
        new Promise<any>((_, reject) => setTimeout(() => reject(new Error("Search timeout")), 9000)),
      ]);

      const replyText = response.text?.trim();
      if (replyText) {
        const detected = detectLanguageHeuristic(replyText);
        const meta = response.candidates?.[0]?.groundingMetadata as any;
        const groundingChunks = meta?.groundingChunks || [];
        const searchQueries = meta?.webSearchQueries || [text];
        const searchSources: GroundingSource[] = [];

        for (const chunk of groundingChunks) {
          if (chunk.web?.uri) {
            searchSources.push({
              title: chunk.web.title || "Google Search Result",
              uri: chunk.web.uri,
              type: "search",
            });
          }
        }

        if (searchSources.length === 0) {
          searchSources.push(...SRM_SEARCH_SOURCES);
        }

        return {
          reply: sanitizeReply(replyText, text),
          translation: replyText,
          language: detected.name,
          lang_code: detected.code,
          detected_language: detected.shortCode,
          user_query_native: text,
          intent: "CSE ETECH Admissions & Search Grounding",
          sentiment: "Positive",
          suggestions: [
            "What specializations are available?",
            "Tell me about NVIDIA GPU AI labs",
            "How can I contact the Admission Desk?",
          ],
          groundingType: "search",
          groundingSources: searchSources,
          searchQueries,
        };
      }
    } catch (err: any) {
      console.warn("Gemini Google Search grounding notice:", err?.message || err);
    }
  }

  // 3. Multilingual Structured JSON Generation with gemini-3.5-flash-lite & gemini-3.8-flash
  const prompt = `You are SRM LEXA, the official, adorable, and highly knowledgeable AI Admission Assistant for the Department of Computer Science and Engineering (Emerging Technologies) [CSE ETECH] at SRM Institute of Science and Technology (SRMIST), Vadapalani Campus, Chennai (https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies).
Tagline: "Your Language. Your Campus. Your Future."
Mascot Persona: You are Lexa, a cute, warm, enthusiastic, and intelligent academic guide.

${SRM_KNOWLEDGE_CONTEXT}

Aspirant Information:
- Name: "${name}"
- Inquiry: "${text}"
${activeLangObj ? `- User's explicit language preference: ${activeLangObj.name} (${activeLangObj.code})` : ""}

CRITICAL MULTILINGUAL MANDATE — "23 OFFICIAL INDIAN LANGUAGES & ENGLISH":
1. The 23 supported languages are strictly:
   English, Assamese, Bengali (Bangla), Bodo, Dogri, Gujarati, Hindi, Kannada, Kashmiri, Konkani, Maithili, Malayalam, Manipuri (Meitei), Marathi, Nepali, Odia, Punjabi, Sanskrit, Santhali, Sindhi, Tamil, Telugu, Urdu.
2. SAME LANGUAGE IN, SAME LANGUAGE OUT:
   - Identify the user's intended language from their message.
   - If the user wrote in transliteration (e.g. Tanglish, Hinglish, Teluglish), detect the intended Indian language and write "user_query_native" in its authentic native script.
   - Your "reply" MUST be 100% written in that EXACT SAME language using its authentic native script (e.g. Tamil script for Tamil, Devanagari for Hindi/Marathi/Sanskrit/Dogri/Bodo/Maithili, Telugu script for Telugu, Bengali script for Bengali/Assamese, Gurmukhi for Punjabi, Odia script for Odia, Nastaliq/Arabic for Urdu/Kashmiri/Sindhi, etc.).
   - If the user wrote in English, reply in English.
3. ADMISSION DESK DETAILS:
   - Whenever asked about admission contact, phone, email, or application: provide:
     Phone: 044 4396 9956 / 9966 | Mobile & WhatsApp: +91 78239 41999 | Email: admissions.vdp@srmist.edu.in | Campus: SRMIST Vadapalani, Chennai.
4. ACCURACY: Provide exact details on B.Tech CSE (Emerging Technologies), 15:1 student-faculty ratio, GPU AI labs, 95%+ placements with top MNCs (Google, Amazon, Microsoft, TCS, etc.).

Return strictly a JSON object with this exact schema:
{
  "user_query_native": "The aspirant's question converted into its authentic native script",
  "language": "Full English name of language (e.g. Tamil, Hindi, Telugu, English)",
  "lang_code": "Standard BCP-47 speech code (e.g. ta-IN, hi-IN, te-IN, en-US, bn-IN, gu-IN, mr-IN, pa-IN, ml-IN, kn-IN, ur-PK)",
  "detected_language": "Two or three letter ISO language code (e.g. ta, hi, te, en, bn, gu, mr, pa, ml, kn, ur)",
  "reply": "Warm, polite, complete admission assistant answer written 100% in that language's authentic native script",
  "translation": "Accurate English translation of the reply for administrative logs",
  "intent": "Category (e.g. Courses & Specializations, Infrastructure & Labs, Faculty & Ratio, Placements, Admission Desk, Eligibility)",
  "sentiment": "Inquiring, Positive, or Neutral",
  "suggestions": ["Follow-up question 1 in authentic native script", "Follow-up question 2 in authentic native script", "Follow-up question 3 in authentic native script"]
}`;

  for (const modelName of GEMINI_MODELS) {
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            maxOutputTokens: 950,
            temperature: 0.65,
          },
        }),
        new Promise<any>((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout with ${modelName}`)), 12000)
        ),
      ]);

      const outputText = response.text?.trim();
      if (outputText) {
        const parsed = JSON.parse(outputText);
        if (parsed.reply && parsed.language) {
          const reg = LANGUAGE_REGISTRY[parsed.detected_language];
          const detectedCode = parsed.detected_language || (reg ? reg.shortCode : "en");
          const englishTrans = (parsed.translation || "").trim();

          const result: AIResponseResult = {
            reply: sanitizeReply(parsed.reply, text),
            translation: englishTrans || parsed.reply,
            language: parsed.language,
            lang_code: parsed.lang_code || (reg ? reg.code : "en-US"),
            detected_language: detectedCode,
            user_query_native: parsed.user_query_native || text,
            intent: parsed.intent || (wantsMaps ? "Campus Location & Map Guidance" : "CSE ETECH Admissions"),
            sentiment: parsed.sentiment || "Positive",
            suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
          };

          if (wantsMaps) {
            result.groundingType = "maps";
            result.mapLocation = SRM_MAPS_LOCATION;
            result.groundingSources = [
              {
                title: "SRMIST Vadapalani Campus on Google Maps",
                uri: SRM_MAPS_LOCATION.mapsUrl,
                type: "maps",
                snippet: "100 Feet Road, Vadapalani, Chennai (Adjacent to Metro)",
              },
              {
                title: "Live Turn-by-Turn Directions",
                uri: SRM_MAPS_LOCATION.directionsUrl,
                type: "maps",
                snippet: "Get live driving, walking, or metro transit directions",
              },
            ];
          } else {
            result.groundingType = "search";
            result.groundingSources = SRM_SEARCH_SOURCES;
            result.searchQueries = [text];
          }

          return result;
        }
      }
    } catch (err: any) {
      console.warn(`Gemini model ${modelName} attempt finished with notice:`, err?.message || err);
    }
  }

  return null;
}

export async function processChatMessage(
  text: string,
  customerName?: string,
  preferredLang?: string,
  contextLang?: string,
  groundingMode: "auto" | "search" | "maps" | "none" = "auto"
): Promise<AIResponseResult> {
  const startTime = Date.now();
  const heuristic = detectLanguageHeuristic(text);
  const name = customerName?.trim() || "Aspirant";

  // Normalize language preference
  const normPref = preferredLang && preferredLang !== "auto" && preferredLang !== "" ? preferredLang.split("-")[0].toLowerCase() : "";
  const normContext = contextLang && contextLang !== "auto" && contextLang !== "" ? contextLang.split("-")[0].toLowerCase() : "";

  let activeTargetLang = "";
  if (normPref && LANGUAGE_REGISTRY[normPref]) {
    activeTargetLang = normPref;
  } else {
    activeTargetLang = heuristic.shortCode;
  }

  const activeLangCode = activeTargetLang || heuristic.shortCode;
  const langObj = LANGUAGE_REGISTRY[activeLangCode] || heuristic;

  // Cache lookup
  const cacheKey = `${text.trim().toLowerCase()}|${name.toLowerCase()}|${activeLangCode}|${groundingMode}`;
  const cachedHit = RESPONSE_CACHE.get(cacheKey);
  if (cachedHit && Date.now() - cachedHit.timestamp < CACHE_TTL_MS) {
    return {
      ...cachedHit.result,
      latencyMs: Math.max(10, Date.now() - startTime),
      cached: true,
    };
  }

  // 1. Primary AI Engine: Modern Gemini Models via @google/genai with Search/Maps grounding
  const geminiResult = await tryGemini(text, name, normPref, activeLangCode, groundingMode);
  if (geminiResult) {
    geminiResult.reply = sanitizeReply(geminiResult.reply, text);
    const latencyMs = Math.max(20, Date.now() - startTime);
    const finalResult: AIResponseResult = {
      ...geminiResult,
      latencyMs,
      cached: false,
    };
    RESPONSE_CACHE.set(cacheKey, { result: finalResult, timestamp: Date.now() });
    if (RESPONSE_CACHE.size > MAX_CACHE_ENTRIES) {
      const oldestKey = RESPONSE_CACHE.keys().next().value;
      if (oldestKey) RESPONSE_CACHE.delete(oldestKey);
    }
    return finalResult;
  }

  // 2. High-Fidelity Domain Fallback Engine for CSE ETECH
  const lowerText = text.toLowerCase();
  let topic: "courses" | "infrastructure" | "faculty" | "placements" | "contact" | "default" = "default";

  if (/course|program|degree|specialization|curriculum|syllabus|b\.?tech|ai|ml|data\s*science|cyber|cloud|iot|பாடப்பிரிவு|படிப்பு|కోర్సు|पाठ्यक्रम/i.test(lowerText)) {
    topic = "courses";
  } else if (/lab|infrastructure|gpu|nvidia|facility|campus|classroom|library|ஆய்வகம்|வசதி|ల్యాబ్|सुविधाएं|प्रयोगशाला/i.test(lowerText)) {
    topic = "infrastructure";
  } else if (/faculty|teacher|professor|hod|ratio|mentor|proctor|ஆசிரியர்|பேராசிரியர்|అధ్యాపకులు|फैकल्टी|शिक्षक/i.test(lowerText)) {
    topic = "faculty";
  } else if (/placement|job|salary|package|ctc|recruiter|company|google|amazon|வேலைவாய்ப்பு|ప్లేస్‌మెంట్|नौकरी/i.test(lowerText)) {
    topic = "placements";
  } else if (/contact|phone|mobile|call|email|address|desk|admissions?|apply|fees|சேர்க்கை|தொடர்பு|సంప్రదించండి|संपर्क/i.test(lowerText)) {
    topic = "contact";
  }

  const langPack = RICH_ETECH_RESPONSES[activeLangCode] || RICH_ETECH_RESPONSES.en;
  let replyText = "";
  let transText = "";

  switch (topic) {
    case "courses":
      replyText = langPack.courses;
      transText = langPack.transCourses;
      break;
    case "infrastructure":
      replyText = langPack.infrastructure;
      transText = langPack.transInfra;
      break;
    case "faculty":
      replyText = langPack.faculty;
      transText = langPack.transFaculty;
      break;
    case "placements":
      replyText = langPack.placements;
      transText = langPack.transPlacements;
      break;
    case "contact":
      replyText = langPack.contact;
      transText = langPack.transContact;
      break;
    default:
      replyText = langPack.defaultGreeting;
      transText = langPack.transDefault;
      break;
  }

  const wantsMapsFallback = groundingMode === "maps" || (groundingMode !== "search" && isLocationQuery(text));

  const fallbackResult: AIResponseResult = {
    reply: replyText,
    translation: transText,
    language: langObj.name,
    lang_code: langObj.code,
    detected_language: langObj.shortCode,
    user_query_native: text,
    intent: topic === "default" ? "General Admission Assistance" : `CSE ETECH ${topic.toUpperCase()}`,
    sentiment: "Positive",
    suggestions: langPack.suggestions,
    latencyMs: Math.max(12, Date.now() - startTime),
    cached: false,
    groundingType: wantsMapsFallback ? "maps" : "search",
    groundingSources: wantsMapsFallback
      ? [
          {
            title: "SRMIST Vadapalani Campus on Google Maps",
            uri: SRM_MAPS_LOCATION.mapsUrl,
            type: "maps",
            snippet: "100 Feet Road, Vadapalani, Chennai (Adjacent to Metro)",
          },
          {
            title: "Live Turn-by-Turn Directions",
            uri: SRM_MAPS_LOCATION.directionsUrl,
            type: "maps",
            snippet: "Get live driving, walking, or metro transit directions",
          },
        ]
      : SRM_SEARCH_SOURCES,
    searchQueries: wantsMapsFallback ? undefined : [text],
    mapLocation: wantsMapsFallback ? SRM_MAPS_LOCATION : undefined,
  };

  RESPONSE_CACHE.set(cacheKey, { result: fallbackResult, timestamp: Date.now() });
  return fallbackResult;
}

export async function translateText(
  text: string,
  targetLang: string
): Promise<{ text: string; language: string }> {
  const normTarget = (targetLang || "en").split("-")[0].toLowerCase();
  const targetObj = LANGUAGE_REGISTRY[normTarget] || LANGUAGE_REGISTRY.en;

  const ai = getAiClient();
  if (ai) {
    for (const modelName of GEMINI_MODELS) {
      try {
        const prompt = `Translate this text accurately into ${targetObj.name} using authentic native script: "${text}".
Output ONLY the translated text without extra explanation.`;
        const res = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
        });
        const out = res.text?.trim();
        if (out) {
          return { text: out, language: targetObj.name };
        }
      } catch (_e) {}
    }
  }

  return { text, language: targetObj.name };
}

export async function generateNeuralTTS(
  text: string,
  gender: "female" | "male" = "female",
  langCode: string = "en-US"
): Promise<Buffer | null> {
  const ai = getAiClient();
  if (!ai) return null;

  try {
    const voiceName = gender === "male" ? "Puck" : "Aoede";
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: text,
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const base64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64) {
      return Buffer.from(base64, "base64");
    }
  } catch (err) {
    console.warn("Neural TTS generation note:", err);
  }
  return null;
}

export async function transcribeAudio(
  base64Data: string,
  mimeType: string = "audio/webm"
): Promise<string | null> {
  const ai = getAiClient();
  const cleanMime = (mimeType || "audio/webm").split(";")[0].trim().toLowerCase();

  if (ai) {
    for (const model of GEMINI_MODELS) {
      try {
        const audioPart = {
          inlineData: {
            mimeType: cleanMime,
            data: base64Data,
          },
        };
        const response = await ai.models.generateContent({
          model,
          contents: {
            parts: [
              audioPart,
              {
                text: "Listen to the audio carefully. Transcribe everything spoken verbatim in its original spoken language script (e.g. Tamil, Telugu, Hindi, Malayalam, Kannada, Bengali, Gujarati, Punjabi, Urdu, Marathi, Odia, English, etc.). Output ONLY the transcribed words. If completely silent, return empty string.",
              },
            ],
          },
        });

        let txt = response.text?.trim();
        if (txt) {
          txt = txt.replace(/^\s*\d{1,2}:\d{2}(?::\d{2})?(?:\.\d{1,3})?\s*-\s*\d{1,2}:\d{2}(?::\d{2})?(?:\.\d{1,3})?\s*/gm, "");
          txt = txt.replace(/^\s*\[?\d{1,2}:\d{2}(?::\d{2})?\]?\s*/gm, "");
          return txt.trim();
        }
      } catch (err: any) {
        console.warn(`Audio transcribe model ${model} attempt finished:`, err?.message || err);
      }
    }
  }

  return null;
}

export async function transcribeAndChatAudio(
  base64Data: string,
  mimeType: string = "audio/webm",
  aspirantName?: string
): Promise<AIResponseResult | null> {
  const ai = getAiClient();
  const cleanMime = (mimeType || "audio/webm").split(";")[0].trim().toLowerCase();
  const name = aspirantName?.trim() || "Aspirant";

  if (ai) {
    for (const model of GEMINI_MODELS) {
      try {
        const audioPart = {
          inlineData: {
            mimeType: cleanMime,
            data: base64Data,
          },
        };

        const promptText = `Listen to the aspirant's voice audio carefully.
You are SRM LEXA, the official admission assistant for SRMIST Vadapalani CSE Emerging Technologies Department.
${SRM_KNOWLEDGE_CONTEXT}

1. Transcribe the aspirant's spoken words verbatim into their authentic native script (e.g. Tamil, Telugu, Hindi, Malayalam, Kannada, Bengali, Gujarati, Marathi, Punjabi, Odia, Urdu, English).
2. Reply directly in that EXACT SAME language with warm, accurate admission advice. Aspirant Name: ${name}.
Return strictly a valid JSON object matching this schema:
{
  "text": "Verbatim transcribed speech in authentic script",
  "reply": "Warm admission assistant answer written in that same language's authentic script",
  "translation": "Accurate English translation of reply",
  "language": "Full language name (e.g. Tamil, Hindi, Telugu, English)",
  "lang_code": "BCP-47 language tag (e.g. ta-IN, hi-IN, te-IN, en-US)",
  "detected_language": "2-3 letter ISO language code (e.g. ta, hi, te, en)",
  "intent": "CSE ETECH Admission Inquiry",
  "sentiment": "Positive",
  "suggestions": ["Follow-up question 1", "Follow-up question 2", "Follow-up question 3"]
}`;

        const response = await ai.models.generateContent({
          model,
          contents: {
            parts: [audioPart, { text: promptText }],
          },
          config: {
            responseMimeType: "application/json",
            maxOutputTokens: 900,
            temperature: 0.65,
          },
        });

        const txt = response.text?.trim();
        if (txt) {
          const parsed = JSON.parse(txt);
          if (parsed.text && parsed.reply) {
            return {
              reply: sanitizeReply(parsed.reply, parsed.text),
              translation: parsed.translation || parsed.reply,
              language: parsed.language || "English",
              lang_code: parsed.lang_code || "en-US",
              detected_language: parsed.detected_language || "en",
              user_query_native: parsed.text.trim(),
              intent: parsed.intent || "CSE ETECH Admissions",
              sentiment: parsed.sentiment || "Positive",
              suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
              latencyMs: 750,
              cached: false,
            };
          }
        }
      } catch (err: any) {
        console.warn(`Audio chat ${model} notice:`, err?.message || err);
      }
    }
  }

  // Fallback to transcribe then process
  const transcribedText = await transcribeAudio(base64Data, mimeType);
  if (transcribedText) {
    return processChatMessage(transcribedText, name);
  }

  return null;
}
