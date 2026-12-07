import dotenv from "dotenv";
dotenv.config({ override: true });
import express, { Request, Response } from "express";
import path from "path";
import { fileURLToPath } from "url";
import {
  processChatMessage,
  translateText,
  LANGUAGE_REGISTRY,
  generateNeuralTTS,
  transcribeAudio,
  transcribeAndChatAudio,
  isAiReady,
} from "./src/ai.js";
import { generateProjectPdf } from "./src/pdf.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const HOST = "0.0.0.0";

// Security Headers Middleware
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

// Lightweight In-Memory Rate Limiter for Public Endpoints (generous limit for smooth testing)
interface RateLimitBucket {
  count: number;
  resetAt: number;
}
const rateLimitStore = new Map<string, RateLimitBucket>();

function apiRateLimiter(maxRequests = 240, windowMs = 60000) {
  return (req: Request, res: Response, next: () => void) => {
    const rawIp = req.ip || req.headers["x-forwarded-for"] || "127.0.0.1";
    const ip = Array.isArray(rawIp) ? rawIp[0] : String(rawIp).split(",")[0].trim();
    if (ip === "127.0.0.1" || ip === "::1" || ip === "localhost") {
      return next();
    }
    const key = ip;
    const now = Date.now();

    let bucket = rateLimitStore.get(key);
    if (!bucket || now > bucket.resetAt) {
      bucket = { count: 1, resetAt: now + windowMs };
      rateLimitStore.set(key, bucket);
    } else {
      bucket.count += 1;
    }

    if (bucket.count > maxRequests) {
      const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({
        error: "Too many requests. Please wait a moment before sending another message.",
        retryAfterSeconds: retryAfter,
      });
    }

    next();
  };
}

// Cleanup rate limiter every 5 minutes to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateLimitStore.entries()) {
    if (now > bucket.resetAt) rateLimitStore.delete(key);
  }
}, 300000);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Health Check Endpoint for Cloud Run, Docker, and Monitoring Probes
app.get(["/health", "/api/health"], (_req: Request, res: Response) => {
  res.status(200).json({
    status: "healthy",
    aiReady: isAiReady(),
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    service: "srm-lexa-admissions-core",
    memoryUsageMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
  });
});

// Serve static assets from /static
const rootDir = process.cwd();
app.use("/static", express.static(path.join(rootDir, "static")));

// Serve public directory
app.use(express.static(path.join(rootDir, "public")));

// Home route
app.get("/", (_req: Request, res: Response) => {
  res.sendFile(path.join(rootDir, "public", "index.html"));
});

// Chat endpoint (with rate limiter, input validation, and CRM analytics logging)
app.post("/chat", apiRateLimiter(60, 60000), async (req: Request, res: Response) => {
  const userMessage = (req.body?.message || "").trim();
  const customerName = (req.body?.name || "").trim();
  const preferredLang = (req.body?.lang || "").trim();
  const contextLang = (req.body?.context_lang || req.body?.contextLang || "").trim();
  const groundingMode = (req.body?.grounding_mode || req.body?.groundingMode || "auto").trim() as "auto" | "search" | "maps" | "none";
  const history = Array.isArray(req.body?.history) ? req.body.history : undefined;
  const sessionId = (req.body?.sessionId || req.body?.session_id || "").trim() || undefined;

  if (!userMessage) {
    return res.status(400).json({ error: "Empty message" });
  }

  if (userMessage.length > 4000) {
    return res.status(413).json({ error: "Message exceeds 4000 characters limit." });
  }

  try {
    const result = await processChatMessage(userMessage, customerName, preferredLang, contextLang, groundingMode, history, sessionId);
    logCompanyInteraction(customerName || "Customer", userMessage, result);

    return res.json({
      reply: result.reply,
      translation: result.translation,
      language: result.language,
      lang_code: result.lang_code,
      detected_language: result.detected_language,
      user_query_native: result.user_query_native || userMessage,
      intent: result.intent,
      sentiment: result.sentiment,
      suggestions: result.suggestions,
      latencyMs: result.latencyMs,
      cached: result.cached,
      groundingType: result.groundingType || "none",
      groundingSources: result.groundingSources || [],
      searchQueries: result.searchQueries || [],
      mapLocation: result.mapLocation || null,
    });
  } catch (error) {
    console.error("Error during message processing in server.ts:", error);
    return res.status(500).json({
      error: "Something went wrong processing your message.",
    });
  }
});

