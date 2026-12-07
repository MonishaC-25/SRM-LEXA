export type TopicKey =
  | "greeting"
  | "courses"
  | "labs"
  | "hod"
  | "faculty"
  | "clubs"
  | "placements"
  | "admissions"
  | "fees"
  | "hostel"
  | "location"
  | "contact"
  | "vision"
  | "refusal"
  | "outOfScope";

export interface LangPack {
  welcomePrefix: string; // e.g. "Welcome"
  repeatHeader: string;
  learnMoreFooter: string;
  topics: Record<TopicKey, string>;
  suggestions: {
    courses: string[];
    labs: string[];
    campus: string[];
    general: string[];
  };
}

const DEPT_URL = "https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies";
const ADMISSION_URL = "https://www.srmist.edu.in/admission-india/";
const PLACEMENT_URL = "https://www.srmist.edu.in/placement/";
const CAMPUS_URL = "https://www.srmistvdp.edu.in/";
const METRO_URL = "https://chennaimetrorail.org/";

const LINKS = `\n\n🔗 [CSE (ETECH) Portal](${DEPT_URL}) · [SRMIST Admissions](${ADMISSION_URL}) · [SRMIST Vadapalani](${CAMPUS_URL})`;
const MAP_LINKS = `\n\n🔗 [SRMIST Vadapalani](${CAMPUS_URL}) · [Chennai Metro Rail (CMRL)](${METRO_URL})`;

