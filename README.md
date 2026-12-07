# 🎓 SRM LEXA — Language-Enabled eXchange Assistant

> **“Your Language. Your Campus. Your Future.”**
>
> An intelligent, real-time multilingual **voice and text admission assistant** built for the **Department of Computer Science & Engineering (Emerging Technologies)** at **SRM Institute of Science and Technology (SRMIST), Vadapalani Campus, Chennai** — supporting **English + 22 Official Indian Regional Languages (23 Languages Total)**.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.21-black?logo=express&logoColor=white)](https://expressjs.com/)
[![Google GenAI](https://img.shields.io/badge/Google%20GenAI-Gemini%20SDK-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![Languages](https://img.shields.io/badge/Languages-23%20(English%20%2B%2022%20Indian)-7c3aed)](#-23-supported-official-languages)
[![Campus](https://img.shields.io/badge/SRMIST-Vadapalani%20CSE%20(ETECH)-6b21a8)](https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies)

---

## 📖 About SRM LEXA (Adapted from VoxBridge)

**SRM LEXA** is built upon the architecture of **[VoxBridge](https://github.com/starblossom2525/VoxBridge)**—originally created as a universal, real-time multilingual customer communication bridge (*"Talk in your language. Be understood in any."*).

For **SRMIST Vadapalani Campus**, VoxBridge was purposefully adapted, re-themed, and domain-engineered for **Department of CSE (Emerging Technologies)** admissions, prospective student counseling, campus navigation, and academic discovery:

| Dimension | VoxBridge (Original) | SRM LEXA (Vadapalani CSE ETECH Edition) |
| :--- | :--- | :--- |
| **Mission** | Global cross-language customer support bridge | Multilingual AI Admission & Campus Guide for SRMIST Vadapalani CSE (Emerging Technologies) |
| **Language Scope** | Global multi-language bridge | **23 Official Languages**: English + all **22 Scheduled Indian Regional Languages** |
| **Domain Knowledge** | General business & tenant workflows | Trained on official [SRMIST Vadapalani CSE (ETECH)](https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies) curriculum, 5 labs, faculty directory, clubs, SAP & placements |
| **Location & Transit** | Generic studio chat | Live **Google Maps & Chennai Metro (Green Line)** distance, airport/rail/CMBT commute guidance |
| **Campus Resources** | Company CRM links | Built-in **Interactive Department Brochure** before Chat History, **Multi-Page PDF Brochure Download**, and clickable **Official Portal Citations** |
| **Safety & Scope Guardrails** | Open multilingual chat | Thorough ChatGPT-style answers for campus/travel topics, **Admission Desk redirect** for unrelated topics, and **polite refusal** for inappropriate queries |

---

## ✨ Key Features

- **🗣️ Voice & Text in 23 Official Languages**:
  - **Auto-Detect Mode**: Automatically detects the student's or parent's language—including native scripts and Romanized transliterations (Tanglish, Hinglish, Teluglish, etc.)—and replies in the same language's authentic native script.
  - **Manual Language Lock**: Lock responses to any of the **23 supported languages** anytime using the language selector, plus per-message **"Translate to…"** dropdown across all 23 languages.
  - **Hybrid Neural & Browser TTS + Single-Turn Audio Interrupt**: Natural spoken playback with movable on-screen vocalizer, adjustable playback speed (`0.75x` – `1.5x`), hands-free continuous dialogue, and instant audio cutoff when sending or switching questions.
- **📘 Built-in Department Brochure & PDF Export**:
  - Located directly above **Chat History** in the sidebar with an inline summary card, a full interactive **Department Brochure** modal, and one-click multi-page **Download PDF** (`SRM_CSE_ETECH_Department_Brochure.pdf`).
- **🌐 ChatGPT-Style Grounding & Official Links**:
  - Live **Google Search** and **Google Maps** grounding with clickable **Official Websites & More Info** cards pointing directly to the CSE (Emerging Technologies) department portal, SRMIST Admissions, Placements, Vadapalani Campus site, and Chennai Metro Rail (CMRL).
- **🧭 Smart Guardrails & Follow-Up Context**:
  - Supports multi-turn follow-up questions (*"tell me more"*, *"who teaches there?"*) and answer repetition.
  - Guides out-of-scope queries to the **SRMIST Vadapalani Admission Desk** (`044 4396 9956 / 9966`, `+91 78239 41999`, `admissions.vdp@srmist.edu.in`) and declines inappropriate requests politely.
- **🗂️ Full Conversation Management**:
  - Create, rename, search, switch, delete individual sessions, or **Delete All** conversations, plus export transcripts as `.txt`, `.json`, or Print/PDF.
- **📱 Optimized for Both Phones & Laptops**:
  - Responsive layout with dark amethyst & crisp light themes, compact VoxBridge-style **Settings** with embedded keyboard shortcuts (`Enter`, `Alt + M`, `Alt + N`, `Esc`), and a draggable **Lexa Mascot**.

---

## 🇮🇳 23 Supported Official Languages

| # | Language | Native Script | Speech / BCP-47 Code | # | Language | Native Script | Speech / BCP-47 Code |
| :-: | :--- | :--- | :--- | :-: | :--- | :--- | :--- |
| 1 | **English** | English | `en-US` | 13 | **Manipuri (Meitei)** | মৈতৈলোন্ | `mni-IN` |
| 2 | **Assamese** | অসমীয়া | `as-IN` | 14 | **Marathi** | मराठी | `mr-IN` |
| 3 | **Bengali** | বাংলা | `bn-IN` | 15 | **Nepali** | नेपाली | `ne-NP` |
| 4 | **Bodo** | बड़ो | `brx-IN` | 16 | **Odia** | ଓଡ଼ିଆ | `or-IN` |
| 5 | **Dogri** | डोगरी | `doi-IN` | 17 | **Punjabi** | ਪੰਜਾਬੀ | `pa-IN` |
| 6 | **Gujarati** | ગુજરાતી | `gu-IN` | 18 | **Sanskrit** | संस्कृतम् | `sa-IN` |
| 7 | **Hindi** | हिन्दी | `hi-IN` | 19 | **Santhali** | ᱥᱟᱱᱛᱟᱲᱤ | `sat-IN` |
| 8 | **Kannada** | ಕನ್ನಡ | `kn-IN` | 20 | **Sindhi** | सिन्धी / سنڌي | `sd-IN` |
| 9 | **Kashmiri** | कॉशुर / کٲشُر | `ks-IN` | 21 | **Tamil** | தமிழ் | `ta-IN` |
| 10 | **Konkani** | कोंकणी | `kok-IN` | 22 | **Telugu** | తెలుగు | `te-IN` |
| 11 | **Maithili** | मैथिली | `mai-IN` | 23 | **Urdu** | اردو | `ur-PK` |
| 12 | **Malayalam** | മലയാളം | `ml-IN` | | | | |

---

## 🏫 Department Knowledge Coverage

All department details are aligned with the official **[SRMIST Vadapalani CSE (Emerging Technologies) Portal](https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies)**:

- **Featured UG & PG Programs**:
  - `B.Tech` – Artificial Intelligence
  - `B.Tech CSE` – Artificial Intelligence & Machine Learning (AI & ML)
  - `B.Tech CSE` – Big Data Analytics
  - `B.Tech CSE` – Cloud Computing
  - `B.Tech CSE` – Cyber Security
  - `M.Tech CSE` – Artificial Intelligence & Machine Learning
- **5 Official Computing Laboratories (C-Block)**:
  1. **James Gosling Lab** (1st Floor, A Wing — 60+1 HP Pro i7-12700 systems)
  2. **Bharat Ratna Dr. A. P. J. Abdul Kalam Lab** (1st Floor, B Wing — 30 HP Elite i7 13th Gen, Windows 10 Pro / Red Hat Linux)
  3. **Padma Vibhushan Shri Ratan Naval Tata Lab [Apple iMac Lab]** (1st Floor, B Wing — 30 Apple iMac M3 24" 4.5K Retina, macOS Sequoia, Xcode 16, Swift 6)
  4. **John Hop Croft Lab** (2nd Floor, D Wing — 59 HP i5-14500 systems)
  5. **Tim Berners Lee Lab** (2nd Floor, D Wing — 60 HP i5-14500 systems)
- **Leadership, Faculty & Governance**: HOD **Dr. P. Chithra**, Associate & Assistant Professors directory, technical staff, Board of Studies (BoS), and Corporate Advisory Board (CAB).
- **Student Clubs & Global Opportunities**: **Exadata Club**, **NextGen Intelligence Club**, **White Hat Hackers Club (WHHC)**, **SRMVDP ACM Student Chapter**, **ArrowDev Club**, **Semester Abroad Programme (SAP)** (MIT, Carnegie Mellon, UC Davis, NUS, Umea, Lancaster UK), AICTE-ATAL/VAANI workshops, and *Impressions* newsletters.
- **Campus Connectivity**: Direct adjacency to **Vadapalani Metro Station (Green Line)** with exact routes & distances from Chennai Airport (`~12 km`), Chennai Central (`~11 km`), CMBT Koyambedu (`~3.5 km`), and Egmore (`~9 km`).

---

## 🛠️ Tech Stack & Project Structure

- **Backend**: Node.js, Express, TypeScript (`tsx`), `@google/genai`, `pdfkit`
- **Frontend**: Responsive HTML5, CSS3 (Dark & Light Themes), Vanilla JavaScript (`Web Speech API`, `MediaRecorder`, `Canvas Audio Visualizer`)
- **Deployment**: Ready for Node.js hosting or Vercel (`vercel.json` + `/api/index.ts`)

```text
├── api/
│   └── index.ts          # Serverless entry point wrapper (Vercel)
├── public/
│   └── index.html        # Home launchpad, Workspace UI, Brochure & Settings modals
├── src/
│   ├── ai.ts             # Multilingual Gemini engine, 23-language registry, grounding & guardrails
│   └── pdf.ts            # Multi-page PDFKit generator for the CSE (ETECH) Department Brochure
├── static/
│   ├── css/style.css     # Dark/Light themes, responsive phone & laptop layout
│   └── js/
│       ├── chat.js       # Conversation history, brochure modal, links/cards & UI controller
│       └── voice.js      # Speech recognition, MediaRecorder STT, neural/browser TTS & interruption
├── server.ts             # Express API server & static asset host (port 3000)
├── metadata.json         # App identity & Gemini capability manifest
├── package.json          # Scripts and dependencies
├── tsconfig.json         # TypeScript compiler configuration
└── vercel.json           # Vercel route rewrites
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `18+` (recommended `20+`)
- A valid **Google Gemini API Key** (`GEMINI_API_KEY`) for live AI reasoning, neural TTS, audio transcription, and Search/Maps grounding *(built-in offline knowledge fallback also works seamlessly for department & metro queries)*.

### Installation & Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/starblossom2525/SRM-LEXA.git
   cd SRM-LEXA
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env and add your GEMINI_API_KEY
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open **http://localhost:3000** in your browser.

5. **Type-check & Build**
   ```bash
   npm run lint
   npm run build
   ```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/health` · `/api/health` | Service health check & AI readiness status |
| `POST` | `/chat` | Multilingual admission chat with Search/Maps grounding & history support |
| `POST` | `/translate` · `/api/translate` | Translate any message across the 23 supported official languages |
| `GET` | `/languages` | List all 23 supported languages with native names & BCP-47 codes |
| `GET` | `/api/tts` · `/tts` | Neural Gemini TTS with fallback streaming audio |
| `POST` | `/api/transcribe` | Speech-to-text transcription for recorded audio |
| `POST` | `/api/voice-chat` | Single-pass voice audio transcription + multilingual response |
| `GET` | `/api/download-brochure-pdf` | Download the multi-page CSE (Emerging Technologies) PDF Brochure |

---

## 📞 Official Admission Desk & Links

- **Department Portal**: [SRMIST Vadapalani — CSE (Emerging Technologies)](https://www.srmistvdp.edu.in/department/department-of-computer-science-engineering-emerging-technologies)
- **Campus Address**: University Building, C-Block, No. 1, 100 Feet Road, Jawaharlal Nehru Salai, Adjacent to SIMS Hospital & Vadapalani Metro Station, Chennai – 600026
- **Admission Landline**: `044 4396 9956` / `044 4396 9966`
- **Mobile & WhatsApp**: `+91 78239 41999`
- **Email**: `admissions.vdp@srmist.edu.in`
- **Online Application**: [SRMIST Admissions Portal](https://www.srmist.edu.in/admission-india/)