// Translate endpoint (with rate limiter & bounds check)
app.post(["/translate", "/api/translate"], apiRateLimiter(80, 60000), async (req: Request, res: Response) => {
  const text = (req.body?.text || "").trim();
  const targetLang = (req.body?.targetLang || req.body?.target_lang || req.body?.lang || "en").trim();

  if (!text) {
    return res.status(400).json({ error: "Empty text to translate" });
  }

  if (text.length > 5000) {
    return res.status(413).json({ error: "Text exceeds 5000 characters limit." });
  }

  try {
    const result = await translateText(text, targetLang);
    return res.json({
      translatedText: result.text,
      text: result.text,
      language: result.language,
      lang_code: (result as any).lang_code || targetLang,
    });
  } catch (error) {
    console.error("Translation error:", error);
    return res.status(500).json({ error: "Translation failed" });
  }
});

// Supported languages endpoint
app.get("/languages", (_req: Request, res: Response) => {
  res.json({ languages: Object.values(LANGUAGE_REGISTRY) });
});

// Server-Side Text-To-Speech (TTS) Streaming Route
app.get(["/api/tts", "/tts"], async (req: Request, res: Response) => {
  const text = ((req.query?.text as string) || "").trim();
  const rawLang = ((req.query?.lang as string) || "en").trim().toLowerCase();
  const shortCode = rawLang.split("-")[0] || "en";
  const gender = ((req.query?.gender as string) || "female").trim().toLowerCase() as "female" | "male";

  if (!text) {
    return res.status(400).json({ error: "Missing text parameter" });
  }

  // Clean text and split/encode
  const clean = text.replace(/[*_#`~[\]]/g, " ").replace(/\s+/g, " ").trim();

  // Try high-fidelity neural TTS with Gemini 3.8 first
  try {
    const neuralBuffer = await generateNeuralTTS(clean, gender, rawLang);
    if (neuralBuffer) {
      res.set({
        "Content-Type": "audio/wav",
        "Content-Length": neuralBuffer.length.toString(),
        "Cache-Control": "public, max-age=86400",
      });
      return res.send(neuralBuffer);
    }
  } catch (err) {
    console.error("Neural TTS failed, falling back to Translate:", err);
  }

  // Fallback to Google Translate TTS
  const encoded = encodeURIComponent(clean.substring(0, 200));
  const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${shortCode}&q=${encoded}`;

  try {
    const ttsResponse = await fetch(ttsUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Referer: "https://translate.google.com/",
      },
    });

    if (!ttsResponse.ok) {
      return res.status(ttsResponse.status).send("TTS generation failed");
    }

    const arrayBuffer = await ttsResponse.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.set({
      "Content-Type": "audio/mpeg",
      "Content-Length": buffer.length.toString(),
      "Cache-Control": "public, max-age=86400",
    });

    return res.send(buffer);
  } catch (error) {
    console.error("TTS fetch error:", error);
    return res.status(500).json({ error: "TTS audio streaming error" });
  }
});

// Server-Side Audio Transcription (Speech-To-Text) Route (with rate limiter & size guard)
app.post("/api/transcribe", apiRateLimiter(45, 60000), async (req: Request, res: Response) => {
  const { audio, mimeType } = req.body;

  if (!audio) {
    return res.status(400).json({ error: "Missing audio parameter (base64 string)" });
  }

  if (typeof audio === "string" && audio.length > 25 * 1024 * 1024) {
    return res.status(413).json({ error: "Audio payload exceeds maximum 20MB limit." });
  }

  try {
    const text = await transcribeAudio(audio, mimeType || "audio/webm");
    return res.json({ text: text || "" });
  } catch (err) {
    console.error("Transcription endpoint error:", err);
    return res.status(500).json({ error: "Failed to transcribe audio" });
  }
});

// Single-Pass Audio Transcribe & Chat Route for Hyper-Fast Voice
app.post("/api/voice-chat", apiRateLimiter(45, 60000), async (req: Request, res: Response) => {
  const { audio, mimeType, name } = req.body || {};
  const preferredLang = ((req.body?.lang || "") as string).trim();
  const contextLang = ((req.body?.context_lang || req.body?.contextLang || "") as string).trim();
  const history = Array.isArray(req.body?.history) ? req.body.history : undefined;
  const sessionId = ((req.body?.sessionId || req.body?.session_id || "") as string).trim() || undefined;

  if (!audio) {
    return res.status(400).json({ error: "Missing audio parameter" });
  }

  try {
    const result = await transcribeAndChatAudio(
      audio,
      mimeType || "audio/webm",
      name,
      preferredLang,
      contextLang,
      history,
      sessionId
    );
    if (!result) {
      return res.status(500).json({ error: "Failed to process audio" });
    }

    // Save company session analytics
    logCompanyInteraction(name || "Voice Customer", result.user_query_native || "Voice Query", result);

    return res.json(result);
  } catch (err) {
    console.error("Voice chat endpoint error:", err);
    return res.status(500).json({ error: "Voice processing failed" });
  }
});

// Official CSE (Emerging Technologies) Department Brochure PDF Route
app.get(
  ["/api/download-brochure-pdf", "/download-brochure-pdf", "/api/download-documentation-pdf", "/download-doc-pdf"],
  (_req: Request, res: Response) => {
    try {
      generateProjectPdf(res);
    } catch (err) {
      console.error("PDF generation error:", err);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to generate PDF brochure" });
      }
    }
  }
);

// Company CRM & Analytics Session Store
interface CompanySessionRecord {
  id: string;
  customerName: string;
  timestamp: string;
  detectedLanguage: string;
  langCode: string;
  intent: string;
  sentiment: string;
  userMessage: string;
  botReply: string;
  englishTranslation: string;
  turns: number;
}

const companySessionsStore: CompanySessionRecord[] = [
  {
    id: "sess_demo_1",
    customerName: "Sneha Ramanathan",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    detectedLanguage: "Tamil",
    langCode: "ta-IN",
    intent: "Infrastructure & Labs",
    sentiment: "Positive",
    userMessage: "SRMIST CSE ETECH துறையில் GPU AI ஆய்வகங்கள் உள்ளனவா?",
    botReply: "வணக்கம் Sneha! ஆம், எங்கள் துறையில் ஆழ்ந்த கற்றல் மற்றும் செயற்கை நுண்ணறிவு ஆராய்ச்சிக்காக பிரத்யேக உயர் செயல்திறன் கொண்ட NVIDIA GPU AI ஆய்வகம் மற்றும் IoT மையங்கள் உள்ளன.",
    englishTranslation: "Hello Sneha! Yes, our department houses dedicated high-performance NVIDIA GPU AI labs and IoT innovation centers for deep learning and AI research.",
    turns: 4,
  },
  {
    id: "sess_demo_2",
    customerName: "Aarav Sharma",
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
    detectedLanguage: "Hindi",
    langCode: "hi-IN",
    intent: "Faculty & Ratio",
    sentiment: "Inquiring",
    userMessage: "CSE ETECH विभाग में छात्र-शिक्षक अनुपात क्या है?",
    botReply: "नमस्ते Aarav! SRMIST वडापलानी CSE ETECH विभाग में 15:1 का आदर्श छात्र-शिक्षक अनुपात है। प्रत्येक छात्र को व्यक्तिगत मार्गदर्शन के लिए समर्पित प्रॉक्टर मेंटर मिलता है।",
    englishTranslation: "Hello Aarav! SRMIST Vadapalani CSE ETECH maintains a favorable 15:1 student-faculty ratio with dedicated proctor mentorship for each student.",
    turns: 3,
  },
  {
    id: "sess_demo_3",
    customerName: "Kavya Reddy",
    timestamp: new Date(Date.now() - 3600000 * 6).toISOString(),
    detectedLanguage: "Telugu",
    langCode: "te-IN",
    intent: "Admission Desk Contact",
    sentiment: "Positive",
    userMessage: "అడ్మిషన్ డెస్క్ ఫోన్ నంబర్ మరియు సంప్రదింపు వివరాలు చెప్పండి?",
    botReply: "నమస్కారం Kavya! మీరు అడ్మిషన్ డెస్క్‌ను 044 4396 9956 / 9966 లేదా +91 78239 41999 లో సంప్రదించవచ్చు. ఇమెయిల్: admissions.vdp@srmist.edu.in.",
    englishTranslation: "Hello Kavya! You can reach the admission desk at 044 4396 9956 / 9966 or +91 78239 41999. Email: admissions.vdp@srmist.edu.in.",
    turns: 5,
  }
];

// Record incoming interaction to company session store
function logCompanyInteraction(
  name: string,
  userMessage: string,
  result: {
    reply: string;
    translation: string;
    language: string;
    lang_code: string;
    intent: string;
    sentiment: string;
  }
) {
  const existing = companySessionsStore.find(
    (s) => s.customerName.toLowerCase() === (name || "Customer").toLowerCase()
  );

  if (existing) {
    existing.turns += 1;
    existing.userMessage = userMessage;
    existing.botReply = result.reply;
    existing.englishTranslation = result.translation;
    existing.detectedLanguage = result.language;
    existing.langCode = result.lang_code;
    existing.intent = result.intent;
    existing.sentiment = result.sentiment;
    existing.timestamp = new Date().toISOString();
  } else {
    companySessionsStore.unshift({
      id: "sess_" + Date.now(),
      customerName: name || "Customer",
      timestamp: new Date().toISOString(),
      detectedLanguage: result.language,
      langCode: result.lang_code,
      intent: result.intent,
      sentiment: result.sentiment,
      userMessage,
      botReply: result.reply,
      englishTranslation: result.translation,
      turns: 1,
    });
  }

  // Keep store capped at 200 records
  if (companySessionsStore.length > 200) {
    companySessionsStore.pop();
  }
}


// Company API: GET /api/company/sessions
app.get("/api/company/sessions", (_req: Request, res: Response) => {
  res.json({
    total: companySessionsStore.length,
    sessions: companySessionsStore,
  });
});

// Company API: GET /api/company/stats
app.get("/api/company/stats", (_req: Request, res: Response) => {
  const languageCounts: Record<string, number> = {};
  const intentCounts: Record<string, number> = {};
  const sentimentCounts: Record<string, number> = {};
  let totalTurns = 0;

  companySessionsStore.forEach((s) => {
    languageCounts[s.detectedLanguage] = (languageCounts[s.detectedLanguage] || 0) + 1;
    intentCounts[s.intent] = (intentCounts[s.intent] || 0) + 1;
    sentimentCounts[s.sentiment] = (sentimentCounts[s.sentiment] || 0) + 1;
    totalTurns += s.turns;
  });

  res.json({
    totalSessions: companySessionsStore.length,
    totalTurns,
    avgTurnsPerSession: companySessionsStore.length ? (totalTurns / companySessionsStore.length).toFixed(1) : "0",
    languages: languageCounts,
    intents: intentCounts,
    sentiments: sentimentCounts,
  });
});

// Company API: GET /api/company/export.csv
app.get("/api/company/export.csv", (_req: Request, res: Response) => {
  let csv = "Customer Name,Timestamp,Detected Language,Lang Code,Intent,Sentiment,Turns,Customer Message,Bot Reply,English Translation\n";

  companySessionsStore.forEach((s) => {
    const escapeCsv = (str: string) => `"${(str || "").replace(/"/g, '""')}"`;
    csv += [
      escapeCsv(s.customerName),
      escapeCsv(s.timestamp),
      escapeCsv(s.detectedLanguage),
      escapeCsv(s.langCode),
      escapeCsv(s.intent),
      escapeCsv(s.sentiment),
      s.turns,
      escapeCsv(s.userMessage),
      escapeCsv(s.botReply),
      escapeCsv(s.englishTranslation),
    ].join(",") + "\n";
  });

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="voxbridge_company_leads.csv"');
  res.send(csv);
});