export const MULTILINGUAL_PACKS: Record<string, LangPack> = {
  ta: {
    welcomePrefix: "வணக்கம்",
    repeatHeader: "பதில் இங்கே மீண்டும் கொடுக்கப்பட்டுள்ளது:",
    learnMoreFooter: LINKS,
    topics: {
      greeting: "நான் **SRM LEXA**, SRMIST வடபழனி வளாகத்தின் கணினி அறிவியல் மற்றும் பொறியியல் (Emerging Technologies) துறையின் AI சேர்க்கை வழிகாட்டி. பாடப்பிரிவுகள், 5 கணினி ஆய்வகங்கள் (Apple iMac M3 ஆய்வகம் உட்பட), HOD டாக்டர் பி. சித்ரா, ஆசிரியர்கள், வேலைவாய்ப்பு மற்றும் மெட்ரோ வழிகள் பற்றி தமிழில் எதையும் கேளுங்கள்!",
      courses: `**சிறப்பு பாடப்பிரிவுகள்** — CSE (Emerging Technologies), SRMIST வடபழனி:\n\n• **B.Tech – Artificial Intelligence (AI)**\n• **B.Tech CSE – Artificial Intelligence & Machine Learning (AI & ML)**\n• **B.Tech CSE – Big Data Analytics**\n• **B.Tech CSE – Cloud Computing**\n• **B.Tech CSE – Cyber Security**\n• **M.Tech CSE – Artificial Intelligence & Machine Learning**\n\n✅ AICTE அங்கீகாரம், NAAC தரம், 100% வேலைவாய்ப்பு வழிகாட்டல் & Semester Abroad Programme (SAP).${LINKS}`,
      labs: `CSE (Emerging Technologies) துறையில் **5 நவீன ஆய்வகங்கள்** (240+ கணினிகள், C-Block) உள்ளன:\n\n1. **James Gosling Lab** (1st Floor, A Wing) — 60+1 HP i7-12700 கணினிகள்\n2. **Bharat Ratna Dr. A. P. J. Abdul Kalam Lab** (1st Floor, B Wing) — 30 HP i7 (13th Gen) கணினிகள், Windows 10 Pro & Red Hat Linux\n3. **Padma Vibhushan Shri Ratan Naval Tata Lab (Apple iMac Lab)** (1st Floor, B Wing) — 30 Apple iMac M3 (24" 4.5K Retina, 16GB RAM, Xcode 16, Swift 6)\n4. **John Hop Croft Lab** (2nd Floor, D Wing) — 59 HP i5-14500 கணினிகள்\n5. **Tim Berners Lee Lab** (2nd Floor, D Wing) — 60 HP i5-14500 கணினிகள்${LINKS}`,
      hod: `**டாக்டர் பி. சித்ரா (Dr. P. Chithra)** — பேராசிரியர் மற்றும் துறைத் தலைவர் (HOD), CSE (Emerging Technologies), SRMIST வடபழனி வளாகம்.\n\n• **பதவிகள்**: SRMVDP ACM Student Chapter தலைவர் & Board of Studies உறுப்பினர்\n• **சேர்க்கை உதவி எண்**: 044 4396 9956 / 044 4396 9966 | WhatsApp: +91 78239 41999\n• **மின்னஞ்சல்**: admissions.vdp@srmist.edu.in${LINKS}`,
      faculty: `**ஆசிரியர் பட்டியல்** — CSE (Emerging Technologies), SRMIST வடபழனி:\n\n• **HOD**: டாக்டர் பி. சித்ரா (Professor & HOD)\n• **Associate Professors**: டாக்டர் N. பாரதி கோபால்சாமி, டாக்டர் C. மகேஷ், டாக்டர் B. தியானேஷ், டாக்டர் M. உலகம்மை, டாக்டர் J. அருண் நேரு\n• **Assistant Professors & Lab Staff**: டாக்டர் S. ஜெயலட்சுமி, டாக்டர் R. காயத்ரி, டாக்டர் G. ஜெஸ்ஸி சுஜனா, திரு. M. ராஜவேல் உட்பட 25+ அனுபவமிக்க பேராசிரியர்கள் & ஆய்வக உதவியாளர்கள்.${LINKS}`,
      clubs: `**மாணவர் மன்றங்கள் & SAP**:\n\n• **தொழில்நுட்ப மன்றங்கள்**: Exadata Club (Exaverse Hackathon), NextGen Intelligence Club, White Hat Hackers Club (WHHC - 300+ உறுப்பினர்கள்), SRMVDP ACM Student Chapter, ArrowDev Club.\n• **Semester Abroad Programme (SAP)**: MIT, Carnegie Mellon, UC Davis, NUS, Lancaster (UK) போன்ற உலகப் பல்கலைக்கழகங்களில் படிக்கும் வாய்ப்பு.${LINKS}`,
      placements: `**வேலைவாய்ப்பு சாதனைகள்** — SRMIST வடபழனி CSE (ETECH):\n\n• **வேலைவாய்ப்பு விகிதம்**: 95%+ தகுதியான மாணவர்களுக்கு வேலைவாய்ப்பு\n• **அதிகபட்ச சம்பளம்**: ₹40+ LPA | **சராசரி சம்பளம்**: ₹7.5 – ₹9.5 LPA\n• **முன்னணி நிறுவனங்கள்**: Google, Microsoft, Amazon, Adobe, Cisco, PayPal, Zoho, TCS Digital, Cognizant, Infosys.\n\n🔗 [SRMIST Placements](${PLACEMENT_URL}) · [CSE (ETECH) Portal](${DEPT_URL})`,
      admissions: `**சேர்க்கை செயல்முறை & தகுதி**:\n\n• **தகுதி**: 10+2 (இயற்பியல், வேதியியல், கணிதம் - PCM) 50%–60% மதிப்பெண்கள்\n• **வழிமுறை**: SRMJEEE நுழைவுத்தேர்வு கலந்தாய்வு அல்லது தகுதி அடிப்படையிலான நேரடிச் சேர்க்கை\n• **சேர்க்கை உதவி**: 044 4396 9956 / 9966 | WhatsApp: +91 78239 41999 | admissions.vdp@srmist.edu.in${LINKS}`,
      fees: `**கட்டணம் & கல்வி உதவித்தொகை**:\n\n• **ஆண்டு கல்வி கட்டணம்**: சுமார் ₹3,00,000 – ₹4,00,000 (பாடப்பிரிவு & கலந்தாய்வு பிரிவைப் பொறுத்து)\n• **உதவித்தொகை**: SRMJEEE தரவரிசை, +2 மதிப்பெண் மற்றும் விளையாட்டு சாதனைகளுக்கு கட்டணச் சலுகை உண்டு\n• **தொடர்பு**: 044 4396 9956 / +91 78239 41999 | admissions.vdp@srmist.edu.in${LINKS}`,
      hostel: `**விடுதி வசதிகள்** — SRMIST வடபழனி:\n\n• மாணவர்கள் மற்றும் மாணவிகளுக்குத் தனித்தனி பாதுகாப்பான AC / Non-AC விடுதிகள்\n• வட இந்திய & தென் இந்திய சத்தான உணவு, 24/7 Wi-Fi, CCTV பாதுகாப்பு, பயோமெட்ரிக் நுழைவு மற்றும் உடற்பயிற்சி கூடம்.${LINKS}`,
      location: `**வளாக முகவரி & மெட்ரோ வழிகள்**:\n\n• **முகவரி**: C-Block, No. 1, 100 Feet Road, SIMS மருத்துவமனை அருகில், வடபழனி, சென்னை – 600026\n• **மெட்ரோ**: வடபழனி மெட்ரோ நிலையம் (Green Line) — 2 நிமிட நடை (~150 மீ)\n• **விமான நிலையம் (MAA)**: ~12 கி.மீ (நேரடி Green Line மெட்ரோ)\n• **சென்னை சென்ட்ரல் (MAS)**: ~11 கி.மீ (நேரடி Green Line மெட்ரோ)\n• **கோயம்பேடு (CMBT)**: ~3.5 கி.மீ (2 மெட்ரோ நிறுத்தங்கள்)${MAP_LINKS}`,
      contact: `**அதிகாரப்பூர்வ சேர்க்கை அலுவலகம் (Admission Desk)**:\n\n• **தொலைபேசி**: 044 4396 9956 / 044 4396 9966\n• **மொபைல் & WhatsApp**: +91 78239 41999\n• **மின்னஞ்சல்**: admissions.vdp@srmist.edu.in\n• **நேரம்**: திங்கள் – சனி, காலை 9:00 – மாலை 5:00${LINKS}`,
      vision: `**துறையின் தொலைநோக்கு & இலக்கு (Vision & Mission)**:\n\n• **தொலைநோக்கு**: வளர்ந்து வரும் கணினி அறிவியல் துறைகளில் உலகத் தரம் வாய்ந்த கல்வி, ஆராய்ச்சி மற்றும் தொழில் துறை ஒத்துழைப்பு மூலம் நெறிமுறை சார்ந்த வல்லுநர்களை உருவாக்குதல்.\n• **இலக்கு**: நவீன கல்வி, தொழில்முனைவோர் திறன் மற்றும் சமூகப் பொறுப்புணர்வு கொண்ட பொறியாளர்களை உருவாக்குதல்.${LINKS}`,
      refusal: `மன்னிக்கவும், அந்தக் கோரிக்கைக்கு என்னால் பதிலளிக்க முடியாது. **SRM LEXA** ஆக, **SRMIST வடபழனி வளாகம்**, **CSE (Emerging Technologies)** சேர்க்கை, பாடப்பிரிவுகள், ஆய்வகங்கள் மற்றும் பயண வழிகள் தொடர்பான கேள்விகளுக்கு மட்டுமே மரியாதையுடன் உதவுவேன்.`,
      outOfScope: `நான் **SRM LEXA** — **SRMIST வடபழனி வளாகம்**, **CSE (Emerging Technologies)** பாடப்பிரிவுகள், 5 ஆய்வகங்கள், ஆசிரியர்கள், வேலைவாய்ப்பு, மற்றும் சென்னை மெட்ரோ/பயண வழிகளுக்காக மட்டுமே உதவுகிறேன்.\n\nமற்ற விவரங்களுக்கு **SRMIST வடபழனி சேர்க்கை அலுவலகத்தை** தொடர்பு கொள்ளவும்:\n• **தொலைபேசி**: 044 4396 9956 / 9966 · **WhatsApp**: +91 78239 41999\n• **மின்னஞ்சல்**: admissions.vdp@srmist.edu.in${LINKS}`
    },
    suggestions: {
      courses: ["5 ஆய்வகங்களைப் பற்றிச் சொல்லுங்கள்", "சேர்க்கை தகுதி மற்றும் கட்டணம் என்ன?", "HOD டாக்டர் பி. சித்ரா யார்?"],
      labs: ["Apple iMac M3 ஆய்வகம் பற்றிச் சொல்லுங்கள்", "எந்தெந்த B.Tech படிப்புகள் உள்ளன?", "வேலைவாய்ப்பு விவரங்கள் என்ன?"],
      campus: ["சென்னை மெட்ரோ மூலம் வளாகம் செல்வது எப்படி?", "விடுதி வசதிகள் உள்ளதா?", "சேர்க்கை அலுவலக எண் என்ன?"],
      general: ["B.Tech பாடப்பிரிவுகள் எவை?", "5 கணினி ஆய்வகங்கள் பற்றிச் சொல்லுங்கள்", "வடபழனி மெட்ரோ வழி என்ன?"]
    }
  },
  hi: {
    welcomePrefix: "स्वागत है",
    repeatHeader: "यहाँ आपका उत्तर दोहराया गया है:",
    learnMoreFooter: LINKS,
    topics: {
      greeting: "मैं **SRM LEXA** हूँ, SRMIST वडापलानी कैंपस के CSE (Emerging Technologies) विभाग का AI एडमिशन सहायक। आप मुझसे कोर्स, 5 लैब्स (Apple iMac M3 लैब सहित), HOD डॉ. पी. चित्रा, फैकल्टी, प्लेसमेंट और मेट्रो रूट के बारे में हिंदी में पूछ सकते हैं!",
      courses: `**प्रमुख पाठ्यक्रम (Courses)** — CSE (Emerging Technologies), SRMIST वडापलानी:\n\n• **B.Tech – Artificial Intelligence (AI)**\n• **B.Tech CSE – AI & Machine Learning (AI & ML)**\n• **B.Tech CSE – Big Data Analytics**\n• **B.Tech CSE – Cloud Computing**\n• **B.Tech CSE – Cyber Security**\n• **M.Tech CSE – AI & Machine Learning**\n\n✅ AICTE स्वीकृत, NAAC मान्यता प्राप्त पाठ्यक्रम एवं 100% प्लेसमेंट सहायता।${LINKS}`,
      labs: `CSE (Emerging Technologies) विभाग में **5 आधुनिक प्रयोगशालाएँ** (240+ सिस्टम, C-Block) हैं:\n\n1. **James Gosling Lab** (1st Floor, A Wing) — 60+1 HP i7-12700 सिस्टम\n2. **Bharat Ratna Dr. A. P. J. Abdul Kalam Lab** (1st Floor, B Wing) — 30 HP i7 (13th Gen), Windows 10 Pro / Red Hat Linux\n3. **Padma Vibhushan Shri Ratan Naval Tata Lab (Apple iMac Lab)** (1st Floor, B Wing) — 30 Apple iMac M3 (24" 4.5K Retina, Xcode 16, Swift 6)\n4. **John Hop Croft Lab** (2nd Floor, D Wing) — 59 HP i5-14500 सिस्टम\n5. **Tim Berners Lee Lab** (2nd Floor, D Wing) — 60 HP i5-14500 सिस्टम${LINKS}`,
      hod: `**डॉ. पी. चित्रा (Dr. P. Chithra)** — प्रोफेसर और विभागाध्यक्ष (HOD), CSE (Emerging Technologies), SRMIST वडापलानी कैंपस।\n\n• **अतिरिक्त भूमिकाएँ**: SRMVDP ACM Student Chapter अध्यक्ष एवं Board of Studies सदस्य\n• **एडमिशन हेल्पलाइन**: 044 4396 9956 / 044 4396 9966 | WhatsApp: +91 78239 41999\n• **ईमेल**: admissions.vdp@srmist.edu.in${LINKS}`,
      faculty: `**आधिकारिक फैकल्टी निर्देशिका** — CSE (Emerging Technologies):\n\n• **HOD**: डॉ. पी. चित्रा (Professor & HOD)\n• **एसोसिएट प्रोफेसर**: डॉ. एन. भारती गोपालसामी, डॉ. सी. महेश, डॉ. बी. धियानेश, डॉ. एम. उलगम्मै, डॉ. जे. अरुण नेहरू\n• **असिस्टेंट प्रोफेसर एवं लैब स्टाफ**: डॉ. एस. जयलक्ष्मी, डॉ. आर. गायत्री, डॉ. जी. जेसी सुजाना, श्री एम. राजवेल सहित 25+ अनुभवी शिक्षक और तकनीकी विशेषज्ञ।${LINKS}`,
      clubs: `**क्लब और अंतर्राष्ट्रीय कार्यक्रम (Clubs & SAP)**:\n\n• **तकनीकी क्लब**: Exadata Club, NextGen Intelligence Club, White Hat Hackers Club (WHHC), SRMVDP ACM Student Chapter, ArrowDev Club।\n• **Semester Abroad Programme (SAP)**: MIT, Carnegie Mellon, UC Davis, NUS, Lancaster UK जैसे विश्व स्तरीय विश्वविद्यालयों में अध्ययन के अवसर।${LINKS}`,
      placements: `**प्लेसमेंट और शीर्ष रिक्रूटर्स** — SRMIST वडापलानी CSE (ETECH):\n\n• **प्लेसमेंट दर**: 95%+ योग्य छात्रों का सफल प्लेसमेंट\n• **उच्चतम पैकेज**: ₹40+ LPA | **औसत पैकेज**: ₹7.5 – ₹9.5 LPA\n• **प्रमुख कंपनियाँ**: Google, Microsoft, Amazon, Adobe, Cisco, PayPal, Zoho, TCS Digital, Infosys।\n\n🔗 [SRMIST Placements](${PLACEMENT_URL}) · [CSE (ETECH) Portal](${DEPT_URL})`,
      admissions: `**प्रवेश प्रक्रिया एवं पात्रता**:\n\n• **पात्रता**: 10+2 (भौतिकी, रसायन विज्ञान, गणित - PCM) न्यूनतम 50%–60% अंकों के साथ उत्तीर्ण\n• **प्रवेश माध्यम**: SRMJEEE काउंसलिंग या मेरिट आधारित सीधा प्रवेश\n• **संपर्क**: 044 4396 9956 / 9966 | WhatsApp: +91 78239 41999 | admissions.vdp@srmist.edu.in${LINKS}`,
      fees: `**शुल्क संरचना एवं छात्रवृत्ति**:\n\n• **वार्षिक ट्यूशन शुल्क**: लगभग ₹3,00,000 – ₹4,00,000 प्रति वर्ष (कोर्स एवं श्रेणी के अनुसार)\n• **छात्रवृत्ति**: SRMJEEE रैंक, बोर्ड टॉपर्स एवं खेल उपलब्धियों पर मेरिट स्कॉलरशिप उपलब्ध\n• **संपर्क**: 044 4396 9956 / +91 78239 41999 | admissions.vdp@srmist.edu.in${LINKS}`,
      hostel: `**छात्रावास सुविधाएँ (Hostel)** — SRMIST वडापलानी:\n\n• छात्रों एवं छात्राओं के लिए अलग सुरक्षित AC और Non-AC हॉस्टल\n• पौष्टिक उत्तर एवं दक्षिण भारतीय भोजन, 24/7 Wi-Fi, CCTV सुरक्षा, बायोमेट्रिक प्रवेश और जिम।${LINKS}`,
      location: `**कैंपस पता, दूरी और मेट्रो कनेक्टिविटी**:\n\n• **पता**: C-Block, No. 1, 100 Feet Road, SIMS अस्पताल के पास, वडापलानी, चेन्नई – 600026\n• **मेट्रो**: वडापलानी मेट्रो स्टेशन (Green Line) — केवल 2 मिनट की पैदल दूरी (~150 मीटर)\n• **चेन्नई एयरपोर्ट (MAA)**: ~12 किमी (सीधी Green Line मेट्रो)\n• **चेन्नई सेंट्रल (MAS)**: ~11 किमी (सीधी Green Line मेट्रो)\n• **कोयम्बेडु (CMBT)**: ~3.5 किमी (2 मेट्रो स्टॉप)${MAP_LINKS}`,
      contact: `**एडमिशन डेस्क संपर्क**:\n\n• **लैंडलाइन**: 044 4396 9956 / 044 4396 9966\n• **मोबाइल & WhatsApp**: +91 78239 41999\n• **ईमेल**: admissions.vdp@srmist.edu.in\n• **समय**: सोमवार – शनिवार, सुबह 9:00 से शाम 5:00 बजे तक${LINKS}`,
      vision: `**विभाग का विजन और मिशन**:\n\n• **विजन**: उद्योग और प्रमुख विश्वविद्यालयों के सहयोग से उभरती कंप्यूटर विज्ञान तकनीकों में विश्व स्तर पर मान्यता प्राप्त शिक्षा और नैतिक मूल्यों को बढ़ावा देना।\n• **मिशन**: मजबूत तकनीकी आधार, नवाचार, उद्यमशीलता और सामाजिक जिम्मेदारी से युक्त पेशेवर तैयार करना।${LINKS}`,
      refusal: `क्षमा करें, मैं इस अनुरोध का उत्तर नहीं दे सकता। **SRM LEXA** के रूप में मैं केवल **SRMIST वडापलानी कैंपस**, **CSE (Emerging Technologies)** प्रवेश, पाठ्यक्रम, लैब्स और कैंपस यात्रा से जुड़े सम्मानजनक प्रश्नों में सहायता करता हूँ।`,
      outOfScope: `मैं **SRM LEXA** हूँ, जो **SRMIST वडापलानी कैंपस**, **CSE (Emerging Technologies)** (कोर्स, 5 लैब्स, HOD डॉ. पी. चित्रा, प्लेसमेंट, प्रवेश) और **चेन्नई मेट्रो/दूरी** से जुड़े प्रश्नों में सहायता के लिए समर्पित है।\n\nअन्य जानकारी के लिए **एडमिशन डेस्क** से संपर्क करें:\n• **फोन**: 044 4396 9956 / 9966 · **WhatsApp**: +91 78239 41999\n• **ईमेल**: admissions.vdp@srmist.edu.in${LINKS}`
    },
    suggestions: {
      courses: ["5 लैब्स के बारे में बताएं", "एडमिशन की पात्रता और फीस क्या है?", "HOD डॉ. पी. चित्रा कौन हैं?"],
      labs: ["Apple iMac M3 लैब के बारे में बताएं", "कौन-से B.Tech कोर्स उपलब्ध हैं?", "प्लेसमेंट रिकॉर्ड क्या है?"],
      campus: ["चेन्नई मेट्रो से कैंपस कैसे पहुँचें?", "क्या हॉस्टल सुविधा उपलब्ध है?", "एडमिशन डेस्क नंबर क्या है?"],
      general: ["कौन-से B.Tech कोर्स उपलब्ध हैं?", "5 कंप्यूटर लैब्स के बारे में बताएं", "वडापलानी मेट्रो रूट क्या है?"]
    }
  },
  te: {
    welcomePrefix: "స్వాగతం",
    repeatHeader: "సమాధానం ఇక్కడ మళ్ళీ ఇవ్వబడింది:",
    learnMoreFooter: LINKS,
    topics: {
      greeting: "నేను **SRM LEXA**, SRMIST వడపళని క్యాంపస్ CSE (Emerging Technologies) విభాగపు AI అడ్మిషన్ అసిస్టెంట్‌ని. కోర్సులు, 5 ల్యాబ్‌లు (Apple iMac M3 ల్యాబ్ సహా), HOD డా. పి. చిత్ర, ఫ్యాకల్టీ, ప్లేస్‌మెంట్స్ మరియు మెట్రో దారుల గురించి తెలుగులో అడగండి!",
      courses: `**ప్రధాన కోర్సులు** — CSE (Emerging Technologies), SRMIST వడపళని:\n\n• **B.Tech – Artificial Intelligence (AI)**\n• **B.Tech CSE – AI & Machine Learning (AI & ML)**\n• **B.Tech CSE – Big Data Analytics**\n• **B.Tech CSE – Cloud Computing**\n• **B.Tech CSE – Cyber Security**\n• **M.Tech CSE – AI & Machine Learning**\n\n✅ AICTE ఆమోదం, NAAC గుర్తింపు & 100% ప్లేస్‌మెంట్ సహాయం.${LINKS}`,
      labs: `CSE (Emerging Technologies) విభాగంలో **5 ఆధునిక ల్యాబ్‌లు** (240+ సిస్టమ్స్, C-Block) ఉన్నాయి:\n\n1. **James Gosling Lab** (1st Floor, A Wing) — 60+1 HP i7-12700\n2. **Bharat Ratna Dr. A. P. J. Abdul Kalam Lab** (1st Floor, B Wing) — 30 HP i7 13th Gen (Windows 10 Pro / Red Hat Linux)\n3. **Padma Vibhushan Shri Ratan Naval Tata Lab (Apple iMac Lab)** (1st Floor, B Wing) — 30 Apple iMac M3 (24" 4.5K Retina, Xcode 16, Swift 6)\n4. **John Hop Croft Lab** (2nd Floor, D Wing) — 59 HP i5-14500\n5. **Tim Berners Lee Lab** (2nd Floor, D Wing) — 60 HP i5-14500${LINKS}`,
      hod: `**డా. పి. చిత్ర (Dr. P. Chithra)** — ప్రొఫెసర్ & హెడ్ ఆఫ్ డిపార్ట్‌మెంట్ (HOD), CSE (Emerging Technologies), SRMIST వడపళని.\n\n• **సంప్రదింపు**: 044 4396 9956 / 9966 | WhatsApp: +91 78239 41999 | admissions.vdp@srmist.edu.in${LINKS}`,
      faculty: `**అధ్యాపక బృందం** — CSE (Emerging Technologies):\n\n• **HOD**: డా. పి. చిత్ర\n• **అసోసియేట్ ప్రొఫెసర్లు**: డా. N. భారతి గోపాలసామి, డా. C. మహేష్, డా. B. ధ్యానేష్, డా. M. ఉలగమ్మై, డా. J. అరుణ్ నెహ్రూ\n• 25+ PhD/సీనియర్ అసిస్టెంట్ ప్రొఫెసర్లు & టెక్నికల్ సిబ్బంది వ్యక్తిగత మెంటర్‌షిప్ అందిస్తారు.${LINKS}`,
      clubs: `**క్లబ్‌లు & SAP**: Exadata Club, NextGen Intelligence Club, White Hat Hackers Club (WHHC), SRMVDP ACM Student Chapter, ArrowDev Club. MIT, CMU, UC Davis, NUS వంటి విశ్వవిద్యాలయాలతో Semester Abroad Programme (SAP) ఉంది.${LINKS}`,
      placements: `**ప్లేస్‌మెంట్ రికార్డు**: 95%+ ప్లేస్‌మెంట్ రేటు · అత్యధిక ప్యాకేజీ **₹40+ LPA** · సగటు **₹7.5–9.5 LPA** · Google, Microsoft, Amazon, Adobe, Cisco, Zoho, TCS Digital.\n\n🔗 [SRMIST Placements](${PLACEMENT_URL})`,
      admissions: `**అడ్మిషన్ ప్రక్రియ**: 10+2 (PCM) 50%–60% మార్కులతో ఉత్తీర్ణత, SRMJEEE కౌన్సెలింగ్ లేదా మెరిట్ అడ్మిషన్.\n• **సంప్రదించండి**: 044 4396 9956 / +91 78239 41999 | admissions.vdp@srmist.edu.in${LINKS}`,
      fees: `**ఫీజు వివరాలు**: వార్షిక ట్యూషన్ ఫీజు సుమారు ₹3,00,000 – ₹4,00,000. SRMJEEE ర్యాంక్ & బోర్డ్ టాపర్లకు స్కాలర్‌షిప్‌లు కలవు. వివరాలు: +91 78239 41999.${LINKS}`,
      hostel: `**హాస్టల్ వసతి**: బాలురు మరియు బాలికలకు వేర్వేరు AC/Non-AC హాస్టళ్లు, పౌష్టిక ఉత్తర/దక్షిణ భారతీయ భోజనం, 24/7 Wi-Fi, CCTV మరియు జిమ్ కలవు.${LINKS}`,
      location: `**క్యాంపస్ చిరునామా & మెట్రో**: C-Block, No. 1, 100 Feet Road, వడపళని, చెన్నై – 600026.\n• **వడపళని మెట్రో (Green Line)**: 2 నిమిషాల నడక (~150 మీ)\n• **ఎయిర్‌పోర్ట్ (MAA)**: ~12 కి.మీ | **సెంట్రల్ స్టేషన్ (MAS)**: ~11 కి.మీ | **CMBT**: ~3.5 కి.మీ${MAP_LINKS}`,
      contact: `**అడ్మిషన్ డెస్క్**: ఫోన్: 044 4396 9956 / 9966 | మొబైల్ & WhatsApp: +91 78239 41999 | ఇమెయిల్: admissions.vdp@srmist.edu.in${LINKS}`,
      vision: `**విజన్ & మిషన్**: పరిశ్రమలు మరియు ప్రపంచ విశ్వవిద్యాలయాల సహకారంతో కంప్యూటర్ సైన్స్‌లో నాణ్యమైన విద్య, పరిశోధన మరియు నైతిక విలువలతో కూడిన నిపుణులను తీర్చిదిద్దడం.${LINKS}`,
      refusal: `క్షమించండి, ఈ అభ్యర్థనకు నేను సమాధానం ఇవ్వలేను. **SRM LEXA** గా, SRMIST వడపళని క్యాంపస్ మరియు CSE అడ్మిషన్లకు సంబంధించిన ప్రశ్నలకు మాత్రమే సహాయం చేస్తాను.`,
      outOfScope: `నేను **SRM LEXA**, SRMIST వడపళని క్యాంపస్, CSE (Emerging Technologies) మరియు మెట్రో దారుల కోసం మాత్రమే సహాయం చేస్తాను. ఇతర వివరాలకు అడ్మిషన్ డెస్క్‌ను సంప్రదించండి: **044 4396 9956 / +91 78239 41999** · **admissions.vdp@srmist.edu.in**${LINKS}`
    },
    suggestions: {
      courses: ["5 ల్యాబ్‌ల గురించి చెప్పండి", "అడ్మిషన్ అర్హత మరియు ఫీజు ఎంత?", "HOD డా. పి. చిత్ర ఎవరు?"],
      labs: ["Apple iMac M3 ల్యాబ్ వివరాలు?", "ఏ B.Tech కోర్సులు ఉన్నాయి?", "ప్లేస్‌మెంట్ వివరాలు ఏమిటి?"],
      campus: ["చెన్నై మెట్రో ద్వారా క్యాంపస్‌కు ఎలా చేరుకోవాలి?", "హాస్టల్ సౌకర్యం ఉందా?", "అడ్మిషన్ డెస్క్ నంబర్?"],
      general: ["B.Tech కోర్సులు ఏవి ఉన్నాయి?", "5 కంప్యూటర్ ల్యాబ్‌ల గురించి చెప్పండి", "వడపళని మెట్రో దారి ఎలా?"]
    }
  }
};

