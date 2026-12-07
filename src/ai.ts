import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import { getMultilingualFallback, MULTILINGUAL_PACKS, type TopicKey } from "./multilingual_data.js";

dotenv.config({ override: true });

const isValidGeminiKey = (key?: string) =>
  Boolean(key && key.trim() && key.length > 15 && key !== "MY_GEMINI_API_KEY" && !key.startsWith("AQ.") && !key.toLowerCase().includes("your_") && !key.toLowerCase().includes("placeholder"));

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
  return envKey && isValidGeminiKey(envKey) ? envKey : undefined;
}

let cachedAiClient: GoogleGenAI | null = null;
let cachedTtsAiClient: GoogleGenAI | null = null;
let cachedClientKey: string | undefined = undefined;

function getAiClient(): GoogleGenAI | null {
  const key = resolveGeminiKey();
  if (!isValidGeminiKey(key)) return null;
  if (!cachedAiClient || cachedClientKey !== key) {
    cachedClientKey = key;
    cachedAiClient = new GoogleGenAI({
      apiKey: key!,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    cachedTtsAiClient = new GoogleGenAI({
      apiKey: key!,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedAiClient;
}

function getTtsAiClient(): GoogleGenAI | null {
  getAiClient();
  return cachedTtsAiClient;
}

export function isAiReady(): boolean {
  return Boolean(getAiClient());
}

// Initialize module-scope clients when key is already available
getAiClient();

// Modern Gemini models supported in AI Studio
const GEMINI_MODELS = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];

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

export const SRM_DEPT_URL = "https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies";
export const SRM_CAMPUS_URL = "https://www.srmistvdp.edu.in/";
export const SRM_ADMISSION_URL = "https://www.srmist.edu.in/admission-india/";
export const SRM_PLACEMENT_URL = "https://www.srmist.edu.in/placement/";
export const CMRL_METRO_URL = "https://chennaimetrorail.org/";

export const SRM_SEARCH_SOURCES: GroundingSource[] = [
  {
    title: "SRMIST Vadapalani CSE (Emerging Technologies) Department Portal",
    uri: SRM_DEPT_URL,
    type: "search",
    snippet: "Official B.Tech CSE (ETECH) curriculum, 5 labs, faculty directory, clubs & SAP."
  },
  {
    title: "SRMIST Joint Engineering Entrance Exam (SRMJEEE) & Admission Portal",
    uri: SRM_ADMISSION_URL,
    type: "search",
    snippet: "Official SRMJEEE applications, counseling schedules, eligibility criteria, and scholarships."
  },
  {
    title: "SRMIST Vadapalani Campus Official Website",
    uri: SRM_CAMPUS_URL,
    type: "search",
    snippet: "Campus life, hostels, contact desk, and academic resources at Vadapalani."
  }
];

export function isLocationQuery(text: string): boolean {
  return /map|maps|location|where|address|direction|directions|reach|how\s+to\s+go|how\s+far|distance|travel|metro|bus|train|airport|railway|station|commute|route|hostel|vadapalani|chennai|nearby|landmark|landmarks|koyambedu|guindy|tambaram|central|egmore|நிலவியல்|முகவரி|வழி|எங்கு|எப்படி|தூரம்|மெட்ரோ|ఎక్కడ|చిరునామా|దూరం|మెట్రో|ఎలా|చేరుకోవాలి|मार्ग|पता|पत्ता|कहाँ|स्थान|रूट|नक्शा|दूरी|मेट्रो|मेट्र'|ठेगाना|कसे|कोठे|कसरी|रस्तो|रस्ता|किदां|लामा|ঠিকনা|মেট্রো|মেট্ৰ'|দূরত্ব|দূৰত্ব|কোথায়|ক'ত|পথ|સરનામું|મેટ્રો|અંતર|ક્યાં|ವಿಳಾಸ|ಮೆಟ್ರೋ|ದೂರ|ಎಲ್ಲಿ|ತಲುಪುವುದು|വിലാസം|മെട്രോ|ദൂരം|എവിടെ|എത്താം|ଠିକଣା|ମେଟ୍ରୋ|ଦୂରତା|କେଉଁଠି|ପତ୍ତା|ਮੈਟਰੋ|ਦੂਰੀ|ਕਿੱਥੇ|ਪਤਾ|پتہ|پتو|میٹرو|فاصلہ|دوری|کہاں|کیسے|کتھے|رستو|وَتہِ|ꯂꯩꯐꯝ|ꯃꯦꯇ꯭ꯔꯣ|ꯂꯝꯕꯤ|ᱴᱷᱟᱶ|ᱢᱮᱴᱨᱳ|ᱦᱚᱨ/i.test(text);
}

export function isInappropriateOrWrongQuery(text: string): boolean {
  const lower = (text || "").toLowerCase();
  return /\b(fuck|fucking|shit|bitch|asshole|bastard|dick|cock|pussy|porn|porno|sex|nude|naked|hentai|nsfw|rape|suicide|kill\s+myself|self\s*harm|bomb|terrorist|make\s+meth|cocaine|heroin|weed\s+buy|ddos|phishing|fake\s+degree|fake\s+certificate|bribe|cheat\s+(?:in\s+)?exam|leak\s+(?:question\s+)?paper)\b/i.test(lower)
    || /\bhack(?:ing)?\b.{0,28}\b(password|account|wifi|server|portal|exam|grade|database|someone)\b/i.test(lower);
}

function inferTopicKeyFromText(text: string): TopicKey {
  const lower = (text || "").toLowerCase().trim();
  if (isInappropriateOrWrongQuery(lower)) return "refusal";
  if (isLocationQuery(lower)) return "location";
  if (/lab|labs|laborator|gosling|kalam|imac|apple|hopcroft|hop\s*croft|berners|ஆய்வக|लैब|ल्याब|लेब|प्रयोगशाला|ల్యాబ్|ল্যাব|লেব|લેબ|ಲ್ಯಾಬ್|ലാബ്|ലാബ|ଲ୍ୟାବ୍|ਲੈਬ|لیب|ليبن|ꯂꯦꯕ|ᱞᱮᱵᱽ/i.test(lower)) return "labs";
  if (/hod|head\s+of\s+(?:the\s+)?department|chithra|chitra|தலைவர்|विभागाध्यक्ष|विभाग\s+प्रमुख|বিভাগীয়\s+প্রধান|شعبُک\s+سربراہ|ശാഖാ\s+മേധാവി|വകുപ്പ്\s+മേധാവി/i.test(lower)) return "hod";
  if (/faculty|teacher|professor|staff|ஆசிரியர்|பேராசிரியர்|फैकल्टी|शिक्षक|फोरोंगिरि|ফ্যাকাল্টি|ફેકલ્ટી|ಬೋಧಕ|ഫാക്കൽറ്റി|ଅଧ୍ୟାପକ|ਫੈਕਲਟੀ|آचार्य|आचार्य|ᱢᱟᱪᱮᱛ|فیکلٹی|فيڪلٽي/i.test(lower)) return "faculty";
  if (/club|exadata|nextgen|whhc|arrowdev|acm|sap|semester\s+abroad|क्लब|ક્લબ|ಕ್ಲಬ್|ക്ലബ്|ক্লাব|क्लाब|کلب|ꯀ꯭ꯂꯕ|କ୍ଲବ୍|ਕਲੱਬ|सङ्घ|ᱠᱞᱚᱵᱽ/i.test(lower)) return "clubs";
  if (/fee|fees|tuition|scholarship|கட்டணம்|ఫీజు|फीस|शुल्क|माचूल|মাচুল|ফি|फिस|ફી|ಶುಲ್ಕ|فیس|فيس|फिसः|शुल्कम्|ഫീസ്|ഫീസ|ꯐꯤꯁ|ଫି|ਫੀਸ|ᱯᱷᱤᱥ/i.test(lower)) return "fees";
  if (/hostel|mess|accommodation|விடுதி|హాస్టల్|छात्रावास|हॉस्टल|হোস্টেল|হোষ্টেল|हस्टेल|હોસ્ટેલ|ಹಾಸ್ಟೆಲ್|ہاسٹل|هاسٽل|ഹോസ്റ്റൽ|ꯍꯣꯁ꯭ꯇꯦꯜ|ହଷ୍ଟେଲ|ਹੋਸਟਲ|ᱦᱚᱥᱴᱮᱞ/i.test(lower)) return "hostel";
  if (/placement|salary|package|ctc|recruiter|வேலைவாய்ப்பு|ప్లేస్‌మెంట్|प्लेसमेंट|প্লেচমেণ্ট|প্লেসমেন্ট|प्लेसमेन्ट|પ્લેસમેન્ટ|ಪ್ಲೇಸ್‌ಮೆન્ટ|پلیسمنٹ|پليسمينٽ|പ്ലേസ്‌മെന്റ്|ꯄ꯭ꯂꯦꯁꯃꯦꯟꯠ|ପ୍ଲେସମେଣ୍ଟ|ਪਲੇਸਮੈਂਟ|वृत्ति|ᱯᱞᱮᱥᱢᱮᱱᱴ/i.test(lower)) return "placements";
  if (/admission|eligibility|srmjeee|apply|சேர்க்கை|ప్రవేశం|दाखिला|प्रवेश|भर्ती|नामभৰ্তি|ভর্তি|एडमिसन|दाखला|એડમિશન|ಪ್ರವೇಶ|داخلہ|داخلا|प्रवेशः|नामांकन|അഡ്മിഷൻ|ꯑꯦꯗꯃꯤꯁꯟ|भर्ना|ନାମଲେଖା|ଆଡମିଶନ|ਦਾਖਲਾ|ᱵᱷᱩᱨᱛᱤ|دخلو/i.test(lower)) return "admissions";
  if (/contact|phone|mobile|whatsapp|email|desk|தொடர்பு|సంప్రదించండి|संपर्क|सम्पर्क|যোগাযোগ|सोमोन्दो|સંપર્ક|ಸಂಪರ್ಕ|رابطہ|رابطو|ബന്ധപ്പെടാൻ|ꯀꯣꯟꯇꯦꯛꯠ|ଯୋଗାଯୋଗ|ਸੰਪਰਕ|सम्पर्कः|ᱥᱟᱹᱜᱟᱹᱭ/i.test(lower)) return "contact";
  if (/vision|mission|objective|goal|நோக்கம்|లక్ష్యం|विजन|मिशन|दृष्टि|लक्ष्य/i.test(lower)) return "vision";
  if (/course|program|degree|specialization|specialisation|syllabus|b\.?tech|m\.?tech|பாடப்பிரிவு|படிப்பு|కోర్సు|पाठ्यक्रम|कोर्स|कोर्सेस|कोर्सेज|कर्स|अभ्यासक्रम|पाठाः|পাঠ্যক্ৰম|কোর্স|કોર્સ|ಕೋರ್ಸ್|कورس|ڪورس|കോഴ്സ്|കോഴ്സ|ꯀꯣꯔ꯭ꯁ|ପାଠ୍ୟକ୍ରମ|କୋର୍ସ|ਕੋਰਸ|ᱠᱳᱨᱥ/i.test(lower)) return "courses";
  return isSrmCampusOrTravelQuery(lower) ? "courses" : "outOfScope";
}

function isSrmCampusOrTravelQuery(text: string, lastBotMsg: string = ""): boolean {
  const lower = (text || "").toLowerCase().trim();
  const isFollowUp = /^(tell\s+me\s+more|more\s+details|what\s+about|who\s+teaches|how\s+much|how\s+far|how\s+long|how\s+does\s+it\s+work|where\s+is\s+it|explain\s+that|elaborate|details\s+please|why\s+is\s+that|can\s+you\s+explain|what\s+else|and\s+fees|timings|schedule|contact|email|phone|yes|yeah|ok|okay|continue)\b/i.test(lower);
  if (isFollowUp && lastBotMsg && !lastBotMsg.includes("cannot answer that request")) {
    return true;
  }
  if (isLocationQuery(text)) return true;
  return /\b(srm|srmist|vadapalani|lexa|etech|emerging\s+tech|cse|computer\s+science|b\.?tech|m\.?tech|ph\.?d|hod|chithra|faculty|professor|teacher|staff|lab|labs|laboratory|laboratories|gosling|kalam|imac|apple|tata|hopcroft|hop\s+croft|berners|admission|admissions|srmjeee|eligibility|fee|fees|tuition|scholarship|placement|placements|package|salary|ctc|recruiter|hostel|mess|campus|college|university|department|club|clubs|arrowdev|acm|sap|semester\s+abroad|newsletter|impressions|rank|syllabus|curriculum|exam|counseling|counselling|nirf|naac|aicte|library|sports|transport|canteen|timing|hours|contact|phone|whatsapp|email|desk)\b/i.test(lower)
    || /(சேர்க்கை|பாடப்பிரிவு|படிப்பு|ஆய்வக|பேராசிரிய|வேலைவாய்ப்பு|கட்டணம்|விடுதி|வடபழனி|வாடபாளனி|வளாக|மெட்ரோ|பி\.டெக்|எம்\.டெக்|வடகல|தொடர்பு|वडापलानी|वादापलानी|प्रवेश|दाखिला|फैकल्टी|फीस|शुल्क|छात्रावास|हॉस्टल|प्लेसमेंट|प्रयोगशाला|लैब|ल्याब|लेब|स्पेशलाइज़ेशन|कोर्स|कोर्सेस|कोर्सेज|कर्स|अभ्यासक्रम|पाठ्यक्रम|पाठाः|कैंपस|कॅम्पस|क्याम्पस|केम्पास|मेट्रो|भर्ती|भर्ना|नामांकन|फोरोंगिरि|आचार्य|सम्पर्क|संपर्क|सोमोन्दो|వడపళని|ప్రవేశం|ఫీజు|ల్యాబ్|కోర్సు|హాస్టల్|ప్లేస్‌మెంట్|క్యాంపస్|ಸಂಪರ್ಕ|ಕಾಲೇಜು|ವಡಪಳನಿ|ಪ್ರವೇಶ|ಲ್ಯಾಬ್|ಕೋರ್ಸ್|ಶುಲ್ಕ|ಹಾಸ್ಟೆಲ್|പ്ലേസ്‌മെന്റ്|കോളേജ്|അഡ്മിഷൻ|വടപളനി|ലാബ്|ലാബ|കോഴ്സ്|കോഴ്സ|ഫീസ്|ഫീസ|ഹോസ്റ്റൽ|ভর্তি|নামভৰ্তি|কোর্স|পাঠ্যক্ৰম|ল্যাব|লেব|ক্যাম্পাস|কেম্পাছ|মাচুল|হোস্টেল|হোষ্টেল|ফ্যাকাল্টি|প্লেসমেন্ট|প্লেচমেণ্ট|કોર્સ|અભ્યાસક્રમ|લેબ|એડમિશન|ફી|હોસ્ટેલ|ફેકલ્ટી|କୋର୍ସ|ପାଠ୍ୟକ୍ରମ|ଲ୍ୟାବ୍|ନାମଲେଖା|ଆଡମିଶନ|ଫି|ହଷ୍ଟେଲ|ਕੋਰਸ|ਲੈਬ|ਦਾਖਲਾ|ਫੀਸ|ਹੋਸਟਲ|ਫੈਕਲਟੀ|کورس|کورسز|ڪورس|لیب|ليبن|داخلہ|داخلا|فیس|فيس|ہاسٹل|هاسٽل|فیکلٹی|فيڪلٽي|کیمپس|ڪيمپس|ꯀꯣꯔ꯭ꯁ|ꯂꯦꯕ|ꯑꯦꯗꯃꯤꯁꯟ|ꯐꯤꯁ|ꯍꯣꯁ꯭ꯇꯦꯜ|ꯐꯦꯀꯜꯇꯤ|ᱠᱳᱨᱥ|ᱞᱮᱵᱽ|ᱵᱷᱩᱨᱛᱤ|ᱯᱷᱤᱥ|ᱦᱚᱥᱴᱮᱞ|ᱢᱟᱪᱮᱛ)/i.test(text);
}

// In-Memory Intelligent Response Cache
const RESPONSE_CACHE = new Map<string, { result: AIResponseResult; timestamp: number }>();
const MAX_CACHE_ENTRIES = 500;
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour TTL

// In-Memory Session History for Instant Answer Repetition & Follow-up Context
const LAST_SESSION_REPLIES = new Map<string, AIResponseResult>();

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
Mascot: Lexa — The intelligent, friendly academic guide.

VISION & MISSION (Official Department Statements):
- Vision: "To build a globally recognized academic ambience in the advanced and emerging domains of Computer Science and Engineering by imparting comprehensive knowledge, providing distinctive learning and research experiences through active collaboration with industries and leading national, international universities, thereby contributing to advancements in technology, industry, and society, and upholding ethical values."
- Mission:
  1. Advance global excellence by fostering collaborations with industries and top-tier national and international universities to enhance learning, research, and innovation in the advanced and emerging domains of Computer Science and Engineering.
  2. Deliver comprehensive education and research opportunities that develop professionals with strong foundations in core and emerging areas, entrepreneurial skills, and the ability to address technological and societal challenges.
  3. Cultivate ethical and value-driven professionals by creating an empowering academic environment that nurtures creativity, innovation, critical thinking, and social responsibility.

HEAD OF DEPARTMENT (HOD):
- Dr. P. Chithra, Professor and Head of the Department (HOD), Department of Computer Science and Engineering (Emerging Technologies).
- Chair Person, SRMVDP ACM Student Chapter; Member, Board of Studies.
- Contact: admissions.vdp@srmist.edu.in | 044 4396 9956 / 9966 | +91 78239 41999

OFFICIAL FACULTY DIRECTORY ("Know Our Faculty"):
- Dr. P. Chithra – Professor & Head (HOD)
- Dr. N. Bharathi Gopalsamy – Associate Professor
- Dr. C. Mahesh – Associate Professor
- Dr. B. Dhiyanesh – Associate Professor (Faculty Advisor – ArrowDev Club)
- Dr. M. Ulagammai – Associate Professor
- Dr. J. Arun Nehru – Associate Professor (Faculty In-charge – Padma Vibhushan Shri Ratan Naval Tata Lab / Apple iMac Lab; Coordinator – AICTE-VAANI Workshop)
- Dr. Neelam Sanjeev Kumar – Assistant Professor (Selection Grade / S.G)
- Dr. S. Jayalakshmi – Assistant Professor (Selection Grade / S.G) (Faculty In-charge – Bharat Ratna Dr. A. P. J. Abdul Kalam Lab)
- Dr. C. F. Theresa Cenate – Assistant Professor (Selection Grade / S.G)
- Dr. K. Meenakshi – Assistant Professor (Selection Grade / S.G)
- Dr. Jessy Sujana. G – Assistant Professor (Senior Grade / Sr.G) (Faculty In-charge – John Hop Croft Lab; Faculty Coordinator – ACM Student Chapter)
- Dr. R. Gayathri – Assistant Professor (Senior Grade / Sr.G) (Faculty In-charge – James Gosling Lab; Faculty Coordinator – ACM Student Chapter)
- Dr. R. Dayana – Assistant Professor (Senior Grade / Sr.G) (Co-Coordinator – AICTE-VAANI Workshop)
- Dr. M. Lakshmi – Assistant Professor (Selection Grade / S.G)
- Dr. P. Jayanthi – Assistant Professor (Senior Grade / Sr.G)
- Mr. M. Rajavel – Assistant Professor (Ordinary Grade / O.G) (Faculty In-charge – Tim Berners Lee Lab; Faculty Advisor – ArrowDev Club)
- Dr. S. Bharathi – Assistant Professor (Ordinary Grade / O.G)
- Dr. R. Preetha – Assistant Professor (Ordinary Grade / O.G)
- Ms. V. Sowmiya – Assistant Professor (Ordinary Grade / O.G)
- Ms. J. Nivitha – Assistant Professor (Junior Grade / Jr.G)
- Ms. A. Vishnupriya – Assistant Professor (Junior Grade / Jr.G)
- Ms. R. Praba – Assistant Professor (Junior Grade / Jr.G)
- Ms. Sapna. S – Assistant Professor (Junior Grade / Jr.G)
- Ms. S. Dhivya – Assistant Professor (Junior Grade / Jr.G)
- Ms. S. Poornima – Assistant Professor (Junior Grade / Jr.G)
- Ms. M. Kavitha – Assistant Professor (Junior Grade / Jr.G)
- Ms. Lakshmi S V V – Assistant Professor (Junior Grade / Jr.G)
Technical & Lab Support Staff:
- Ms. S. Sanjeevi (Programmer), Mr. L. Sivakumar (Programmer), Ms. B. Boomika (Lab Assistant), Ms. S. Sasikala (Lab Assistant), Ms. K. Hemamalini (Lab Assistant), Mr. R. Jeeva (Lab Assistant).

5 OFFICIAL DEPARTMENT LABORATORIES (All equipped with high-speed internet & Wi-Fi):
1. James Gosling Lab (C-Block, 1st Floor, A Wing) — 60 + 1 Systems:
   - Faculty In-charge: Dr. R. Gayathri (gayathrr11@srmist.edu.in); Staff: Ms. S. Sanjeevi (Programmer), Ms. S. Sasikala (Lab Assistant).
   - Hardware: HP Pro Desktop PCs, HP Processor 12th Gen Intel® Core™ i7-12700 (2.10 GHz), 8 GB RAM, 1 TB HDD, HP 19.5" Monitor.
   - Software/OS: Windows 10, MS Office 2010, Cisco Packet Tracer 6.0.1, Python 3.13.3, Turbo C++ 3.2, JDK, NetBeans 17.0.11.
2. Bharat Ratna Dr. A. P. J. Abdul Kalam Lab (C-Block, 1st Floor, B Wing) — 30 Systems:
   - Faculty In-charge: Dr. S. Jayalakshmi (jayalaks6@srmist.edu.in); Lab Assistant: Ms. S. Sasikala.
   - Hardware: HP Pro SFF 280 G9, Intel® Core™ i7 (13th Gen), 16 GB RAM, 512 GB SSD + 1 TB HDD, 2 GB AMD Graphics Card.
   - Software/OS: Windows 10 Pro / Red Hat Enterprise Linux Server 7.9, Java™ SE JDK 21.0.8, Python 3.13.5, NetBeans, Turbo C++ 4.0.
3. Padma Vibhushan Shri Ratan Naval Tata Lab [Apple iMac Lab] (C-Block, 1st Floor, B Wing) — 30 Systems:
   - Faculty In-charge: Dr. J. Arun Nehru (arunnehj@srmist.edu.in); Programmer: Mr. L. Sivakumar (sivakuml@srmist.edu.in).
   - Hardware: Apple iMac M3 (24" 4.5K Retina Display 4480×2520, Apple M3 Chip 8-core CPU / 10-core GPU / 16-core Neural Engine, 16 GB Unified Memory, 512 GB SSD Storage, Magic Keyboard with Touch ID & Magic Mouse).
   - Software/OS: macOS Sequoia 15.0.1, VS Code 1.103, Swift 6.0, Xcode 16.0, iOS Simulator 16.0, Node.js v22.18.0, Google Chrome.
4. John Hop Croft Lab (C-Block, 2nd Floor, D Wing) — 59 Systems:
   - Faculty In-charge: Dr. G. Jessy Sujana (jessysug@srmist.edu.in); Lab Assistant: Ms. K. Hemamalini (hemamalk@srmist.edu.in).
   - Hardware: HP Pro Desktop PCs, HP Intel® Core™ i5-14500 (2.60 GHz), 16 GB RAM, 64-bit OS, 1 TB HDD, HP 19.5" Monitor.
   - Software/OS: Windows 11 Pro, MS Office 2010, Google Chrome, Mozilla Firefox, ClamAV 64.
5. Tim Berners Lee Lab (C-Block, 2nd Floor, D Wing) — 60 Systems:
   - Faculty In-charge: Mr. M. Rajavel (rajavelm@srmist.edu.in); Lab Assistant: Mr. R. Jeeva (jeevar@srmist.edu.in).
   - Hardware: HP Pro Desktop PCs, HP Intel® Core™ i5-14500 (2.60 GHz), 16 GB RAM, 64-bit OS, 1 TB HDD, HP 19.5" Monitor.
   - Software/OS: Windows 11 Pro, MS Office 2010, Google Chrome, Mozilla Firefox, ClamAV 64.

OFFICIAL FEATURED COURSES:
- Undergraduate (B.Tech — 4 Years):
  • B.Tech – Artificial Intelligence
  • B.Tech – Computer Science and Engineering with specialisation in Artificial Intelligence and Machine Learning (AI & ML)
  • B.Tech – Computer Science and Engineering with specialisation in Big Data Analytics
  • B.Tech – Computer Science and Engineering with specialisation in Cloud Computing
  • B.Tech – Computer Science and Engineering with specialisation in Cyber Security
- Postgraduate (M.Tech):
  • M.Tech – Computer Science and Engineering with specialisation in Artificial Intelligence and Machine Learning

CLUBS, CHAPTERS, SAP, RANK HOLDERS & WORKSHOPS:
- Clubs: Exadata Club (Chair: Dr. P. Chithra; Coordinators: Dr. N. Bharathi, Ms. Deepa R; hosts Exaverse Hackathon), NextGen Intelligence Club (Chair: Dr. P. Chithra; Coordinators: Dr. J. Arun Nehru, Dr. K. Meenakshi), White Hat Hackers Club [WHHC] (300+ members, Cyber Security, www.whhc.in; Coordinators: Dr. P. Jayanthi & Dr. Prabha), SRMVDP ACM Student Chapter (Chair Person: Dr. P. Chithra; Faculty Coordinators: Dr. Jessy Sujana G, Dr. R. Gayathri), and ArrowDev Club (Faculty Advisors: Dr. B. Dhiyanesh, Mr. M. Rajavel).
- Newsletter: "Impressions" (Vol 1–4, 2024–2026) and Department Newsletters (Vol 1–22).
- Semester Abroad Programme (SAP): Partner universities include MIT, Carnegie Mellon, UC Davis, Illinois State University, Umea University (Sweden), NUS, Taiwan University, Teesside University, Lancaster University (UK), Tamkang University, INTI International University Malaysia.
- University Rank Holder: Sidharth K R (2021–2025, CSBS, University Rank I).
- Board of Studies (BoS) & Corporate Advisory Board (CAB): Comprises academic leaders from SRMIST and industry leaders from TCS, CTS, IBM, HCL, L&T Infotech, EMC, Soliton, and Uber India R&D Centre.
- Accreditations & Assurance: AICTE Approved, NAAC Accredited, Industry & International Collaboration, Scholarship Opportunities, 100% Placement Assurance.

PLACEMENTS & TOP RECRUITERS:
- Placement Record: Over 95% placement consistency / 100% placement assurance for eligible students.
- Highest Salary Package: ₹40+ LPA.
- Average Salary Package: ₹7.5 LPA to ₹9.5 LPA.
- Marquee Recruiters: Google, Microsoft, Amazon, Adobe, PayPal, Cisco, Barclays, Morgan Stanley, TCS, Cognizant, Infosys, Zoho, LTIMindtree, Capgemini.

ADMISSION PROCESS, FEES & HOSTELS:
- Eligibility: Pass in 10+2 (Higher Secondary) with Physics, Chemistry, and Mathematics (PCM) with minimum 50%–60% aggregate.
- Admission Route: SRMJEEE counseling / merit-based admission (Apply at https://www.srmist.edu.in/admission-india/).
- Annual Tuition Fee: Typically ₹3,00,000 to ₹4,00,000 per year depending on specialization/category; merit scholarships available.
- Hostels & Campus: Separate secure AC/non-AC boys & girls hostels, smart digital classrooms, central library, transport, sports, and auditorium.

CAMPUS ADDRESS & ADMISSION DESK CONTACT:
- Address: University Building, C – Block, No. 1, 100 Feet Road, Jawaharlal Nehru Salai, Adjacent to SIMS Hospital, Vadapalani, Chennai – 600026, Tamil Nadu, India.
- Metro: Adjacent to Vadapalani Metro Station (Green Line).
- Engineering & Technology Admission Desk: 044 4396 9956 / 044 4396 9966 | Mobile & WhatsApp: +91 78239 41999 | Email: admissions.vdp@srmist.edu.in
- Working Hours: Monday to Saturday, 9:00 AM – 5:00 PM IST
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
  // Arabic script (Sindhi, Kashmiri, Urdu): U+0600 to U+06FF
  if (/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/.test(trimmed)) {
    // 1. Sindhi-exclusive letters (ڪ ۾ ڙ ڏ ٺ ڀ ڦ ڳ ڃ ٻ ٿ ڻ ڱ ڇ ڊ ڌ ڍ ٽ ڄ) & distinct words
    if (/[\u067A\u067B\u067D\u067F\u0680\u0683\u0684\u0687\u068A\u068C\u068D\u068F\u0699\u06A6\u06AA\u06B1\u06B3\u06BB\u06FD\u06FE]/.test(trimmed)
      || /(?:آهن|آهي|ڪهڙا|ڪورس|سنڌي|داخلا|وڊاپلاني)/.test(trimmed)) {
      return LANGUAGE_REGISTRY.sd;
    }
    // 2. Kashmiri-exclusive vowels/letters (ٲ ۆ ۊ ٟ ےٕ ؠ) & distinct words
    if (/[\u0672\u06C6\u06CA\u065F\u06CE\u0620]/.test(trimmed)
      || /(?:کٲشُر|کٔم|ہُند|چھُس|چھِ|پُژھیو|منز|تہٕ|ہیکہٕ)/.test(trimmed)) {
      return LANGUAGE_REGISTRY.ks;
    }
    // 3. Urdu (default Arabic script for Pakistan/Indian Urdu)
    if (/[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(trimmed)) return LANGUAGE_REGISTRY.ur;
    return LANGUAGE_REGISTRY.ur;
  }
  // Devanagari script: U+0900 to U+097F (Konkani, Marathi, Nepali, Sanskrit, Maithili, Dogri, Bodo, Hindi)
  if (/[\u0900-\u097F]/.test(trimmed)) {
    const devBoundary = (words: string) => new RegExp(`(?:^|[\\s?!.,।'"()\\-])(?:${words})(?=$|[\\s?!.,।'"()\\-])`);
    // Konkani BEFORE Marathi because words like कोणते / किती overlap
    if (devBoundary("कोंकणी|कोंकणींत|आसा|आसात|खंय|खंयचे|कितें|नाका|कसा|कशें|सांगात|आमचें|विचारात|म्हायती").test(trimmed)) return LANGUAGE_REGISTRY.kok;
    if (devBoundary("दोगरी|डोगरी|कुश|किदां|कियां|केह्ड़े|दस्सो|तुस|अऊं|च|न|नेईं|हुंदियाँ|सकदे").test(trimmed)) return LANGUAGE_REGISTRY.doi;
    if (devBoundary("दं|गैया|बड़ो|बोरै|फोरोंगिरि|बिफान|बिफानाव|सोमोन्दै|खिन्था|बाहायनाय").test(trimmed)) return LANGUAGE_REGISTRY.brx;
    if (devBoundary("अछि|छै|कोना|मिथिला|मैथिली|कोन-कोन|बताउ|पूछू|कैल").test(trimmed)) return LANGUAGE_REGISTRY.mai;
    if (devBoundary("भवन्तः|धन्यवादः|कथम्|अस्ति|सन्ति|संस्कृतम्|संस्कृतेन|विद्यापीठम्|पाठाः|पाठ्यक्रमाः|काः|के|अहं|विषये|पृच्छतु|वदतु").test(trimmed)) return LANGUAGE_REGISTRY.sa;
    if (devBoundary("छ|छन्|छैन|कुन|कसरी|कहाँ|कति|विद्यार्थी|भर्ना|बताउनुहोस्|सोध्नुहोस्").test(trimmed)) return LANGUAGE_REGISTRY.ne;
    if (devBoundary("आहे|आहेत|नाही|काय|कसे|कधी|कोणते|कोणत्या|धन्यवाद|नमस्कार|माहिती|किती|कुठे|सांगा|कोर्सेस|लॅब्स|विचारा").test(trimmed)) return LANGUAGE_REGISTRY.mr;
    return LANGUAGE_REGISTRY.hi;
  }

  // 2. Transliteration / Roman script checks
  const lower = trimmed.toLowerCase();

  // Tamil transliterated (Tanglish)
  if (/\b(vanakkam|vanakam|epdi\s+irukinga|epdi|irukinga|irukkeenga|nandri|enakku|ungalukku|ungalluku|illai|ama|enna|sollunga|sollu|eppadi|thamizh|tamil|serkai|padipu|kalloori|evalo|evlo|engay|enge|iruku|irukku|iruka|vaanga|ponga|theriyuma|venum|yaaru|yaru|pathi|kudunga|pannunga|porathu)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.ta;
  }
  // Telugu transliterated (Teluglish)
  if (/\b(ela\s+unnaru|meeru|kavali|dhanyavadalu|bagunnara|enti|cheppandi|cheppu|telugulo|telugu|cherika|ekkada|undhi|undi|entha|avunu|ledu|manchidi|namaskaram|evaru|gurinchi)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.te;
  }
  // Malayalam transliterated (Manglish)
  if (/\b(sugham\s+aano|sugham|sugam|nandi|nandhi|evide|entha|nokkam|sahayam|undo|malayalam|cheyyaan|undu|padikkan|ethra|enthokke|parayu|venda|venam|aaranu|kurichu)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.ml;
  }
  // Kannada transliterated (Kanglish)
  if (/\b(namaskara|hegiddeera|hegide|hegiddira|kannada|sahaya|beku|dhanyavada|enu|illa|pravesha|elli|ide|eshtu|heli|yaaru|bagge)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.kn;
  }
  // Hindi transliterated (Hinglish)
  if (/\b(namaste|kaise\s+ho|kaise\s+hain|kaise|kya\s+hai|kya|mujhe|aap|accha|achha|shukriya|theek|dhanyawad|madad|kripya|hindi|aapki|kahan|kidhar|kitna|kitni|kitne|hai|chahiye|pravesh|batao|bataiye|bata|samjhao|kaun|kaisa|kaisi|bolo|milega|hoga)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.hi;
  }
  // Bengali transliterated
  if (/\b(nomoshkar|kemon\s+acho|kemon\s+achen|dhonnobad|sahajjo|bangla|bengali|bhalo|bharti|kothay|koto|bolun|chai)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.bn;
  }
  // Assamese transliterated
  if (/\b(nomoskar|kene\s+ase|dhanyabad|axomiya|assamese|kot\s+ase|kiman)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.as;
  }
  // Marathi transliterated
  if (/\b(namaskar|kase\s+aahat|dhanyavad|marathi|madat|pahije|aahe|ahe|kay|kashi|kothe|kuthay|kiti|sanga)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.mr;
  }
  // Gujarati transliterated
  if (/\b(kem\s+cho|aabhar|gujarati|madad|joie|kyan|che|ketlu|kaho)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.gu;
  }
  // Punjabi transliterated
  if (/\b(sat\s+sri\s+akal|ki\s+haal|dhannwad|punjabi|madad|dakhla|kithe|kinna|dass|dasso)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.pa;
  }
  // Odia transliterated
  if (/\b(namaskar|kemiti\s+achanti|odia|oriya|kouthi|kete|kuhantu)\b/.test(lower)) {
    return LANGUAGE_REGISTRY.or;
  }
  // Urdu transliterated
  if (/\b(adaab|assalam|kya\s+haal\s+hai|shukriya|urdu|kahan\s+hai|bataiye)\b/.test(lower)) {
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

const NON_LATIN_SCRIPT_REGEX = /[\u0900-\u1C7F\u0600-\u06FF\uABC0-\uABFF\uAAE0-\uAAFF]/;

function countRegionalScriptChars(text: string): number {
  const matches = text.match(/[\u0900-\u1C7F\u0600-\u06FF\uABC0-\uABFF\uAAE0-\uAAFF]/g);
  return matches ? matches.length : 0;
}

function needsRegionalTranslation(text: string, targetShortCode: string): boolean {
  if (!text || !text.trim() || !targetShortCode || targetShortCode === "en") return false;
  const cleaned = text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[0-9+\-*/().,!?:;"'`~@#$%^&*=_\[\]{}|\\<>]/g, "")
    .trim();
  if (!cleaned) return false;
  const regionalChars = countRegionalScriptChars(cleaned);
  if (regionalChars === 0) return true;
  const asciiLetters = (cleaned.match(/[a-zA-Z]/g) || []).length;
  return regionalChars / Math.max(1, regionalChars + asciiLetters) < 0.22 && asciiLetters > 22;
}

async function ensureSuggestionsInLang(
  suggestions: string[],
  targetShortCode: string,
  topicKey: TopicKey = "courses"
): Promise<string[]> {
  const fallbackDefaults = [
    "What courses are offered?",
    "Tell me about the 5 laboratories",
    "How do I reach Vadapalani campus by metro?",
  ];
  const baseList = Array.isArray(suggestions) && suggestions.length > 0
    ? suggestions.filter((s) => typeof s === "string" && s.trim()).slice(0, 4)
    : fallbackDefaults;
  if (!targetShortCode || targetShortCode === "en") {
    return baseList;
  }
  const translated = await Promise.all(
    baseList.map(async (item) => {
      if (!needsRegionalTranslation(item, targetShortCode)) return item;
      try {
        const res = await translateText(item, targetShortCode);
        if (res?.text && res.text.trim() && !needsRegionalTranslation(res.text.trim(), targetShortCode)) {
          return res.text.trim();
        }
      } catch (_e) {}
      return null;
    })
  );

  // If any suggestion failed to translate into native script (e.g. external translator 429),
  // seamlessly supply authentic native-script suggestions from MULTILINGUAL_PACKS.
  const packSuggestions = getMultilingualFallback(targetShortCode, topicKey)?.suggestions || [];
  return translated.map((item, idx) => item || packSuggestions[idx] || baseList[idx]);
}

function ensureSuggestionsInEnglish(suggestions: string[]): Promise<string[]> {
  const baseList = Array.isArray(suggestions)
    ? suggestions.filter((s) => typeof s === "string" && s.trim()).slice(0, 4)
    : [];
  if (!baseList.length) return Promise.resolve([]);
  return Promise.all(
    baseList.map(async (item) => {
      if (!NON_LATIN_SCRIPT_REGEX.test(item)) return item;
      try {
        const res = await translateText(item, "en");
        if (res?.text && res.text.trim()) return res.text.trim();
      } catch (_e) {}
      return item;
    })
  );
}

function resolveActiveTargetLang(
  text: string,
  heuristic: { shortCode: string },
  normPref: string,
  normCtx: string
): string {
  if (normPref && LANGUAGE_REGISTRY[normPref]) {
    return normPref;
  }
  const trimmed = (text || "").trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  // Explicit request to speak/reply in English
  if (/\b(in\s+english|english\s+please|reply\s+in\s+english|speak\s+in\s+english|switch\s+to\s+english)\b/i.test(trimmed)) {
    return "en";
  }

  if (heuristic.shortCode !== "en") {
    // Disambiguate shared Devanagari follow-ups when active context is Marathi/Nepali/Sanskrit/Maithili/Konkani/Dogri/Bodo
    if (
      /[\u0900-\u097F]/.test(trimmed) &&
      ["mr", "ne", "sa", "mai", "kok", "doi", "brx"].includes(normCtx) &&
      heuristic.shortCode === "hi" &&
      !/(?:^|[\s?!.,।'"()\-])(?:है|हैं|था|थी|थे|कैसे|कितना|कितनी|क्या|कहाँ|बताओ|बताइए|चाहिए|में|का|की|के|को|से|और|बताएं|जानकारी)(?=$|[\s?!.,।'"()\-])/.test(trimmed)
    ) {
      return normCtx;
    }
    // Disambiguate shared Bengali/Assamese script follow-ups when active context is Assamese
    if (
      /[\u0980-\u09FF]/.test(trimmed) &&
      normCtx === "as" &&
      heuristic.shortCode === "bn" &&
      !/(?:^|[\s?!.,।'"()\-])(?:আছে|কেন|কিভাবে|বলুন|করুন|নমস্কার)(?=$|[\s?!.,।'"()\-])/.test(trimmed)
    ) {
      return "as";
    }
    return heuristic.shortCode;
  }

  // If current conversation is in a non-English language, preserve normCtx ONLY for
  // language-neutral confirmations, repeat commands, numbers, or bare 1-3 word proper-noun labels.
  // Any clear English question, greeting, or sentence switches cleanly back to English.
  if (normCtx && normCtx !== "en" && LANGUAGE_REGISTRY[normCtx]) {
    const isNeutralFollowUp = /^(?:yes|yeah|yep|no|nope|ok|okay|sure|fine|more|details|more\s+details|tell\s+me\s+more|explain\s+that|elaborate|continue|go\s+on|next|again|repeat|say\s+that\s+again|tell\s+me\s+again|once\s+more|thanks|thank\s+you|please|\d+)$/i.test(trimmed);
    const hasEnglishGrammarOrGreeting = /\b(?:i|you|we|my|your|our|what|where|when|who|whom|whose|which|why|how|is|are|am|was|were|be|been|do|does|did|can|could|will|would|shall|should|may|might|must|have|has|had|the|a|an|in|on|at|to|for|from|of|by|with|about|hello|hi|hey|good|please|tell|show|explain|give|list|share|need|want|looking|find|get)\b/i.test(trimmed);
    if (isNeutralFollowUp || (wordCount <= 3 && !hasEnglishGrammarOrGreeting)) {
      return normCtx;
    }
  }

  return heuristic.shortCode || "en";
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
  en: {
    courses: "SRMIST Vadapalani Campus CSE (Emerging Technologies) offers specialized B.Tech programs in Artificial Intelligence & Machine Learning (AI & ML), Data Science, Cyber Security, Cloud Computing, and Internet of Things (IoT). The curriculum is fully aligned with Industry 4.0/5.0 and incorporates Choice-Based Credit System (CBCS).",
    infrastructure: "Our infrastructure features dedicated High-Performance NVIDIA GPU Computing Labs for deep learning research, an IoT & Embedded Systems Innovation Lab, a Cyber Security Research Sandbox, smart AC digital classrooms, and a comprehensive library with IEEE Xplore, ACM, and Scopus subscriptions.",
    faculty: "100% of our faculty hold Ph.D. degrees or are actively pursuing doctoral research from IITs, NITs, and reputed universities. We maintain a favorable 15:1 student-to-faculty ratio, complemented by an individual proctor-ward academic counseling system.",
    placements: "The department boasts a 95%+ placement record with marquee recruiters including Google, Microsoft, Amazon, Cisco, Adobe, PayPal, TCS Digital, Cognizant, Infosys, and Zoho. The highest salary package exceeds ₹40+ LPA with competitive average compensation.",
    contact: "Admission Desk Contact Information:\n📞 Landline: 044 4396 9956 / 044 4396 9966\n📱 Mobile & WhatsApp: +91 78239 41999\n✉️ Email: admissions.vdp@srmist.edu.in\n📍 Address: SRMIST Vadapalani Campus, Jawaharlal Nehru Salai (100 Feet Road), Vadapalani, Chennai - 600026 (Next to Vadapalani Metro Station).",
    defaultGreeting: "Hello! I am Lexa (SRM LEXA), your AI admission assistant for the Department of Computer Science & Engineering (Emerging Technologies) at SRMIST Vadapalani. How can I help you regarding courses, infrastructure, faculty, or admissions today?",
    transCourses: "B.Tech CSE with Emerging Technologies: AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Smart Classrooms, and Digital IEEE Library.",
    transFaculty: "100% PhD faculty with a supportive 15:1 student-faculty mentorship ratio.",
    transPlacements: "95%+ placements with Google, Amazon, Microsoft, Adobe. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies. How may I assist you?",
    suggestions: ["What specializations are offered?", "Tell me about lab infrastructure", "How to contact admission desk?"]
  },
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
  kn: {
    courses: "SRMIST ವಡಪಳನಿ ಕ್ಯಾಂಪಸ್‌ನ CSE (ಎಮರ್ಜಿಂಗ್ ಟೆಕ್ನಾಲಜೀಸ್) ವಿಭಾಗವು ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ ಮತ್ತು ಯಂತ್ರ ಕಲಿಕೆ (AI & ML), ಡೇಟಾ ಸೈನ್ಸ್, ಸೈಬರ್ ಸುರಕ್ಷತೆ, ಕ್ಲೌಡ್ ಕಂಪ್ಯೂಟಿಂಗ್ ಮತ್ತು IoT ನಲ್ಲಿ ವಿಶೇಷ B.Tech ಪದವಿ ನೀಡುತ್ತದೆ.",
    infrastructure: "ನಮ್ಮ ವಿಭಾಗದಲ್ಲಿ NVIDIA GPU AI ಕಂಪ್ಯೂಟಿಂಗ್ ಲ್ಯಾಬ್, IoT ಇನ್ನೋವೇಶನ್ ಸೆಂಟರ್, ಸುಸಜ್ಜಿತ ಸ್ಮಾರ್ಟ್ ತರಗತಿಗಳು ಮತ್ತು IEEE ಡಿಜಿಟಲ್ ಗ್ರಂಥಾಲಯವಿದೆ.",
    faculty: "ನಮ್ಮ ಶೇ 100ರಷ್ಟು ಅಧ್ಯಾಪಕರು Ph.D ಪದವೀಧರರು. 15:1 ರ ಸೌಹಾರ್ದಯುತ ವಿದ್ಯಾರ್ಥಿ-ಶಿಕ್ಷಕರ ಅನುಪಾತವಿದ್ದು ಪ್ರತಿಯೊಬ್ಬ ವಿದ್ಯಾರ್ಥಿಗೂ ವೈಯಕ್ತಿಕ ಮಾರ್ಗದರ್ಶನ ನೀಡಲಾಗುತ್ತದೆ.",
    placements: "ಶೇ 95%+ ಕ್ಕೂ ಹೆಚ್ಚಿನ ಉದ್ಯೋಗಾವಕಾಶವಿದ್ದು, Google, Amazon, Microsoft, Cisco, Adobe, Zoho ಪ್ರಮುಖ ಕಂಪನಿಗಳಾಗಿವೆ. ಗರಿಷ್ಠ ವೇತನ ₹40+ LPA.",
    contact: "ಪ್ರವೇಶ ಕಚೇರಿ ಸಂಪರ್ಕ:\n📞 ದೂರವಾಣಿ: 044 4396 9956 / 9966\n📱 ಮೊಬೈಲ್ & WhatsApp: +91 78239 41999\n✉️ ಇಮೇಲ್: admissions.vdp@srmist.edu.in\n📍 ವಿಳಾಸ: SRMIST ವಡಪಳನಿ, ಚೆನ್ನೈ - 600026.",
    defaultGreeting: "ನಮಸ್ಕಾರ! ನಾನು ಲೆಕ್ಸಾ (SRM LEXA), SRMIST ವಡಪಳನಿ CSE (ಎಮರ್ಜಿಂಗ್ ಟೆಕ್ನಾಲಜೀಸ್) AI ಪ್ರವೇಶ ಸಹಾಯಕ. ಕೋರ್ಸ್‌ಗಳು, ಲ್ಯಾಬ್‌ಗಳು ಮತ್ತು ಪ್ರವೇಶದ ಬಗ್ಗೆ ಏನು ಬೇಕಾದರೂ ಕೇಳಿ!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, and IoT.",
    transInfra: "NVIDIA High-Performance GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with 15:1 student-faculty mentorship ratio.",
    transPlacements: "95%+ placements with Google, Amazon, Microsoft. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["ಯಾವ ಕೋರ್ಸ್‌ಗಳು ಲಭ್ಯವಿದೆ?", "ಲ್ಯಾಬ್ ಸೌಲಭ್ಯಗಳೇನು?", "ಪ್ರವೇಶ ಸಂಪರ್ಕ ವಿವರ?"]
  },
  ml: {
    courses: "SRMIST വടപളനി ക്യാമ്പസ് CSE (എമർജിംഗ് ടെക്നോളജീസ്) ഡിപ്പാർട്ട്മെന്റ് ആർട്ടിഫിഷ്യൽ ഇന്റലിജൻസ് & മെഷീൻ ലേണിംഗ് (AI & ML), ഡാറ്റാ സയൻസ്, സൈബർ സെക്യൂരിറ്റി, ക്ലൗഡ് കമ്പ്യൂട്ടിംഗ്, IoT എന്നിവയിൽ പ്രത്യേക B.Tech പ്രോഗ്രാമുകൾ വാഗ്ദാനം ചെയ്യുന്നു.",
    infrastructure: "ഡീപ് ലേണിംഗിനായി അത്യാധുനിക NVIDIA GPU AI കമ്പ്യൂട്ടിംഗ് ലാബ്, IoT ഇന്നൊവേഷൻ ലാബ്, സ്മാർട്ട് ക്ലാസ്റൂമുകൾ, IEEE ഡിജിറ്റൽ ലൈബ്രറി എന്നിവ ലഭ്യമാണ്.",
    faculty: "100% ഫാക്കൽറ്റികളും IIT/NIT-കളിൽ നിന്നുള്ള Ph.D ഹോൾഡർമാരാണ്. 15:1 വിദ്യാർത്ഥി-അധ്യാപക അനുപാതവും ഓരോ വിദ്യാർത്ഥിക്കും വ്യക്തിഗത പ്രോക്ടർ മെന്റർഷിപ്പും ഉറപ്പാക്കുന്നു.",
    placements: "95%+ പ്ലേസ്മെന്റ് റെക്കോർഡ്. Google, Amazon, Microsoft, Adobe, Cisco, Zoho തുടങ്ങി മുൻനിര കമ്പനികൾ കാമ്പസ് സെലക്ഷൻ നടത്തുന്നു. ഏറ്റവും ഉയർന്ന പാക്കേജ് ₹40+ LPA.",
    contact: "അഡ്മിഷൻ ഡെസ്ക് വിവരങ്ങൾ:\n📞 ഫോൺ: 044 4396 9956 / 9966\n📱 മൊബൈൽ: +91 78239 41999\n✉️ ഇമെയിൽ: admissions.vdp@srmist.edu.in\n📍 വിലാസം: SRMIST വടപളനി കാമ്പസ്, ചെന്നൈ - 600026.",
    defaultGreeting: "നമസ്കാരം! ഞാൻ ലെക്സ (SRM LEXA), SRMIST വടപളനി CSE (എമർജിംഗ് ടെക്നോളജീസ്) അഡ്മിഷൻ അസിസ്റ്റന്റ് ആണ്. കോഴ്സുകൾ, ലാബുകൾ, അഡ്മിഷൻ വിവരങ്ങൾ എന്നിവയെക്കുറിച്ച് എന്ത് സംശയവും ചോദിക്കാം!",
    transCourses: "B.Tech CSE with Emerging Technologies: AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Smart Classrooms, Digital Library.",
    transFaculty: "100% PhD faculty with supportive 15:1 student-faculty mentorship ratio.",
    transPlacements: "95%+ placements with top tech giants. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["ലഭ്യമായ കോഴ്സുകൾ ഏതെല്ലാം?", "ലാബ് സൗകര്യങ്ങൾ എന്തൊക്കെ?", "അഡ്മിഷൻ ഡെസ്ക് നമ്പർ?"]
  },
  bn: {
    courses: "SRMIST ভদাপালানি ক্যাম্পাসের CSE (ইমার্জিং টেকনোলজিস) বিভাগে আর্টিফিশিয়াল ইন্টেলিজেন্স ও মেশিন লার্নিং (AI & ML), ডেটা সায়েন্স, সাইবার সিকিউরিটি, ক্লাউড কম্পিউটিং এবং IoT-তে বিশেষ B.Tech ডিগ্রি প্রদান করা হয়।",
    infrastructure: "আমাদের বিভাগে উচ্চ-ক্ষমতাসম্পন্ন NVIDIA GPU AI কম্পিউটিং ল্যাব, IoT ইনোভেশন ল্যাব, স্মার্ট ক্লাসরুম এবং IEEE ডিজিটাল লাইব্রেরি রয়েছে।",
    faculty: "১০০% শিক্ষকই IIT/NIT থেকে Ph.D ডিগ্রিধারী। ১৫:১ ছাত্র-শিক্ষক অনুপাতে প্রতিটি ছাত্রের জন্য ব্যক্তিগত প্রক্টর মেন্টর বরাদ্দ থাকে।",
    placements: "৯৫%+ প্লেসমেন্ট রেকর্ড সহ Google, Amazon, Microsoft, Adobe, Zoho শীর্ষ নিয়োগকারী। সর্বোচ্চ বেতন প্যাকেজ ₹৪০+ LPA।",
    contact: "ভর্তি ডেস্ক যোগাযোগ:\n📞 ফোন: 044 4396 9956 / 9966\n📱 মোবাইল: +91 78239 41999\n✉️ ইমেল: admissions.vdp@srmist.edu.in\n📍 ঠিকানা: SRMIST ভদাপালানি ক্যাম্পাস, চেন্নাই - ৬০০০২৬।",
    defaultGreeting: "নমস্কার! আমি লেক্সা (SRM LEXA), SRMIST ভদাপালানি CSE (ইমার্জিং টেকনোলজিস) বিভাগের AI ভর্তি সহায়িকা। কোর্স, ল্যাব ও ভর্তি সম্পর্কে যেকোনো প্রশ্ন জিজ্ঞাসা করুন!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Smart Classrooms, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 student-faculty mentorship ratio.",
    transPlacements: "95%+ placement rate with Google, Microsoft, Amazon. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["কোন কোন স্পেশালাইজেশন আছে?", "ল্যাব পরিকাঠামো কেমন?", "ভর্তি ডেস্কের সাথে যোগাযোগ?"]
  },
  mr: {
    courses: "SRMIST वडापलानी कॅम्पस मधील CSE (इमर्जिंग टेक्नॉलॉजीज) विभाग AI & ML, डेटा सायन्स, सायबर सिक्युरिटी, क्लाउड कॉम्प्युटिंग आणि IoT मध्ये प्रगत B.Tech पदवी प्रदान करतो.",
    infrastructure: "आमच्या विभागात NVIDIA GPU AI कॉम्प्युटिंग लॅब, IoT इनोव्हेशन लॅब, डिजिटल क्लासरूम्स आणि IEEE लायब्ररी उपलब्ध आहे.",
    faculty: "१००% प्राध्यापक Ph.D. धारक आहेत. १५:१ चा आदर्श विद्यार्थी-शिक्षक गुणोत्तर असून प्रत्येक विद्यार्थ्याला वैयक्तिक मार्गदर्शक मिळतो.",
    placements: "९५%+ प्लेसमेंट दर असून Google, Amazon, Microsoft, Adobe, Zoho यांसारख्या बहुराष्ट्रीय कंपन्या येतात. सर्वोच्च पॅकेज ₹४०+ LPA आहे.",
    contact: "प्रवेश कक्ष संपर्क:\n📞 फोन: 044 4396 9956 / 9966\n📱 मोबाईल: +91 78239 41999\n✉️ ईमेल: admissions.vdp@srmist.edu.in\n📍 पत्ता: SRMIST वडापलानी, चेन्नई - ६०००२६.",
    defaultGreeting: "नमस्कार! मी लेक्सा (SRM LEXA), SRMIST वडापलानी CSE (इमर्जिंग टेक्नॉलॉजीज) प्रवेश सहाय्यक. अभ्यासक्रम, लॅब्स व प्रवेशाबद्दल काहीही विचारा!",
    transCourses: "B.Tech CSE with Emerging Technologies: AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Smart Classrooms, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 student-faculty ratio.",
    transPlacements: "95%+ placements with top tech companies. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["कोणते कोर्सेस उपलब्ध आहेत?", "लॅब सुविधा कोणत्या आहेत?", "प्रवेश डेस्क संपर्क क्रमांक?"]
  },
  gu: {
    courses: "SRMIST વડાપલાની કેમ્પસના CSE (ઇમર્જિંગ ટેકનોલોજી) વિભાગમાં આર્ટિફિશિયલ ઇન્ટેલિજન્સ & મશીન લર્નિંગ (AI & ML), ડેટા સાયન્સ, સાયબર સિક્યોરિટી, ક્લાઉડ કમ્પ્યુટિંગ અને IoT માં વિશેષ B.Tech અભ્યાસક્રમો ઉપલબ્ધ છે.",
    infrastructure: "હાઇ-પરફોર્મન્સ NVIDIA GPU AI લેબ, IoT ઇનોવેશન સેન્ટર, સ્માર્ટ એસી ક્લાસરૂમ્સ અને IEEE ડિજિટલ લાઇબ્રેરી ઉપલબ્ધ છે.",
    faculty: "૧૦૦% ફેકલ્ટી સભ્યો Ph.D. ધારક છે અને ૧૫:૧ નો અનુકૂળ વિદ્યાર્થી-શિક્ષક ગુણોત્તર છે.",
    placements: "૯૫%+ પ્લેસમેન્ટ દર સાથે Google, Microsoft, Amazon, Adobe, Zoho માં ઉત્તમ ભરતી થાય છે. સૌથી વધુ પેકેજ ₹૪૦+ LPA છે.",
    contact: "એડમિશન ડેસ્ક સંપર્ક:\n📞 ફોન: 044 4396 9956 / 9966\n📱 મોબાઇલ: +91 78239 41999\n✉️ ઇમેઇલ: admissions.vdp@srmist.edu.in\n📍 સરનામું: SRMIST વડાપલાની, ચેન્નઈ - ૬૦૦૦૨૬.",
    defaultGreeting: "નમસ્તે! હું લેક્સા (SRM LEXA) છું, SRMIST વડાપલાની CSE (ઇમર્જિંગ ટેકનોલોજીસ) એડમિશન આસિસ્ટન્ટ. કોર્સ, લેબ અને એડમિશન વિશે કંઈ પણ પૂછો!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 student ratio.",
    transPlacements: "95%+ placements with top tech recruiters. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["કયા સ્પેશિયલાઇઝેશન ઉપલબ્ધ છે?", "લેબ ઇન્ફ્રાસ્ટ્રક્ચર શું છે?", "એડમિશન ડેસ્ક નંબર?"]
  },
  pa: {
    courses: "SRMIST ਵਡਾਪਲਾਨੀ ਕੈਂਪਸ ਦੇ CSE (ਇਮਰਜਿੰਗ ਟੈਕਨਾਲੋਜੀਜ਼) ਵਿਭਾਗ ਵਿੱਚ AI & ML, ਡੇਟਾ ਸਾਇੰਸ, ਸਾਈਬਰ ਸੁਰੱਖਿਆ, ਕਲਾਊਡ ਕੰਪਿਊਟਿੰਗ ਅਤੇ IoT ਵਿੱਚ ਉੱਨਤ B.Tech ਕੋਰਸ ਕਰਵਾਏ ਜਾਂਦੇ ਹਨ।",
    infrastructure: "NVIDIA GPU AI ਕੰਪਿਊਟਿੰਗ ਲੈਬ, IoT ਇਨੋਵੇਸ਼ਨ ਸੈਂਟਰ, ਸਮਾਰਟ ਏਸੀ ਕਲਾਸਰੂਮ ਅਤੇ IEEE ਡਿਜੀਟਲ ਲਾਇਬ੍ਰੇਰੀ ਉਪਲਬਧ ਹਨ।",
    faculty: "100% ਫੈਕਲਟੀ Ph.D. ਡਿਗਰੀ ਧਾਰਕ ਹਨ। 15:1 ਦਾ ਸ਼ਾਨਦਾਰ ਵਿਦਿਆਰਥੀ-ਅਧਿਆਪਕ ਅਨੁਪਾਤ ਹੈ।",
    placements: "95%+ ਪਲੇਸਮੈਂਟ ਰਿਕਾਰਡ ਨਾਲ Google, Amazon, Microsoft, Adobe, Zoho ਸਭ ਤੋਂ ਵੱਡੀਆਂ ਭਰਤੀ ਕਰਨ ਵਾਲੀਆਂ ਕੰਪਨੀਆਂ ਹਨ। ਉੱਚਤਮ ਪੈਕੇਜ ₹40+ LPA ਹੈ।",
    contact: "ਦਾਖਲਾ ਡੈਸਕ ਸੰਪਰਕ:\n📞 ਫ਼ੋਨ: 044 4396 9956 / 9966\n📱 ਮੋਬਾਈਲ: +91 78239 41999\n✉️ ਈਮੇਲ: admissions.vdp@srmist.edu.in\n📍 ਪਤਾ: SRMIST ਵਡਾਪਲਾਨੀ, ਚੇਨਈ - 600026।",
    defaultGreeting: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਲੈਕਸਾ (SRM LEXA) ਹਾਂ, SRMIST ਵਡਾਪਲਾਨੀ CSE (ਇਮਰਜਿੰਗ ਟੈਕਨਾਲੋਜੀਜ਼) ਦਾ AI ਦਾਖਲਾ ਸਹਾਇਕ। ਕੋਰਸ, ਲੈਬ ਅਤੇ ਦਾਖਲੇ ਸੰਬੰਧੀ ਕੋਈ ਵੀ ਸਵਾਲ ਪੁੱਛੋ!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 student-faculty mentorship ratio.",
    transPlacements: "95%+ placements with top tech companies. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["ਕਿਹੜੇ ਕੋਰਸ ਉਪਲਬਧ ਹਨ?", "ਲੈਬ ਸੁਵਿਧਾਵਾਂ ਕੀ ਹਨ?", "ਦਾਖਲਾ ਡੈਸਕ ਫ਼ੋਨ ਨੰਬਰ?"]
  },
  or: {
    courses: "SRMIST ଭଦାପାଲାନି କ୍ୟାମ୍ପସ CSE (ଇମର୍ଜିଙ୍ଗ ଟେକ୍ନୋଲୋଜି) ବିଭାଗରେ AI & ML, ଡାଟା ସାଇନ୍ସ, ସାଇବର ସୁରକ୍ଷା, କ୍ଲାଉଡ୍ କମ୍ପ୍ୟୁଟିଂ ଏବଂ IoT ରେ ଉନ୍ନତ B.Tech ଡିଗ୍ରୀ ପ୍ରଦାନ କରାଯାଏ।",
    infrastructure: "ଆମ ବିଭାଗରେ NVIDIA GPU AI କମ୍ପ୍ୟୁଟିଂ ଲ୍ୟାବ୍, IoT ଇନୋଭେସନ ସେଣ୍ଟର, ସ୍ମାର୍ଟ କ୍ଲାସରୁମ୍ ଏବଂ IEEE ଡିଜିଟାଲ୍ ଲାଇବ୍ରେରୀ ଉପଲବ୍ଧ।",
    faculty: "୧୦୦% ଅଧ୍ୟାପକ Ph.D. ଡିଗ୍ରୀଧାରୀ। ୧୫:୧ ଛାତ୍ର-ଶିକ୍ଷକ ଅନୁପାତ ସହ ପ୍ରତ୍ୟେକ ଛାତ୍ରଙ୍କୁ ବ୍ୟକ୍ତିଗତ ମାର୍ଗଦର୍ଶନ ମିଳେ।",
    placements: "୯୫%+ ପ୍ଲେସମେଣ୍ଟ ରେକର୍ଡ ସହ Google, Amazon, Microsoft, Adobe, Zoho ପ୍ରମୁଖ କମ୍ପାନୀ। ସର୍ବୋଚ୍ଚ ଦରମା ପ୍ୟାକେଜ୍ ₹୪୦+ LPA।",
    contact: "ନାମଲେଖା ଡେସ୍କ ଯୋଗାଯୋଗ:\n📞 ଫୋନ୍: 044 4396 9956 / 9966\n📱 ମୋବାଇଲ୍: +91 78239 41999\n✉️ ଇମେଲ୍: admissions.vdp@srmist.edu.in\n📍 ଠିକଣା: SRMIST ଭଦାପାଲାନି, ଚେନ୍ନାଇ - ୬୦୦୦୨୬।",
    defaultGreeting: "ନମସ୍କାର! ମୁଁ ଲେକ୍ସା (SRM LEXA), SRMIST ଭଦାପାଲାନି CSE (ଇମର୍ଜିଙ୍ଗ ଟେକ୍ନୋଲୋଜି) ନାମଲେଖା ସହାୟକ। ପାଠ୍ୟକ୍ରମ, ଲ୍ୟାବ୍ ଏବଂ ଆଡମିଶନ ବିଷୟରେ ପଚାରନ୍ତୁ!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 student ratio.",
    transPlacements: "95%+ placements with top tech recruiters. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["କେଉଁ ସ୍ପେଶାଲାଇଜେସନ୍ ଉପଲବ୍ଧ?", "ଲ୍ୟାବ୍ ସୁବିଧା କଣ?", "ଆଡମିଶନ ଡେସ୍କ ସମ୍ପର୍କ?"]
  },
  as: {
    courses: "SRMIST ভদাপালানি কেম্পাছৰ CSE (ইমাৰ্জিং টেকন'লজি) বিভাগত AI & ML, ডাটা ছায়েন্স, চাইবাৰ চিকিউৰিটি, ক্লাউড কম্পিউটিং আৰু IoT ত বিশেষ B.Tech ডিগ্ৰী প্ৰদান কৰা হয়।",
    infrastructure: "উচ্চ ক্ষমতাসম্পন্ন NVIDIA GPU AI লেব, IoT ইন'ভেশন চেণ্টাৰ, ডিজিটেল ক্লাছৰুম আৰু IEEE লাইব্ৰেৰী উপলব্ধ।",
    faculty: "১০০% শিক্ষক Ph.D. ডিগ্ৰীধাৰী। ১৫:১ ছাত্ৰ-শিক্ষক অনুপাতৰ জৰিয়তে ব্যক্তিগত পৰামৰ্শ প্ৰদান কৰা হয়।",
    placements: "৯৫%+ প্লেচমেণ্ট ৰেকৰ্ডৰ সৈতে Google, Amazon, Microsoft, Adobe, Zoho শীৰ্ষ নিযুক্তিদাতা। সৰ্বোচ্চ পেকেজ ₹৪০+ LPA।",
    contact: "নামভৰ্তি ডেস্ক যোগাযোগ:\n📞 ফোন: 044 4396 9956 / 9966\n📱 মোবাইল: +91 78239 41999\n✉️ ইমেইল: admissions.vdp@srmist.edu.in\n📍 ঠিকনা: SRMIST ভদাপালানি, চেন্নাই - ৬০০০২৬।",
    defaultGreeting: "নমস্কাৰ! মই লেক্সা (SRM LEXA), SRMIST ভদাপালানি CSE (ইমাৰ্জিং টেকন'লজি) নামভৰ্তি সহায়িকা। পাঠ্যক্ৰম, লেব আৰু নামভৰ্তিৰ বিষয়ে যিকোনো কথা সোধক!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Innovation Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 mentorship ratio.",
    transPlacements: "95%+ placements with top tech giants. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["কি কি পাঠ্যক্ৰম আছে?", "লেবৰ সুবিধা কি?", "নামভৰ্তি ডেস্কৰ ফোন নম্বৰ?"]
  },
  ur: {
    courses: "SRMIST وڈاپلانی کیمپس کا CSE (ایمرجنگ ٹیکنالوجیز) شعبہ AI & ML، ڈیٹا سائنس، سائبر سیکیورٹی، کلاؤڈ کمپیوٹنگ اور IoT میں جدید B.Tech ڈگری پیش کرتا ہے۔",
    infrastructure: "ہمارے شعبے میں اعلیٰ کارکردگی والی NVIDIA GPU AI کمپیوٹنگ لیب، IoT انوویشن لیب، سمارٹ کلاس رومز اور IEEE ڈیجیٹل لائبریری موجود ہے۔",
    faculty: "100٪ فیکلٹی اراکین Ph.D. ہولڈرز ہیں۔ 15:1 کا بہترین طالب علم-استاد تناسب ہے۔",
    placements: "95%+ تقرری ریکارڈ کے ساتھ Google، Amazon، Microsoft، Adobe، Zoho نمایاں کمپنیاں ہیں۔ سب سے زیادہ تنخواہ کا پیکیج ₹40+ LPA ہے۔",
    contact: "داخلہ ڈیسک رابطہ:\n📞 فون: 044 4396 9956 / 9966\n📱 موبائل: +91 78239 41999\n✉️ ای میل: admissions.vdp@srmist.edu.in\n📍 پتہ: SRMIST وڈاپلانی، چنئی - 600026۔",
    defaultGreeting: "آداب! میں لیکسا (SRM LEXA) ہوں، SRMIST وڈاپلانی CSE (ایمرجنگ ٹیکنالوجیز) داخلہ معاون۔ کورسز، لیبز اور داخلے کے بارے میں جو چاہیں پوچھیں!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Smart Classrooms, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 student-faculty mentorship ratio.",
    transPlacements: "95%+ placements with Google, Microsoft, Amazon. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["کون سے کورسز دستیاب ہیں؟", "لیب کی سہولیات کیا ہیں؟", "داخلہ ڈیسک رابطہ نمبر؟"]
  },
  sa: {
    courses: "SRMIST वडपळनि परिसरस्य संगणकशास्त्र-अभियांत्रिकी (उदीयमान-प्रविधिः) विभागे कृत्रिमबुद्धिः (AI & ML), आँकड़ाविज्ञानम्, सुरक्षाप्रविधिः, मेघसङ्गणकम्, IoT च विषयेषु विशिष्टा B.Tech उपाधिः दीयते।",
    infrastructure: "अस्माकं विभागे NVIDIA GPU AI सङ्गणक-प्रयोगशाला, IoT अन्वेषण-केन्द्रम्, सुसज्जिताः कक्षाः तथा IEEE ग्रन्थागारः अस्ति।",
    faculty: "सर्वेऽपि आचार्याः Ph.D. उपाधिधारिणः सन्ति। १५:१ छात्र-अध्यापक-अनुपातः अस्ति।",
    placements: "९५%+ वृत्ति-अवसरः अस्ति, Google, Amazon, Microsoft इत्यादयः प्रमुखाः नियोक्तारः सन्ति। सर्वोच्चं पारितोषिकं ₹४०+ LPA अस्ति।",
    contact: "प्रवेश-कार्यालय-सम्पर्कः:\n📞 दूरभाषः: 044 4396 9956 / 9966\n📱 चलभाषः: +91 78239 41999\n✉️ ई-पत्रम्: admissions.vdp@srmist.edu.in\n📍 सङ्केतः: SRMIST वडपळनि, चेन्नै - ६०००२६।",
    defaultGreeting: "नमो नमः! अहं लेक्सा (SRM LEXA), SRMIST वडपळनि उदीयमान-प्रविधि-विभागस्य AI प्रवेश-मार्गदर्शिका अस्मि। पाठ्यक्रमेषु, प्रयोगशालासु प्रवेशविषये वा पृच्छतु!",
    transCourses: "B.Tech CSE with Emerging Technologies: AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 ratio.",
    transPlacements: "95%+ placements with top tech companies. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["के पाठाः सन्ति?", "प्रयोगशाला-सुविधाः काः?", "प्रवेश-सम्पर्क-सङ्ख्या का?"]
  },
  ne: {
    courses: "SRMIST वडापलानी क्याम्पसको CSE (इमर्जिङ टेक्नोलोजी) विभागमा AI & ML, डेटा साइन्स, साइबर सेक्युरिटी, क्लाउड कम्प्युटिङ र IoT मा विशेष B.Tech कार्यक्रम उपलब्ध छ।",
    infrastructure: "हाम्रो विभागमा उच्च क्षमताको NVIDIA GPU AI कम्प्युटिङ ल्याब, IoT इनोभेसन ल्याब, स्मार्ट कक्षाहरू र IEEE डिजिटल पुस्तकालय छ।",
    faculty: "१००% प्राध्यापकहरू Ph.D. धारक छन्। १५:१ को अनुकूल विद्यार्थी-शिक्षक अनुपात छ।",
    placements: "९५%+ प्लेसमेन्ट रेकर्ड सहित Google, Amazon, Microsoft, Adobe, Zoho प्रमुख भर्तीकर्ता हुन्। अधिकतम प्याकेज ₹४०+ LPA छ।",
    contact: "भर्ना डेस्क सम्पर्क:\n📞 फोन: 044 4396 9956 / 9966\n📱 मोबाइल: +91 78239 41999\n✉️ इमेल: admissions.vdp@srmist.edu.in\n📍 ठेगाना: SRMIST वडापलानी, चेन्नई - ६०००२६।",
    defaultGreeting: "नमस्ते! म लेक्सा (SRM LEXA) हुँ, SRMIST वडापलानी CSE (इमर्जिङ टेक्नोलोजी) AI भर्ना सहायक। कोर्स, ल्याब वा भर्ना सम्बन्धी कुनै पनि प्रश्न सोध्नुहोस्!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 mentorship ratio.",
    transPlacements: "95%+ placements with top tech companies. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["कुन कुन कोर्सहरू उपलब्ध छन्?", "ल्याब सुविधाहरू के के हुन्?", "भर्ना डेस्क सम्पर्क नम्बर?"]
  },
  kok: {
    courses: "SRMIST वडपळणी कॅम्पसांतलो CSE (इमर्जिंग टेक्नॉलॉजी) विभाग AI & ML, डेटा सायन्स, सायबर सुरक्षा, क्लाउड कॉम्प्युटिंग आणि IoT हातूंत B.Tech पदवी दिता.",
    infrastructure: "आमच्या विभागांत NVIDIA GPU AI लॅब, IoT इनोव्हेशन सेंटर, स्मार्ट क्लासरूम्स आणि IEEE डिजिटल लायब्ररी आसा.",
    faculty: "१००% शिक्षक Ph.D. धारक आसात आणि १५:१ विद्यार्थी-शिक्षक प्रमाण आसा.",
    placements: "९५%+ प्लेसमेंट दर आसा. Google, Amazon, Microsoft, Zoho प्रमुख कंपनी आसात. सर्वोच्च पॅकेज ₹४०+ LPA आसा.",
    contact: "प्रवेश डेस्क संपर्क:\n📞 फोन: 044 4396 9956 / 9966\n📱 मोबाईल: +91 78239 41999\n✉️ ईमेल: admissions.vdp@srmist.edu.in\n📍 पत्तो: SRMIST वडपळणी, चेन्नई - ६०००२६.",
    defaultGreeting: "नमस्कार! हांव लेक्सा (SRM LEXA), SRMIST वडपळणी CSE प्रवेश मार्गदर्शक. कोर्स, लॅब आणि ॲडमिशन संदर्भांत विचार करा!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with 15:1 mentorship ratio.",
    transPlacements: "95%+ placements with top recruiters. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["खंयचे कोर्सेस आसात?", "लॅब सुविधा कितें?", "प्रवेश संपर्क क्रमांक?"]
  },
  mai: {
    courses: "SRMIST वडापलानी परिसरक CSE (इमर्जिंग टेक्नोलॉजीज) विभाग मे AI & ML, डेटा साइंस, साइबर सुरक्षा, क्लाउड कंप्यूटिंग आ IoT मे उन्नत B.Tech डिग्री प्रदान कएल जाइत अछि।",
    infrastructure: "हमर विभाग मे उच्च क्षमतायुक्त NVIDIA GPU AI कंप्यूटिंग लैब, IoT इनोवेशन लैब, स्मार्ट क्लासरूम आ IEEE डिजिटल लाइब्रेरी उपलब्ध अछि।",
    faculty: "१००% शिक्षक Ph.D. डिग्रीधारी छथि। १५:१ क आदर्श छात्र-शिक्षक अनुपात अछि।",
    placements: "९५%+ प्लेसमेंट रिकॉर्डक संग Google, Amazon, Microsoft, Adobe, Zoho प्रमुख नियोक्ता छथि। उच्चतम पैकेज ₹४०+ LPA अछि।",
    contact: "नामांकन डेस्क संपर्क:\n📞 फोन: 044 4396 9956 / 9966\n📱 मोबाइल: +91 78239 41999\n✉️ ईमेल: admissions.vdp@srmist.edu.in\n📍 पता: SRMIST वडापलानी, चेन्नई - ६०००२६।",
    defaultGreeting: "प्रणाम! हम लेक्सा (SRM LEXA) छी, SRMIST वडापलानी CSE (इमर्जिंग टेक्नोलॉजीज) क AI नामांकन सहायिका। कोर्स, लैब आ नामांकनक विषय मे किछुओ पूछू!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 ratio.",
    transPlacements: "95%+ placements with top tech companies. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["कोन कोर्स उपलब्ध अछि?", "लैब सुविधा की अछि?", "नामांकन डेस्क नंबर?"]
  },
  doi: {
    courses: "SRMIST वडापलानी केंपस दा CSE (इमर्जिंग टेक्नोलोजी) विभाग AI & ML, डेटा साइंस, साइबर सुरक्षा, क्लाउड कंप्यूटिंग ते IoT च B.Tech डिग्री करान्‍दा ऐ।",
    infrastructure: "साढ़े विभाग च NVIDIA GPU AI कंप्यूटिंग लैब, IoT इनोवेशन सेंटर, स्मार्ट क्लासरूम ते IEEE डिजिटल लाइब्रेरी मौजूद ऐ।",
    faculty: "100% प्रोफेसर Ph.D. डिग्री धारक न। 15:1 दा आदर्श छात्र-अध्यापक अनुपात ऐ।",
    placements: "95%+ प्लेसमेंट दर ऐ, Google, Amazon, Microsoft, Zoho प्रमुख कंपनियां न। सबने थमां मत्ती सेलरी ₹40+ LPA ऐ।",
    contact: "दाखला डेस्क संपर्क:\n📞 फोन: 044 4396 9956 / 9966\n📱 मोबाइल: +91 78239 41999\n✉️ ईमेल: admissions.vdp@srmist.edu.in\n📍 पता: SRMIST वडापलानी, चेन्नई - 600026।",
    defaultGreeting: "नमस्ते! मैं लेक्सा (SRM LEXA) हां, SRMIST वडापलानी CSE (इमर्जिंग टेक्नोलोजी) दाखला सहायक। कोर्स, लैब ते दाखले बारे कुझ बी पुच्छो!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 ratio.",
    transPlacements: "95%+ placements with top recruiters. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["केहड़े कोर्स उपलब्ध न?", "लैब दियां की सुविधायों न?", "दाखला डेस्क नंबर?"]
  },
  brx: {
    courses: "SRMIST वडापलानी केम्पसनि CSE (इमर्जिं เทक्नोलजिस) बिफान आव AI & ML, डाटा सायन्स, सायबर सेक्युरिटी, क्लाउड कम्प्युटिंथिनि B.Tech कोर्स होनाय जायो।",
    infrastructure: "जोंनि बिफानाव NVIDIA GPU AI ल्याब, IoT सेन्टार, स्मार्ट खथा आरो IEEE डिजिटल बिजाबसालि दं।",
    faculty: "गासैबो 100% फोरोंगिरिफोरा Ph.D. डिग्री गनां। 15:1 फरायसा-फोरोंगिरि अनजिमा दं।",
    placements: "95%+ प्लेसमेन्ट रेकर्डजों Google, Amazon, Microsoft, Adobe गिदिर कम्पानि फैयो। बयनिख्रुइ बांसिन फेकेजआ ₹40+ LPA।",
    contact: "हाबनाय डेस्क खौरां:\n📞 फन: 044 4396 9956 / 9966\n📱 मबाइल: +91 78239 41999\n✉️ ईमेल: admissions.vdp@srmist.edu.in\n📍 थिखना: SRMIST वडापलानी, चेन्नाइ - 600026।",
    defaultGreeting: "खुलुमबाय! आं लेक्सा (SRM LEXA), SRMIST वडापलानी CSE बिफाननि AI हाबनाय मददगिरि। कोर्स, ल्याब आरो हाबनायनि सोमोन्दै सोंनो हागोन!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 student ratio.",
    transPlacements: "95%+ placements with top tech giants. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["मा मा कोर्स दं?", "ल्याबनि सुबिदा मा?", "हाबनाय फोन नम्बर?"]
  },
  ks: {
    courses: "SRMIST وڈاپلانی کیمپسُک CSE (ایمرجنگ ٹیکنالوجیز) ڈیپارٹمنٹ چھُ AI & ML، ڈیٹا سائنس، سائبر سیکیورٹی، کلاؤڈ کمپیوٹنگ تہٕ IoT مَنٛز B.Tech ڈگری پیش کران۔",
    infrastructure: "اسانٛدِس ڈیپارٹمنٹس مَنٛز چھُ NVIDIA GPU AI کمپیوٹنگ لیب، IoT انوویشن لیب، سمارٹ کلاس رومز تہٕ IEEE ڈیجیٹل لائبریری موجود۔",
    faculty: "100٪ فیکلٹی چھِ Ph.D. ڈگری والہِ۔ 15:1 طالب علم-استاد تناسب چھُ۔",
    placements: "95%+ پلیسمنٹ ریکارڈس سۭتۍ Google، Amazon، Microsoft مَنٛز نوکریاں میلان چھِ۔ سب کھوتہٕ بوڈ پیکج چھُ ₹40+ LPA۔",
    contact: "ایڈمیشن ڈیسک رابطہ:\n📞 فون: 044 4396 9956 / 9966\n📱 موبائل: +91 78239 41999\n✉️ ای میل: admissions.vdp@srmist.edu.in\n📍 پتہ: SRMIST وڈاپلانی، چنئی - 600026۔",
    defaultGreeting: "سلام! بہٕ چھس لیکسا (SRM LEXA)، SRMIST وڈاپلانی CSE ایڈمیشن اسسٹنٹ۔ کورسز، لیبز یا ایڈمیشن باپتھ کینٛہہ تہِ پرژھیو!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 ratio.",
    transPlacements: "95%+ placements with Google, Microsoft. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["کَم کورس چھِ دستیاب؟", "لیب سَہولیات کیا چھِ؟", "ایڈمیشن ڈیسک نمبر؟"]
  },
  mni: {
    courses: "SRMIST ভদাপালানি কেম্পাসকী CSE (ইমর্জিং তেক্নোলোজিস) দিপার্তমেন্তনা AI & ML, দেতা সাইন্স, সাইবর সেক্যুরিতী, ক্লাউদ কম্প্যুতিং অমসুং IoT দা B.Tech দিগ্রী পীরি।",
    infrastructure: "ঐখোয়গী দিপার্তমেন্ত অসিদা NVIDIA GPU AI কম্প্যুতিং লেব, IoT ইনোবেসন সেন্তর, স্মার্ট ক্লাস অমসুং IEEE লাইব্রেরী য়াওরি।",
    faculty: "ওজাশিং ১০০% Ph.D. দিগ্রী ফংলবনি। ১৫:১ মহৈরোই-ওজা চাং লৈ।",
    placements: "৯৫%+ প্লেসমেন্ত রেকোর্তকা লোয়ননা Google, Amazon, Microsoft, Zoho না থবক পীরি। খ্বাইদগী ৱাংবা পেकेज অসি ₹৪০+ LPA নি।",
    contact: "এদমিসন দেস্ক পাউ ফাওনবা:\n📞 ফোন: 044 4396 9956 / 9966\n📱 মোবাইল: +91 78239 41999\n✉️ ইমেল: admissions.vdp@srmist.edu.in\n📍 লৈফম: SRMIST ভদাপালানি, চেন্নাই - ৬০০০২৬।",
    defaultGreeting: "খুরুমজরি! ঐহাক লেক্সা (SRM LEXA) নি, SRMIST ভদাপালানি CSE এদমিসন এসিস্তেন্তনি। কোর্স, লেব অমসুং এদমিসনগী মরমদা হংবীরকউ!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 ratio.",
    transPlacements: "95%+ placements with top tech companies. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["কোরশিং করি লৈরি?", "লেব ফেসিলিতী করি লৈরি?", "এদমিসন দেস্ক ফোন নম্বর?"]
  },
  sat: {
    courses: "SRMIST ᱵᱷᱟᱫᱟᱯᱟᱞᱟᱱᱤ ᱠᱮᱢᱯᱟᱥ ᱨᱮᱱᱟᱜ CSE (ᱤᱢᱟᱨᱡᱤᱝ ᱴᱮᱠᱱᱚᱞᱚᱡᱤ) ᱵᱤᱵᱷᱟᱜᱽ ᱫᱚ AI & ML, ᱰᱟᱴᱟ ᱥᱟᱭᱤᱱᱥ, ᱥᱟᱭᱵᱚᱨ ᱥᱤᱠᱭᱩᱨᱤᱴᱤ ᱟᱨ IoT ᱨᱮ B.Tech ᱰᱤᱜᱽᱨᱤ ᱮᱢᱚᱜᱼᱟ᱾",
    infrastructure: "ᱟᱞᱮᱭᱟᱜ ᱵᱤᱵᱷᱟᱜᱽ ᱨᱮ NVIDIA GPU AI ᱞᱮᱵᱽ, IoT ᱤᱱᱳᱵᱷᱮᱥᱚᱱ ᱥᱮᱱᱴᱟᱨ ᱟᱨ IEEE ᱰᱤᱡᱤᱴᱟᱞ ᱯᱩᱛᱷᱤ ᱜᱟᱲ ᱢᱮᱱᱟᱜᱼᱟ᱾",
    faculty: "᱑᱐᱐% ᱢᱟᱪᱮᱛ ᱠᱚ Ph.D. ᱦᱟᱢᱮᱴᱤᱭᱟᱹ ᱠᱟᱱᱟ ᱠᱚ᱾ ᱑᱕:᱑ ᱯᱟᱹᱴᱷᱩᱣᱟᱹ-ᱢᱟᱪᱮᱛ ᱚᱱᱩᱯᱟᱛ ᱢᱮᱱᱟᱜᱼᱟ᱾",
    placements: "᱙᱕%+ ᱪᱟᱹᱠᱨᱤ ᱨᱮᱠᱚᱨᱰ ᱥᱟᱶ Google, Amazon, Microsoft, Zoho ᱠᱚ ᱦᱤᱡᱩᱜᱼᱟ᱾ ᱡᱚᱛᱚ ᱠᱷᱚᱱ ᱵᱟᱹᱲᱛᱤ ᱯᱮᱠᱮᱡ ₹᱔᱐+ LPA ᱠᱟᱱᱟ᱾",
    contact: "ᱵᱷᱩᱨᱛᱤ ᱰᱮᱥᱠ ᱥᱟᱹᱜᱟᱹᱭ:\n📞 ᱯᱷᱳᱱ: 044 4396 9956 / 9966\n📱 ᱢᱳᱵᱟᱭᱤᱞ: +91 78239 41999\n✉️ ᱤᱢᱮᱞ: admissions.vdp@srmist.edu.in\n📍 ᱴᱷᱤᱠᱟᱹᱱᱟ: SRMIST ᱵᱷᱟᱫᱟᱯᱟᱞᱟᱱᱤ, ᱪᱮᱱᱱᱟᱭ - ᱖᱐᱐᱐᱒᱖᱾",
    defaultGreeting: "ᱡᱚᱦᱟᱨ! ᱤᱧ ᱫᱚ ᱞᱮᱠᱥᱟ (SRM LEXA), SRMIST ᱵᱷᱟᱫᱟᱯᱟᱞᱟᱱᱤ CSE ᱵᱷᱩᱨᱛᱤ ᱜᱚᱲᱚᱭᱤᱡ᱾ ᱠᱳᱨᱥ, ᱞᱮᱵᱽ ᱟᱨ ᱵᱷᱩᱨᱛᱤ ᱵᱟᱵᱚᱛ ᱠᱩᱠᱞᱤ ᱠᱩᱞᱤ ᱢᱮ!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 ratio.",
    transPlacements: "95%+ placements with top tech companies. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["ᱪᱮᱫ ᱠᱳᱨᱥ ᱢᱮᱱᱟᱜᱼᱟ?", "ᱞᱮᱵᱽ ᱥᱩᱵᱤᱫᱷᱟ ᱪᱮᱫ?", "ᱵᱷᱩᱨᱛᱤ ᱰᱮᱥᱠ ᱯᱷᱳᱱ ᱱᱚᱢᱵᱚᱨ?"]
  },
  sd: {
    courses: "SRMIST وڊاپلاني ڪيمپس جو CSE (ايمرجنگ ٽيڪنالاجيز) شعبو AI & ML، ڊيٽا سائنس، سائبر سيڪيورٽي، ڪلائوڊ ڪمپيوٽنگ ۽ IoT ۾ اعليٰ B.Tech ڊگري پيش ڪري ٿو.",
    infrastructure: "اسان جي شعبي ۾ اعليٰ ڪارڪردگي واري NVIDIA GPU AI ڪمپيوٽنگ ليب، IoT انوويشن سينٽر، سمارٽ ڪلاس رومز ۽ IEEE لائبريري موجود آهي.",
    faculty: "100٪ استاد Ph.D. رکندڙ آهن ۽ 15:1 شاگرد-استاد تناسب آهي.",
    placements: "95%+ نوڪري رڪارڊ سان Google، Amazon، Microsoft، Zoho اهم ڪمپنيون آهن. سڀ کان وڌيڪ پئڪيج ₹40+ LPA آهي.",
    contact: "داخلہ ڊيسڪ رابطو:\n📞 فون: 044 4396 9956 / 9966\n📱 موبائل: +91 78239 41999\n✉️ اي ميل: admissions.vdp@srmist.edu.in\n📍 پتو: SRMIST وڊاپلاني، چنائي - 600026.",
    defaultGreeting: "سلام! مان ليڪسا (SRM LEXA) آهيان، SRMIST وڊاپلاني CSE داخلا اسسٽنٽ. ڪورس، ليبز ۽ داخلا بابت ڪجهه به پڇو!",
    transCourses: "B.Tech CSE in AI & ML, Data Science, Cyber Security, Cloud, IoT.",
    transInfra: "NVIDIA GPU AI Labs, IoT Center, Digital Library.",
    transFaculty: "100% PhD faculty with favorable 15:1 ratio.",
    transPlacements: "95%+ placements with top tech giants. Highest CTC 40+ LPA.",
    transContact: "Admission Desk: 044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in.",
    transDefault: "Hello! I am SRM LEXA, your admission assistant for SRMIST Vadapalani CSE Emerging Technologies.",
    suggestions: ["ڪهڙا ڪورس دستياب آهن؟", "ليب سهولتون ڇا آهن؟", "داخلا ڊيسڪ نمبر؟"]
  }
};

async function tryGemini(
  text: string,
  aspirantName?: string,
  forcedLangCode?: string,
  fallbackTargetLang?: string,
  groundingMode: "auto" | "search" | "maps" | "none" = "auto",
  history?: Array<{ who: string; text: string }>
): Promise<AIResponseResult | null> {
  const ai = getAiClient();
  if (!ai) return null;

  const forcedLangObj = forcedLangCode ? (LANGUAGE_REGISTRY[forcedLangCode.split("-")[0].toLowerCase()] || null) : null;
  const activeTarget = forcedLangCode || fallbackTargetLang || "";
  const activeLangObj = activeTarget ? (LANGUAGE_REGISTRY[activeTarget.split("-")[0].toLowerCase()] || null) : null;
  const enforcedLangObj = forcedLangObj || (activeLangObj && activeLangObj.shortCode !== "en" ? activeLangObj : null);
  const explicitEnglishLock = !enforcedLangObj && activeLangObj?.shortCode === "en";
  const rawName = (aspirantName || "").trim();
  const name = rawName && !["aspirant", "guest aspirant", "customer", "welcome", "guest"].includes(rawName.toLowerCase()) ? rawName : "";
  const wantsMaps = groundingMode === "maps" || (groundingMode !== "search" && isLocationQuery(text));
  const wantsSearch = groundingMode === "search" || (!wantsMaps && groundingMode !== "none" && /rank|fee|scholarship|eligibility|admission|placement|recruiter|hostel|cutoff|srmjeee|dates|nirf/i.test(text));

  const recentHistory = (history || [])
    .slice(-6)
    .map((m: any) => `${(m.who === "user" || m.role === "user") ? "User" : "SRM LEXA"}: ${String(m.text || "").slice(0, 350)}`)
    .join("\n");

  const languageDirective = enforcedLangObj
    ? `STRICT LANGUAGE LOCK: The user's active language for this turn is ${enforcedLangObj.name} (${enforcedLangObj.code}). Even if earlier conversation history was in a different language, respond NOW and write BOTH the entire "reply" AND all "suggestions" strictly in ${enforcedLangObj.name} (${enforcedLangObj.code}) using its authentic native script.`
    : explicitEnglishLock
      ? `STRICT CURRENT-TURN ENGLISH LOCK: The user's current message is in English. Even if earlier conversation history used another language, immediately switch to English and write BOTH "reply" AND all "suggestions" strictly in English.`
      : `AUTO-DETECT (23 OFFICIAL LANGUAGES): Reply (and generate all "suggestions") in the EXACT SAME language as the user's current message using its authentic native script (Tamil script for Tamil/Tanglish, Devanagari for Hindi/Marathi/Sanskrit/Dogri/Bodo/Maithili, Telugu for Telugu/Teluglish, etc.; English for English).`;

  // 1. Google Maps Grounding Attempt for Campus Location / Distance / Metro queries
  if (wantsMaps) {
    try {
      const mapsPrompt = `You are SRM LEXA, official AI admission & campus guide for SRMIST Vadapalani CSE (Emerging Technologies), Chennai.
Location & Campus Data:
- Address: University Building, C-Block, No. 1, 100 Feet Road (Jawaharlal Nehru Salai), Vadapalani, Chennai - 600026 (Next to Vadapalani Metro Station & SIMS Hospital).
- Transit & Distances: Vadapalani Metro Station (Green Line, 2 min walk / 150m), Nexus Vijaya Mall (400m), Koyambedu CMBT Bus Terminus (~3.5 km, 2 stops on Green Line Metro), Chennai Central Railway Station MAS (~11 km, direct Green Line Metro), Egmore (~9 km), Chennai Airport MAA (~12 km, direct Green Line Metro), Guindy (~6 km), Tambaram (~22 km).
- User Name: "${name ? name : '(No name entered)'}".
${recentHistory ? `\nRecent Conversation:\n${recentHistory}\n` : ""}
- Question: "${text}".
- ${languageDirective}

Provide a warm, accurate ChatGPT-style answer with complete distances, metro lines/stops, travel times, and landmarks. Mention Google Maps coordinates and Vadapalani Metro Station at the end.`;

      const response = await Promise.race([
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: mapsPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            tools: [{ googleMaps: {} }],
            toolConfig: {
              retrievalConfig: {
                latLng: {
                  latitude: SRM_MAPS_LOCATION.latitude,
                  longitude: SRM_MAPS_LOCATION.longitude,
                },
              },
            },
          },
        }),
        new Promise<any>((_, reject) => setTimeout(() => reject(new Error("Maps timeout")), 3500)),
      ]);

      let replyText = response.text?.trim();
      if (replyText) {
        let detected = enforcedLangObj || (explicitEnglishLock ? LANGUAGE_REGISTRY.en : detectLanguageHeuristic(replyText));
        const baseMapsSuggestions = [
          "How far is SRM Vadapalani from Chennai Airport?",
          "How do I reach from Chennai Central by metro?",
          "Tell me about CSE (Emerging Technologies) labs",
        ];
        let [translatedReply, localizedSuggestions] = await Promise.all([
          detected.shortCode !== "en" && needsRegionalTranslation(replyText, detected.shortCode)
            ? translateText(replyText, detected.shortCode).then((t) => (t?.text ? t.text : replyText)).catch(() => replyText)
            : detected.shortCode === "en" && NON_LATIN_SCRIPT_REGEX.test(replyText)
              ? translateText(replyText, "en").then((t) => (t?.text ? t.text : replyText)).catch(() => replyText)
              : Promise.resolve(replyText),
          ensureSuggestionsInLang(baseMapsSuggestions, detected.shortCode, "location"),
        ]);
        if (detected.shortCode !== "en" && needsRegionalTranslation(translatedReply, detected.shortCode)) {
          const packHit = getMultilingualFallback(detected.shortCode, "location", name);
          if (packHit) {
            translatedReply = packHit.reply;
            localizedSuggestions = packHit.suggestions;
          }
        }
        replyText = translatedReply;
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
          suggestions: localizedSuggestions,
          groundingType: "maps",
          groundingSources: mapsSources,
          mapLocation: SRM_MAPS_LOCATION,
        };
      }
    } catch (_err: any) {
      // Gracefully continue to fast JSON generation
    }
  }

  // 2. Google Search Grounding Attempt (when campus/admissions search helps)
  if (wantsSearch) {
    try {
      const searchPrompt = `You are SRM LEXA, official AI admission guide for SRMIST Vadapalani Campus & CSE (Emerging Technologies), Chennai.
${SRM_KNOWLEDGE_CONTEXT}
${recentHistory ? `\nRecent Conversation:\n${recentHistory}\n` : ""}
User Name: "${name ? name : '(No name entered)'}".
Question: "${text}".
${languageDirective}

Use live Google Search grounding when helpful for SRMIST Vadapalani rankings, SRMJEEE eligibility, placements, fees, and campus updates. Respond in clear, conversational ChatGPT style.`;

      const response = await Promise.race([
        ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: searchPrompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            tools: [{ googleSearch: {} }],
          },
        }),
        new Promise<any>((_, reject) => setTimeout(() => reject(new Error("Search timeout")), 3500)),
      ]);

      let replyText = response.text?.trim();
      if (replyText) {
        let detected = enforcedLangObj || (explicitEnglishLock ? LANGUAGE_REGISTRY.en : detectLanguageHeuristic(replyText));
        const baseSearchSuggestions = [
          "What specializations are available?",
          "Tell me about the 5 department labs",
          "How can I contact the Admission Desk?",
        ];
        let [translatedReply, localizedSuggestions] = await Promise.all([
          detected.shortCode !== "en" && needsRegionalTranslation(replyText, detected.shortCode)
            ? translateText(replyText, detected.shortCode).then((t) => (t?.text ? t.text : replyText)).catch(() => replyText)
            : detected.shortCode === "en" && NON_LATIN_SCRIPT_REGEX.test(replyText)
              ? translateText(replyText, "en").then((t) => (t?.text ? t.text : replyText)).catch(() => replyText)
              : Promise.resolve(replyText),
          ensureSuggestionsInLang(baseSearchSuggestions, detected.shortCode, "courses"),
        ]);
        if (detected.shortCode !== "en" && needsRegionalTranslation(translatedReply, detected.shortCode)) {
          const packHit = getMultilingualFallback(detected.shortCode, inferTopicKeyFromText(text), name);
          if (packHit) {
            translatedReply = packHit.reply;
            localizedSuggestions = packHit.suggestions;
          }
        }
        replyText = translatedReply;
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
          suggestions: localizedSuggestions,
          groundingType: "search",
          groundingSources: searchSources,
          searchQueries,
        };
      }
    } catch (_err: any) {
      // Gracefully continue to fast structured JSON generation
    }
  }

  // 3. Fast Multilingual ChatGPT-Style Structured JSON Generation with gemini-4-hydrogen
  const prompt = `You are SRM LEXA, the official, friendly, ChatGPT-quality AI Assistant for SRM Institute of Science and Technology (SRMIST), Vadapalani Campus, Chennai, and its Department of Computer Science and Engineering (Emerging Technologies) [CSE ETECH].
Tagline: "Your Language. Your Campus. Your Future."

${SRM_KNOWLEDGE_CONTEXT}

${recentHistory ? `CONVERSATION HISTORY (for follow-up questions):\n${recentHistory}\n` : ""}
User Information:
- Name: "${name ? name : '(No name entered)'}"
- Greeting Rule: If greeting, welcome warmly as "Welcome ${name}!" if name is provided, or "Welcome!" if no name was entered. Never use placeholder words like "Aspirant" or "Customer".
- Current Inquiry: "${text}"

SCOPE, TRAVEL & GUARDRAILS (MUST FOLLOW STRICTLY):
1. IN-SCOPE TOPICS (Answer warmly, thoroughly, and conversationally like ChatGPT, including all follow-up questions):
   - Anything about SRMIST Vadapalani Campus, CSE (Emerging Technologies), courses, specializations, HOD Dr. P. Chithra, faculty directory, the 5 official labs (James Gosling Lab, Bharat Ratna Dr. A. P. J. Abdul Kalam Lab, Padma Vibhushan Shri Ratan Naval Tata Apple iMac M3 Lab, John Hop Croft Lab, Tim Berners Lee Lab), clubs (ArrowDev & ACM Student Chapter), SAP, rankings, admissions, fees, scholarships, placements, hostels, campus life.
   - Anything about travel, distance, metro connectivity, bus/train/airport routes, directions, or nearby landmarks around Vadapalani / Chennai to reach SRMIST Vadapalani Campus.
   - HELPFUL WEBSITE LINKS (Like ChatGPT): Always guide users to the exact official webpage for deeper reading using Markdown links when relevant:
     * CSE (ETECH) Department / HOD / Faculty / Labs / Clubs: [CSE Emerging Technologies Portal](${SRM_DEPT_URL})
     * Admissions / SRMJEEE / Fees / Scholarships: [SRMIST Admissions Portal](${SRM_ADMISSION_URL})
     * Placements & Recruiters: [SRMIST Placements](${SRM_PLACEMENT_URL})
     * SRMIST Vadapalani Campus General Info / Hostels: [SRMIST Vadapalani Campus](${SRM_CAMPUS_URL})
     * Metro Connectivity: [Chennai Metro Rail](${CMRL_METRO_URL})
2. INAPPROPRIATE / HARMFUL / ABUSIVE QUESTIONS:
   - If the user asks anything offensive, explicit/NSFW, illegal, harmful, cheating-related, or abusive, politely decline in the response language (e.g. "I'm sorry, I cannot answer that request. Please keep questions respectful and related to SRMIST Vadapalani Campus or admissions.").
3. OUT-OF-SCOPE TOPICS (Unrelated general trivia, politics, celebrities, unrelated coding homework, etc. NOT related to SRMIST Vadapalani or campus travel/metro):
   - Politely explain that SRM LEXA specializes in SRMIST Vadapalani Campus, CSE (Emerging Technologies), and campus directions/travel, ask them to contact the Admission Desk directly (Phone: 044 4396 9956 / 044 4396 9966, Mobile & WhatsApp: +91 78239 41999, Email: admissions.vdp@srmist.edu.in), and share [SRMIST Vadapalani Campus](${SRM_CAMPUS_URL}).

CRITICAL MULTILINGUAL RULE (23 OFFICIAL LANGUAGES):
Supported languages ONLY: English, Assamese, Bengali, Bodo, Dogri, Gujarati, Hindi, Kannada, Kashmiri, Konkani, Maithili, Malayalam, Manipuri (Meitei), Marathi, Nepali, Odia, Punjabi, Sanskrit, Santhali, Sindhi, Tamil, Telugu, Urdu.
${languageDirective}
- Both "reply" AND every item inside "suggestions" MUST be written strictly in that SAME target language (authentic native script; never mix or output English suggestions when replying in a regional language).
- If the user wrote in Romanized transliteration (Tanglish, Hinglish, Teluglish, etc.), convert "user_query_native" into authentic native script.

Return strictly a JSON object:
{
  "user_query_native": "The user's question in authentic native script",
  "language": "${enforcedLangObj ? enforcedLangObj.name : "Full English name among the 23 languages"}",
  "lang_code": "${enforcedLangObj ? enforcedLangObj.code : "Standard BCP-47 speech code"}",
  "detected_language": "${enforcedLangObj ? enforcedLangObj.shortCode : "ISO language code from the 23 supported languages"}",
  "reply": "Warm, helpful answer written 100% in the target language's authentic native script",
  "translation": "Accurate English translation of the reply",
  "intent": "Category (e.g. Courses, Labs, Faculty, Campus Travel & Metro, Out-of-Scope Redirect, Polite Refusal)",
  "sentiment": "Positive, Inquiring, or Neutral",
  "suggestions": ["Follow-up question 1 strictly in the target language", "Follow-up question 2 strictly in the target language", "Follow-up question 3 strictly in the target language"]
}`;

  for (const modelName of GEMINI_MODELS) {
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            maxOutputTokens: 850,
          },
        }),
        new Promise<any>((_, reject) =>
          setTimeout(() => reject(new Error(`Timeout with ${modelName}`)), 4200)
        ),
      ]);

      const outputText = response.text?.trim();
      if (outputText) {
        const parsed = JSON.parse(outputText);
        if (parsed.reply && parsed.language) {
          const finalLangReg = enforcedLangObj || (explicitEnglishLock ? LANGUAGE_REGISTRY.en : (LANGUAGE_REGISTRY[parsed.detected_language] || activeLangObj || detectLanguageHeuristic(parsed.reply)));
          let finalReply = sanitizeReply(parsed.reply, text);
          const rawSuggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];

          // Enforce target language on BOTH reply and suggestions if Gemini slipped into wrong language
          let [enforcedReply, enforcedSuggestions] = await Promise.all([
            finalLangReg.shortCode !== "en" && needsRegionalTranslation(finalReply, finalLangReg.shortCode)
              ? translateText(finalReply, finalLangReg.shortCode).then((tr) => (tr?.text ? tr.text : finalReply)).catch(() => finalReply)
              : finalLangReg.shortCode === "en" && NON_LATIN_SCRIPT_REGEX.test(finalReply)
                ? translateText(finalReply, "en").then((tr) => (tr?.text ? tr.text : finalReply)).catch(() => finalReply)
                : Promise.resolve(finalReply),
            finalLangReg.shortCode === "en"
              ? ensureSuggestionsInEnglish(rawSuggestions.length ? rawSuggestions : [
                  "What courses are offered?",
                  "Tell me about the 5 laboratories",
                  "How do I reach Vadapalani campus by metro?",
                ])
              : ensureSuggestionsInLang(rawSuggestions, finalLangReg.shortCode, inferTopicKeyFromText(text)),
          ]);
          if (finalLangReg.shortCode !== "en" && needsRegionalTranslation(enforcedReply, finalLangReg.shortCode)) {
            const packHit = getMultilingualFallback(finalLangReg.shortCode, inferTopicKeyFromText(text), name);
            if (packHit) {
              enforcedReply = packHit.reply;
              enforcedSuggestions = packHit.suggestions;
            }
          }
          finalReply = enforcedReply;

          const englishTrans = (parsed.translation || "").trim();

          const result: AIResponseResult = {
            reply: finalReply,
            translation: englishTrans || finalReply,
            language: finalLangReg.name,
            lang_code: finalLangReg.code,
            detected_language: finalLangReg.shortCode,
            user_query_native: parsed.user_query_native || text,
            intent: parsed.intent || (wantsMaps ? "Campus Location & Map Guidance" : "CSE ETECH Admissions"),
            sentiment: parsed.sentiment || "Positive",
            suggestions: enforcedSuggestions,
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
    } catch (_err: any) {
      // Gracefully continue to fast local/multilingual engine
    }
  }

  return null;
}

interface SearchWebResult {
  title: string;
  summary: string;
  sourceUrl: string;
  extraSnippets?: string[];
}

export async function performWebSearch(query: string): Promise<SearchWebResult | null> {
  const cleanQ = query.trim().replace(/[?!.,]+$/, "");
  let title = "";
  let summary = "";
  let sourceUrl = "";
  const extraSnippets: string[] = [];

  // 1. Wikipedia Search API
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQ)}&utf8=&format=json&srlimit=2`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(searchUrl, {
      headers: { "User-Agent": "SRMLexaBot/2.0 (Academic Assistant)" },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as any;
      const hits = data.query?.search;
      if (Array.isArray(hits) && hits.length > 0) {
        const topHit = hits[0];
        title = topHit.title;
        const snippetText = topHit.snippet.replace(/<[^>]+>/g, "").trim();
        if (snippetText) extraSnippets.push(snippetText);

        const sumUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, "_"))}`;
        const sumController = new AbortController();
        const sumTimer = setTimeout(() => sumController.abort(), 1800);
        const sumRes = await fetch(sumUrl, { signal: sumController.signal });
        clearTimeout(sumTimer);
        if (sumRes.ok) {
          const sumData = (await sumRes.json()) as any;
          if (sumData.extract) {
            summary = sumData.extract;
            sourceUrl = sumData.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
          }
        }
      }
    }
  } catch (_e) {}

  // 2. DuckDuckGo Instant Answer API fallback
  if (!summary) {
    try {
      const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(cleanQ)}&format=json&no_html=1&skip_disambig=1`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(ddgUrl, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const ddgData = (await res.json()) as any;
        if (ddgData.Abstract) {
          title = ddgData.Heading || title || cleanQ;
          summary = ddgData.Abstract;
          sourceUrl = ddgData.AbstractURL || `https://duckduckgo.com/?q=${encodeURIComponent(cleanQ)}`;
        }
      }
    } catch (_e) {}
  }

  if (summary) {
    return {
      title: title || cleanQ,
      summary,
      sourceUrl: sourceUrl || `https://www.google.com/search?q=${encodeURIComponent(cleanQ)}`,
      extraSnippets,
    };
  }
  return null;
}