// Company API: POST /api/company/webhook-test
app.post("/api/company/webhook-test", async (req: Request, res: Response) => {
  const webhookUrl = (req.body?.webhookUrl || "").trim();

  const samplePayload = {
    event: "voxbridge.interaction.completed",
    timestamp: new Date().toISOString(),
    company_id: "voxbridge-tenant-01",
    customer: {
      name: "Demo Customer",
      detected_language: "Spanish",
      lang_code: "es-ES",
      sentiment: "Positive",
      primary_intent: "Product Inquiry",
    },
    conversation: {
      transcript_original: "Hola, ¿tienen soporte para empresas internacionales?",
      transcript_english: "Hello, do you support international enterprise businesses?",
      bot_response_original: "¡Hola! Sí, VoxBridge está diseñado específicamente para atención global multilingüe.",
      bot_response_english: "Hello! Yes, VoxBridge is designed specifically for global multilingual customer care.",
    },
    integration: {
      crm_target: "Salesforce / Zendesk / HubSpot",
      status: "delivered",
    },
  };

  if (!webhookUrl) {
    return res.json({
      success: true,
      simulated: true,
      message: "Simulated webhook test dispatched successfully (No custom URL provided).",
      payload: samplePayload,
    });
  }

  try {
    const testRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "User-Agent": "VoxBridge-Webhook/2.0" },
      body: JSON.stringify(samplePayload),
      signal: AbortSignal.timeout(5000),
    });

    return res.json({
      success: testRes.ok,
      status: testRes.status,
      message: testRes.ok ? "Live Webhook delivered successfully!" : `Webhook returned HTTP status ${testRes.status}`,
      payload: samplePayload,
    });
  } catch (err: any) {
    return res.json({
      success: false,
      message: `Failed to reach webhook URL: ${err.message || "Network error"}`,
      payload: samplePayload,
    });
  }
});


if (process.env.VERCEL !== "1") {
  app.listen(PORT, HOST, () => {
    console.log(`SRM LEXA server running at http://${HOST}:${PORT}`);
  });
}

export default app;