// Concise, grammatical native-script templates for the remaining 19 official Indian languages
interface CompactSpec {
  welcome: string;
  repeat: string;
  intro: string;
  coursesTitle: string;
  coursesNote: string;
  labsTitle: string;
  labsNote: string;
  hodTitle: string;
  facultyTitle: string;
  clubsTitle: string;
  placementsTitle: string;
  admissionsTitle: string;
  feesTitle: string;
  hostelTitle: string;
  locationTitle: string;
  metroNote: string;
  contactTitle: string;
  visionTitle: string;
  refusal: string;
  outOfScope: string;
  sug: [string, string, string];
}

function buildPackFromSpec(s: CompactSpec): LangPack {
  const courses = `**${s.coursesTitle}** — CSE (Emerging Technologies), SRMIST Vadapalani:\n• **B.Tech – Artificial Intelligence**\n• **B.Tech CSE – AI & Machine Learning**\n• **B.Tech CSE – Big Data Analytics**\n• **B.Tech CSE – Cloud Computing**\n• **B.Tech CSE – Cyber Security**\n• **M.Tech CSE – AI & Machine Learning**\n${s.coursesNote}${LINKS}`;
  const labs = `**${s.labsTitle}** (240+ Systems, C-Block):\n1. **James Gosling Lab** (60+1 HP i7-12700)\n2. **Bharat Ratna Dr. A. P. J. Abdul Kalam Lab** (30 HP i7 13th Gen, Linux/Win10)\n3. **Padma Vibhushan Shri Ratan Naval Tata Apple iMac M3 Lab** (30 Apple iMac M3 24" 4.5K Retina, Swift 6, Xcode 16)\n4. **John Hop Croft Lab** (59 HP i5-14500)\n5. **Tim Berners Lee Lab** (60 HP i5-14500)\n${s.labsNote}${LINKS}`;
  const hod = `**${s.hodTitle}**: **Dr. P. Chithra** (Professor & HOD, CSE Emerging Technologies · Chair, ACM Student Chapter)\n📞 044 4396 9956 / 9966 · 📱 +91 78239 41999 · ✉️ admissions.vdp@srmist.edu.in${LINKS}`;
  const faculty = `**${s.facultyTitle}** — HOD **Dr. P. Chithra**, Associate Professors (**Dr. N. Bharathi Gopalsamy, Dr. C. Mahesh, Dr. B. Dhiyanesh, Dr. M. Ulagammai, Dr. J. Arun Nehru**) & 20+ Assistant Professors & Technical Staff.${LINKS}`;
  const clubs = `**${s.clubsTitle}**: Exadata Club, NextGen Intelligence Club, White Hat Hackers Club (WHHC), SRMVDP ACM Student Chapter, ArrowDev Club & Semester Abroad Programme (SAP: MIT, CMU, UC Davis, NUS, Lancaster UK).${LINKS}`;
  const placements = `**${s.placementsTitle}**: 95%+ Placement · ₹40+ LPA Highest · ₹7.5–9.5 LPA Average · Google, Microsoft, Amazon, Adobe, Cisco, PayPal, Zoho, TCS Digital.\n🔗 [SRMIST Placements](${PLACEMENT_URL})${LINKS}`;
  const admissions = `**${s.admissionsTitle}**: 10+2 PCM (50%–60%) · SRMJEEE / Merit Counseling · 📞 044 4396 9956 / +91 78239 41999 · ✉️ admissions.vdp@srmist.edu.in${LINKS}`;
  const fees = `**${s.feesTitle}**: ~₹3,00,000 – ₹4,00,000 / Year · Merit Scholarships · 📞 044 4396 9956 / +91 78239 41999${LINKS}`;
  const hostel = `**${s.hostelTitle}**: AC / Non-AC Hostels, North & South Indian Mess, 24/7 Wi-Fi, CCTV & Gym.${LINKS}`;
  const location = `**${s.locationTitle}**: C-Block, No. 1, 100 Feet Road, Vadapalani, Chennai – 600026.\n🚇 ${s.metroNote} · Airport (MAA) ~12 km · Central (MAS) ~11 km · CMBT ~3.5 km${MAP_LINKS}`;
  const contact = `**${s.contactTitle}**: 📞 044 4396 9956 / 9966 · 📱 +91 78239 41999 · ✉️ admissions.vdp@srmist.edu.in (Mon–Sat 9 AM – 5 PM)${LINKS}`;
  const vision = `**${s.visionTitle}**: Globally recognized CSE Emerging Technologies education, industry/university research & ethical engineering.${LINKS}`;

  return {
    welcomePrefix: s.welcome,
    repeatHeader: s.repeat,
    learnMoreFooter: LINKS,
    topics: {
      greeting: s.intro,
      courses,
      labs,
      hod,
      faculty,
      clubs,
      placements,
      admissions,
      fees,
      hostel,
      location,
      contact,
      vision,
      refusal: s.refusal,
      outOfScope: `${s.outOfScope}\n📞 044 4396 9956 / 9966 · 📱 +91 78239 41999 · ✉️ admissions.vdp@srmist.edu.in${LINKS}`,
    },
    suggestions: {
      courses: s.sug,
      labs: s.sug,
      campus: s.sug,
      general: s.sug,
    },
  };
}

