// static/js/voice.js — Studio Neural Acoustics & Speech Engine
(function () {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;

  let recognition = null;
  let isListening = false;
  let activeUtterance = null;
  let cachedVoices = [];

  // Default natural studio voice preference
  window.voiceGender = "female";

  const FEMALE_VOICE_NAMES = [
    "female", "woman", "zira", "samantha", "victoria", "karen", "susan", "fiona",
    "tessa", "alice", "veena", "lekha", "amelie", "hortense", "monica", "helena",
    "laura", "anna", "kyoko", "tingting", "yuna", "milena", "yelena", "alva",
    "klara", "joana", "luciana", "miren", "sin-ji", "mei-jia", "kanya", "damayanti",
    "paulina", "marta", "sara", "clara", "elsa", "katja", "charlotte", "ava", "allison",
    "swara", "kalpana", "chitra", "latha", "vani", "ananya", "sapna", "aarohi", "dhwani",
    "uzma", "tanishaa", "shreya", "aditi", "priya", "deepa"
  ];

  const MALE_VOICE_NAMES = [
    "male", "man", "david", "mark", "george", "alex", "fred", "daniel", "oliver",
    "rishi", "thomas", "nicolas", "diego", "jorge", "juan", "stefan", "yuri",
    "dmitri", "oto", "tarik", "carlos", "magnus", "henrik", "arthur",
    "madhur", "hemant", "mohan", "valluvar", "midhun", "gagan", "manohar", "niranjan",
    "gurpreet", "asad", "bashkar", "karthik", "arjun", "rahul"
  ];

  // Populate browser voices
  function loadVoices() {
    if (!synth) return;
    cachedVoices = synth.getVoices() || [];
  }
  if (synth) {
    loadVoices();
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = loadVoices;
    }
  }

  // Mapping language short codes to common voice name keywords for all 23 languages
  const LANG_VOICE_NAME_HINTS = {
    en: ["english", "en-us", "en-in", "en-gb", "rishi", "samantha"],
    as: ["assamese", "as-in", "অসমীয়া"],
    bn: ["bengali", "বাংলা", "bn-in", "bn-bd", "tanishaa", "bashkar"],
    brx: ["bodo", "brx-in", "बड़ो"],
    doi: ["dogri", "doi-in", "डोगरी"],
    gu: ["gujarati", "ગુજરાતી", "gu-in", "dhwani", "niranjan"],
    hi: ["hindi", "हिन्दी", "hi-in", "swara", "madhur", "kalpana", "hemant", "veena", "lekha"],
    kn: ["kannada", "ಕನ್ನಡ", "kn-in", "sapna", "gagan"],
    ks: ["kashmiri", "ks-in", "कॉशुर"],
    kok: ["konkani", "kok-in", "कोंकणी"],
    mai: ["maithili", "mai-in", "मैथिली"],
    ml: ["malayalam", "മലയാളം", "ml-in", "midhun", "ananya", "lekha", "sobana"],
    mni: ["manipuri", "mni-in", "মৈতৈলোন্"],
    mr: ["marathi", "मराठी", "mr-in", "aarohi", "manohar"],
    ne: ["nepali", "नेपाली", "ne-np", "ne-in"],
    or: ["odia", "oriya", "ଓଡ଼ିଆ", "or-in"],
    pa: ["punjabi", "ਪੰਜਾਬੀ", "pa-in", "gurpreet", "harpreet"],
    sa: ["sanskrit", "संस्कृतम्", "sa-in"],
    sat: ["santhali", "santali", "sat-in", "ᱥᱟᱱᱛᱟᱲᱤ"],
    sd: ["sindhi", "sd-in", "سنڌي"],
    ta: ["tamil", "தமிழ்", "ta-in", "valluvar", "latha", "vani"],
    te: ["telugu", "తెలుగు", "te-in", "mohan", "chitra", "geetha", "shruti"],
    ur: ["urdu", "اردو", "ur-pk", "ur-in", "uzma", "asad"],
  };

  // Find best matching voice for BCP-47 and preferred gender
  function getBestVoice(langCode, genderPreference) {
    loadVoices();
    if (!cachedVoices.length) return null;

    const lower = (langCode || "en-US").toLowerCase().replace(/_/g, "-");
    const short = lower.split("-")[0];
    const pref = (genderPreference || window.voiceGender || "female").toLowerCase();
    const hints = LANG_VOICE_NAME_HINTS[short] || [short];

    // 1. Filter candidates matching the target language by code or name
    let langCandidates = cachedVoices.filter((v) => {
      const vLang = (v.lang || "").toLowerCase().replace(/_/g, "-");
      const vName = (v.name || "").toLowerCase();

      const codeMatch =
        vLang === lower ||
        vLang.startsWith(lower + "-") ||
        vLang.startsWith(short + "-") ||
        vLang === short;

      const nameMatch = hints.some((hint) => vName.includes(hint) || vLang.includes(hint));

      return codeMatch || nameMatch;
    });

    if (!langCandidates.length) {
      return null;
    }

    // 2. Select matching gender among candidates
    if (pref === "female") {
      const femaleVoice = langCandidates.find((v) => {
        const vName = v.name.toLowerCase();
        return (
          FEMALE_VOICE_NAMES.some((fn) => vName.includes(fn)) &&
          !MALE_VOICE_NAMES.some((mn) => vName.includes(mn))
        );
      });
      if (femaleVoice) return femaleVoice;
    } else if (pref === "male") {
      const maleVoice = langCandidates.find((v) => {
        const vName = v.name.toLowerCase();
        return (
          MALE_VOICE_NAMES.some((mn) => vName.includes(mn)) &&
          !FEMALE_VOICE_NAMES.some((fn) => vName.includes(fn))
        );
      });
      if (maleVoice) return maleVoice;
    }

    return langCandidates[0] || null;
  }

  let activeAudioElement = null;
  let isExplicitlyStopped = false;
  let speechGenerationId = 0;

  /* ================= TEXT TO SPEECH (SYNTHESIS & HYBRID TTS) ================= */
  window.speak = function (text, langCode, onEnd) {
    if (window.autoSpeak === false && !onEnd) return;

    window.stopSpeaking();
    speechGenerationId += 1;
    const myGen = speechGenerationId;
    isExplicitlyStopped = false;

    const cleanText = String(text || "")
      .replace(/\[([^\]]+)\]\s*\((https?:\/\/[^\s)]+)\)/g, "$1")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/[*_#`~[\]🔗]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!cleanText) return;

    const targetLang = langCode || (window.voiceLang && window.voiceLang !== "" ? window.voiceLang : "en-US");
    const shortCode = targetLang.split("-")[0].toLowerCase();

    const voice = getBestVoice(targetLang, "female");

    // If browser doesn't have an authentic native voice installed for this language, use server/neural TTS
    if (!voice) {
      playStreamingTTS(cleanText, shortCode, onEnd, myGen);
      return;
    }

    try {
      if (synth && synth.paused) synth.resume();
    } catch (_e) {}

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = window.speechRate || 1.0;
    utterance.lang = targetLang;
    utterance.voice = voice;
    utterance.pitch = 1.0;

    let finished = false;
    const finishCallback = () => {
      if (finished || isExplicitlyStopped || myGen !== speechGenerationId) return;
      finished = true;
      if (activeUtterance === utterance) {
        activeUtterance = null;
      }
      window.dispatchEvent(
        new CustomEvent("vox-speak-end", { detail: { text: cleanText, langCode: targetLang } })
      );

      if (typeof onEnd === "function") {
        onEnd();
      }

      if (window.handsFree && !isListening && !isExplicitlyStopped && myGen === speechGenerationId) {
        setTimeout(() => {
          if (window.handsFree && !isListening && !isExplicitlyStopped && myGen === speechGenerationId) {
            window.startVoiceRecognition();
          }
        }, 400);
      }
    };

    utterance.onstart = function () {
      if (isExplicitlyStopped || myGen !== speechGenerationId) {
        try { if (synth) synth.cancel(); } catch (_e) {}
        return;
      }
      activeUtterance = utterance;
      window.dispatchEvent(
        new CustomEvent("vox-speak-start", { detail: { text: cleanText, langCode: targetLang } })
      );
    };

    utterance.onend = finishCallback;

    utterance.onerror = function (err) {
      if (isExplicitlyStopped || myGen !== speechGenerationId) return;
      console.warn("Browser speech synthesis error, falling back to neural audio:", err);
      playStreamingTTS(cleanText, shortCode, onEnd, myGen);
    };

    if (synth) {
      synth.speak(utterance);
    } else {
      playStreamingTTS(cleanText, shortCode, onEnd, myGen);
    }
  };

  function playStreamingTTS(text, langShortCode, onEnd, genId) {
    const myGen = typeof genId === "number" ? genId : speechGenerationId;
    if (isExplicitlyStopped || myGen !== speechGenerationId) return;

    const ttsUrl = `/api/tts?text=${encodeURIComponent(text.substring(0, 300))}&lang=${encodeURIComponent(langShortCode)}`;
    const audio = new Audio(ttsUrl);
    activeAudioElement = audio;

    audio.playbackRate = window.speechRate || 1.0;

    let finished = false;
    const finishAudio = () => {
      if (finished || isExplicitlyStopped || myGen !== speechGenerationId) return;
      finished = true;
      if (activeAudioElement === audio) {
        activeAudioElement = null;
      }
      window.dispatchEvent(
        new CustomEvent("vox-speak-end", { detail: { text, langCode: langShortCode } })
      );

      if (typeof onEnd === "function") {
        onEnd();
      }

      if (window.handsFree && !isListening && !isExplicitlyStopped && myGen === speechGenerationId) {
        setTimeout(() => {
          if (window.handsFree && !isListening && !isExplicitlyStopped && myGen === speechGenerationId) {
            window.startVoiceRecognition();
          }
        }, 400);
      }
    };

    audio.onplay = function () {
      if (isExplicitlyStopped || myGen !== speechGenerationId) {
        try { audio.pause(); audio.currentTime = 0; } catch (_e) {}
        return;
      }
      window.dispatchEvent(
        new CustomEvent("vox-speak-start", { detail: { text, langCode: langShortCode } })
      );
    };

    audio.onended = finishAudio;
    audio.onerror = function (e) {
      if (isExplicitlyStopped || myGen !== speechGenerationId) return;
      console.warn("TTS audio streaming playback error:", e);
      finishAudio();
    };

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        if (!isExplicitlyStopped && myGen === speechGenerationId) {
          console.warn("Audio autoplay blocked or error:", err);
          finishAudio();
        }
      });
    }
  }

  window.stopSpeaking = function () {
    speechGenerationId += 1;
    isExplicitlyStopped = true;

    if (activeAudioElement) {
      try {
        activeAudioElement.onplay = null;
        activeAudioElement.onended = null;
        activeAudioElement.onerror = null;
        activeAudioElement.pause();
        activeAudioElement.currentTime = 0;
        activeAudioElement.src = "";
      } catch (_e) {}
      activeAudioElement = null;
    }

    if (synth) {
      try {
        if (synth.speaking || synth.pending) {
          synth.cancel();
        }
      } catch (_e) {}
      activeUtterance = null;
    }

    window.dispatchEvent(new CustomEvent("vox-speak-stop"));
  };

  window.isSpeaking = function () {
    const isSynthSpeaking = !!(synth && synth.speaking);
    const isAudioPlaying = !!(activeAudioElement && !activeAudioElement.paused);
    return isSynthSpeaking || isAudioPlaying;
  };

  /* ================= SPEECH TO TEXT (RECOGNITION WITH FALLBACK) ================= */
  let mediaRecorder = null;
  let audioChunks = [];
  let isRecording = false;
  let silenceCheckInterval = null;
  let maxRecordTimeout = null;
  let audioContext = null;
  let analyser = null;

  function cleanupRecordingResources(stream) {
    if (silenceCheckInterval) {
      clearInterval(silenceCheckInterval);
      silenceCheckInterval = null;
    }
    if (maxRecordTimeout) {
      clearTimeout(maxRecordTimeout);
      maxRecordTimeout = null;
    }
    if (audioContext) {
      try { audioContext.close(); } catch (_e) {}
      audioContext = null;
    }
    analyser = null;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
  }

  function startMediaRecorder() {
    if (isRecording) return;
    window.stopSpeaking();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      isRecording = false;
      isListening = false;
      window.dispatchEvent(
        new CustomEvent("vox-listen-error", { detail: { error: "not-supported", message: "Microphone access is not supported on this device/browser." } })
      );
      return;
    }

    const audioConstraints = {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    };

    navigator.mediaDevices.getUserMedia({ audio: audioConstraints })
      .then((stream) => {
        let selectedMime = "";
        if (typeof MediaRecorder.isTypeSupported === "function") {
          if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) {
            selectedMime = "audio/webm;codecs=opus";
          } else if (MediaRecorder.isTypeSupported("audio/webm")) {
            selectedMime = "audio/webm";
          } else if (MediaRecorder.isTypeSupported("audio/mp4")) {
            selectedMime = "audio/mp4";
          } else if (MediaRecorder.isTypeSupported("audio/ogg")) {
            selectedMime = "audio/ogg";
          }
        }

        try {
          mediaRecorder = new MediaRecorder(stream, selectedMime ? { mimeType: selectedMime } : undefined);
        } catch (_e) {
          mediaRecorder = new MediaRecorder(stream);
        }

        audioChunks = [];
        isRecording = true;
        isListening = true;

        window.dispatchEvent(new CustomEvent("vox-listen-start"));

        let hasSpokenAudio = false;
        let silenceStartTime = 0;
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            audioContext = new AudioCtx();
            const source = audioContext.createMediaStreamSource(stream);
            analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            source.connect(analyser);
            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            silenceCheckInterval = setInterval(() => {
              if (!isRecording || !analyser) return;
              analyser.getByteFrequencyData(dataArray);
              let sum = 0;
              for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
              const avg = sum / dataArray.length;

              if (avg > 14) {
                hasSpokenAudio = true;
                silenceStartTime = 0;
              } else if (hasSpokenAudio) {
                if (!silenceStartTime) {
                  silenceStartTime = Date.now();
                } else if (Date.now() - silenceStartTime > 1050) {
                  clearInterval(silenceCheckInterval);
                  silenceCheckInterval = null;
                  stopMediaRecorder();
                }
              }
            }, 100);
          }
        } catch (_e) {}

        maxRecordTimeout = setTimeout(() => {
          if (isRecording) {
            stopMediaRecorder();
          }
        }, 60000);

        mediaRecorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            audioChunks.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          isRecording = false;
          isListening = false;
          cleanupRecordingResources(stream);

          const mime = mediaRecorder.mimeType || selectedMime || "audio/webm";
          const audioBlob = new Blob(audioChunks, { type: mime });

          if (audioBlob.size < 300) {
            window.dispatchEvent(new CustomEvent("vox-listen-end", { detail: { text: "" } }));
            return;
          }

          window.dispatchEvent(new CustomEvent("vox-transcribing-start"));

          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = () => {
            const base64 = reader.result ? String(reader.result).split(",")[1] : "";
            if (!base64) {
              window.dispatchEvent(new CustomEvent("vox-listen-end", { detail: { text: "" } }));
              return;
            }

            const activeName = (window.voxCustomerName || "").trim();
            const preferredLang = (window.voiceLang || "").trim();
            const contextLang = (window.voxActiveContextLang || "").trim();
            const sessionId = (window.voxActiveSessionId || "").trim();
            const history = typeof window.getVoxChatHistory === "function" ? window.getVoxChatHistory() : [];

            fetch("/api/voice-chat", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                audio: base64,
                mimeType: mime,
                name: activeName,
                lang: preferredLang,
                context_lang: contextLang,
                sessionId,
                history,
              }),
            })
              .then((res) => {
                if (!res.ok) throw new Error("HTTP " + res.status);
                return res.json();
              })
              .then((data) => {
                if (data && data.reply) {
                  window.dispatchEvent(new CustomEvent("vox-voice-response", { detail: data }));
                } else if (data && data.text) {
                  window.dispatchEvent(new CustomEvent("vox-listen-end", { detail: { text: data.text } }));
                } else {
                  window.dispatchEvent(new CustomEvent("vox-listen-end", { detail: { text: "" } }));
                }
              })
              .catch((err) => {
                console.warn("Audio voice-chat error:", err);
                window.dispatchEvent(new CustomEvent("vox-listen-end", { detail: { text: "" } }));
              });
          };
        };

        mediaRecorder.start(250);
      })
      .catch((err) => {
        isRecording = false;
        isListening = false;
        cleanupRecordingResources(null);

        const isPermissionDenied =
          err.name === "NotAllowedError" ||
          err.name === "PermissionDeniedError" ||
          err.name === "SecurityError" ||
          (err.message && err.message.toLowerCase().includes("permission"));

        if (isPermissionDenied) {
          window.dispatchEvent(
            new CustomEvent("vox-listen-error", {
              detail: { error: "permission-denied", message: "Microphone blocked. Allow microphone permission in your browser settings." }
            })
          );
        } else {
          window.dispatchEvent(
            new CustomEvent("vox-listen-error", {
              detail: { error: err.name || "Microphone Notice", message: err.message || "Microphone could not be started." }
            })
          );
        }
      });
  }

  function stopMediaRecorder() {
    if (silenceCheckInterval) {
      clearInterval(silenceCheckInterval);
      silenceCheckInterval = null;
    }
    if (maxRecordTimeout) {
      clearTimeout(maxRecordTimeout);
      maxRecordTimeout = null;
    }
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      try {
        if (typeof mediaRecorder.requestData === "function") {
          mediaRecorder.requestData();
        }
        mediaRecorder.stop();
      } catch (_e) {}
    }
  }

  if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let accumulatedFinalText = "";
    let speechSilenceTimeout = null;

    recognition.onstart = function () {
      isListening = true;
      accumulatedFinalText = "";
      window.dispatchEvent(new CustomEvent("vox-listen-start"));
    };

    recognition.onresult = function (event) {
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          accumulatedFinalText += (accumulatedFinalText ? " " : "") + transcript.trim();
        } else {
          interimTranscript += transcript;
        }
      }

      const liveText = (accumulatedFinalText + (interimTranscript ? " " + interimTranscript : "")).trim();

      window.dispatchEvent(
        new CustomEvent("vox-listen-result", {
          detail: {
            interim: interimTranscript,
            final: accumulatedFinalText,
            live: liveText,
          },
        })
      );

      if (speechSilenceTimeout) clearTimeout(speechSilenceTimeout);
      if (liveText) {
        speechSilenceTimeout = setTimeout(() => {
          if (isListening && recognition) {
            try {
              recognition.stop();
            } catch (_e) {}
          }
        }, 1050);
      }
    };

    recognition.onerror = function (event) {
      console.warn("Speech recognition error:", event.error);
      if (speechSilenceTimeout) clearTimeout(speechSilenceTimeout);
      isListening = false;
      if (event.error === "no-speech" || event.error === "aborted") {
        window.dispatchEvent(new CustomEvent("vox-listen-end", { detail: { text: "" } }));
        return;
      }
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        window.dispatchEvent(
          new CustomEvent("vox-listen-error", { detail: { error: event.error, message: "Microphone blocked. Allow microphone permission in your browser." } })
        );
        return;
      }
      if (window.srmAiReady) {
        startMediaRecorder();
      } else {
        window.dispatchEvent(new CustomEvent("vox-listen-end", { detail: { text: "" } }));
      }
    };

    recognition.onend = function () {
      if (speechSilenceTimeout) clearTimeout(speechSilenceTimeout);
      if (!isRecording) {
        isListening = false;
        const textToEmit = accumulatedFinalText ? accumulatedFinalText.trim() : "";
        window.dispatchEvent(new CustomEvent("vox-listen-end", { detail: { text: textToEmit } }));
      }
    };
  }

  const BROWSER_SPEECH_LIMITED_LANGS = new Set(["brx", "doi", "ks", "kok", "mai", "mni", "sa", "sat", "sd", "as", "or"]);
  const SHORT_TO_BCP47 = {
    en: "en-US", as: "as-IN", bn: "bn-IN", brx: "brx-IN", doi: "doi-IN",
    gu: "gu-IN", hi: "hi-IN", kn: "kn-IN", ks: "ks-IN", kok: "kok-IN",
    mai: "mai-IN", ml: "ml-IN", mni: "mni-IN", mr: "mr-IN", ne: "ne-NP",
    or: "or-IN", pa: "pa-IN", sa: "sa-IN", sat: "sat-IN", sd: "sd-IN",
    ta: "ta-IN", te: "te-IN", ur: "ur-PK"
  };

  window.startVoiceRecognition = function () {
    if (isListening || isRecording) return;
    window.stopSpeaking();

    const preferred = (window.voiceLang && window.voiceLang.trim() !== "")
      ? window.voiceLang.trim()
      : "";
    const shortPref = preferred ? preferred.split("-")[0].toLowerCase() : "";

    // Use Neural Studio MediaRecorder when Gemini audio AI is live and user wants Auto-Detect (all 23 languages)
    // or a regional language not supported well by Web Speech API
    if (window.srmAiReady && (!preferred || BROWSER_SPEECH_LIMITED_LANGS.has(shortPref))) {
      startMediaRecorder();
      return;
    }

    // Use Web Speech API for fast manual language streaming or when server audio fallback isn't active
    if (recognition) {
      try {
        const ctxShort = (window.voxActiveContextLang || "").split("-")[0].toLowerCase();
        const ctxBcp47 = SHORT_TO_BCP47[ctxShort] || "";
        recognition.lang = preferred || ctxBcp47 || (navigator.language || "en-IN");
        recognition.start();
        return;
      } catch (err) {
        console.warn("Speech recognition error, falling back to MediaRecorder:", err);
      }
    }

    startMediaRecorder();
  };

  window.stopVoiceRecognition = function () {
    if (silenceCheckInterval) {
      clearInterval(silenceCheckInterval);
      silenceCheckInterval = null;
    }
    if (maxRecordTimeout) {
      clearTimeout(maxRecordTimeout);
      maxRecordTimeout = null;
    }
    if (isRecording) {
      stopMediaRecorder();
    }
    if (recognition && isListening) {
      try {
        recognition.stop();
      } catch (_e) {}
    }
    isListening = false;
    isRecording = false;
  };

  window.toggleVoiceRecognition = function () {
    if (isListening || isRecording) {
      window.stopVoiceRecognition();
    } else {
      window.startVoiceRecognition();
    }
  };

  window.isListening = function () {
    return isListening || isRecording;
  };
})();