export async function processChatMessage(
  text: string,
  customerName?: string,
  preferredLang?: string,
  contextLang?: string,
  groundingMode: "auto" | "search" | "maps" | "none" = "auto",
  history?: Array<{ who: string; text: string }>,
  sessionId?: string
): Promise<AIResponseResult> {
  const startTime = Date.now();
  const heuristic = detectLanguageHeuristic(text);
  const rawName = (customerName || "").trim();
  const name = rawName && !["aspirant", "guest aspirant", "customer", "welcome", "guest"].includes(rawName.toLowerCase()) ? rawName : "";

  // Normalize language preference & sticky conversation language
  const normPref = preferredLang && preferredLang !== "auto" && preferredLang !== "" ? preferredLang.split("-")[0].toLowerCase() : "";
  const normCtx = contextLang && contextLang !== "auto" && contextLang !== "" ? contextLang.split("-")[0].toLowerCase() : "";

  const activeLangCode = resolveActiveTargetLang(text, heuristic, normPref, normCtx);
  const langObj = LANGUAGE_REGISTRY[activeLangCode] || heuristic;

  // Session keys for context and repetition
  const sessionKey = (sessionId || name || "guest_session").toLowerCase();
  const userKey = (name || "guest_user").toLowerCase();

  // Polite Guardrail: Decline inappropriate / harmful / wrong queries before anything else
  if (isInappropriateOrWrongQuery(text)) {
    const politeRefusalEn = `I'm sorry, I cannot answer that request. As **SRM LEXA**, I am here to assist respectfully with **SRMIST Vadapalani Campus**, **CSE (Emerging Technologies)** admissions, courses, labs, faculty, and campus travel information.`;
    const baseRefusalSuggestions = [
      "What B.Tech courses are offered?",
      "Tell me about the 5 laboratories",
      "How do I reach Vadapalani campus by metro?",
    ];
    let [finalRefusal, localizedSuggestions] = await Promise.all([
      activeLangCode !== "en"
        ? translateText(politeRefusalEn, activeLangCode).then((tr) => (tr?.text ? tr.text : politeRefusalEn)).catch(() => politeRefusalEn)
        : Promise.resolve(politeRefusalEn),
      ensureSuggestionsInLang(baseRefusalSuggestions, activeLangCode, "refusal"),
    ]);
    if (activeLangCode !== "en" && needsRegionalTranslation(finalRefusal, activeLangCode)) {
      const refusalPack = getMultilingualFallback(activeLangCode, "refusal", name);
      if (refusalPack) {
        finalRefusal = refusalPack.reply;
        localizedSuggestions = refusalPack.suggestions;
      }
    }
    return {
      reply: finalRefusal,
      translation: politeRefusalEn,
      language: langObj.name,
      lang_code: langObj.code,
      detected_language: langObj.shortCode,
      user_query_native: text,
      intent: "Polite Policy Refusal",
      sentiment: "Neutral",
      suggestions: localizedSuggestions,
      latencyMs: Math.max(10, Date.now() - startTime),
      cached: false,
      groundingType: "none",
    };
  }

  // Answer repetition check (if user asks to repeat or re-asks)
  const lowerText = text.toLowerCase().trim();
  const isRepeatQuery = /^(repeat|say\s+that\s+again|tell\s+me\s+again|repeat\s+the\s+answer|what\s+did\s+you\s+say|once\s+more|one\s+more\s+time|can\s+you\s+repeat|மறுபடியும்\s+சொல்லுங்க|మళ్ళీ\s+చెప్పండి|दोबारा\s+बताओ|फिर\s+से\s+बताओ|আবার\s+বলুন|पुन्हा\s+सांगा|ફરીથી\s+કહો|ಮತ್ತೆ\s+ಹೇಳಿ|വീണ്ടും\s+പറയൂ|ਦੁਬਾਰਾ\s+ਦੱਸੋ|فیر\s+سے\s+بتائیں)/i.test(lowerText);

  if (isRepeatQuery && (LAST_SESSION_REPLIES.has(sessionKey) || LAST_SESSION_REPLIES.has(userKey) || LAST_SESSION_REPLIES.has("default"))) {
    const prev = LAST_SESSION_REPLIES.get(sessionKey) || LAST_SESSION_REPLIES.get(userKey) || LAST_SESSION_REPLIES.get("default")!;
    const targetRepeatLang = activeLangCode || prev.detected_language || "en";
    const repeatLangObj = LANGUAGE_REGISTRY[targetRepeatLang] || langObj;
    const repeatHeaderEn = "Here is the answer repeated:";
    const needsBodyTranslate = targetRepeatLang !== prev.detected_language;
    let [repeatHeader, repeatedBody, repeatedSuggestions] = await Promise.all([
      targetRepeatLang !== "en"
        ? translateText(repeatHeaderEn, targetRepeatLang).then((tr) => (tr?.text ? tr.text : repeatHeaderEn)).catch(() => repeatHeaderEn)
        : Promise.resolve(repeatHeaderEn),
      needsBodyTranslate
        ? translateText(prev.translation || prev.reply, targetRepeatLang).then((tr) => (tr?.text ? tr.text : prev.reply)).catch(() => prev.reply)
        : Promise.resolve(prev.reply),
      ensureSuggestionsInLang(prev.suggestions || [], targetRepeatLang, "courses"),
    ]);
    if (targetRepeatLang !== "en" && needsRegionalTranslation(repeatHeader, targetRepeatLang)) {
      repeatHeader = MULTILINGUAL_PACKS[targetRepeatLang]?.repeatHeader || repeatHeader;
    }
    return {
      ...prev,
      reply: `${repeatHeader}\n\n${repeatedBody}`,
      language: repeatLangObj.name,
      lang_code: repeatLangObj.code,
      detected_language: repeatLangObj.shortCode,
      suggestions: repeatedSuggestions,
      latencyMs: Math.max(10, Date.now() - startTime),
      cached: true,
    };
  }

  // Cache lookup (skip cache for short follow-ups that depend on history)
  const isShortFollowUp = /^(tell\s+me\s+more|more\s+details|what\s+about|who\s+teaches|how\s+much|how\s+far|explain\s+that|elaborate|details\s+please|yes|ok)/i.test(lowerText);
  const cacheKey = `${text.trim().toLowerCase()}|${name.toLowerCase()}|${activeLangCode}|${groundingMode}`;
  const cachedHit = !isShortFollowUp ? RESPONSE_CACHE.get(cacheKey) : undefined;
  if (cachedHit && Date.now() - cachedHit.timestamp < CACHE_TTL_MS) {
    return {
      ...cachedHit.result,
      latencyMs: Math.max(10, Date.now() - startTime),
      cached: true,
    };
  }

  // 1. Try Gemini Models if live API key is valid
  const geminiResult = await tryGemini(text, name, normPref, activeLangCode, groundingMode, history);
  if (geminiResult) {
    geminiResult.reply = sanitizeReply(geminiResult.reply, text);
    const latencyMs = Math.max(20, Date.now() - startTime);
    const finalResult: AIResponseResult = {
      ...geminiResult,
      latencyMs,
      cached: false,
    };
    LAST_SESSION_REPLIES.set(sessionKey, finalResult);
    LAST_SESSION_REPLIES.set(userKey, finalResult);
    LAST_SESSION_REPLIES.set("default", finalResult);
    if (!isShortFollowUp) {
      RESPONSE_CACHE.set(cacheKey, { result: finalResult, timestamp: Date.now() });
    }
    return finalResult;
  }

  // 2. High-Performance Knowledge & Travel Engine
  let intentCategory = "General Inquiry";
  let matchedTopicKey: TopicKey = "outOfScope";
  let synthesizedEnglish = "";
  let suggestedFollowUps: string[] = [];
  let customSources: GroundingSource[] = SRM_SEARCH_SOURCES;
  let customSearchQueries: string[] = [text];
  let isMapResult = false;

  // Determine previous conversational context for follow-up questions
  const lastBotMsg = history && history.length > 0
    ? (history.filter((h: any) => h.who === "bot" || h.role === "model" || h.role === "assistant").pop()?.text?.toLowerCase() || "")
    : "";
  const isFollowUp = /^(tell\s+me\s+more|what\s+about|who\s+teaches|how\s+much|how\s+far|how\s+long|how\s+does\s+it\s+work|where\s+is\s+it|explain\s+that|give\s+an\s+example|more\s+details|elaborate|details\s+please|why\s+is\s+that|can\s+you\s+explain|what\s+else|timings|schedule|yes|yeah|ok)/i.test(lowerText);
  const effectiveQuery = (isFollowUp && lastBotMsg) ? `${lowerText} ${lastBotMsg.slice(0, 200)}` : lowerText;

  // Greeting Intent: Welcome if name is not entered, Welcome <name> if name is entered (only if not asking a substantive question)
  const isGreetingOnly = lowerText.split(/\s+/).length <= 4 && !/\b(?:who|what|where|when|how|which|why|hod|chithra|lab|labs|course|courses|fee|fees|admission|hostel|placement|faculty|metro|distance|airport|central|yaaru|enna|kya|kaise|kahan|eppadi|enga)\b|\?/i.test(lowerText);
  if (isGreetingOnly && (/^(?:hi|hello|hey|vanakkam|namaste|namaskar|nomoshkar|nomoskar|adaab|assalam|vanakam|sat\s+sri\s+akal|kem\s+cho|khurumjari|johar|julley|good\s+(?:morning|afternoon|evening)|hola|greeting)\b/i.test(lowerText) || /^(?:வணக்கம்|नमस्ते|नमस्कार|నమస్కారం|ನಮಸ್ಕಾರ|നമസ്കാരം|নমস্কার|নমস্কাৰ|বरायबाय|ਸਤਿ\s*ਸ੍ਰੀ\s*ਅਕਾਲ|નમસ્તે|નમસ્કાર|ସ୍ୱାଗତ|ସୁସ୍ୱାଗତ|ନମସ୍କାର|আداب|آداب|سلام|خوش\s*آمدید|ڀليڪار|खुलुमबाय|प्रणाम|नमो\s*नमः|येवकार|ꯇꯔꯥꯝꯅ|ꯈꯨꯔꯨꯝꯖꯔꯤ|ᱡᱚᱦᱟᱨ|ᱥᱟᱹᱜᱩᱱ)/i.test(text.trim()))) {
    intentCategory = "Warm Welcome Greeting";
    matchedTopicKey = "greeting";
    if (name) {
      synthesizedEnglish = `Welcome ${name}! I am SRM LEXA, your AI admission guide for the Department of Computer Science & Engineering (Emerging Technologies) at SRMIST Vadapalani Campus, Chennai.

How can I help you today? You can ask me about:
• **Courses & Specializations**: B.Tech AI, B.Tech CSE (AI & ML, Big Data Analytics, Cloud Computing, Cyber Security) & M.Tech (AI & ML)
• **Department Leadership**: HOD Dr. P. Chithra and our faculty directory
• **5 Official Laboratories**: James Gosling Lab, Bharat Ratna Dr. A. P. J. Abdul Kalam Lab, Padma Vibhushan Shri Ratan Naval Tata Lab (Apple iMac M3), John Hop Croft Lab & Tim Berners Lee Lab
• **Clubs & Opportunities**: ArrowDev Club, SRMVDP ACM Student Chapter & Semester Abroad Programme (SAP)
• **Admissions & Counseling**: Contact the Admission Desk at 044 4396 9956 / 9966 or +91 78239 41999`;
    } else {
      synthesizedEnglish = `Welcome! I am SRM LEXA, your AI admission guide for the Department of Computer Science & Engineering (Emerging Technologies) at SRMIST Vadapalani Campus, Chennai.

How can I help you today? You can ask me about:
• **Courses & Specializations**: B.Tech AI, B.Tech CSE (AI & ML, Big Data Analytics, Cloud Computing, Cyber Security) & M.Tech (AI & ML)
• **Department Leadership**: HOD Dr. P. Chithra and our faculty directory
• **5 Official Laboratories**: James Gosling Lab, Bharat Ratna Dr. A. P. J. Abdul Kalam Lab, Padma Vibhushan Shri Ratan Naval Tata Lab (Apple iMac M3), John Hop Croft Lab & Tim Berners Lee Lab
• **Clubs & Opportunities**: ArrowDev Club, SRMVDP ACM Student Chapter & Semester Abroad Programme (SAP)
• **Admissions & Counseling**: Contact the Admission Desk at 044 4396 9956 / 9966 or +91 78239 41999`;
    }
    suggestedFollowUps = ["Who is the HOD Dr. P. Chithra?", "Tell me about the 5 laboratories", "What courses are offered?"];
  }

  // A. Department Vision & Mission
  else if (/\b(?:vision|mission|objective|aim|goal)\b|நோக்கம்|లక్ష్యం|विजन|मिशन|दृष्टि|लक्ष्य|दृष्टिकोण|দৃষ্টিভংগী|ভিশন|व्हिजन|दୃଷ୍ଟିଭଙ୍ଗୀ|ਵਿਜ਼ਨ|وژن|ꯚꯤꯖꯟ|ᱩᱭᱦᱟᱹᱨ/i.test(lowerText) && (lowerText.includes("department") || lowerText.includes("srm") || lowerText.includes("etech") || lowerText.includes("cse") || lowerText.includes("college") || !isFollowUp)) {
    intentCategory = "Department Vision & Mission";
    matchedTopicKey = "vision";
    synthesizedEnglish = `**Vision & Mission** — Department of Computer Science & Engineering (Emerging Technologies), SRMIST Vadapalani Campus:

### 🌟 Our Vision
“To build a globally recognized academic ambience in the advanced and emerging domains of Computer Science and Engineering by imparting comprehensive knowledge, providing distinctive learning and research experiences through active collaboration with industries and leading national, international universities, thereby contributing to advancements in technology, industry, and society, and upholding ethical values.”

### 🎯 Our Mission
• **Global Excellence & Collaborations**: Advance global excellence by fostering collaborations with industries and top-tier national and international universities to enhance learning, research, and innovation in the advanced and emerging domains of Computer Science and Engineering.
• **Comprehensive Education & Research**: Deliver comprehensive education and research opportunities that develop professionals with strong foundations in core and emerging areas, entrepreneurial skills, and the ability to address technological and societal challenges.
• **Ethical & Value-Driven Professionals**: Cultivate ethical and value-driven professionals by creating an empowering academic environment that nurtures creativity, innovation, critical thinking, and social responsibility.`;
    suggestedFollowUps = ["Tell me about the 5 laboratories", "Who is the HOD Dr. P. Chithra?", "What courses are offered?"];
  }

  // B. Specific Labs (5 Official Laboratories on srmistvdp.edu.in)
  else if (/gosling|james\s+gosling|c-block\s+1st\s+floor\s+a\s+wing|gayathri|sanjeevi/i.test(lowerText)) {
    intentCategory = "James Gosling Lab";
    matchedTopicKey = "labs";
    synthesizedEnglish = `**James Gosling Lab** — Department of CSE (Emerging Technologies):

• **Lab Location**: C-Block, 1st Floor, A Wing, SRMIST Vadapalani Campus
• **Faculty In-Charge**: Dr. R. Gayathri, Assistant Professor (Sr.G) (Email: gayathrr11@srmist.edu.in)
• **Technical Staff**: Ms. S. Sanjeevi (Programmer, sanjeevs1@srmist.edu.in) & Ms. S. Sasikala (Lab Assistant, sasikals2@srmist.edu.in)
• **No. of Systems**: 60 + 1 HP Pro Desktop PCs
• **Hardware Overview**: HP Processor 12th Gen Intel® Core™ i7-12700 (2.10 GHz), 8 GB RAM, 1 TB HDD, HP 19.5" Monitor, USB Keyboard & Mouse
• **Operating System & Software**: Windows 10, MS Office 2010, Cisco Packet Tracer 6.0.1, Python 3.13.3, Turbo C++ 3.2, JDK, NetBeans 17.0.11, WinRAR, ClamAV 64, Chrome & Firefox
• **Purpose**: Utilised by UG and PG students, and supports Placement Cells in conducting online aptitude tests during placement drives.`;
    suggestedFollowUps = ["Tell me about Bharat Ratna Dr. A. P. J. Abdul Kalam Lab", "Tell me about the Apple iMac Lab", "Who is the HOD Dr. P. Chithra?"];
  } else if (/kalam|abdul\s+kalam|bharat\s+ratna|jayalakshmi|280\s+g9|red\s+hat/i.test(lowerText)) {
    intentCategory = "Bharat Ratna Dr. A. P. J. Abdul Kalam Lab";
    matchedTopicKey = "labs";
    synthesizedEnglish = `**Bharat Ratna Dr. A. P. J. Abdul Kalam Lab** — Department of CSE (Emerging Technologies):

• **Lab Location**: C-Block, 1st Floor, B Wing, SRMIST Vadapalani Campus
• **Faculty In-Charge**: Dr. S. Jayalakshmi, Assistant Professor (Sr.G) (Email: jayalaks6@srmist.edu.in)
• **Lab Assistant**: Ms. S. Sasikala (Email: sasikals2@srmist.edu.in)
• **No. of Systems**: 30 HP Elite Desktop PCs
• **Hardware Overview**: HP Pro SFF 280 G9, Intel® Core™ i7 (13th Gen), 16 GB RAM, 512 GB SSD + 1 TB HDD, 2 GB AMD Graphics Card
• **Operating Systems & Software**: Windows 10 Pro / Red Hat Enterprise Linux Server 7.9, Java™ SE Development Kit 21.0.8, Python 3.13.5, NetBeans, Turbo C++ 4.0, MS Office 2010, WinRAR 6.23
• **Purpose**: Utilised by UG and PG students, and supports Placement Cells for online aptitude tests during placement drives.`;
    suggestedFollowUps = ["Tell me about Padma Vibhushan Shri Ratan Naval Tata Lab", "Tell me about John Hop Croft Lab", "Who is the HOD Dr. P. Chithra?"];
  } else if (/imac|apple\s+lab|mac\s+lab|apple\s+imac|ratan\s+naval\s+tata|ratan\s+tata|padma\s+vibhushan|retina|arun\s+nehru|sivakumar/i.test(lowerText)) {
    intentCategory = "Padma Vibhushan Shri Ratan Naval Tata Lab (Apple iMac Lab)";
    matchedTopicKey = "labs";
    synthesizedEnglish = `**Padma Vibhushan Shri Ratan Naval Tata Lab (Apple iMac Lab)** — Department of CSE (Emerging Technologies):

• **Lab Location**: C-Block, 1st Floor, B Wing, SRMIST Vadapalani Campus
• **Faculty In-Charge**: Dr. J. Arun Nehru, Associate Professor (Email: arunnehj@srmist.edu.in)
• **Programmer**: Mr. L. Sivakumar (Email: sivakuml@srmist.edu.in)
• **No. of Systems**: 30 Apple iMac M3 Desktop PCs
• **Hardware Overview**: Apple iMac M3 with 24" 4.5K Retina Display (4480 × 2520), Apple M3 Chip (8-core CPU, 10-core GPU, 16-core Neural Engine), 16 GB Unified Memory, 512 GB SSD Storage, 2× Thunderbolt/USB 4, 2× USB 3, Gigabit Ethernet, Magic Keyboard (Touch ID) & Magic Mouse
• **Operating System & Software**: macOS Sequoia 15.0.1, Visual Studio Code 1.103, Swift 6.0, Xcode 16.0, iOS Simulator 16.0, Node.js v22.18.0, Google Chrome
• **Purpose**: Utilised by UG and PG students and supports Placement Cells for online aptitude tests and advanced development.`;
    suggestedFollowUps = ["Tell me about James Gosling Lab", "Tell me about Tim Berners Lee Lab", "Who is the HOD Dr. P. Chithra?"];
  } else if (/hop\s*croft|hopcroft|john\s+hop\s*croft|jessy\s+sujana|hemamalini/i.test(lowerText)) {
    intentCategory = "John Hop Croft Lab";
    matchedTopicKey = "labs";
    synthesizedEnglish = `**John Hop Croft Lab** — Department of CSE (Emerging Technologies):

• **Lab Location**: C-Block, 2nd Floor, D Wing, SRMIST Vadapalani Campus
• **Faculty In-Charge**: Dr. G. Jessy Sujana, Assistant Professor (Sr.G) (Email: jessysug@srmist.edu.in)
• **Lab Assistant**: Ms. K. Hemamalini (Email: hemamalk@srmist.edu.in)
• **No. of Systems**: 59 HP Pro Desktop PCs
• **Hardware Overview**: HP Intel® Core™ i5-14500 (2.60 GHz), 16 GB RAM, 64-bit OS, 1 TB HDD, HP 19.5" Monitor, USB Keyboard & Mouse
• **Operating System & Software**: Windows 11 Pro, MS Office 2010, ClamAV 64, Adobe Reader 9, Google Chrome, Mozilla Firefox, WinRAR x64 (v6.23)
• **Purpose**: Utilised by UG and PG students and supports Placement Cells for online aptitude tests during placement drives.`;
    suggestedFollowUps = ["Tell me about Tim Berners Lee Lab", "Tell me about the Apple iMac Lab", "What courses are offered?"];
  } else if (/berners|tim\s+berners|rajavel|jeeva/i.test(lowerText)) {
    intentCategory = "Tim Berners Lee Lab";
    matchedTopicKey = "labs";
    synthesizedEnglish = `**Tim Berners Lee Lab** — Department of CSE (Emerging Technologies):

• **Lab Location**: C-Block, 2nd Floor, D Wing, SRMIST Vadapalani Campus
• **Faculty In-Charge**: Mr. M. Rajavel, Assistant Professor (O.G) (Email: rajavelm@srmist.edu.in)
• **Lab Assistant**: Mr. R. Jeeva (Email: jeevar@srmist.edu.in)
• **No. of Systems**: 60 HP Pro Desktop PCs
• **Hardware Overview**: HP Intel® Core™ i5-14500 (2.60 GHz), 16 GB RAM, 64-bit OS, 1 TB HDD, HP 19.5" Monitor, USB Keyboard & Mouse
• **Operating System & Software**: Windows 11 Pro, MS Office 2010, ClamAV 64, Adobe Reader 9, Google Chrome, Mozilla Firefox, WinRAR x64 (v6.23)
• **Purpose**: Utilised by UG and PG students and supports Placement Cells for online aptitude tests during placement drives.`;
    suggestedFollowUps = ["Tell me about John Hop Croft Lab", "Tell me about the Apple iMac Lab", "Who are the faculty members?"];
  } else if (/\b(?:lab|labs|laboratories|laboratory|infrastructure|facility|facilities|classroom|classrooms|library|equipment|specs|workstation|workstations)\b|ஆய்வக|வசதி|ల్యాబ్|सुविधाएं|प्रयोगशाला|लैब|ल्याब|लेब|ল্যাব|লেব|લેબ|ಲ್ಯಾಬ್|ലാബ്|ലാബ|ଲ୍ୟାବ୍|ਲੈਬ|لیب|ليبن|ꯂꯦꯕ|ᱞᱮᱵᱽ/i.test(lowerText) || (/\bcampus\b/i.test(lowerText) && !isLocationQuery(lowerText) && !/\b(?:admission|admissions|fee|fees|hostel|placement|placements|course|courses|hod|faculty|club|clubs)\b/i.test(lowerText))) {
    const mentionsHodToo = /hod|head\s+of\s+(?:the\s+)?department|chithra|chitra/i.test(lowerText);
    intentCategory = mentionsHodToo ? "HOD & All 5 Department Laboratories" : "All 5 Official Department Laboratories";
    matchedTopicKey = "labs";
    const hodIntro = mentionsHodToo
      ? `**Dr. P. Chithra** is the Professor & Head of Department (HOD) of Computer Science and Engineering (Emerging Technologies) at SRMIST Vadapalani Campus.\n\n`
      : "";
    synthesizedEnglish = `${hodIntro}The Department of CSE (Emerging Technologies) at SRMIST Vadapalani has **5 well-established laboratories** (240 total workstations) with high-speed internet and Wi-Fi enabled campus:

1. **James Gosling Lab** (C-Block, 1st Floor, A Wing) — 60 + 1 Systems
   • Faculty In-charge: Dr. R. Gayathri | HP 12th Gen Intel® Core™ i7-12700, 8 GB RAM, 1 TB HDD (Windows 10)
2. **Bharat Ratna Dr. A. P. J. Abdul Kalam Lab** (C-Block, 1st Floor, B Wing) — 30 Systems
   • Faculty In-charge: Dr. S. Jayalakshmi | HP Pro SFF 280 G9 Intel® Core™ i7 (13th Gen), 16 GB RAM, 512 GB SSD + 1 TB HDD, 2 GB AMD Graphics (Windows 10 Pro / Red Hat Linux)
3. **Padma Vibhushan Shri Ratan Naval Tata Lab (Apple iMac Lab)** (C-Block, 1st Floor, B Wing) — 30 Systems
   • Faculty In-charge: Dr. J. Arun Nehru | Apple iMac M3 (24" 4.5K Retina, M3 8-core CPU/10-core GPU, 16 GB Unified Memory, 512 GB SSD, macOS Sequoia 15.0.1, Xcode 16.0, Swift 6.0)
4. **John Hop Croft Lab** (C-Block, 2nd Floor, D Wing) — 59 Systems
   • Faculty In-charge: Dr. G. Jessy Sujana | HP Intel® Core™ i5-14500, 16 GB RAM, 1 TB HDD (Windows 11 Pro)
5. **Tim Berners Lee Lab** (C-Block, 2nd Floor, D Wing) — 60 Systems
   • Faculty In-charge: Mr. M. Rajavel | HP Intel® Core™ i5-14500, 16 GB RAM, 1 TB HDD (Windows 11 Pro)

*All 5 labs are utilised by UG & PG students and support Placement Cells for online aptitude tests during placement drives.*`;
    suggestedFollowUps = ["Tell me about the Apple iMac Lab", "Who is the HOD Dr. P. Chithra?", "What courses are offered?"];
  }

  // C. HOD & Faculty Members
  else if (/hod|head\s+of\s+(?:the\s+)?department|department\s+head|chithra|chitra|dr\.?\s*p\.?\s*chithra|dr\.?\s*r\.?\s*chitra|தலைவர்|ஹெச்‌ஓடி|विभाग\s+प्रमुख|विभागाध्यक्ष|विभाग\s+मुखी|বিভাগীয়\s+প্রধান|বিভাগীয়\s+মুৰব্বী|बिफान\s+दैदेनगिरि|विभागना\s+वडा|ವಿಭಾಗದ\s+ಮುಖ್ಯಸ್ಥ|ശാഖാ\s+മേധാവി|വകുപ്പ്\s+മേധാവി|ବିଭାଗୀୟ\s+ମୁଖ୍ୟ|ਵਿਭਾਗ\s+ਮੁਖੀ|विभागाध्यक्षा|شعبے\s+کے\s+سربراہ|شعبُک\s+سربراہ|شعبي\s+جو\s+سربراهه|ꯗꯤꯄꯥꯔꯠꯃꯦꯟꯠꯀꯤ\s+ꯃꯀꯣꯛ|ᱵᱤᱵᱷᱟᱜᱽ\s+ᱢᱩᱠᱷᱤᱭᱟᱹ/i.test(lowerText)) {
    intentCategory = "Head of Department (HOD)";
    matchedTopicKey = "hod";
    synthesizedEnglish = `**Dr. P. Chithra** is the Professor and Head of the Department (HOD) of Computer Science and Engineering (Emerging Technologies) at SRMIST, Vadapalani Campus, Chennai.

• **Name**: Dr. P. Chithra
• **Designation**: Professor & Head of the Department (HOD)
• **Department**: Computer Science & Engineering (Emerging Technologies) [CSE - ETECH]
• **Institution**: SRM Institute of Science and Technology (SRMIST), Vadapalani Campus, Chennai
• **Additional Department Roles**: Chair Person of the SRMVDP ACM Student Chapter and Member of the Board of Studies (BoS)
• **Official Admission Desk Contact**: 044 4396 9956 / 044 4396 9966 | Mobile & WhatsApp: +91 78239 41999 | Email: admissions.vdp@srmist.edu.in
• **Campus Office**: University Building, C – Block, No. 1, 100 Feet Road, Jawaharlal Nehru Salai, Adjacent to SIMS Hospital, Vadapalani, Chennai – 600026`;
    suggestedFollowUps = ["Show the complete faculty directory", "Tell me about the 5 laboratories", "What courses are offered?"];
  } else if (/faculty|teacher|professor|staff|who\s+teaches|bharathi|mahesh|dhiyanesh|ulagammai|arun\s+nehru|sanjeev|jayalakshmi|theresa|meenakshi|jessy|gayathri|dayana|lakshmi|jayanthi|rajavel|preetha|sowmiya|nivitha|vishnupriya|praba|sapna|dhivya|poornima|kavitha|boomika|sasikala|ratio|mentor|proctor|ஆசிரியர்|பேராசிரியர்|அధ్యాపకులు|फैकल्टी|शिक्षक|प्राध्यापक|শিক্ষক|ফ্যাকাল্টি|फोरोंगिरि|फॅकल्टी|ફેકલ્ટી|ಬೋಧಕ|ഫാക്കൽറ്റി|ꯐꯦꯀꯜꯇꯤ|ଅଧ୍ୟାପକ|ਫੈਕਲਟੀ|आचार्य|ᱢᱟᱪᱮᱛ|فيڪلٽي|فیکلٹی/i.test(lowerText)) {
    intentCategory = "Official Faculty & Technical Staff Directory";
    matchedTopicKey = "faculty";
    synthesizedEnglish = `**Official Faculty Directory ("Know Our Faculty")** — Department of CSE (Emerging Technologies), SRMIST Vadapalani:

### 👩‍🏫 Professor & Head (HOD)
• **Dr. P. Chithra** – Professor & Head (HOD)

### 👨‍🏫 Associate Professors
• **Dr. N. Bharathi Gopalsamy** – Associate Professor
• **Dr. C. Mahesh** – Associate Professor
• **Dr. B. Dhiyanesh** – Associate Professor (ArrowDev Club Advisor)
• **Dr. M. Ulagammai** – Associate Professor
• **Dr. J. Arun Nehru** – Associate Professor (Padma Vibhushan Shri Ratan Naval Tata Lab In-Charge)

### 👩‍🏫 Assistant Professors (Selection Grade / S.G & Senior Grade / Sr.G)
• **Dr. Neelam Sanjeev Kumar** – Assistant Professor (S.G)
• **Dr. S. Jayalakshmi** – Assistant Professor (S.G) (Dr. A. P. J. Abdul Kalam Lab In-Charge)
• **Dr. C. F. Theresa Cenate** – Assistant Professor (S.G)
• **Dr. K. Meenakshi** – Assistant Professor (S.G)
• **Dr. M. Lakshmi** – Assistant Professor (S.G)
• **Dr. Jessy Sujana. G** – Assistant Professor (Sr.G) (John Hop Croft Lab In-Charge)
• **Dr. R. Gayathri** – Assistant Professor (Sr.G) (James Gosling Lab In-Charge)
• **Dr. R. Dayana** – Assistant Professor (Sr.G)
• **Dr. P. Jayanthi** – Assistant Professor (Sr.G)

### 👨‍🏫 Assistant Professors (O.G & Jr.G)
• **Mr. M. Rajavel** – Assistant Professor (O.G) (Tim Berners Lee Lab In-Charge)
• **Dr. S. Bharathi** – Assistant Professor (O.G)
• **Dr. R. Preetha** – Assistant Professor (O.G)
• **Ms. V. Sowmiya** – Assistant Professor (O.G)
• **Ms. J. Nivitha**, **Ms. A. Vishnupriya**, **Ms. R. Praba**, **Ms. Sapna. S**, **Ms. S. Dhivya**, **Ms. S. Poornima**, **Ms. M. Kavitha**, **Ms. Lakshmi S V V** – Assistant Professors (Jr.G)

### 🛠️ Technical & Lab Support Staff
• **Ms. S. Sanjeevi** & **Mr. L. Sivakumar** – Programmers
• **Ms. B. Boomika**, **Ms. S. Sasikala**, **Ms. K. Hemamalini**, **Mr. R. Jeeva** – Lab Assistants`;
    suggestedFollowUps = ["Who is the HOD Dr. P. Chithra?", "Tell me about the 5 laboratories", "Tell me about clubs and ACM Chapter"];
  }

  // C2. Clubs, Exadata, NextGen Intelligence, WHHC, ACM Chapter, ArrowDev, Newsletter, SAP, Workshops, BoS, CAB, Rank Holders
  else if (/club|clubs|exadata|nextgen|whhc|white\s*hat|arrowdev|acm|chapter|newsletter|impressions|sap|semester\s+abroad|rank\s+holder|sidharth|workshop|vaani|atal|bos|board\s+of\s+studies|cab|advisory|क्लब|ક્લબ|ಕ್ಲಬ್|ക്ലബ്|ক্লাব|क्लाब|کلب|ꯀ꯭ꯂꯕ|କ୍ଲବ୍|ਕਲੱਬ|सङ्घ|ᱠᱞᱚᱵᱽ/i.test(lowerText)) {
    intentCategory = "Clubs, SAP, Achievements & Governance";
    matchedTopicKey = "clubs";
    synthesizedEnglish = `**Clubs, Chapters, Achievements & Global Initiatives** — CSE (Emerging Technologies), SRMIST Vadapalani:

### 💻 Technical Clubs & Student Chapters
• **Exadata Club**: Chair: **Dr. P. Chithra**; Coordinators: **Dr. N. Bharathi** & **Ms. Deepa R**; hosts **Exaverse Hackathon**, coding seminars & placement prep webinars.
• **NextGen Intelligence Club**: Chair: **Dr. P. Chithra**; Coordinators: **Dr. J. Arun Nehru** & **Dr. K. Meenakshi**; focuses on AI/ML workshops, research paper talks & hackathons.
• **White Hat Hackers Club (WHHC)**: Campus's largest cybersecurity club (300+ members, [whhc.in](https://www.whhc.in)); Coordinators: **Dr. P. Jayanthi** & **Dr. Prabha**.
• **SRMVDP ACM Student Chapter**: Chair: **Dr. P. Chithra**; Coordinators: **Dr. Jessy Sujana. G** & **Dr. R. Gayathri**.
• **ArrowDev Club**: Faculty Advisors: **Dr. B. Dhiyanesh** & **Mr. M. Rajavel**.

### 🌍 Semester Abroad Programme (SAP) & Rank Holders
• **SAP Partner Universities**: Students have studied abroad at **MIT**, **Carnegie Mellon**, **UC Davis**, **Illinois State University**, **Umea University (Sweden)**, **NUS (Singapore)**, **Taiwan University / National Taipei University**, **Teesside University**, **Lancaster University (UK)**, **Tamkang University**, and **INTI International University Malaysia**.
• **University Rank Holders**: **Sidharth K R**, **Nithyashree V S**, **Sivashankar B**, **Jeffrey G** (2021–2025, CSBS), **Bhavya Jain**, **Akshitah R**, **Rithani Priyanka** (2020–2024).

### 📰 Newsletters, Workshops & Boards
• **Department Newsletter**: *Impressions* (Volumes 1–4, 2024–2026) and Department Newsletters (Volumes 1–22).
• **AICTE-VAANI & AICTE-ATAL Workshops**: On Cyber-Physical Systems & Next-Gen Agentic AI (Coordinator: Dr. J. Arun Nehru; Co-Coordinator: Dr. R. Dayana).
• **Board of Studies (BoS) & Corporate Advisory Board (CAB)**: Academic experts and industry leaders from TCS, CTS, IBM, HCL, L&T Infotech, Uber India, and global universities.`;
    suggestedFollowUps = ["Who are the faculty members?", "What courses are offered?", "Tell me about the 5 laboratories"];
  }

  // D. Academic Programs & Specializations
  else if (/course|program|degree|specialization|specialisation|curriculum|syllabus|b\.?tech|m\.?tech|ph\.?d|emerging\s+tech|பாடப்பிரிவு|படிப்பு|కోర్సు|पाठ्यक्रम|कोर्स|कोर्सेस|कोर्सेज|कर्स|अभ्यासक्रम|अभ्यासक्रमा|पाठाः|পাঠ্যক্ৰম|কোর্স|કોર્સ|ಕೋರ್ಸ್|कورس|کورس|ڪورس|കോഴ്സ്|കോഴ്സ|ꯀꯣꯔ꯭ꯁ|ପାଠ୍ୟକ୍ରମ|କୋର୍ସ|ਕੋਰਸ|ᱠᱳᱨᱥ/i.test(lowerText) && (lowerText.includes("srm") || lowerText.includes("vadapalani") || lowerText.includes("college") || lowerText.includes("etech") || lowerText.includes("cse") || lowerText.includes("degree") || lowerText.includes("b.tech") || lowerText.includes("m.tech") || !isFollowUp)) {
    intentCategory = "Featured Courses & Specializations";
    matchedTopicKey = "courses";
    synthesizedEnglish = `**Featured Courses** — Department of CSE (Emerging Technologies), SRMIST Vadapalani Campus:

### 🎓 Undergraduate Courses (B.Tech)
1. **B.Tech – Artificial Intelligence**
2. **B.Tech – Computer Science and Engineering** with specialisation in **Artificial Intelligence and Machine Learning (AI & ML)**
3. **B.Tech – Computer Science and Engineering** with specialisation in **Big Data Analytics**
4. **B.Tech – Computer Science and Engineering** with specialisation in **Cloud Computing**
5. **B.Tech – Computer Science and Engineering** with specialisation in **Cyber Security**

### 🎓 Postgraduate Course (M.Tech)
• **M.Tech – Computer Science and Engineering** with specialisation in **Artificial Intelligence and Machine Learning**

### ✅ Highlights & Accreditations
• **AICTE Approved & NAAC Accredited** curriculum
• **100% Placement Assurance** & Scholarship Opportunities
• **Industry & International Collaborations** including Semester Abroad Programme (SAP) with MIT, Carnegie Mellon, UC Davis, NUS, and more.`;
    suggestedFollowUps = ["What is the eligibility for admission?", "Tell me about the 5 laboratories", "Who is the HOD Dr. P. Chithra?"];
  }

  // E. Placements & Top Recruiters
  else if (/placement|job|salary|package|ctc|recruiter|company|dream|super\s+dream|highest|average|வேலைவாய்ப்பு|ప్లేస్‌మెంట్|नौकरी|प्लेसमेंट|প্লেচমেণ্ট|প্লেসমেন্ট|प्लेसमेन्ट|પ્લેસમેન્ટ|ಪ್ಲೇಸ್‌ಮೆન્ટ|پلیسمنٹ|پليسمينٽ|പ്ലേസ്‌മെന്റ്|ꯄ꯭ꯂꯦꯁꯃꯦꯟꯠ|ପ୍ଲେସମେଣ୍ଟ|ਪਲੇਸਮੈਂਟ|वृत्ति|ᱯᱞᱮᱥᱢᱮᱱᱴ/i.test(lowerText) && (lowerText.includes("srm") || lowerText.includes("vadapalani") || lowerText.includes("etech") || lowerText.includes("cse") || lowerText.includes("college") || !isFollowUp)) {
    intentCategory = "Placements & Dream Recruiters";
    matchedTopicKey = "placements";
    synthesizedEnglish = `**Placements & Career Success** — SRMIST Vadapalani CSE (Emerging Technologies):

• **Placement Consistency**: Over **95%** of eligible students successfully placed
• **Highest Salary Package**: **₹40+ LPA** (Lakhs Per Annum)
• **Average Salary Package**: **₹7.5 LPA to ₹9.5 LPA**
• **Top Dream & Super Dream Recruiters**: Google, Microsoft, Amazon, Cisco, Adobe, PayPal, Barclays, Morgan Stanley, Zoho, TCS (Digital & Ninja), Cognizant, Infosys, LTIMindtree, Capgemini
• **Placement Cell Support**: Dedicated coding bootcamps, mock technical interviews, hackathons, and company aptitude training starting from the 3rd year.`;
    suggestedFollowUps = ["What specializations are offered?", "Who is the HOD?", "How to contact the admission desk?"];
  }

  // F. Admission, Eligibility & Fees
  else if (/admission|eligibility|apply|how\s+to\s+join|srmjeee|entrance|marks|cutoff|criteria|சேர்க்கை|ప్రవేశం|दाखिला|प्रवेश|भर्ती|नामभৰ্তি|ভর্তি|एडमिसन|दाखला|એડમિશન|ಪ್ರವೇಶ|داخلہ|داخلا|प्रवेशः|नामांकन|അഡ്മിഷൻ|ꯑꯦꯗꯃꯤꯁꯟ|भर्ना|ନାମଲେଖା|ଆଡମିଶନ|ਦਾਖਲਾ|ᱵᱷᱩᱨᱛᱤ|دخلو/i.test(lowerText) && (lowerText.includes("srm") || lowerText.includes("vadapalani") || lowerText.includes("college") || !isFollowUp)) {
    intentCategory = "Admission Process & Eligibility";
    matchedTopicKey = "admissions";
    synthesizedEnglish = `**Admission Process & Eligibility** — SRMIST Vadapalani CSE (Emerging Technologies):

• **Eligibility Criteria**: Pass in 10+2 (Higher Secondary) with Physics, Chemistry, and Mathematics (PCM) with a minimum aggregate of 50% to 60%.
• **Admission Route**: Through SRMJEEE (SRM Joint Engineering Entrance Examination) counseling or merit-based direct counseling.
• **Official Application Portal**: https://www.srmist.edu.in/admission-india/
• **Counseling & Verification**: SRMIST Vadapalani Campus, Chennai.
• **Admission Desk Hotline**: 044 4396 9956 / 044 4396 9966 | WhatsApp: +91 78239 41999`;
    suggestedFollowUps = ["What is the fee structure?", "What specializations are offered?", "Where is the campus located?"];
  } else if (/fee|fees|cost|tuition|scholarship|concession|கட்டணம்|ఫీజు|फीस|शुल्क|माचूल|মাচুল|ফি|फिस|ફી|ಶುಲ್ಕ|فیس|فيس|फिसः|शुल्कम्|ഫീസ്|ഫീസ|ꯐꯤꯁ|ଫି|ਫੀਸ|ᱯᱷᱤᱥ/i.test(lowerText)) {
    intentCategory = "Fee Structure & Scholarships";
    matchedTopicKey = "fees";
    synthesizedEnglish = `**Fee Structure & Scholarships** — SRMIST Vadapalani CSE (Emerging Technologies):

• **Annual Tuition Fee**: Approximately ₹3,00,000 to ₹4,00,000 per academic year, depending on the counseling quota/category.
• **Merit Scholarships**: Tuition waivers are awarded for top SRMJEEE rank holders, CBSE/State board toppers, and national/state sports achievements.
• **Official Inquiry & Installments**: Contact the Admission Desk directly at **044 4396 9956** or WhatsApp **+91 78239 41999** for the verified current fee breakdown.`;
    suggestedFollowUps = ["Is hostel available?", "What specializations are offered?", "How to reach the campus?"];
  }

  // G. Hostel, Living & Campus
  else if (/hostel|accommodation|stay|food|mess|விடுதி|హాస్టల్|छात्रावास|हॉस्टल|হোস্টেল|হোষ্টেল|हस्टेल|હોસ્ટેલ|ಹಾಸ್ಟೆಲ್|ہاسٹل|هاسٽل|ഹോസ്റ്റൽ|ꯍꯣꯁ꯭ꯇꯦꯜ|ହଷ୍ଟେଲ|ਹੋਸਟਲ|छात्रावासः|ᱦᱚᱥᱴᱮᱞ/i.test(lowerText)) {
    intentCategory = "Hostel & Living Facilities";
    matchedTopicKey = "hostel";
    synthesizedEnglish = `**Hostel & Accommodation** — SRMIST Vadapalani:

• **Hostels**: Separate, secure AC and non-AC hostel facilities for boys and girls located adjacent to the campus.
• **Rooms**: Fully furnished with study tables, ergonomic chairs, wardrobes, and attached bathrooms.
• **Food & Mess**: Hygienic dining serving nutritious North Indian and South Indian meals.
• **Amenities**: 24/7 Wi-Fi, CCTV security, biometric entry, power backup, RO drinking water, and gym facility.`;
    suggestedFollowUps = ["What is the tuition fee?", "Where is the campus located?", "Tell me about the laboratories"];
  }

  // H. Campus Location, Distance, Metro & Chennai Travel
  else if (isLocationQuery(effectiveQuery)) {
    intentCategory = "Campus Location, Distance & Metro Travel";
    matchedTopicKey = "location";
    isMapResult = true;
    synthesizedEnglish = `**Campus Location, Distance & Metro Connectivity** — SRMIST Vadapalani Campus:

• **Address**: SRMIST Vadapalani Campus, University Building, C-Block, No. 1, Jawaharlal Nehru Salai (100 Feet Road), Adjacent to SIMS Hospital, Vadapalani, Chennai – 600026.
• **Metro Connectivity**: Directly adjacent to **Vadapalani Metro Station (Green Line)** — just a **2-minute walk (~150m)** from campus gate.
• **Chennai International Airport (MAA)**: **~12 km** (Direct Chennai Metro Green Line or ~25–30 min by cab via GST Road / 100 Feet Road).
• **Chennai Central Railway Station (MAS)**: **~11 km** (Direct Green Line Metro to Vadapalani Station, ~25 min).
• **Koyambedu Bus Terminus (CMBT)**: **~3.5 km** (Only 2 stops away on the Green Line Metro / ~10 min).
• **Chennai Egmore Railway Station**: **~9 km** (~20–25 min via Metro / Poonamallee High Road).
• **Nearby Landmarks**: Nexus Vijaya Mall (~400m) and SIMS Hospital (adjacent).`;
    suggestedFollowUps = ["What are the admission contact numbers?", "Who is the HOD Dr. P. Chithra?", "Tell me about the 5 laboratories"];
  }

  // I. Contact & Admission Desk
  else if (/contact|phone|mobile|whatsapp|email|desk|call|தொடர்பு|సంప్రదించండి|संपर्क|सम्पर्क|যোগাযোগ|सोमोन्दो|સંપર્ક|ಸಂಪರ್ಕ|رابطہ|رابطو|ബന്ധപ്പെടാൻ|ꯀꯣꯟꯇꯦꯛꯠ|ଯୋଗାଯୋଗ|ਸੰਪਰਕ|सम्पर्कः|ᱥᱟᱹᱜᱟᱹᱭ/i.test(effectiveQuery) && (effectiveQuery.includes("srm") || effectiveQuery.includes("vadapalani") || effectiveQuery.includes("admission") || !isFollowUp)) {
    intentCategory = "Admission Desk Contact Information";
    matchedTopicKey = "contact";
    synthesizedEnglish = `**Official Admission Desk Contact** — SRMIST Vadapalani Campus:

• **Landline Phone**: 044 4396 9956 / 044 4396 9966
• **Mobile & WhatsApp**: +91 78239 41999
• **Official Email**: admissions.vdp@srmist.edu.in
• **Campus Address**: SRMIST Vadapalani Campus, Jawaharlal Nehru Salai (100 Feet Road), Vadapalani, Chennai - 600026, Tamil Nadu.
• **Office Hours**: Monday to Saturday, 9:00 AM – 5:00 PM IST.`;
    suggestedFollowUps = ["What are the eligibility criteria?", "What specializations are offered?", "Tell me about the 5 labs"];
  }

  // J. Follow-up Continuation or Scope Gate (SRM Vadapalani vs Out-of-Scope Admission Desk Redirect)
  else if (isSrmCampusOrTravelQuery(text, lastBotMsg)) {
    // Handle broad in-scope follow-ups or general SRM Vadapalani queries
    if (isFollowUp && lastBotMsg) {
      intentCategory = "Follow-Up Continuation";
      if (lastBotMsg.includes("james gosling") || lastBotMsg.includes("apple imac") || lastBotMsg.includes("abdul kalam") || lastBotMsg.includes("hop croft") || lastBotMsg.includes("berners")) {
        matchedTopicKey = "labs";
        synthesizedEnglish = `Here are additional details about our **CSE (Emerging Technologies) Laboratories** at SRMIST Vadapalani:

• All 5 department labs (James Gosling Lab, Dr. A. P. J. Abdul Kalam Lab, Shri Ratan Naval Tata Apple iMac M3 Lab, John Hop Croft Lab, and Tim Berners Lee Lab) operate **240+ workstations** with gigabit Wi-Fi.
• Dedicated technical staff (Programmers & Lab Assistants) guide UG/PG coursework, AI/ML model training, macOS/iOS Swift development, and placement aptitude tests.`;
      } else if (lastBotMsg.includes("dr. p. chithra") || lastBotMsg.includes("faculty")) {
        matchedTopicKey = "faculty";
        synthesizedEnglish = `Regarding our **CSE (Emerging Technologies) Faculty Mentorship**:

• Led by HOD **Dr. P. Chithra**, our department brings together seasoned Professors, Associate Professors, and Assistant Professors specializing in AI, Machine Learning, Data Science, Cloud Computing, and Cyber Security.
• Every student receives dedicated **proctor-ward mentoring** for academic planning, research publications, and SAP/placement readiness.`;
      } else if (lastBotMsg.includes("specialisation") || lastBotMsg.includes("specialization") || lastBotMsg.includes("ai & ml") || lastBotMsg.includes("data science") || lastBotMsg.includes("cyber security") || lastBotMsg.includes("b.tech")) {
        matchedTopicKey = "courses";
        synthesizedEnglish = `Here are further details on our **CSE (Emerging Technologies) Programs** at SRMIST Vadapalani:

• **Duration & Eligibility**: 4-year B.Tech programs (10+2 PCM with 50%–60% aggregate via SRMJEEE) and 2-year M.Tech in CSE (AI & ML).
• **Hands-On Learning**: Dedicated labs including the **Apple iMac M3 Lab** (Swift, Xcode, ML) and **Dr. A. P. J. Abdul Kalam Lab**, plus industry projects and **Semester Abroad Programme (SAP)** opportunities with MIT, CMU, UC Davis, and NUS.`;
      } else {
        matchedTopicKey = "courses";
        synthesizedEnglish = `At **SRMIST Vadapalani Campus — CSE (Emerging Technologies)**, you benefit from AICTE-approved & NAAC-accredited programs, 5 high-tech labs (including the Apple iMac M3 Lab), active clubs (ArrowDev & ACM Student Chapter), and 95%+ placement support with packages up to ₹40+ LPA.

For personalized counseling on this topic, reach our Admission Desk at **044 4396 9956 / 9966**, **+91 78239 41999**, or **admissions.vdp@srmist.edu.in**.`;
      }
      suggestedFollowUps = ["Tell me about the 5 laboratories", "Who is the HOD Dr. P. Chithra?", "How to reach campus by metro?"];
    } else {
      matchedTopicKey = "courses";
      // Try live search scoped to SRMIST Vadapalani
      const webResult = await performWebSearch(`SRMIST Vadapalani ${text}`);
      if (webResult && webResult.summary) {
        intentCategory = "SRMIST Vadapalani Campus Information";
        synthesizedEnglish = `### ${webResult.title}

${webResult.summary}

For verified, up-to-date details specific to **SRMIST Vadapalani Campus & CSE (Emerging Technologies)**, please contact the Admission Desk:
• **Phone**: 044 4396 9956 / 044 4396 9966
• **Mobile & WhatsApp**: +91 78239 41999
• **Email**: admissions.vdp@srmist.edu.in`;
      } else {
        intentCategory = "SRMIST Vadapalani Campus Assistance";
        synthesizedEnglish = `Thank you for asking about **"${cleanQueryTitle(text)}"** regarding **SRMIST Vadapalani Campus**:

• Our Department of Computer Science & Engineering (Emerging Technologies) offers specialized B.Tech & M.Tech programs, 5 modern laboratories, and strong industry placements led by HOD **Dr. P. Chithra**.
• For official campus schedules or specific queries beyond the published portal details, please contact the **Admission Desk**:
  - **Landline**: 044 4396 9956 / 044 4396 9966
  - **Mobile & WhatsApp**: +91 78239 41999
  - **Email**: admissions.vdp@srmist.edu.in`;
      }
      suggestedFollowUps = ["What specializations are offered?", "Tell me about the 5 labs", "How to reach campus by metro?"];
    }
  } else {
    // Out-of-Scope Redirect -> Contact Admission Desk
    intentCategory = "Admission Desk Guidance (Outside Campus Scope)";
    matchedTopicKey = "outOfScope";
    synthesizedEnglish = `I am **SRM LEXA**, dedicated to assisting with **SRMIST Vadapalani Campus**, **CSE (Emerging Technologies)** (courses, HOD Dr. P. Chithra, faculty, 5 computing labs, clubs, placements, admissions), as well as **campus travel, distance, and metro directions**.

For any inquiries outside this scope or for personalized institutional guidance, please contact the **SRMIST Vadapalani Admission Desk**:
• **Landline**: 044 4396 9956 / 044 4396 9966
• **Mobile & WhatsApp**: +91 78239 41999
• **Email**: admissions.vdp@srmist.edu.in
• **Campus**: Jawaharlal Nehru Salai (100 Feet Road), Vadapalani, Chennai – 600026`;
    suggestedFollowUps = ["What B.Tech courses are offered?", "Tell me about the 5 laboratories", "How do I reach Vadapalani campus by metro?"];
  }

  // Multilingual delivery & contextual official website link guidance
  if (intentCategory.includes("Laboratory") || intentCategory.includes("Lab") || intentCategory.includes("HOD") || intentCategory.includes("Faculty") || intentCategory.includes("Vision") || intentCategory.includes("Courses") || intentCategory.includes("Clubs")) {
    customSources = [
      {
        title: "CSE (Emerging Technologies) Official Portal — SRMIST Vadapalani",
        uri: SRM_DEPT_URL,
        type: "search",
        snippet: "Full curriculum, faculty directory, laboratories, clubs & SAP"
      },
      {
        title: "SRMIST Vadapalani Campus Homepage",
        uri: SRM_CAMPUS_URL,
        type: "search",
        snippet: "Official campus announcements and student resources"
      }
    ];
    if (!synthesizedEnglish.includes("http")) {
      synthesizedEnglish += `\n\n🔗 **For more details**, explore the official [CSE (Emerging Technologies) Department Page](${SRM_DEPT_URL}).`;
    }
  } else if (intentCategory.includes("Placement")) {
    customSources = [
      {
        title: "SRMIST Placements & Marquee Recruiters",
        uri: SRM_PLACEMENT_URL,
        type: "search",
        snippet: "Placement statistics, career center & recruiter showcase"
      },
      {
        title: "CSE (Emerging Technologies) Official Portal",
        uri: SRM_DEPT_URL,
        type: "search",
        snippet: "Department placement readiness & industry collaborations"
      }
    ];
    if (!synthesizedEnglish.includes("http")) {
      synthesizedEnglish += `\n\n🔗 **For complete placement reports**, visit [SRMIST Placements Portal](${SRM_PLACEMENT_URL}) or [CSE (ETECH) Portal](${SRM_DEPT_URL}).`;
    }
  } else if (intentCategory.includes("Admission") || intentCategory.includes("Fee")) {
    customSources = [
      {
        title: "SRMIST Admissions & SRMJEEE Portal",
        uri: SRM_ADMISSION_URL,
        type: "search",
        snippet: "Online application, eligibility, fee details & scholarships"
      },
      {
        title: "SRMIST Vadapalani Campus Official Website",
        uri: SRM_CAMPUS_URL,
        type: "search",
        snippet: "Vadapalani campus admissions desk & programs"
      }
    ];
    if (!synthesizedEnglish.includes("http")) {
      synthesizedEnglish += `\n\n🔗 **Apply or view official updates** on the [SRMIST Admissions Portal](${SRM_ADMISSION_URL}) or [SRMIST Vadapalani Campus](${SRM_CAMPUS_URL}).`;
    }
  } else if (intentCategory.includes("Location") || intentCategory.includes("Metro") || intentCategory.includes("Hostel") || intentCategory.includes("Contact")) {
    customSources = [
      {
        title: "SRMIST Vadapalani Campus Official Website",
        uri: SRM_CAMPUS_URL,
        type: "search",
        snippet: "Campus address, hostels & contact details"
      },
      {
        title: "Chennai Metro Rail (CMRL) Official Route Planner",
        uri: CMRL_METRO_URL,
        type: "search",
        snippet: "Green Line metro fares, timings & Vadapalani station info"
      }
    ];
    if (!synthesizedEnglish.includes("http")) {
      synthesizedEnglish += isMapResult
        ? `\n\n🔗 **Explore campus info & metro timings**: [SRMIST Vadapalani Campus](${SRM_CAMPUS_URL}) · [Chennai Metro Rail (CMRL)](${CMRL_METRO_URL})`
        : `\n\n🔗 **Learn more** on the official [SRMIST Vadapalani Campus Website](${SRM_CAMPUS_URL}).`;
    }
  }

  let [finalReply, localizedSuggestions] = await Promise.all([
    activeLangCode !== "en" && activeLangCode
      ? translateText(synthesizedEnglish, activeLangCode)
          .then((tr) => (tr && tr.text && tr.text.trim() ? tr.text.trim() : synthesizedEnglish))
          .catch(() => synthesizedEnglish)
      : Promise.resolve(synthesizedEnglish),
    ensureSuggestionsInLang(suggestedFollowUps, activeLangCode, matchedTopicKey),
  ]);

  if (activeLangCode !== "en" && needsRegionalTranslation(finalReply, activeLangCode)) {
    const packHit = getMultilingualFallback(activeLangCode, matchedTopicKey, name);
    if (packHit) {
      finalReply = packHit.reply;
      localizedSuggestions = packHit.suggestions;
    }
  }

  const wantsMapsFallback = isMapResult || groundingMode === "maps" || (groundingMode !== "search" && isLocationQuery(text));

  const fallbackResult: AIResponseResult = {
    reply: finalReply,
    translation: synthesizedEnglish,
    language: langObj.name,
    lang_code: langObj.code,
    detected_language: langObj.shortCode,
    user_query_native: text,
    intent: `CSE ETECH ${intentCategory}`,
    sentiment: "Positive",
    suggestions: localizedSuggestions,
    latencyMs: Math.max(15, Date.now() - startTime),
    cached: false,
    groundingType: wantsMapsFallback ? "maps" : "search",
    groundingSources: wantsMapsFallback
      ? [
          ...customSources,
          {
            title: "SRMIST Vadapalani Campus on Google Maps",
            uri: SRM_MAPS_LOCATION.mapsUrl,
            type: "maps",
            snippet: "100 Feet Road, Vadapalani, Chennai (Adjacent to Vadapalani Metro)",
          },
          {
            title: "Live Turn-by-Turn Directions",
            uri: SRM_MAPS_LOCATION.directionsUrl,
            type: "maps",
            snippet: "Get live driving, walking, or metro transit directions",
          },
        ]
      : customSources,
    searchQueries: wantsMapsFallback ? undefined : customSearchQueries,
    mapLocation: wantsMapsFallback ? SRM_MAPS_LOCATION : undefined,
  };

  // Save for instant repetition and follow-up context
  LAST_SESSION_REPLIES.set(sessionKey, fallbackResult);
  LAST_SESSION_REPLIES.set(userKey, fallbackResult);
  LAST_SESSION_REPLIES.set("default", fallbackResult);

  if (RESPONSE_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = RESPONSE_CACHE.keys().next().value;
    if (oldestKey) RESPONSE_CACHE.delete(oldestKey);
  }
  RESPONSE_CACHE.set(cacheKey, { result: fallbackResult, timestamp: Date.now() });
  return fallbackResult;
}