const COMPACT_SPECS: Record<string, CompactSpec> = {
  as: {
    welcome: "স্বাগতম",
    repeat: "উত্তৰটো ইয়াত পুনৰ দিয়া হ'ল:",
    intro: "মই **SRM LEXA**, SRMIST ভদাপালানি কেম্পাছৰ CSE (Emerging Technologies) বিভাগৰ AI নামভৰ্তি সহায়িকা। পাঠ্যক্ৰম, ৫টা লেব (Apple iMac M3 লেব সহ), HOD ড° পি. চিত্ৰা, শিক্ষক আৰু মেট্ৰ' পথৰ বিষয়ে অসমীয়াত সোধক!",
    coursesTitle: "বিশেষ পাঠ্যক্ৰম (Courses)",
    coursesNote: "✅ AICTE অনুমোদিত, NAAC স্বীকৃত আৰু ১০০% প্লেচমেণ্ট সহায়।",
    labsTitle: "৫টা আধুনিক কম্পিউটাৰ লেব",
    labsNote: "UG/PG ছাত্ৰ-ছাত্ৰী আৰু প্লেচমেণ্ট পৰীক্ষাৰ বাবে ব্যৱহৃত।",
    hodTitle: "বিভাগীয় মুৰব্বী (HOD)",
    facultyTitle: "শিক্ষকসকলৰ তালিকা",
    clubsTitle: "ক্লাব আৰু SAP",
    placementsTitle: "প্লেচমেণ্ট তথ্য",
    admissionsTitle: "নামভৰ্তি প্ৰক্ৰিয়া (SRMJEEE / ১০+২ PCM)",
    feesTitle: "মাচুল আৰু বৃত্তি",
    hostelTitle: "হোষ্টেল সুবিধা",
    locationTitle: "কেম্পাছ ঠিকনা আৰু মেট্ৰ'",
    metroNote: "ভদাপালানি মেট্ৰ' (Green Line) — ২ মিনিট খোজ কঢ়া পথ (~১৫০ মিটাৰ)",
    contactTitle: "নামভৰ্তি ডেস্ক যোগাযোগ",
    visionTitle: "দৃষ্টিভংগী আৰু লক্ষ্য",
    refusal: "ক্ষমা কৰিব, মই এই অনুৰোধৰ উত্তৰ দিব নোৱাৰোঁ। মই কেৱল SRMIST ভদাপালানি কেম্পাছ আৰু CSE নামভৰ্তি সম্পৰ্কীয় শ্ৰদ্ধাপূৰ্ণ প্ৰশ্নত সহায় কৰোঁ।",
    outOfScope: "মই **SRM LEXA**, SRMIST ভদাপালানি CSE (Emerging Technologies) আৰু মেট্ৰ' পথৰ বাবে সহায় কৰোঁ। অধিক তথ্যৰ বাবে নামভৰ্তি ডেস্কত যোগাযোগ কৰক:",
    sug: ["কি কি B.Tech পাঠ্যক্ৰম আছে?", "৫টা লেবৰ বিষয়ে জনাওক", "ভদাপালানি মেট্ৰ' পথ কি?"]
  },
  bn: {
    welcome: "স্বাগতম",
    repeat: "উত্তরটি এখানে পুনরায় দেওয়া হলো:",
    intro: "আমি **SRM LEXA**, SRMIST ভদাপালানি ক্যাম্পাসের CSE (Emerging Technologies) বিভাগের AI ভর্তি সহায়িকা। কোর্স, ৫টি ল্যাব (Apple iMac M3 ল্যাব সহ), HOD ড. পি. চিত্রা, শিক্ষক ও মেট্রো রুট সম্পর্কে বাংলায় জিজ্ঞাসা করুন!",
    coursesTitle: "বিশেষ কোর্সসমূহ",
    coursesNote: "✅ AICTE অনুমোদিত, NAAC স্বীকৃত এবং ১০০% প্লেসমেন্ট সহায়তা।",
    labsTitle: "৫টি আধুনিক কম্পিউটিং ল্যাব",
    labsNote: "UG/PG শিক্ষার্থী ও প্লেসমেন্ট পরীক্ষার জন্য ব্যবহৃত।",
    hodTitle: "বিভাগীয় প্রধান (HOD)",
    facultyTitle: "ফ্যাকাল্টি তালিকা",
    clubsTitle: "ক্লাব ও SAP",
    placementsTitle: "প্লেসমেন্ট রেকর্ড",
    admissionsTitle: "ভর্তি প্রক্রিয়া ও যোগ্যতা",
    feesTitle: "টিউশন ফি ও বৃত্তি",
    hostelTitle: "হোস্টেল সুবিধা",
    locationTitle: "ক্যাম্পাস ঠিকানা ও মেট্রো",
    metroNote: "ভদাপালানি মেট্রো স্টেশন (Green Line) — ২ মিনিটের হাঁটা পথ (~১৫০ মিটার)",
    contactTitle: "ভর্তি ডেস্ক যোগাযোগ",
    visionTitle: "ভিশন ও মিশন",
    refusal: "দুঃখিত, আমি এই অনুরোধের উত্তর দিতে পারব না। **SRM LEXA** হিসেবে আমি কেবল SRMIST ভদাপালানি ক্যাম্পাস ও ভর্তি সংক্রান্ত প্রশ্নে সহায়তা করি।",
    outOfScope: "আমি **SRM LEXA**, SRMIST ভদাপালানি CSE (Emerging Technologies) ও মেট্রো যাতায়াত সহায়িকা। অন্যান্য তথ্যের জন্য ভর্তি ডেস্কে যোগাযোগ করুন:",
    sug: ["কোন কোন B.Tech কোর্স আছে?", "৫টি ল্যাব সম্পর্কে বলুন", "মেট্রোতে ক্যাম্পাসে কীভাবে যাব?"]
  },
  brx: {
    welcome: "बरायबाय",
    repeat: "फिननायखौ बेयाव फिन होनाय जाबाय:",
    intro: "आं **SRM LEXA**, SRMIST बडापालानि केम्पासनि CSE (Emerging Technologies) बिफाननि AI एडमिसन मददगार। कर्स, ५ लेब (Apple iMac M3 लेबजों), HOD डा. पि. चित्रा आरो मेट्र' लामा सोमोन्दै सों!",
    coursesTitle: "गुबै कर्सफोर (Featured Courses)",
    coursesNote: "✅ AICTE गनायथि, NAAC मान्यता आरो १००% प्लेसमेन्ट मदद।",
    labsTitle: "५ गोदान कम्प्युटिं लेबफोर",
    labsNote: "UG/PG फरायसाफोर आरो प्लेसमेन्ट आनजादनि थाखाय बाहायनाय जायो।",
    hodTitle: "बिफान दैदेनगिरि (HOD)",
    facultyTitle: "फोरोंगिरि फारिलाइ",
    clubsTitle: "क्लाब आरो SAP",
    placementsTitle: "प्लेसमेन्ट रेकर्ड",
    admissionsTitle: "एडमिसन राहा (SRMJEEE / १०+२ PCM)",
    feesTitle: "फिस आरो स्कलारसिप",
    hostelTitle: "हस्टेल खाबु",
    locationTitle: "केम्पास जायगा आरो मेट्र'",
    metroNote: "बडापालानि मेट्र' स्टेसन (Green Line) — २ मिनिटनि लामा (~१५० मिटार)",
    contactTitle: "एडमिसन डेस्क सोमोन्दो",
    visionTitle: "नोजोर आरो थांखि",
    refusal: "निमाहा हो, आं बे सोंनायनि फिननाय होनो हाया। आं **SRMIST बडापालानि** आरो CSE एडमिसन सोमोन्दै सोंनायावसो मदद खालामो।",
    outOfScope: "आं **SRM LEXA**, SRMIST बडापालानि केम्पास आरो CSE (Emerging Technologies) नि थाखाय मदद खालामो। गुबुन खौरांनि थाखाय एडमिसन डेस्कजों सोमोन्दो खालाम:",
    sug: ["मा मा B.Tech कर्स दं?", "५ लेबनि सोमोन्दै खिन्था", "मेट्र'जों माबोरै थांनो?"]
  },
  doi: {
    welcome: "सुआगत ऐ",
    repeat: "जवाब इत्थै दुबारा दित्ता गेआ ऐ:",
    intro: "अऊं **SRM LEXA** आं, SRMIST वडापलानी कैंपस दे CSE (Emerging Technologies) विभाग दी AI एडमिशन मददगार। तुस कोर्स, ५ लैब (Apple iMac M3 लैब समेत), HOD डॉ. पी. चित्रा ते मेट्रो रस्ते बारे डोगरी च पुच्छी सकदे ओ!",
    coursesTitle: "खास कोर्स (Featured Courses)",
    coursesNote: "✅ AICTE मंजूरशुदा, NAAC मान्यता प्राप्त ते १००% प्लेसमेंट मदद।",
    labsTitle: "५ आधुनिक कंप्यूटर लैब",
    labsNote: "UG/PG छात्रें ते प्लेसमेंट टेस्ट लेई इस्तेमाल हुंदियाँ न।",
    hodTitle: "विभाग मुखी (HOD)",
    facultyTitle: "फैकल्टी लिस्ट",
    clubsTitle: "क्लब ते SAP",
    placementsTitle: "प्लेसमेंट रिकार्ड",
    admissionsTitle: "दाखला प्रक्रिया (SRMJEEE / १०+२ PCM)",
    feesTitle: "फीस ते स्कॉलरशिप",
    hostelTitle: "हॉस्टल सुविधा",
    locationTitle: "कैंपस पता ते मेट्रो",
    metroNote: "वडापलानी मेट्रो स्टेशन (Green Line) — २ मिंट पैदल रस्ता (~१५० मीटर)",
    contactTitle: "एडमिशन डेस्क संपर्क",
    visionTitle: "विजन ते मिशन",
    refusal: "माफ करयो, अऊं इस सवाल दा जवाब नेईं देई सकदी। अऊं सिर्फ SRMIST वडापलानी कैंपस ते एडमिशन बारे मदद करदी आं।",
    outOfScope: "अऊं **SRM LEXA** आं, SRMIST वडापलानी CSE (Emerging Technologies) ते कैंपस रस्ते लेई मदद करदी आं। होर जानकारी लेई एडमिशन डेस्क कन्नै संपर्क करो:",
    sug: ["केह्ड़े B.Tech कोर्स न?", "५ लैबें बारे दस्सो", "मेट्रो कन्नै कैंपस कियां पुज्जना?"]
  },
  gu: {
    welcome: "સ્વાગત છે",
    repeat: "જવાબ અહીં ફરીથી આપેલ છે:",
    intro: "હું **SRM LEXA** છું, SRMIST વડાપલાની કેમ્પસના CSE (Emerging Technologies) વિભાગની AI એડમિશન સહાયક. કોર્સ, 5 લેબ્સ (Apple iMac M3 લેબ સહિત), HOD ડૉ. પી. ચિત્રા અને મેટ્રો રૂટ વિશે ગુજરાતીમાં પૂછો!",
    coursesTitle: "મુખ્ય અભ્યાસક્રમો",
    coursesNote: "✅ AICTE માન્ય, NAAC માન્યતા પ્રાપ્ત અને 100% પ્લેસમેન્ટ સપોર્ટ.",
    labsTitle: "5 આધુનિક કમ્પ્યુટિંગ લેબ્સ",
    labsNote: "UG/PG વિદ્યાર્થીઓ અને પ્લેસમેન્ટ ટેસ્ટ માટે ઉપયોગમાં લેવાય છે.",
    hodTitle: "વિભાગના વડા (HOD)",
    facultyTitle: "ફેકલ્ટી ડિરેક્ટરી",
    clubsTitle: "ક્લબ્સ અને SAP",
    placementsTitle: "પ્લેસમેન્ટ રેકોર્ડ",
    admissionsTitle: "એડમિશન પ્રક્રિયા (SRMJEEE / 10+2 PCM)",
    feesTitle: "ફી અને શિષ્યવૃત્તિ",
    hostelTitle: "હોસ્ટેલ સુવિધા",
    locationTitle: "કેમ્પસ સરનામું અને મેટ્રો",
    metroNote: "વડાપલાની મેટ્રો સ્ટેશન (Green Line) — 2 મિનિટ ચાલવાનું (~150 મી)",
    contactTitle: "એડમિશન ડેસ્ક સંપર્ક",
    visionTitle: "વિઝન અને મિશન",
    refusal: "માફ કરશો, હું આ વિનંતીનો જવાબ આપી શકતી નથી. હું માત્ર **SRMIST વડાપલાની કેમ્પસ** અને **CSE એડમિશન** સંબંધિત પ્રશ્નોમાં મદદ કરું છું.",
    outOfScope: "હું **SRM LEXA** છું, SRMIST વડાપલાની CSE (Emerging Technologies) અને કેમ્પસ મુસાફરી માટે સહાયક. વધુ વિગત માટે એડમિશન ડેસ્કનો સંપર્ક કરો:",
    sug: ["કયા B.Tech કોર્સ ઉપલબ્ધ છે?", "5 લેબ્સ વિશે જણાવો", "મેટ્રો દ્વારા કેમ્પસ કેવી રીતે પહોંચવું?"]
  },
  kn: {
    welcome: "ಸ್ವಾಗತ",
    repeat: "ಉತ್ತರವನ್ನು ಇಲ್ಲಿ ಮತ್ತೆ ನೀಡಲಾಗಿದೆ:",
    intro: "ನಾನು **SRM LEXA**, SRMIST ವಡಪಳನಿ ಕ್ಯಾಂಪಸ್‌ನ CSE (Emerging Technologies) ವಿಭಾಗದ AI ಪ್ರವೇಶ ಸಹಾಯಕಿ. ಕೋರ್ಸ್‌ಗಳು, 5 ಲ್ಯಾಬ್‌ಗಳು (Apple iMac M3 ಲ್ಯಾಬ್ ಸೇರಿ), HOD ಡಾ. ಪಿ. ಚಿತ್ರಾ ಮತ್ತು ಮೆಟ್ರೋ ಮಾರ್ಗದ ಬಗ್ಗೆ ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ!",
    coursesTitle: "ಪ್ರಮುಖ ಕೋರ್ಸ್‌ಗಳು",
    coursesNote: "✅ AICTE ಅನುಮೋದಿತ, NAAC ಮಾನ್ಯತೆ ಮತ್ತು 100% ಪ್ಲೇಸ್‌ಮೆಂಟ್ ಸಹಾಯ.",
    labsTitle: "5 ಅತ್ಯಾಧುನಿಕ ಕಂಪ್ಯೂಟಿಂಗ್ ಲ್ಯಾಬ್‌ಗಳು",
    labsNote: "UG/PG ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಪ್ಲೇಸ್‌ಮೆಂಟ್ ಪರೀಕ್ಷೆಗಳಿಗೆ ಬಳಸಲಾಗುತ್ತದೆ.",
    hodTitle: "ವಿಭಾಗದ ಮುಖ್ಯಸ್ಥರು (HOD)",
    facultyTitle: "ಬೋಧಕ ವರ್ಗ",
    clubsTitle: "ಕ್ಲಬ್‌ಗಳು ಮತ್ತು SAP",
    placementsTitle: "ಪ್ಲೇಸ್‌ಮೆಂಟ್ ವಿವರ",
    admissionsTitle: "ಪ್ರವೇಶ ಪ್ರಕ್ರಿಯೆ (SRMJEEE / 10+2 PCM)",
    feesTitle: "ಶುಲ್ಕ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ",
    hostelTitle: "ಹಾಸ್ಟೆಲ್ ಸೌಲಭ್ಯ",
    locationTitle: "ಕ್ಯಾಂಪಸ್ ವಿಳಾಸ ಮತ್ತು ಮೆಟ್ರೋ",
    metroNote: "ವಡಪಳನಿ ಮೆಟ್ರೋ ನಿಲ್ದಾಣ (Green Line) — 2 ನಿಮಿಷ ನಡಿಗೆ (~150 ಮೀ)",
    contactTitle: "ಪ್ರವೇಶ ಕಚೇರಿ ಸಂಪರ್ಕ",
    visionTitle: "ದೃಷ್ಟಿಕೋನ ಮತ್ತು ಗುರಿ",
    refusal: "ಕ್ಷಮಿಸಿ, ಈ ಪ್ರಶ್ನೆಗೆ ನಾನು ಉತ್ತರಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ. **SRMIST ವಡಪಳನಿ ಕ್ಯಾಂಪಸ್** ಮತ್ತು ಪ್ರವೇಶಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ಪ್ರಶ್ನೆಗಳಿಗೆ ಮಾತ್ರ ನಾನು ಸಹಾಯ ಮಾಡುತ್ತೇನೆ.",
    outOfScope: "ನಾನು **SRM LEXA**, SRMIST ವಡಪಳನಿ CSE (Emerging Technologies) ಮತ್ತು ಮೆಟ್ರೋ ಮಾರ್ಗಗಳಿಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಹೆಚ್ಚಿನ ಮಾಹಿತಿಗೆ ಪ್ರವೇಶ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ:",
    sug: ["ಯಾವ B.Tech ಕೋರ್ಸ್‌ಗಳಿವೆ?", "5 ಲ್ಯಾಬ್‌ಗಳ ಬಗ್ಗೆ ತಿಳಿಸಿ", "ಮೆಟ್ರೋ ಮೂಲಕ ಕ್ಯಾಂಪಸ್‌ಗೆ ಹೇಗೆ ತಲುಪುವುದು?"]
  },
  ks: {
    welcome: "خوش آمدید",
    repeat: "جواب چھُ ییتہِ دوبارٕ دِنہٕ آمُت:",
    intro: "بہٕ چھُس **SRM LEXA**، SRMIST وڈاپالانی کیمپس CSE (Emerging Technologies) شعبُک AI ایڈمیشن اسسٹنٹ۔ کورس، ۵ لیبز (Apple iMac M3 لیب سمیت)، HOD ڈاکٹر پی چترا تہٕ میٹرو وَتہِ ہُند مُتعلِق کٲشرِ منز پُژھیو!",
    coursesTitle: "اہم کورسز (Featured Courses)",
    coursesNote: "✅ AICTE منظور شدٕ، NAAC تصدیق شدٕ تہٕ ۱۰۰٪ پلیسمنٹ مدد۔",
    labsTitle: "۵ جدید کمپیوٹنگ لیبز",
    labsNote: "UG/PG طالب علمن تہٕ پلیسمنٹ ٹیسٹن خٲطرٕ استعمال گژھان۔",
    hodTitle: "شعبُک سربراہ (HOD)",
    facultyTitle: "فیکلٹی فہرست",
    clubsTitle: "کلبز تہٕ SAP",
    placementsTitle: "پلیسمنٹ ریکارڈ",
    admissionsTitle: "داخلہ طریقہ کار (SRMJEEE / ۱۰+۲ PCM)",
    feesTitle: "فیس تہٕ اسکالرشپ",
    hostelTitle: "ہاسٹل سہولیات",
    locationTitle: "کیمپس پتہ تہٕ میٹرو",
    metroNote: "وڈاپالانی میٹرو اسٹیشن (Green Line) — ۲ منٹ پیدل (~۱۵۰ میٹر)",
    contactTitle: "ایڈمیشن ڈیسک رابطہ",
    visionTitle: "وژن تہٕ مشن",
    refusal: "معاف کٔریو، بہٕ ہیکہٕ نہٕ امیُک جواب دِتھ۔ بہٕ چھُس صرف SRMIST وڈاپالانی کیمپس تہٕ داخلہ مُتعلِق سوالن منز مدد کران۔",
    outOfScope: "بہٕ چھُس **SRM LEXA**، SRMIST وڈاپالانی CSE تہٕ کیمپس سفر خٲطرٕ۔ مزید معلومات خٲطرٕ ایڈمیشن ڈیسکس سٟتؠ رابطہ کٔریو:",
    sug: ["کٔم B.Tech کورسز چھِ؟", "۵ لیبن ہُند مُتعلِق ونِو", "میٹرو ذریعی کیمپس کِتھ کَن واتِو؟"]
  },
  kok: {
    welcome: "येवकार",
    repeat: "जाप हांगा परत दिल्या:",
    intro: "हांव **SRM LEXA**, SRMIST वडापलानी कॅम्पसाच्या CSE (Emerging Technologies) विभागाची AI प्रवेश सहाय्यक. अभ्यासक्रम, ५ लॅब्स (Apple iMac M3 लॅब धरून), HOD डॉ. पी. चित्रा आनी मेट्रो मार्गाविशीं कोंकणींत विचारात!",
    coursesTitle: "मुखेल अभ्यासक्रम",
    coursesNote: "✅ AICTE मान्यता, NAAC दर्जा आनी १००% प्लेसमेंट आदार.",
    labsTitle: "५ आधुनिक संगणक प्रयोगशाळा",
    labsNote: "UG/PG विद्यार्थ्यांक आनी प्लेसमेंट परिक्षेखातीर वापरतात.",
    hodTitle: "विभाग प्रमुख (HOD)",
    facultyTitle: "प्राध्यापक वळेरी",
    clubsTitle: "क्लब्स आनी SAP",
    placementsTitle: "प्लेसमेंट म्हायती",
    admissionsTitle: "प्रवेश प्रक्रिया (SRMJEEE / १०+२ PCM)",
    feesTitle: "फी आनी शिष्यवृत्ती",
    hostelTitle: "वसतिगृह सुविधा",
    locationTitle: "कॅम्पस पत्ता आनी मेट्रो",
    metroNote: "वडापलानी मेट्रो स्टेशन (Green Line) — २ मिनिटां चलपाची वाट (~१५० मी)",
    contactTitle: "प्रवेश कक्ष संपर्क",
    visionTitle: "व्हिजन आनी मिशन",
    refusal: "माफ करात, हांव ह्या प्रश्नाची जाप दिवंक शकना. हांव फक्त SRMIST वडापलानी आनी प्रवेशाविशीं मदत करतां.",
    outOfScope: "हांव **SRM LEXA**, SRMIST वडापलानी CSE आनी कॅम्पस प्रवासाखातीर मदत करतां. चड म्हायतीखातीर प्रवेश कक्षाकडेन संपर्क साधात:",
    sug: ["खंयचे B.Tech कोर्स आसात?", "५ लॅबांविशीं सांगात", "मेट्रोन कॅम्पसाक कशें वचप?"]
  },
  mai: {
    welcome: "स्वागत अछि",
    repeat: "उत्तर एतय फेर सँ देल गेल अछि:",
    intro: "हम **SRM LEXA** छी, SRMIST वडापलानी कैंपसक CSE (Emerging Technologies) विभागक AI एडमिशन सहायक। कोर्स, ५ लैब (Apple iMac M3 लैब सहित), HOD डॉ. पी. चित्रा आ मेट्रो मार्गक विषय मे मैथिली मे पूछू!",
    coursesTitle: "प्रमुख पाठ्यक्रम",
    coursesNote: "✅ AICTE अनुमोदित, NAAC मान्यता प्राप्त आ १००% प्लेसमेंट सहायता।",
    labsTitle: "५ आधुनिक कंप्यूटर लैब",
    labsNote: "UG/PG छात्र आ प्लेसमेंट परीक्षा लेल उपयोग होइत अछि।",
    hodTitle: "विभागाध्यक्ष (HOD)",
    facultyTitle: "फैकल्टी निर्देशिका",
    clubsTitle: "क्लब आ SAP",
    placementsTitle: "प्लेसमेंट रिकॉर्ड",
    admissionsTitle: "नामांकन प्रक्रिया (SRMJEEE / १०+२ PCM)",
    feesTitle: "शुल्क आ छात्रवृत्ति",
    hostelTitle: "हॉस्टल सुविधा",
    locationTitle: "कैंपस पता आ मेट्रो",
    metroNote: "वडापलानी मेट्रो स्टेशन (Green Line) — २ मिनटक पैदल दूरी (~१५० मीटर)",
    contactTitle: "एडमिशन डेस्क संपर्क",
    visionTitle: "विजन आ मिशन",
    refusal: "क्षमा करू, हम ई प्रश्नक उत्तर नहि द सकैत छी। हम केवल SRMIST वडापलानी कैंपस आ नामांकन सँ जुड़ल प्रश्न मे सहायता करैत छी।",
    outOfScope: "हम **SRM LEXA** छी, SRMIST वडापलानी CSE आ मेट्रो जानकारी लेल समर्पित। आन जानकारी लेल एडमिशन डेस्क सँ संपर्क करू:",
    sug: ["कोन-कोन B.Tech कोर्स अछि?", "५ लैबक विषय मे बताउ", "मेट्रो सँ कैंपस कोना जायब?"]
  },
  ml: {
    welcome: "സ്വാഗതം",
    repeat: "ഉത്തരം ഇവിടെ വീണ്ടും നൽകിയിരിക്കുന്നു:",
    intro: "ഞാൻ **SRM LEXA**, SRMIST വടപളനി കാമ്പസിലെ CSE (Emerging Technologies) വിഭാഗത്തിന്റെ AI അഡ്മിഷൻ അസിസ്റ്റന്റ് ആണ്. കോഴ്സുകൾ, 5 ലാബുകൾ (Apple iMac M3 ലാബ് ഉൾപ്പെടെ), HOD ഡോ. പി. ചിത്ര, പ്ലേസ്‌മെന്റ്, മെട്രോ വഴികൾ എന്നിവ മലയാളത്തിൽ ചോദിക്കൂ!",
    coursesTitle: "പ്രധാന കോഴ്സുകൾ",
    coursesNote: "✅ AICTE അംഗീകൃതവും NAAC അക്രഡിറ്റേഷനും 100% പ്ലേസ്‌മെന്റ് സഹായവും.",
    labsTitle: "5 ആധുനിക കമ്പ്യൂട്ടിംഗ് ലാബുകൾ",
    labsNote: "UG/PG വിദ്യാർത്ഥികൾക്കും പ്ലേസ്‌മെന്റ് ടെസ്റ്റുകൾക്കുമായി ഉപയോഗിക്കുന്നു.",
    hodTitle: "വകുപ്പ് മേധാവി (HOD)",
    facultyTitle: "ഫാക്കൽറ്റി വിവരങ്ങൾ",
    clubsTitle: "ക്ലബ്ബുകളും SAP-യും",
    placementsTitle: "പ്ലേസ്‌മെന്റ് റെക്കോർഡ്",
    admissionsTitle: "അഡ്മിഷൻ പ്രക്രിയ (SRMJEEE / 10+2 PCM)",
    feesTitle: "ഫീസും സ്കോളർഷിപ്പും",
    hostelTitle: "ഹോസ്റ്റൽ സൗകര്യങ്ങൾ",
    locationTitle: "കാമ്പസ് വിലാസവും മെട്രോയും",
    metroNote: "വടപളനി മെട്രോ സ്റ്റേഷൻ (Green Line) — 2 മിനിറ്റ് നടക്കാവുന്ന ദൂരം (~150 മീ)",
    contactTitle: "അഡ്മിഷൻ ഡെസ്ക് ബന്ധപ്പെടാൻ",
    visionTitle: "വിഷനും മിഷനും",
    refusal: "ക്ഷമിക്കണം, ഈ ചോദ്യത്തിന് ഉത്തരം നൽകാൻ കഴിയില്ല. **SRMIST വടപളനി കാമ്പസ്** അഡ്മിഷനുമായി ബന്ധപ്പെട്ട കാര്യങ്ങളിൽ മാത്രമേ സഹായിക്കാനാകൂ.",
    outOfScope: "ഞാൻ **SRM LEXA**, SRMIST വടപളനി CSE (Emerging Technologies), മെട്രോ യാത്രാ വിവരങ്ങൾ എന്നിവയ്ക്കായി മാത്രമാണ്. കൂടുതൽ വിവരങ്ങൾക്ക് അഡ്മിഷൻ ഡെസ്കുമായി ബന്ധപ്പെടുക:",
    sug: ["ഏതൊക്കെ B.Tech കോഴ്സുകൾ ഉണ്ട്?", "5 ലാബുകളെക്കുറിച്ച് പറയൂ", "മെട്രോ വഴി കാമ്പസിൽ എങ്ങനെ എത്താം?"]
  },
  mni: {
    welcome: "ꯇꯔꯥꯝꯅ ꯑꯣꯛꯆꯔꯤ",
    repeat: "ꯄꯥꯎꯈꯨꯝ ꯑꯁꯤ ꯃꯐꯝꯁꯤꯗ ꯑꯃꯨꯛ ꯍꯟꯅ ꯄꯤꯔꯤ:",
    intro: "ꯑꯩꯍꯥꯛ **SRM LEXA** ꯅꯤ, SRMIST ꯚꯗꯥꯄꯂꯥꯅꯤ ꯀꯦꯝꯄꯁꯀꯤ CSE (Emerging Technologies) ꯗꯤꯄꯥꯔꯠꯃꯦꯟꯠꯀꯤ AI ꯑꯦꯗꯃꯤꯁꯟ ꯑꯦꯁꯤꯁ꯭ꯇꯦꯟꯠ ꯅꯤ꯫ ꯀꯣꯔ꯭ꯁꯁꯤꯡ, ꯂꯦꯕ ꯵ (Apple iMac M3 ꯂꯦꯕ ꯌꯥꯎꯅ), HOD ꯗꯥ. ꯄꯤ. ꯆꯤꯇ꯭ꯔꯥ ꯑꯃꯁꯨꯡ ꯃꯦꯇ꯭ꯔꯣ ꯂꯝꯕꯤꯒꯤ ꯃꯇꯥꯡꯗ ꯃꯩꯇꯩꯂꯣꯟꯗ ꯍꯪꯕꯤꯌꯨ!",
    coursesTitle: "ꯃꯔꯨꯑꯣꯏꯕ ꯀꯣꯔ꯭ꯁꯁꯤꯡ",
    coursesNote: "✅ AICTE ꯑꯌꯥꯕ, NAAC ꯁꯛꯈꯪꯕ ꯑꯃꯁꯨꯡ ꯱꯰꯰% ꯄ꯭ꯂꯦꯁꯃꯦꯟꯠ ꯃꯇꯦꯡ꯫",
    labsTitle: "ꯃꯣꯗꯔꯟ ꯀꯝꯄ꯭ꯌꯨꯇꯤꯡ ꯂꯦꯕ ꯵",
    labsNote: "UG/PG ꯃꯍꯩꯔꯣꯏꯁꯤꯡ ꯑꯃꯁꯨꯡ ꯄ꯭ꯂꯦꯁꯃꯦꯟꯠ ꯄꯔꯤꯈꯥꯒꯤꯗꯃꯛ ꯁꯤꯖꯤꯟꯅꯩ꯫",
    hodTitle: "ꯗꯤꯄꯥꯔꯠꯃꯦꯟꯠꯀꯤ ꯃꯀꯣꯛ (HOD)",
    facultyTitle: "ꯐꯦꯀꯜꯇꯤ ꯂꯤꯁ꯭ꯠ",
    clubsTitle: "ꯀ꯭ꯂꯕꯁꯤꯡ ꯑꯃꯁꯨꯡ SAP",
    placementsTitle: "ꯄ꯭ꯂꯦꯁꯃꯦꯟꯠ ꯔꯦꯀꯣꯔ꯭ꯗ",
    admissionsTitle: "ꯑꯦꯗꯃꯤꯁꯟ ꯊꯧꯑꯣꯡ (SRMJEEE / ꯱꯰+꯲ PCM)",
    feesTitle: "ꯐꯤꯁ ꯑꯃꯁꯨꯡ ꯁ꯭ꯀꯣꯂꯔꯁꯤꯞ",
    hostelTitle: "ꯍꯣꯁ꯭ꯇꯦꯜ ꯈꯨꯗꯣꯡꯆꯥꯕ",
    locationTitle: "ꯀꯦꯝꯄꯁ ꯂꯩꯐꯝ ꯑꯃꯁꯨꯡ ꯃꯦꯇ꯭ꯔꯣ",
    metroNote: "ꯚꯗꯥꯄꯂꯥꯅꯤ ꯃꯦꯇ꯭ꯔꯣ ꯁ꯭ꯇꯦꯁꯟ (Green Line) — ꯃꯤꯅꯤꯠ ꯲ ꯈꯣꯡꯅ ꯆꯠꯄ (~꯱꯵꯰ ꯃꯤ)",
    contactTitle: "ꯑꯦꯗꯃꯤꯁꯟ ꯗꯦꯁ꯭ꯛ ꯀꯣꯟꯇꯦꯛꯠ",
    visionTitle: "ꯚꯤꯖꯟ ꯑꯃꯁꯨꯡ ꯃꯤꯁꯟ",
    refusal: "ꯉꯥꯛꯄꯤꯌꯨ, ꯑꯩꯍꯥꯛꯅ ꯋꯥꯍꯪ ꯑꯁꯤꯒꯤ ꯄꯥꯎꯈꯨꯝ ꯄꯤꯕ ꯉꯝꯂꯣꯏ꯫ SRMIST ꯚꯗꯥꯄꯂꯥꯅꯤ ꯑꯃꯁꯨꯡ ꯑꯦꯗꯃꯤꯁꯟꯒꯤ ꯃꯇꯥꯡꯗ ꯈꯛꯇꯃꯛ ꯃꯇꯦꯡ ꯄꯥꯡꯒꯅꯤ꯫",
    outOfScope: "ꯑꯩꯍꯥꯛ **SRM LEXA** ꯅꯤ, SRMIST ꯚꯗꯥꯄꯂꯥꯅꯤ CSE (Emerging Technologies) ꯑꯃꯁꯨꯡ ꯃꯦꯇ꯭ꯔꯣ ꯂꯝꯕꯤꯒꯤ ꯃꯇꯦꯡ ꯄꯥꯡꯏ꯫ ꯑꯇꯣꯞꯄ ꯃꯔꯣꯜꯒꯤꯗꯃꯛ ꯑꯦꯗꯃꯤꯁꯟ ꯗꯦꯁ꯭ꯛꯇ ꯀꯣꯟꯇꯦꯛꯠ ꯇꯧꯕꯤꯌꯨ:",
    sug: ["ꯀꯔꯤ B.Tech ꯀꯣꯔ꯭ꯁꯁꯤꯡ ꯂꯩꯕꯒꯦ?", "ꯂꯦꯕ ꯵ ꯒꯤ ꯃꯇꯥꯡꯗ ꯍꯥꯏꯕꯤꯌꯨ", "ꯃꯦꯇ꯭ꯔꯣꯗ ꯀꯦꯝꯄꯁꯇ ꯀꯔꯝꯅ ꯌꯧꯒꯅꯤ?"]
  },
  mr: {
    welcome: "स्वागत आहे",
    repeat: "उत्तर येथे पुन्हा दिले आहे:",
    intro: "मी **SRM LEXA** आहे, SRMIST वडापलानी कॅम्पसच्या CSE (Emerging Technologies) विभागाची AI प्रवेश सहाय्यक. कोर्सेस, ५ लॅब्स (Apple iMac M3 लॅबसह), HOD डॉ. पी. चित्रा, प्लेसमेंट आणि मेट्रो मार्गाबद्दल मराठीत विचारा!",
    coursesTitle: "प्रमुख अभ्यासक्रम",
    coursesNote: "✅ AICTE मान्यताप्राप्त, NAAC मानांकित आणि १००% प्लेसमेंट सहाय्य.",
    labsTitle: "५ आधुनिक संगणक प्रयोगशाळा",
    labsNote: "UG/PG विद्यार्थी आणि प्लेसमेंट चाचण्यांसाठी वापरल्या जातात.",
    hodTitle: "विभाग प्रमुख (HOD)",
    facultyTitle: "प्राध्यापक वर्ग",
    clubsTitle: "क्लब्स आणि SAP",
    placementsTitle: "प्लेसमेंट रेकॉर्ड",
    admissionsTitle: "प्रवेश प्रक्रिया (SRMJEEE / १०+२ PCM)",
    feesTitle: "शुल्क आणि शिष्यवृत्ती",
    hostelTitle: "वसतिगृह सुविधा",
    locationTitle: "कॅम्पस पत्ता आणि मेट्रो",
    metroNote: "वडापलानी मेट्रो स्टेशन (Green Line) — २ मिनिटे पायी (~१५० मी)",
    contactTitle: "प्रवेश कक्ष संपर्क",
    visionTitle: "व्हिजन आणि मिशन",
    refusal: "माफ करा, मी या विनंतीचे उत्तर देऊ शकत नाही. **SRM LEXA** म्हणून मी फक्त **SRMIST वडापलानी कॅम्पस** आणि प्रवेशासंबंधी प्रश्नांमध्ये मदत करते.",
    outOfScope: "मी **SRM LEXA** आहे, SRMIST वडापलानी CSE (Emerging Technologies) आणि मेट्रो प्रवासासाठी समर्पित. इतर माहितीसाठी प्रवेश कक्षाशी संपर्क साधा:",
    sug: ["कोणते B.Tech कोर्सेस उपलब्ध आहेत?", "५ लॅब्सबद्दल माहिती सांगा", "मेट्रोने कॅम्पसला कसे पोहोचावे?"]
  },
  ne: {
    welcome: "स्वागत छ",
    repeat: "जवाफ यहाँ फेरि दिइएको छ:",
    intro: "म **SRM LEXA** हुँ, SRMIST वडापलानी क्याम्पसको CSE (Emerging Technologies) विभागको AI भर्ना सहायक। कोर्स, ५ ल्याब (Apple iMac M3 ल्याब सहित), HOD डा. पी. चित्रा र मेट्रो मार्गबारे नेपालीमा सोध्नुहोस्!",
    coursesTitle: "प्रमुख पाठ्यक्रमहरू",
    coursesNote: "✅ AICTE स्वीकृत, NAAC मान्यता प्राप्त र १००% प्लेसमेन्ट सहयोग।",
    labsTitle: "५ आधुनिक कम्प्युटिङ ल्याबहरू",
    labsNote: "UG/PG विद्यार्थी र प्लेसमेन्ट परीक्षाका लागि प्रयोग गरिन्छ।",
    hodTitle: "विभाग प्रमुख (HOD)",
    facultyTitle: "प्राध्यापक निर्देशिका",
    clubsTitle: "क्लब र SAP",
    placementsTitle: "प्लेसमेन्ट विवरण",
    admissionsTitle: "भर्ना प्रक्रिया (SRMJEEE / १०+२ PCM)",
    feesTitle: "शुल्क र छात्रवृत्ति",
    hostelTitle: "होस्टेल सुविधा",
    locationTitle: "क्याम्पस ठेगाना र मेट्रो",
    metroNote: "वडापलानी मेट्रो स्टेशन (Green Line) — २ मिनेट पैदल (~१५० मिटर)",
    contactTitle: "भर्ना डेस्क सम्पर्क",
    visionTitle: "दृष्टिकोण र लक्ष्य",
    refusal: "माफ गर्नुहोस्, म यो प्रश्नको जवाफ दिन सक्दिन। म केवल SRMIST वडापलानी क्याम्पस र भर्ना सम्बन्धी मर्यादित प्रश्नहरूमा सहयोग गर्छु।",
    outOfScope: "म **SRM LEXA** हुँ, SRMIST वडापलानी CSE (Emerging Technologies) र मेट्रो मार्गको जानकारीका लागि। अन्य जानकारीका लागि भर्ना डेस्कमा सम्पर्क गर्नुहोस्:",
    sug: ["कुन B.Tech कोर्सहरू उपलब्ध छन्?", "५ ल्याबहरू बारे बताउनुहोस्", "मेट्रोबाट क्याम्पस कसरी पुग्ने?"]
  },
  or: {
    welcome: "ସ୍ୱାଗତ",
    repeat: "ଉତ୍ତରଟି ଏଠାରେ ପୁଣିଥରେ ଦିଆଗଲା:",
    intro: "ମୁଁ **SRM LEXA**, SRMIST ଭଦାପାଲାନି କ୍ୟାମ୍ପସ୍ CSE (Emerging Technologies) ବିଭାଗର AI ଆଡମିଶନ ସହାୟକ। ପାଠ୍ୟକ୍ରମ, ୫ଟି ଲ୍ୟାବ୍ (Apple iMac M3 ଲ୍ୟାବ୍ ସହିତ), HOD ଡ. ପି. ଚିତ୍ରା ଏବଂ ମେଟ୍ରୋ ରାସ୍ତା ବିଷୟରେ ଓଡ଼ିଆରେ ପଚାରନ୍ତୁ!",
    coursesTitle: "ପ୍ରମୁଖ ପାଠ୍ୟକ୍ରମ",
    coursesNote: "✅ AICTE ଅନୁମୋଦିତ, NAAC ସ୍ୱୀକୃତିପ୍ରାପ୍ତ ଏବଂ ୧୦୦% ପ୍ଲେସମେଣ୍ଟ ସହାୟତା।",
    labsTitle: "୫ଟି ଆଧୁନିକ କମ୍ପ୍ୟୁଟିଂ ଲ୍ୟାବ୍",
    labsNote: "UG/PG ଛାତ୍ରଛାତ୍ରୀ ଏବଂ ପ୍ଲେସମେଣ୍ଟ ପରୀକ୍ଷା ପାଇଁ ବ୍ୟବହୃତ।",
    hodTitle: "ବିଭାଗୀୟ ମୁଖ୍ୟ (HOD)",
    facultyTitle: "ଅଧ୍ୟାପକ ତାଲିକା",
    clubsTitle: "କ୍ଲବ୍ ଏବଂ SAP",
    placementsTitle: "ପ୍ଲେସମେଣ୍ଟ ସଫଳତା",
    admissionsTitle: "ନାମଲେଖା ପ୍ରକ୍ରିୟା (SRMJEEE / ୧୦+୨ PCM)",
    feesTitle: "ଫି ଏବଂ ଛାତ୍ରବୃତ୍ତି",
    hostelTitle: "ହଷ୍ଟେଲ ସୁବିଧା",
    locationTitle: "କ୍ୟାମ୍ପସ୍ ଠିକଣା ଏବଂ ମେଟ୍ରୋ",
    metroNote: "ଭଦାପାଲାନି ମେଟ୍ରୋ ଷ୍ଟେସନ (Green Line) — ୨ ମିନିଟ୍ ଚାଲିବା ରାସ୍ତା (~୧୫୦ ମି)",
    contactTitle: "ଆଡମିଶନ ଡେସ୍କ ଯୋଗାଯୋଗ",
    visionTitle: "ଦୃଷ୍ଟିଭଙ୍ଗୀ ଏବଂ ଲକ୍ଷ୍ୟ",
    refusal: "କ୍ଷମା କରିବେ, ମୁଁ ଏହି ଅନୁରୋଧର ଉତ୍ତର ଦେଇପାରିବି ନାହିଁ। ମୁଁ କେବଳ SRMIST ଭଦାପାଲାନି କ୍ୟାମ୍ପସ୍ ଏବଂ ଆଡମିଶନ ବିଷୟରେ ସାହାଯ୍ୟ କରେ।",
    outOfScope: "ମୁଁ **SRM LEXA**, SRMIST ଭଦାପାଲାନି CSE (Emerging Technologies) ଏବଂ ମେଟ୍ରୋ ଯାତାୟାତ ପାଇଁ ସାହାଯ୍ୟ କରେ। ଅଧିକ ବିବରଣୀ ପାଇଁ ଆଡମିଶନ ଡେସ୍କ ସହ ଯୋଗାଯୋଗ କରନ୍ତୁ:",
    sug: ["କେଉଁ B.Tech ପାଠ୍ୟକ୍ରମ ଅଛି?", "୫ଟି ଲ୍ୟାବ୍ ବିଷୟରେ କୁହନ୍ତୁ", "ମେଟ୍ରୋରେ କ୍ୟାମ୍ପସ୍ କିପରି ଯିବି?"]
  },
  pa: {
    welcome: "ਜੀ ਆਇਆਂ ਨੂੰ",
    repeat: "ਜਵਾਬ ਇੱਥੇ ਦੁਬਾਰਾ ਦਿੱਤਾ ਗਿਆ ਹੈ:",
    intro: "ਮੈਂ **SRM LEXA** ਹਾਂ, SRMIST ਵਡਾਪਲਾਨੀ ਕੈਂਪਸ ਦੇ CSE (Emerging Technologies) ਵਿਭਾਗ ਦੀ AI ਦਾਖਲਾ ਸਹਾਇਕ। ਕੋਰਸ, 5 ਲੈਬਾਂ (Apple iMac M3 ਲੈਬ ਸਮੇਤ), HOD ਡਾ. ਪੀ. ਚਿੱਤਰਾ ਅਤੇ ਮੈਟਰੋ ਰੂਟ ਬਾਰੇ ਪੰਜਾਬੀ ਵਿੱਚ ਪੁੱਛੋ!",
    coursesTitle: "ਮੁੱਖ ਕੋਰਸ",
    coursesNote: "✅ AICTE ਮਾਨਤਾ ਪ੍ਰਾਪਤ, NAAC ਪ੍ਰਮਾਣਿਤ ਅਤੇ 100% ਪਲੇਸਮੈਂਟ ਸਹਾਇਤਾ।",
    labsTitle: "5 ਆਧੁਨਿਕ ਕੰਪਿਊਟਿੰਗ ਲੈਬਾਂ",
    labsNote: "UG/PG ਵਿਦਿਆਰਥੀਆਂ ਅਤੇ ਪਲੇਸਮੈਂਟ ਟੈਸਟਾਂ ਲਈ ਵਰਤੀਆਂ ਜਾਂਦੀਆਂ ਹਨ।",
    hodTitle: "ਵਿਭਾਗ ਮੁਖੀ (HOD)",
    facultyTitle: "ਫੈਕਲਟੀ ਸੂਚੀ",
    clubsTitle: "ਕਲੱਬ ਅਤੇ SAP",
    placementsTitle: "ਪਲੇਸਮੈਂਟ ਰਿਕਾਰਡ",
    admissionsTitle: "ਦਾਖਲਾ ਪ੍ਰਕਿਰਿਆ (SRMJEEE / 10+2 PCM)",
    feesTitle: "ਫੀਸ ਅਤੇ ਵਜ਼ੀਫ਼ੇ",
    hostelTitle: "ਹੋਸਟਲ ਸਹੂਲਤਾਂ",
    locationTitle: "ਕੈਂਪਸ ਪਤਾ ਅਤੇ ਮੈਟਰੋ",
    metroNote: "ਵਡਾਪਲਾਨੀ ਮੈਟਰੋ ਸਟੇਸ਼ਨ (Green Line) — 2 ਮਿੰਟ ਪੈਦਲ (~150 ਮੀਟਰ)",
    contactTitle: "ਦਾਖਲਾ ਡੈਸਕ ਸੰਪਰਕ",
    visionTitle: "ਵਿਜ਼ਨ ਅਤੇ ਮਿਸ਼ਨ",
    refusal: "ਮਾਫ਼ ਕਰਨਾ, ਮੈਂ ਇਸ ਬੇਨਤੀ ਦਾ ਜਵਾਬ ਨਹੀਂ ਦੇ ਸਕਦੀ। ਮੈਂ ਸਿਰਫ਼ SRMIST ਵਡਾਪਲਾਨੀ ਕੈਂਪਸ ਅਤੇ ਦਾਖਲੇ ਨਾਲ ਸਬੰਧਤ ਸਵਾਲਾਂ ਵਿੱਚ ਮਦਦ ਕਰਦੀ ਹਾਂ।",
    outOfScope: "ਮੈਂ **SRM LEXA** ਹਾਂ, SRMIST ਵਡਾਪਲਾਨੀ CSE (Emerging Technologies) ਅਤੇ ਮੈਟਰੋ ਦਿਸ਼ਾਵਾਂ ਲਈ ਸਹਾਇਕ। ਹੋਰ ਜਾਣਕਾਰੀ ਲਈ ਦਾਖਲਾ ਡੈਸਕ ਨਾਲ ਸੰਪਰਕ ਕਰੋ:",
    sug: ["ਕਿਹੜੇ B.Tech ਕੋਰਸ ਉਪਲਬਧ ਹਨ?", "5 ਲੈਬਾਂ ਬਾਰੇ ਦੱਸੋ", "ਮੈਟਰੋ ਰਾਹੀਂ ਕੈਂਪਸ ਕਿਵੇਂ ਪਹੁੰਚਣਾ ਹੈ?"]
  },
  sa: {
    welcome: "सुस्वागतम्",
    repeat: "उत्तरम् अत्र पुनः प्रदत्तम्:",
    intro: "अहं **SRM LEXA**, SRMIST वडपळनि परिसरस्य CSE (Emerging Technologies) विभागस्य AI प्रवेश-सहायिका अस्मि। पाठ्यक्रमाः, ५ प्रयोगशालाः (Apple iMac M3 प्रयोगशाला सह), HOD डॉ. पी. चित्रा, वृत्ति-अवसराः मेट्रो-मार्गश्च विषये संस्कृतेन पृच्छतु!",
    coursesTitle: "प्रमुख-पाठ्यक्रमाः",
    coursesNote: "✅ AICTE अनुमोदितम्, NAAC मान्यताप्राप्तं तथा १००% वृत्ति-सहायता।",
    labsTitle: "५ आधुनिक-सङ्गणक-प्रयोगशालाः",
    labsNote: "UG/PG छात्राणां तथा वृत्ति-परीक्षाणां कृते उपयुज्यन्ते।",
    hodTitle: "विभागाध्यक्षा (HOD)",
    facultyTitle: "आचार्य-सूची",
    clubsTitle: "सङ्घाः तथा SAP",
    placementsTitle: "वृत्ति-अवसराः (Placements)",
    admissionsTitle: "प्रवेश-प्रक्रिया (SRMJEEE / १०+२ PCM)",
    feesTitle: "शुल्कं छात्रवृत्तिश्च",
    hostelTitle: "छात्रावास-सुविधाः",
    locationTitle: "परिसर-सङ्केतः मेट्रो-मार्गश्च",
    metroNote: "वडपळनि मेट्रो स्थानकम् (Green Line) — २ निमेष-पदाति-मार्गः (~१५० मी)",
    contactTitle: "प्रवेश-कार्यालय-सम्पर्कः",
    visionTitle: "दृष्टिः लक्ष्यं च",
    refusal: "क्षम्यताम्, अस्य प्रश्नस्य उत्तरं दातुं न शक्नोमि। अहं केवलं SRMIST वडपळनि परिसर-प्रवेश-सम्बद्धेषु प्रश्नेषु सहायतां करोमि।",
    outOfScope: "अहं **SRM LEXA**, SRMIST वडपळनि CSE (Emerging Technologies) तथा मेट्रो-मार्ग-सहायिका अस्मि। अन्य-विवरणाय प्रवेश-कार्यालयेन सम्पर्कं करोतु:",
    sug: ["के B.Tech पाठाः सन्ति?", "५ प्रयोगशालानां विषये वदतु", "मेट्रो-मार्गेण कथं गन्तव्यम्?"]
  },
  sat: {
    welcome: "ᱥᱟᱹᱜᱩᱱ ᱫᱟᱨᱟᱢ",
    repeat: "ᱱᱚᱸᱰᱮ ᱛᱮᱞᱟ ᱫᱚᱦᱲᱟ ᱠᱟᱛᱮ ᱮᱢ ᱮᱱᱟ:",
    intro: "ᱤᱧ **SRM LEXA** ᱠᱟᱱᱟᱹᱧ, SRMIST ᱵᱷᱟᱰᱟᱯᱟᱞᱟᱱᱤ ᱠᱮᱢᱯᱟᱥ CSE (Emerging Technologies) ᱵᱤᱵᱷᱟᱜᱽ ᱨᱤᱱᱤᱡ AI ᱵᱷᱩᱨᱛᱤ ᱜᱚᱲᱚᱭᱤᱡ। ᱠᱳᱨᱥ, ᱕ ᱞᱮᱵᱽ (Apple iMac M3 ᱞᱮᱵᱽ ᱥᱟᱶ), HOD ᱰᱟ. ᱯᱤ. ᱪᱤᱛᱨᱟ ᱟᱨ ᱢᱮᱴᱨᱳ ᱦᱚᱨ ᱵᱟᱵᱚᱛ ᱥᱟᱱᱛᱟᱲᱤ ᱛᱮ ᱠᱩᱞᱤᱭᱮᱯᱮ!",
    coursesTitle: "ᱢᱩᱬᱩᱛ ᱠᱳᱨᱥ ᱠᱚ",
    coursesNote: "✅ AICTE ᱢᱟᱱᱚᱛ, NAAC ᱥᱟᱨᱴᱤᱯᱷᱟᱭᱤᱰ ᱟᱨ ᱑᱐᱐% ᱯᱞᱮᱥᱢᱮᱱᱴ ᱜᱚᱲᱚ।",
    labsTitle: "᱕ ᱱᱟᱣᱟ ᱠᱚᱢᱯᱤᱭᱩᱴᱤᱝ ᱞᱮᱵᱽ ᱠᱚ",
    labsNote: "UG/PG ᱯᱟᱹᱴᱷᱩᱣᱟᱹ ᱟᱨ ᱯᱞᱮᱥᱢᱮᱱᱴ ᱵᱤᱱᱤᱰ ᱞᱟᱹᱜᱤᱫ ᱵᱮᱵᱷᱟᱨᱚᱜᱼᱟ।",
    hodTitle: "ᱵᱤᱵᱷᱟᱜᱽ ᱢᱩᱠᱷᱤᱭᱟᱹ (HOD)",
    facultyTitle: "ᱢᱟᱪᱮᱛ ᱞᱤᱥᱴᱤ",
    clubsTitle: "ᱠᱞᱚᱵᱽ ᱟᱨ SAP",
    placementsTitle: "ᱯᱞᱮᱥᱢᱮᱱᱴ ᱨᱮᱠᱚᱨᱰ",
    admissionsTitle: "ᱵᱷᱩᱨᱛᱤ ᱦᱚᱨᱟ (SRMJEEE / ᱑᱐+᱒ PCM)",
    feesTitle: "ᱯᱷᱤᱥ ᱟᱨ ᱤᱥᱠᱚᱞᱟᱨᱥᱤᱯ",
    hostelTitle: "ᱦᱚᱥᱴᱮᱞ ᱥᱩᱵᱤᱫᱷᱟ",
    locationTitle: "ᱠᱮᱢᱯᱟᱥ ᱴᱷᱟᱶ ᱟᱨ ᱢᱮᱴᱨᱳ",
    metroNote: "ᱵᱷᱟᱰᱟᱯᱟᱞᱟᱱᱤ ᱢᱮᱴᱨᱳ ᱤᱥᱴᱮᱥᱚᱱ (Green Line) — ᱒ ᱴᱤᱯᱤᱡ ᱛᱟᱲᱟᱢ (~᱑᱕᱐ ᱢᱤ)",
    contactTitle: "ᱵᱷᱩᱨᱛᱤ ᱰᱮᱥᱠ ᱥᱟᱹᱜᱟᱹᱭ",
    visionTitle: "ᱩᱭᱦᱟᱹᱨ ᱟᱨ ᱡᱚᱥ",
    refusal: "ᱤᱠᱟᱹ ᱠᱟᱹᱧᱯᱮ, ᱱᱚᱣᱟ ᱠᱩᱠᱞᱤ ᱨᱮᱱᱟᱜ ᱛᱮᱞᱟ ᱵᱟᱹᱧ ᱮᱢ ᱫᱟᱲᱮᱭᱟᱜᱼᱟ। ᱤᱧ ᱫᱚ ᱠᱷᱟᱹᱞᱤ SRMIST ᱵᱷᱟᱰᱟᱯᱟᱞᱟᱱᱤ ᱟᱨ ᱵᱷᱩᱨᱛᱤ ᱵᱟᱵᱚᱛ ᱜᱚᱲᱚᱧ ᱮᱢᱟ।",
    outOfScope: "ᱤᱧ **SRM LEXA** ᱠᱟᱱᱟᱹᱧ, SRMIST ᱵᱷᱟᱰᱟᱯᱟᱞᱟᱱᱤ CSE (Emerging Technologies) ᱟᱨ ᱢᱮᱴᱨᱳ ᱦᱚᱨ ᱞᱟᱹᱜᱤᱫ। ᱮᱴᱟᱜ ᱠᱟᱛᱷᱟ ᱞᱟᱹᱜᱤᱫ ᱵᱷᱩᱨᱛᱤ ᱰᱮᱥᱠ ᱥᱟᱶ ᱥᱟᱹᱜᱟᱹᱭ ᱡᱚᱲᱟᱣᱯᱮ:",
    sug: ["ᱪᱮᱫ B.Tech ᱠᱳᱨᱥ ᱢᱮᱱᱟᱜᱼᱟ?", "᱕ ᱞᱮᱵᱽ ᱵᱟᱵᱚᱛ ᱞᱟᱹᱭᱯᱮ", "ᱢᱮᱴᱨᱳ ᱛᱮ ᱪᱮᱫ ᱞᱮᱠᱟ ᱥᱮᱱᱚᱜᱼᱟ?"]
  },
  sd: {
    welcome: "ڀليڪار",
    repeat: "جواب هتي ٻيهر ڏنو ويو آهي:",
    intro: "مان **SRM LEXA** آهيان، SRMIST وڊاپلاني ڪيمپس جي CSE (Emerging Technologies) شعبي جي AI داخلا اسسٽنٽ۔ ڪورس، ۵ ليبز (Apple iMac M3 ليب سميت)، HOD ڊاڪٽر پي چترا ۽ ميٽرو رستي بابت سنڌيءَ ۾ پڇو!",
    coursesTitle: "مکيه ڪورس",
    coursesNote: "✅ AICTE منظور ٿيل، NAAC تصديق ٿيل ۽ ۱۰۰٪ پليسمينٽ مدد۔",
    labsTitle: "۵ جديد ڪمپيوٽنگ ليبز",
    labsNote: "UG/PG شاگردن ۽ پليسمينٽ ٽيسٽن لاءِ استعمال ٿينديون آهن۔",
    hodTitle: "شعبي جو سربراهه (HOD)",
    facultyTitle: "فيڪلٽي لسٽ",
    clubsTitle: "ڪلبز ۽ SAP",
    placementsTitle: "پليسمينٽ رڪارڊ",
    admissionsTitle: "داخلا جو طريقو (SRMJEEE / ۱۰+۲ PCM)",
    feesTitle: "فيس ۽ اسڪالرشپ",
    hostelTitle: "هاسٽل سهولتون",
    locationTitle: "ڪيمپس پتو ۽ ميٽرو",
    metroNote: "وڊاپلاني ميٽرو اسٽيشن (Green Line) — ۲ منٽ پنڌ (~۱۵۰ ميٽر)",
    contactTitle: "داخلا ڊيسڪ رابطو",
    visionTitle: "وژن ۽ مشن",
    refusal: "معاف ڪجو، مان هن سوال جو جواب نٿي ڏئي سگهان۔ مان صرف SRMIST وڊاپلاني ڪيمپس ۽ داخلا بابت مدد ڪريان ٿي۔",
    outOfScope: "مان **SRM LEXA** آهيان، SRMIST وڊاپلاني CSE (Emerging Technologies) ۽ ميٽرو رهنمائي لاءِ۔ وڌيڪ ڄاڻ لاءِ داخلا ڊيسڪ سان رابطو ڪريو:",
    sug: ["ڪهڙا B.Tech ڪورس موجود آهن؟", "۵ ليبز بابت ٻڌايو", "ميٽرو ذريعي ڪيمپس ڪيئن پهچجي؟"]
  },
  ur: {
    welcome: "خوش آمدید",
    repeat: "جواب یہاں دوبارہ پیش ہے:",
    intro: "میں **SRM LEXA** ہوں، SRMIST وڈاپلانی کیمپس کے CSE (Emerging Technologies) شعبے کی AI داخلہ معاون۔ کورسز، ۵ لیبز (Apple iMac M3 لیب سمیت)، HOD ڈاکٹر پی چترا اور میٹرو راستے کے بارے میں اردو میں پوچھیں!",
    coursesTitle: "نمایاں کورسز",
    coursesNote: "✅ AICTE منظور شدہ، NAAC تصدیق شدہ اور ۱۰۰٪ پلیسمنٹ رہنمائی۔",
    labsTitle: "۵ جدید کمپیوٹنگ لیبز",
    labsNote: "UG/PG طلبہ اور پلیسمنٹ ٹیسٹوں کے لیے استعمال ہوتی ہیں۔",
    hodTitle: "شعبہ کے سربراہ (HOD)",
    facultyTitle: "فیکلٹی ڈائریکٹری",
    clubsTitle: "کلبز اور SAP",
    placementsTitle: "پلیسمنٹ ریکارڈ",
    admissionsTitle: "داخلہ کا طریقہ کار (SRMJEEE / ۱۰+۲ PCM)",
    feesTitle: "فیس اور اسکالرشپ",
    hostelTitle: "ہاسٹل سہولیات",
    locationTitle: "کیمپس پتہ اور میٹرو",
    metroNote: "وڈاپلانی میٹرو اسٹیشن (Green Line) — ۲ منٹ کی پیدل مسافت (~۱۵۰ میٹر)",
    contactTitle: "داخلہ ڈیسک رابطہ",
    visionTitle: "وژن اور مشن",
    refusal: "معذرت، میں اس درخواست کا جواب نہیں دے سکتی۔ میں صرف **SRMIST وڈاپلانی کیمپس** اور داخلہ سے متعلق سوالات میں مدد کرتی ہوں۔",
    outOfScope: "میں **SRM LEXA** ہوں، SRMIST وڈاپلانی CSE (Emerging Technologies) اور میٹرو رہنمائی کے لیے۔ مزید معلومات کے لیے داخلہ ڈیسک سے رابطہ کریں:",
    sug: ["کون سے B.Tech کورسز دستیاب ہیں؟", "۵ لیبز کے بارے میں بتائیں", "میٹرو سے کیمپس کیسے پہنچیں؟"]
  }
};

for (const [code, spec] of Object.entries(COMPACT_SPECS)) {
  MULTILINGUAL_PACKS[code] = buildPackFromSpec(spec);
}

export function getMultilingualFallback(
  shortCode: string,
  topic: TopicKey,
  userName?: string
): { reply: string; suggestions: string[]; repeatHeader: string } | null {
  const pack = MULTILINGUAL_PACKS[shortCode];
  if (!pack) return null;

  let reply = pack.topics[topic] || pack.topics.outOfScope;
  if (topic === "greeting") {
    const greetLine = userName ? `${pack.welcomePrefix} ${userName}!` : `${pack.welcomePrefix}!`;
    reply = `${greetLine} ${reply}`;
  }

  let suggestions = pack.suggestions.general;
  if (topic === "courses" || topic === "admissions" || topic === "fees") suggestions = pack.suggestions.courses;
  else if (topic === "labs" || topic === "hod" || topic === "faculty" || topic === "clubs") suggestions = pack.suggestions.labs;
  else if (topic === "location" || topic === "hostel" || topic === "contact") suggestions = pack.suggestions.campus;

  return {
    reply,
    suggestions,
    repeatHeader: pack.repeatHeader,
  };
}