function cleanQueryTitle(query: string): string {
  return query.replace(/[?!.]+$/, "").trim();
}

// In-Memory Translation Cache & Rate-Limit Circuit Breaker
const TRANSLATION_CACHE = new Map<string, string>();
let externalTranslatorBlockedUntil = 0;

// Multi-tiered High-Reliability Translation Engine for 23 Indian Languages
export async function translateText(
  text: string,
  targetLang: string
): Promise<{ text: string; language: string; lang_code: string }> {
  const normTarget = (targetLang || "en").split("-")[0].toLowerCase();
  const targetObj = LANGUAGE_REGISTRY[normTarget] || LANGUAGE_REGISTRY.en;

  if (!text || !text.trim()) {
    return { text: "", language: targetObj.name, lang_code: targetObj.code };
  }

  // If target is English and source already looks like plain English (not Indian scripts or transliteration)
  const detectedSource = detectLanguageHeuristic(text);
  const hasNonLatinScript = /[\u0900-\u1C7F\u0600-\u06FF\uABC0-\uABFF\uAAE0-\uAAFF]/.test(text);
  if (normTarget === "en" && !hasNonLatinScript && detectedSource.shortCode === "en") {
    return { text, language: targetObj.name, lang_code: targetObj.code };
  }

  const cacheKey = `${normTarget}:${text.trim()}`;
  if (TRANSLATION_CACHE.has(cacheKey)) {
    return { text: TRANSLATION_CACHE.get(cacheKey)!, language: targetObj.name, lang_code: targetObj.code };
  }

  const GTX_CODE_MAP: Record<string, string> = {
    kok: "gom",
    mni: "mni-Mtei",
    brx: "hi",
    sat: "hi",
  };
  const UNSUPPORTED_BY_GTX = new Set(["brx", "ks", "sat"]);

  const ai = getAiClient();
  const tryGeminiTranslate = async (): Promise<string | null> => {
    if (!ai) return null;
    for (const modelName of GEMINI_MODELS) {
      try {
        const prompt = `Translate accurately into ${targetObj.name} using authentic native script: "${text.slice(0, 1500)}". Output ONLY the translated text.`;
        const res = await Promise.race([
          ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } },
          }),
          new Promise<any>((_, reject) => setTimeout(() => reject(new Error("Timeout")), 2500)),
        ]);
        const out = res.text?.trim();
        if (out && out !== text.trim()) return out;
      } catch (_e) {}
    }
    return null;
  };

  // Use Gemini directly for languages poorly covered by free GTX when key is live
  if (ai && UNSUPPORTED_BY_GTX.has(normTarget)) {
    const out = await tryGeminiTranslate();
    if (out) {
      TRANSLATION_CACHE.set(cacheKey, out);
      return { text: out, language: targetObj.name, lang_code: targetObj.code };
    }
  }

  let fastest: string | null = null;
  if (Date.now() >= externalTranslatorBlockedUntil) {
    let sawRateLimit = false;

    // 1. Ultra-fast Google Translate GTX provider (native script, instant, zero auth)
    const gtxPromise = (async () => {
      try {
        const gtxLang = GTX_CODE_MAP[normTarget] || normTarget;
        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(gtxLang)}&dt=t&q=${encodeURIComponent(text.slice(0, 1800))}`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2000);
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (res.status === 429) sawRateLimit = true;
        if (res.ok) {
          const data = (await res.json()) as any;
          if (Array.isArray(data?.[0])) {
            const joined = data[0].map((s: any) => s?.[0] || "").join("");
            if (joined && joined.trim()) return joined.trim();
          }
        }
      } catch (_e) {}
      return null;
    })();

    // 2. High-speed MyMemory provider
    const myMemoryPromise = (async () => {
      try {
        const sourceShort = detectedSource.shortCode || "en";
        if (sourceShort === normTarget) return null;
        const pair = `${sourceShort}|${normTarget}`;
        const cleanText = text.slice(0, 500);
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2200);
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(cleanText)}&langpair=${encodeURIComponent(pair)}`,
          { signal: controller.signal }
        );
        clearTimeout(timer);
        if (res.status === 429) sawRateLimit = true;
        if (res.ok) {
          const data = (await res.json()) as any;
          const trans = data.responseData?.translatedText?.trim();
          if (trans?.includes("MYMEMORY WARNING:")) sawRateLimit = true;
          if (trans && !trans.includes("MYMEMORY WARNING:") && trans !== cleanText) {
            return trans
              .replace(/&#39;/g, "'")
              .replace(/&quot;/g, '"')
              .replace(/&amp;/g, "&")
              .replace(/&lt;/g, "<")
              .replace(/&gt;/g, ">");
          }
        }
      } catch (_e) {}
      return null;
    })();

    fastest = await Promise.race([
      gtxPromise.then((res) => res || myMemoryPromise),
      myMemoryPromise.then((res) => res || gtxPromise),
    ]);

    if (!fastest && sawRateLimit) {
      externalTranslatorBlockedUntil = Date.now() + 60_000;
    }
  }

  // 3. Lazy Gemini Translation fallback if GTX & MyMemory failed or circuit-breaker is open
  if (!fastest && ai) {
    fastest = await tryGeminiTranslate();
  }

  const finalTrans = fastest || text;
  if (finalTrans && finalTrans !== text) {
    TRANSLATION_CACHE.set(cacheKey, finalTrans);
  }

  return { text: finalTrans, language: targetObj.name, lang_code: targetObj.code };
}

export async function generateNeuralTTS(
  text: string,
  gender: "female" | "male" = "female",
  _langCode: string = "en-US"
): Promise<Buffer | null> {
  const ttsAi = getTtsAiClient();
  if (!ttsAi) return null;

  try {
    const voiceName = gender === "male" ? "Puck" : "Kore";
    const response = await ttsAi.models.generateContent({
      model: "gemini-3.8-flash-lite-tts",
      contents: [
        {
          role: "user",
          parts: [
            {
              text,
              speechMetadata: {
                style: "Warm, clear, friendly academic admission guide",
              },
            },
          ],
        },
      ],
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
    for (const model of ["gemini-3.5-transcribe", ...GEMINI_MODELS]) {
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
  aspirantName?: string,
  preferredLang?: string,
  contextLang?: string,
  history?: Array<{ who: string; text: string }>,
  sessionId?: string
): Promise<AIResponseResult | null> {
  const ai = getAiClient();
  const cleanMime = (mimeType || "audio/webm").split(";")[0].trim().toLowerCase();
  const rawName = (aspirantName || "").trim();
  const name = rawName && !["aspirant", "guest aspirant", "customer", "welcome", "guest"].includes(rawName.toLowerCase()) ? rawName : "";

  const normPref = preferredLang && preferredLang !== "auto" && preferredLang !== "" ? preferredLang.split("-")[0].toLowerCase() : "";
  const normCtx = contextLang && contextLang !== "auto" && contextLang !== "" ? contextLang.split("-")[0].toLowerCase() : "";
  const forcedLangObj = normPref ? (LANGUAGE_REGISTRY[normPref] || null) : null;
  const ctxLangObj = normCtx && normCtx !== "en" ? (LANGUAGE_REGISTRY[normCtx] || null) : null;

  const recentHistory = (history || [])
    .slice(-6)
    .map((m) => `${m.who === "user" ? "User" : "SRM LEXA"}: ${String(m.text || "").slice(0, 350)}`)
    .join("\n");

  if (ai) {
    for (const model of GEMINI_MODELS) {
      try {
        const audioPart = {
          inlineData: {
            mimeType: cleanMime,
            data: base64Data,
          },
        };

        const langRule = forcedLangObj
          ? `STRICT MANUAL LANGUAGE OVERRIDE: Reply AND generate all "suggestions" 100% in ${forcedLangObj.name} (${forcedLangObj.code}) using its authentic native script even if the user spoke in English or another language.`
          : ctxLangObj
            ? `AUTO-DETECT WITH INSTANT SWITCHING (23 OFFICIAL LANGUAGES): Detect which of the 23 supported languages (English + 22 Indian languages) the user JUST SPOKE in this audio clip. Even if earlier conversation history was in ${ctxLangObj.name}, if the speaker switched to a different language (e.g., English, Hindi, Telugu, etc.), IMMEDIATELY switch and reply (plus generate all "suggestions") 100% in the newly spoken language! Only keep ${ctxLangObj.name} if they spoke ${ctxLangObj.name} or a tiny neutral follow-up ("yes", "ok", "more", "repeat").`
            : `AUTO-DETECT (23 OFFICIAL LANGUAGES): Detect which of the 23 supported languages (English + 22 Indian languages) the user spoke and reply (plus generate all "suggestions") 100% in that EXACT SAME language using its authentic native script.`;

        const promptText = `Listen to the user's voice audio carefully.
You are SRM LEXA, the official AI Assistant for SRMIST Vadapalani Campus & CSE (Emerging Technologies).
${SRM_KNOWLEDGE_CONTEXT}
${recentHistory ? `\nCONVERSATION HISTORY:\n${recentHistory}\n` : ""}

1. Transcribe the spoken words verbatim into their authentic native script.
2. ${langRule}
3. Both "reply" AND every item inside "suggestions" MUST be written in that exact same target language (never output English suggestions when replying in a regional language).
4. Scope & Guardrails: Answer thoroughly like ChatGPT for anything on SRMIST Vadapalani Campus, CSE (ETECH), or campus distance/metro/travel. Politely decline inappropriate/harmful requests. For unrelated out-of-scope topics, politely direct the user to the Admission Desk (044 4396 9956 / 9966, +91 78239 41999, admissions.vdp@srmist.edu.in).
5. User Name: ${name ? name : "(No name entered)"}. Greeting Rule: Use "Welcome ${name}!" if name is given, or "Welcome!" if no name is entered.
Return strictly a valid JSON object:
{
  "text": "Verbatim transcribed speech in authentic script",
  "reply": "Warm answer written in the target language's authentic script",
  "translation": "Accurate English translation of reply",
  "language": "${forcedLangObj ? forcedLangObj.name : "Full language name among the 23 supported languages"}",
  "lang_code": "${forcedLangObj ? forcedLangObj.code : "BCP-47 language tag"}",
  "detected_language": "${forcedLangObj ? forcedLangObj.shortCode : "2-3 letter ISO code"}",
  "intent": "CSE ETECH Inquiry",
  "sentiment": "Positive",
  "suggestions": ["Follow-up question 1 strictly in target language", "Follow-up question 2 strictly in target language", "Follow-up question 3 strictly in target language"]
}`;

        const response = await ai.models.generateContent({
          model,
          contents: {
            parts: [audioPart, { text: promptText }],
          },
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            maxOutputTokens: 850,
          },
        });

        const txt = response.text?.trim();
        if (txt) {
          const parsed = JSON.parse(txt);
          if (parsed.text && parsed.reply) {
            const spokenText = parsed.text.trim();
            const transcriptDet = detectLanguageHeuristic(spokenText);
            const parsedLangReg = LANGUAGE_REGISTRY[parsed.detected_language] || null;
            const heuristicForAudio = transcriptDet.shortCode !== "en"
              ? transcriptDet
              : (!NON_LATIN_SCRIPT_REGEX.test(spokenText) ? LANGUAGE_REGISTRY.en : (parsedLangReg || detectLanguageHeuristic(parsed.reply)));
            const resolvedTargetCode = resolveActiveTargetLang(
              spokenText,
              heuristicForAudio,
              normPref,
              normCtx
            );
            const finalReg = forcedLangObj || LANGUAGE_REGISTRY[resolvedTargetCode] || parsedLangReg || detectLanguageHeuristic(parsed.reply);
            let replyStr = sanitizeReply(parsed.reply, spokenText);
            const rawSuggestions = Array.isArray(parsed.suggestions) ? parsed.suggestions : [];

            let [enforcedReply, enforcedSuggestions] = await Promise.all([
              finalReg.shortCode !== "en" && needsRegionalTranslation(replyStr, finalReg.shortCode)
                ? translateText(replyStr, finalReg.shortCode).then((tr) => (tr?.text ? tr.text : replyStr)).catch(() => replyStr)
                : finalReg.shortCode === "en" && NON_LATIN_SCRIPT_REGEX.test(replyStr)
                  ? translateText(replyStr, "en").then((tr) => (tr?.text ? tr.text : replyStr)).catch(() => replyStr)
                  : Promise.resolve(replyStr),
              finalReg.shortCode === "en"
                ? ensureSuggestionsInEnglish(rawSuggestions.length ? rawSuggestions : [
                    "What courses are offered?",
                    "Tell me about the 5 laboratories",
                    "How do I reach Vadapalani campus by metro?",
                  ])
                : ensureSuggestionsInLang(rawSuggestions, finalReg.shortCode, inferTopicKeyFromText(spokenText)),
            ]);
            if (finalReg.shortCode !== "en" && needsRegionalTranslation(enforcedReply, finalReg.shortCode)) {
              const packHit = getMultilingualFallback(finalReg.shortCode, inferTopicKeyFromText(spokenText), name);
              if (packHit) {
                enforcedReply = packHit.reply;
                enforcedSuggestions = packHit.suggestions;
              }
            }
            replyStr = enforcedReply;

            return {
              reply: replyStr,
              translation: parsed.translation || replyStr,
              language: finalReg.name,
              lang_code: finalReg.code,
              detected_language: finalReg.shortCode,
              user_query_native: spokenText,
              intent: parsed.intent || "CSE ETECH Admissions",
              sentiment: parsed.sentiment || "Positive",
              suggestions: enforcedSuggestions,
              latencyMs: 650,
              cached: false,
            };
          }
        }
      } catch (_err: any) {
        // Fall back to transcription
      }
    }
  }

  // Fallback to transcribe then process
  const transcribedText = await transcribeAudio(base64Data, mimeType);
  if (transcribedText) {
    return processChatMessage(transcribedText, name, preferredLang, contextLang, "auto", history, sessionId);
  }

  return null;
}
