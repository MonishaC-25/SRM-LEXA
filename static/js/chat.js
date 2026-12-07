// static/js/chat.js — VoxBridge Studio Interface & History Controller
(function () {
  /* ================= DOM REFERENCES ================= */
  const loadingScreen = document.getElementById("loading-screen");
  const homeView = document.getElementById("home-view");
  const chatView = document.getElementById("chat-view");

  const homeThemeToggle = document.getElementById("home-theme-toggle");
  const navStartChatBtn = document.getElementById("nav-start-chat-btn");
  const launchChatBtn = document.getElementById("launch-chat-btn");
  const backToHomeBtn = document.getElementById("back-to-home-btn");
  const headerHomeBtn = document.getElementById("header-home-btn");
  const homeUserNameInput = document.getElementById("home-user-name");

  const userDisplayChip = document.getElementById("user-display-chip");
  const currentUserNameSpan = document.getElementById("current-user-name");
  const heroGreetingName = document.getElementById("hero-greeting-name");
  const settingsUserNameInput = document.getElementById("settings-user-name");

  const chatSidebar = document.getElementById("chat-sidebar");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const sidebarToggleBtn = document.getElementById("sidebar-toggle-btn");
  const newChatBtn = document.getElementById("new-chat-btn");
  const historySearch = document.getElementById("history-search");
  const historyList = document.getElementById("history-list");
  const exportAllBtn = document.getElementById("export-all-btn");
  const themeToggle = document.getElementById("theme-toggle");
  const headerThemeToggle = document.getElementById("header-theme-toggle");
  const themeText = document.getElementById("theme-text");
  const themeIcon = document.getElementById("theme-icon");

  const currentChatTitle = document.getElementById("current-chat-title");
  const editChatTitleBtn = document.getElementById("edit-chat-title-btn");
  const detectedFlag = document.getElementById("detected-flag");
  const detectedLangLabel = document.getElementById("detected-lang-label");
  const speechCodeBadge = document.getElementById("speech-code-badge");
  const langPicker = document.getElementById("lang-picker");
  const exportChatBtn = document.getElementById("export-chat-btn");
  const clearBtn = document.getElementById("clear-btn");
  const settingsBtn = document.getElementById("settings-btn");
  const settingsTriggerBtn = document.getElementById("settings-trigger-btn");

  const visualizerContainer = document.getElementById("visualizer-container");
  const visualizerCanvas = document.getElementById("audio-visualizer-canvas");
  const visualizerLabel = document.getElementById("visualizer-label");

  const chatBox = document.getElementById("chat-box");
  const starterView = document.getElementById("starter-view");
  const voiceStatusBar = document.getElementById("voice-status-bar");
  const voiceStatusText = document.getElementById("voice-status-text");
  const stopSpeechAudioBtn = document.getElementById("stop-speech-audio-btn");

  const chatForm = document.getElementById("chat-form");
  const messageInput = document.getElementById("message-input");
  const micBtn = document.getElementById("mic-btn");
  const sendBtn = document.getElementById("send-btn");
  const handsFreeDot = document.getElementById("handsfree-dot");
  const handsFreeLabel = document.getElementById("handsfree-label");
  const quickHandsfreeToggle = document.getElementById("quick-handsfree-toggle");

  const settingsBackdrop = document.getElementById("settings-backdrop");
  const settingsPanel = document.getElementById("settings-panel");
  const settingsClose = document.getElementById("settings-close");
  const autospeakToggle = document.getElementById("autospeak-toggle");
  const handsfreeToggle = document.getElementById("handsfree-toggle");
  const speedSlider = document.getElementById("speed-slider");
  const speedDisplay = document.getElementById("speed-display");
  const showTranslationsToggle = document.getElementById("show-translations-toggle");
  const darkToggle = document.getElementById("dark-toggle");

  const clearModal = document.getElementById("clear-modal");
  const clearCancel = document.getElementById("clear-cancel");
  const clearConfirm = document.getElementById("clear-confirm");

  // Name Entry Modal
  const nameModal = document.getElementById("name-modal");
  const modalUserNameInput = document.getElementById("modal-user-name-input");
  const modalNameSubmitBtn = document.getElementById("modal-name-submit-btn");
  const nameModalCloseBtn = document.getElementById("name-modal-close-btn");
  const nameModalCancelBtn = document.getElementById("name-modal-cancel-btn");
  const nameErrorMsg = document.getElementById("name-error-msg");

  /* ================= STORAGE KEYS & APP STATE ================= */
  const CONVERSATIONS_STORAGE_KEY = "voxbridge_blue_conversations_v5";
  const SETTINGS_STORAGE_KEY = "voxbridge_blue_settings_v5";
  const ACTIVE_CONV_KEY = "voxbridge_blue_active_id";
  const CUSTOMER_NAME_KEY = "srm_lexa_aspirant_name";

  let conversations = [];
  let activeConvId = null;
  let currentSpeakingButton = null;
  let customerName = (localStorage.getItem(CUSTOMER_NAME_KEY) || "").trim();
  if (["aspirant", "guest aspirant", "customer", "welcome", "guest"].includes(customerName.toLowerCase())) {
    customerName = "";
    localStorage.removeItem(CUSTOMER_NAME_KEY);
  }

  /* ================= CUSTOMER NAME MANAGEMENT ================= */
  function syncNameDisplays() {
    window.voxCustomerName = customerName;
    if (currentUserNameSpan) {
      currentUserNameSpan.textContent = customerName ? `Welcome ${customerName}` : "Welcome";
    }
    const heroHeading = document.getElementById("hero-greeting-heading");
    if (heroHeading) {
      heroHeading.textContent = customerName ? `Welcome ${customerName}!` : "Welcome!";
    } else if (heroGreetingName) {
      heroGreetingName.textContent = customerName ? `Welcome ${customerName}` : "Welcome";
    }
    if (homeUserNameInput && document.activeElement !== homeUserNameInput) {
      homeUserNameInput.value = customerName;
    }
    if (settingsUserNameInput && document.activeElement !== settingsUserNameInput) {
      settingsUserNameInput.value = customerName;
    }
    document.querySelectorAll(".message-row.user .meta-origin").forEach((el) => {
      el.textContent = `👤 ${customerName || "You"}`;
    });
  }

  function updateCustomerName(newName) {
    const trimmed = (newName || "").trim();
    if (trimmed && !["guest aspirant", "customer", "aspirant", "welcome", "guest"].includes(trimmed.toLowerCase())) {
      customerName = trimmed;
      localStorage.setItem(CUSTOMER_NAME_KEY, customerName);
    } else {
      customerName = "";
      localStorage.removeItem(CUSTOMER_NAME_KEY);
    }

    syncNameDisplays();

    // Update active conversation's customer name
    const conv = getActiveConversation();
    if (conv) {
      conv.customerName = customerName;
      saveConversations();
    }
  }

  function openNameModal(isEditingName = false) {
    if (modalUserNameInput) {
      modalUserNameInput.value = customerName || "";
    }
    const titleEl = document.getElementById("name-modal-title");
    const subEl = document.getElementById("name-modal-sub");
    const submitBtn = document.getElementById("modal-name-submit-btn");

    if (isEditingName || (chatView && chatView.classList.contains("active"))) {
      if (titleEl) titleEl.textContent = "Update Your Name";
      if (subEl) subEl.textContent = "Personalize your greeting and chat transcripts";
      if (submitBtn) submitBtn.textContent = "Save Changes";
    } else {
      if (titleEl) titleEl.textContent = "Welcome to SRM LEXA";
      if (subEl) subEl.textContent = "Enter your name (optional) to begin chat";
      if (submitBtn) submitBtn.textContent = "Start Chatting";
    }

    if (nameErrorMsg) nameErrorMsg.classList.add("hidden");
    if (nameModal) {
      nameModal.classList.add("open");
      nameModal.setAttribute("aria-hidden", "false");
    }
    setTimeout(() => {
      if (modalUserNameInput) {
        modalUserNameInput.focus();
        modalUserNameInput.select();
      }
    }, 150);
  }

  function closeNameModal() {
    if (nameModal) {
      nameModal.classList.remove("open");
      nameModal.setAttribute("aria-hidden", "true");
    }
  }

  function handleNameModalSubmit() {
    const val = modalUserNameInput ? modalUserNameInput.value.trim() : "";
    updateCustomerName(val);
    closeNameModal();

    if (chatView && chatView.classList.contains("active")) {
      showToast(customerName ? `✓ Welcome ${customerName}!` : "✓ Welcome!");
    } else {
      showChatViewDirect();
    }
  }

  if (modalNameSubmitBtn) {
    modalNameSubmitBtn.addEventListener("click", handleNameModalSubmit);
  }
  if (nameModalCloseBtn) {
    nameModalCloseBtn.addEventListener("click", closeNameModal);
  }
  if (nameModalCancelBtn) {
    nameModalCancelBtn.addEventListener("click", closeNameModal);
  }
  if (modalUserNameInput) {
    modalUserNameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleNameModalSubmit();
      }
    });
    modalUserNameInput.addEventListener("input", () => {
      if (nameErrorMsg) {
        nameErrorMsg.classList.add("hidden");
      }
    });
  }
  if (nameModal) {
    nameModal.addEventListener("click", (e) => {
      if (e.target === nameModal) {
        closeNameModal();
      }
    });
  }

  function promptChangeName() {
    openNameModal(true);
  }

  if (userDisplayChip) userDisplayChip.addEventListener("click", promptChangeName);
  if (settingsUserNameInput) {
    settingsUserNameInput.addEventListener("input", () => {
      updateCustomerName(settingsUserNameInput.value);
    });
    settingsUserNameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        updateCustomerName(settingsUserNameInput.value);
        closeSettings();
        showToast(customerName ? `✓ Welcome ${customerName}!` : "✓ Welcome!");
      }
    });
  }

  /* ================= VIEW NAVIGATION (HOME <-> CHAT) ================= */
  function showHomeView() {
    if (window.stopSpeaking) window.stopSpeaking();
    if (window.isListening && window.isListening() && window.stopVoiceRecognition) {
      window.stopVoiceRecognition();
    }
    chatView.classList.remove("active");
    homeView.classList.add("active");
  }

  function showChatView() {
    const fromInput = homeUserNameInput ? homeUserNameInput.value.trim() : "";
    updateCustomerName(fromInput);
    showChatViewDirect();
  }

  function showChatViewDirect() {
    homeView.classList.remove("active");
    chatView.classList.add("active");
    playCuteEntrySound();

    // Ensure send button is active and ready
    if (sendBtn) sendBtn.disabled = false;

    // Always ensure entering the chat opens a fresh, clean New Chat interface
    const active = getActiveConversation();
    if (!active || (active.messages && active.messages.length > 0)) {
      createNewConversation(true);
    } else {
      renderActiveConversation();
    }

    setTimeout(() => {
      if (messageInput) messageInput.focus();
    }, 200);
  }

  if (launchChatBtn) launchChatBtn.addEventListener("click", showChatView);

  if (navStartChatBtn) {
    navStartChatBtn.addEventListener("click", () => {
      showChatView();
    });
  }
  if (homeUserNameInput) {
    homeUserNameInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        showChatView();
      }
    });
    homeUserNameInput.addEventListener("input", () => {
      const homeNameError = document.getElementById("home-name-error");
      if (homeUserNameInput.value.trim() && homeNameError) {
        homeNameError.classList.add("hidden");
      }
    });
  }
  if (backToHomeBtn) backToHomeBtn.addEventListener("click", showHomeView);
  if (headerHomeBtn) headerHomeBtn.addEventListener("click", showHomeView);

  /* ================= AUDIO CANVAS OSCILLOSCOPE ================= */
  let visualizerMode = "idle"; // "idle" | "listening" | "speaking"
  let canvasCtx = null;
  let animFrameId = null;

  if (visualizerCanvas) {
    canvasCtx = visualizerCanvas.getContext("2d");
  }

  function startVisualizer() {
    if (!canvasCtx) return;
    let phase = 0;

    function render() {
      const width = visualizerCanvas.width;
      const height = visualizerCanvas.height;
      canvasCtx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const blueColor = isDark ? "#3b82f6" : "#2563eb";
      const cyanColor = "#06b6d4";

      if (visualizerMode === "idle") {
        canvasCtx.beginPath();
        canvasCtx.lineWidth = 1.5;
        canvasCtx.strokeStyle = isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.12)";
        for (let x = 0; x < width; x++) {
          const y = height / 2 + Math.sin(x * 0.05 + phase) * 2;
          if (x === 0) canvasCtx.moveTo(x, y);
          else canvasCtx.lineTo(x, y);
        }
        canvasCtx.stroke();
        phase += 0.03;
      } else if (visualizerMode === "listening") {
        canvasCtx.beginPath();
        canvasCtx.lineWidth = 2;
        canvasCtx.strokeStyle = "#f43f5e";
        for (let x = 0; x < width; x++) {
          const envelope = Math.sin((x / width) * Math.PI);
          const y =
            height / 2 +
            Math.sin(x * 0.18 + phase) * 7 * envelope +
            Math.sin(x * 0.35 + phase * 1.5) * 4 * envelope;
          if (x === 0) canvasCtx.moveTo(x, y);
          else canvasCtx.lineTo(x, y);
        }
        canvasCtx.stroke();
        phase += 0.22;
      } else if (visualizerMode === "speaking") {
        canvasCtx.beginPath();
        canvasCtx.lineWidth = 2;
        canvasCtx.strokeStyle = cyanColor;
        for (let x = 0; x < width; x++) {
          const envelope = Math.sin((x / width) * Math.PI);
          const y =
            height / 2 +
            Math.sin(x * 0.09 + phase) * 6 * envelope +
            Math.cos(x * 0.18 + phase * 0.8) * 4 * envelope;
          if (x === 0) canvasCtx.moveTo(x, y);
          else canvasCtx.lineTo(x, y);
        }
        canvasCtx.stroke();
        phase += 0.14;
      }

      animFrameId = requestAnimationFrame(render);
    }

    render();
  }

  function setVisualizerState(mode, labelText) {
    visualizerMode = mode;
    if (visualizerLabel) {
      visualizerLabel.textContent = labelText || (mode === "idle" ? "VOICE READY" : mode.toUpperCase());
    }
    if (visualizerContainer) {
      if (mode !== "idle") {
        visualizerContainer.classList.add("active");
      } else {
        visualizerContainer.classList.remove("active");
      }
    }
  }

  /* ================= SETTINGS MANAGER ================= */
  function loadSettings() {
    try {
      return (
        JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY)) || {
          dark: true,
          autoSpeak: true,
          handsFree: false,
          speed: 1.0,
          showTranslations: true,
        }
      );
    } catch (e) {
      return { dark: true, autoSpeak: true, handsFree: false, speed: 1.0, showTranslations: true };
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    const darkToggleEl = document.getElementById("dark-toggle");
    if (darkToggleEl) darkToggleEl.checked = isDark;
    if (themeText) themeText.textContent = isDark ? "Light" : "Dark";
    if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";

    const homeThemeIcon = document.querySelector("#home-theme-toggle .theme-icon");
    const homeThemeLabel = document.querySelector("#home-theme-toggle .theme-label");
    if (homeThemeIcon) homeThemeIcon.textContent = isDark ? "☀️" : "🌙";
    if (homeThemeLabel) homeThemeLabel.textContent = isDark ? "Light" : "Dark";

    const sunIcon = document.getElementById("theme-sun-icon");
    const moonIcon = document.getElementById("theme-moon-icon");
    if (sunIcon && moonIcon) {
      if (isDark) {
        sunIcon.classList.remove("hidden");
        moonIcon.classList.add("hidden");
      } else {
        sunIcon.classList.add("hidden");
        moonIcon.classList.remove("hidden");
      }
    }

    const settings = loadSettings();
    settings.dark = isDark;
    saveSettings(settings);
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme") || "dark";
    const nextIsDark = currentTheme !== "dark";
    applyTheme(nextIsDark ? "dark" : "light");
    showToast(nextIsDark ? "🌙 Dark theme activated" : "☀️ Light theme activated");
  }

  function applySettings(settings) {
    const isDark = settings.dark !== false;
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    const darkToggleEl = document.getElementById("dark-toggle");
    if (darkToggleEl) darkToggleEl.checked = isDark;
    if (themeText) themeText.textContent = isDark ? "Light" : "Dark";
    if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";

    const homeThemeIcon = document.querySelector("#home-theme-toggle .theme-icon");
    const homeThemeLabel = document.querySelector("#home-theme-toggle .theme-label");
    if (homeThemeIcon) homeThemeIcon.textContent = isDark ? "☀️" : "🌙";
    if (homeThemeLabel) homeThemeLabel.textContent = isDark ? "Light" : "Dark";

    const headerThemeIcon = document.querySelector("#header-theme-toggle .header-theme-icon");
    if (headerThemeIcon) headerThemeIcon.textContent = isDark ? "☀️" : "🌙";

    if (autospeakToggle) autospeakToggle.checked = settings.autoSpeak !== false;
    if (handsfreeToggle) handsfreeToggle.checked = !!settings.handsFree;
    if (speedSlider) {
      speedSlider.value = settings.speed || 1.0;
      const spdVal = parseFloat(speedSlider.value);
      if (speedDisplay) speedDisplay.textContent = (spdVal === 1 ? "1.0" : String(spdVal)) + "x";
    }
    if (showTranslationsToggle) showTranslationsToggle.checked = settings.showTranslations !== false;

    window.autoSpeak = autospeakToggle ? autospeakToggle.checked : true;
    window.handsFree = handsfreeToggle ? handsfreeToggle.checked : false;
    window.speechRate = speedSlider ? parseFloat(speedSlider.value) : 1.0;
    window.showTranslations = showTranslationsToggle ? showTranslationsToggle.checked : true;

    updateHandsfreeUI();
  }

  function updateHandsfreeUI() {
    if (handsFreeDot && handsFreeLabel) {
      if (window.handsFree) {
        handsFreeDot.classList.add("active");
        handsFreeLabel.textContent = "Hands-Free: Active";
      } else {
        handsFreeDot.classList.remove("active");
        handsFreeLabel.textContent = "Hands-Free: Standby";
      }
    }
  }

  function persistCurrentSettings() {
    const darkToggleEl = document.getElementById("dark-toggle");
    const isDark = darkToggleEl ? darkToggleEl.checked : (document.documentElement.getAttribute("data-theme") !== "light");
    const current = {
      dark: isDark,
      autoSpeak: autospeakToggle ? autospeakToggle.checked : true,
      handsFree: handsfreeToggle ? handsfreeToggle.checked : false,
      speed: speedSlider ? parseFloat(speedSlider.value) : 1.0,
      showTranslations: showTranslationsToggle ? showTranslationsToggle.checked : true,
    };
    saveSettings(current);
    applySettings(current);
  }

  /* ================= TOAST NOTIFICATION ================= */
  function showToast(message) {
    let toast = document.querySelector(".studio-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "studio-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("visible");
    setTimeout(() => {
      toast.classList.remove("visible");
    }, 2400);
  }
  window.showToast = showToast;

  /* ================= CONVERSATION STORE ================= */
  function loadConversations() {
    try {
      const data = localStorage.getItem(CONVERSATIONS_STORAGE_KEY);
      if (data) {
        conversations = JSON.parse(data);
      }
    } catch (e) {
      conversations = [];
    }

    if (!Array.isArray(conversations) || conversations.length === 0) {
      createNewConversation(false);
    } else {
      conversations.forEach((c) => {
        if (c.customerName && ["aspirant", "guest aspirant", "customer", "welcome", "guest"].includes(String(c.customerName).trim().toLowerCase())) {
          c.customerName = "";
        }
      });
      const savedActive = localStorage.getItem(ACTIVE_CONV_KEY);
      const exists = conversations.find((c) => c.id === savedActive);
      activeConvId = exists ? exists.id : conversations[0].id;
    }
  }

  function saveConversations() {
    try {
      localStorage.setItem(CONVERSATIONS_STORAGE_KEY, JSON.stringify(conversations));
      if (activeConvId) {
        localStorage.setItem(ACTIVE_CONV_KEY, activeConvId);
      }
    } catch (e) {}
  }

  function getActiveConversation() {
    return conversations.find((c) => c.id === activeConvId);
  }

  function syncActiveVoiceContext() {
    const conv = getActiveConversation();
    window.voxActiveSessionId = activeConvId || "";
    window.voxActiveContextLang = conv?.activeLang || "";
    window.getVoxChatHistory = () => {
      const c = getActiveConversation();
      return c && Array.isArray(c.messages)
        ? c.messages.slice(-6).map((m) => ({ who: m.who, text: m.text }))
        : [];
    };
  }

  function createNewConversation(shouldSave = true) {
    if (window.stopSpeaking) window.stopSpeaking();
    const newId = "session_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
    const lockedCode = langPicker && langPicker.value ? langPicker.value : "";
    const lockedShort = lockedCode ? lockedCode.split("-")[0].toLowerCase() : "";
    const lockedLabel = lockedCode && langPicker.selectedIndex >= 0
      ? langPicker.options[langPicker.selectedIndex].text.replace(/^[^\s]+\s+/, "")
      : "Auto-detect (23 Languages)";
    const newConv = {
      id: newId,
      customerName: customerName,
      title: "CSE (ETECH) Admission Query",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      primaryLanguage: lockedLabel,
      flag: lockedShort ? getFlagForLang(lockedShort) : "🇮🇳",
      intent: "Inquiry",
      sentiment: "Neutral",
      activeLang: lockedShort,
      messages: [],
    };

    conversations.unshift(newConv);
    activeConvId = newId;
    syncActiveVoiceContext();

    if (shouldSave) {
      saveConversations();
    }

    renderSidebarHistory();
    renderActiveConversation();

    if (window.innerWidth <= 768) {
      closeSidebar();
    }
    if (messageInput) messageInput.focus();
  }

  function selectConversation(id) {
    if (window.stopSpeaking) window.stopSpeaking();
    activeConvId = id;
    syncActiveVoiceContext();
    saveConversations();
    renderSidebarHistory();
    renderActiveConversation();

    if (window.innerWidth <= 768) {
      closeSidebar();
    }
    if (messageInput) messageInput.focus();
  }

  let pendingDeleteConvId = null;
  const deleteSessionModal = document.getElementById("delete-session-modal");
  const deleteSessionCancel = document.getElementById("delete-session-cancel");
  const deleteSessionConfirm = document.getElementById("delete-session-confirm");
  const deleteSessionName = document.getElementById("delete-session-name");

  function openDeleteModal(id) {
    pendingDeleteConvId = id;
    const conv = conversations.find((c) => c.id === id);
    if (deleteSessionName) {
      deleteSessionName.textContent = conv ? conv.title : "this session";
    }
    if (deleteSessionModal) {
      deleteSessionModal.classList.add("open");
      deleteSessionModal.setAttribute("aria-hidden", "false");
    }
  }

  function closeDeleteModal() {
    pendingDeleteConvId = null;
    if (deleteSessionModal) {
      deleteSessionModal.classList.remove("open");
      deleteSessionModal.setAttribute("aria-hidden", "true");
    }
  }

  function deleteConversation(id, e) {
    if (e) e.stopPropagation();
    openDeleteModal(id);
  }

  function executeDeleteConversation() {
    if (!pendingDeleteConvId) return;
    if (window.stopSpeaking) window.stopSpeaking();
    const id = pendingDeleteConvId;

    if (conversations.length <= 1) {
      const conv = conversations[0];
      conv.messages = [];
      conv.title = "CSE (ETECH) Admission Query";
      conv.primaryLanguage = "Auto-detect (23 Languages)";
      conv.flag = "🇮🇳";
      conv.intent = "Inquiry";
      conv.activeLang = "";
      syncActiveVoiceContext();
      saveConversations();
      renderSidebarHistory();
      renderActiveConversation();
      showToast("Session cleared & reset");
      closeDeleteModal();
      return;
    }

    conversations = conversations.filter((c) => c.id !== id);
    if (activeConvId === id) {
      activeConvId = conversations[0].id;
    }

    syncActiveVoiceContext();
    saveConversations();
    renderSidebarHistory();
    renderActiveConversation();
    showToast("Chat session deleted");
    closeDeleteModal();
  }

  const deleteSessionClose = document.getElementById("delete-session-close");
  if (deleteSessionCancel) deleteSessionCancel.addEventListener("click", closeDeleteModal);
  if (deleteSessionClose) deleteSessionClose.addEventListener("click", closeDeleteModal);
  if (deleteSessionConfirm) deleteSessionConfirm.addEventListener("click", executeDeleteConversation);
  if (deleteSessionModal) {
    deleteSessionModal.addEventListener("click", (e) => {
      if (e.target === deleteSessionModal) closeDeleteModal();
    });
  }

  /* ================= DELETE ALL CONVERSATIONS ================= */
  const deleteAllHistoryBtn = document.getElementById("delete-all-history-btn");
  const deleteAllModal = document.getElementById("delete-all-modal");
  const deleteAllCancel = document.getElementById("delete-all-cancel");
  const deleteAllConfirm = document.getElementById("delete-all-confirm");

  function openDeleteAllModal() {
    if (!conversations || conversations.length === 0 || (conversations.length === 1 && (!conversations[0].messages || conversations[0].messages.length === 0))) {
      showToast("ℹ️ No conversations in history to delete.");
      return;
    }
    if (deleteAllModal) {
      deleteAllModal.classList.add("open");
      deleteAllModal.setAttribute("aria-hidden", "false");
    }
  }

  function closeDeleteAllModal() {
    if (deleteAllModal) {
      deleteAllModal.classList.remove("open");
      deleteAllModal.setAttribute("aria-hidden", "true");
    }
  }

  function executeDeleteAllConversations() {
    if (window.stopSpeaking) window.stopSpeaking();
    conversations = [];
    try {
      localStorage.removeItem(CONVERSATIONS_STORAGE_KEY);
      localStorage.removeItem(ACTIVE_CONV_KEY);
    } catch (_e) {}
    createNewConversation(true);
    closeDeleteAllModal();
    showToast("🗑️ All conversations deleted successfully.");
  }

  const deleteAllClose = document.getElementById("delete-all-close");
  if (deleteAllHistoryBtn) deleteAllHistoryBtn.addEventListener("click", openDeleteAllModal);
  if (deleteAllCancel) deleteAllCancel.addEventListener("click", closeDeleteAllModal);
  if (deleteAllClose) deleteAllClose.addEventListener("click", closeDeleteAllModal);
  if (deleteAllConfirm) deleteAllConfirm.addEventListener("click", executeDeleteAllConversations);
  if (deleteAllModal) {
    deleteAllModal.addEventListener("click", (e) => {
      if (e.target === deleteAllModal) closeDeleteAllModal();
    });
  }

  /* ================= IN-APP RENAME CONVERSATION MODAL ================= */
  const renameModal = document.getElementById("rename-modal");
  const renameTitleInput = document.getElementById("rename-title-input");
  const renameModalClose = document.getElementById("rename-modal-close");
  const renameModalCancel = document.getElementById("rename-modal-cancel");
  const renameModalSubmit = document.getElementById("rename-modal-submit");
  const renameErrorMsg = document.getElementById("rename-error-msg");

  let pendingRenameConvId = null;

  function openRenameModal(id) {
    const targetId = id || activeConvId;
    const conv = conversations.find((c) => c.id === targetId);
    if (!conv) return;
    pendingRenameConvId = targetId;

    if (renameTitleInput) {
      renameTitleInput.value = conv.title || "";
    }
    if (renameErrorMsg) {
      renameErrorMsg.classList.add("hidden");
    }
    if (renameModal) {
      renameModal.classList.add("open");
      renameModal.setAttribute("aria-hidden", "false");
    }
    setTimeout(() => {
      if (renameTitleInput) {
        renameTitleInput.focus();
        renameTitleInput.select();
      }
    }, 120);
  }

  function closeRenameModal() {
    pendingRenameConvId = null;
    if (renameModal) {
      renameModal.classList.remove("open");
      renameModal.setAttribute("aria-hidden", "true");
    }
  }

  function executeRenameConversation() {
    if (!pendingRenameConvId) return;
    const val = renameTitleInput ? renameTitleInput.value.trim() : "";
    if (!val) {
      if (renameErrorMsg) renameErrorMsg.classList.remove("hidden");
      if (renameTitleInput) renameTitleInput.focus();
      return;
    }

    const conv = conversations.find((c) => c.id === pendingRenameConvId);
    if (conv) {
      conv.title = val;
      saveConversations();
      renderSidebarHistory();
      if (activeConvId === conv.id && currentChatTitle) {
        currentChatTitle.textContent = conv.title;
      }
      showToast(`✓ Renamed to "${conv.title}"`);
    }
    closeRenameModal();
  }

  function renameConversation(id, e) {
    if (e) e.stopPropagation();
    openRenameModal(id);
  }

  if (editChatTitleBtn) {
    editChatTitleBtn.addEventListener("click", () => {
      openRenameModal(activeConvId);
    });
  }
  if (renameModalClose) renameModalClose.addEventListener("click", closeRenameModal);
  if (renameModalCancel) renameModalCancel.addEventListener("click", closeRenameModal);
  if (renameModalSubmit) renameModalSubmit.addEventListener("click", executeRenameConversation);
  if (renameTitleInput) {
    renameTitleInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        executeRenameConversation();
      }
    });
    renameTitleInput.addEventListener("input", () => {
      if (renameTitleInput.value.trim() && renameErrorMsg) {
        renameErrorMsg.classList.add("hidden");
      }
    });
  }
  if (renameModal) {
    renameModal.addEventListener("click", (e) => {
      if (e.target === renameModal) closeRenameModal();
    });
  }

  /* ================= SIDEBAR RENDERING ================= */
  function renderSidebarHistory(searchQuery = "") {
    historyList.innerHTML = "";

    const query = searchQuery.trim().toLowerCase();
    const filtered = conversations.filter((c) => {
      if (!query) return true;
      return (
        c.title.toLowerCase().includes(query) ||
        (c.customerName && c.customerName.toLowerCase().includes(query)) ||
        (c.primaryLanguage && c.primaryLanguage.toLowerCase().includes(query)) ||
        c.messages.some((m) => m.text.toLowerCase().includes(query))
      );
    });

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "sidebar-category-label";
      empty.textContent = "No matching sessions";
      historyList.appendChild(empty);
      return;
    }

    filtered.forEach((conv) => {
      const item = document.createElement("div");
      item.className = "history-item" + (conv.id === activeConvId ? " active" : "");
      item.onclick = () => selectConversation(conv.id);

      const content = document.createElement("div");
      content.className = "history-item-content";

      const title = document.createElement("div");
      title.className = "history-item-title";
      title.textContent = conv.title;

      const meta = document.createElement("div");
      meta.className = "history-item-meta";
      const count = conv.messages.length;
      meta.textContent = `${conv.flag || "🌐"} ${conv.primaryLanguage || "Auto-detect"} · ${count} msg${count === 1 ? "" : "s"}`;

      content.appendChild(title);
      content.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "history-item-actions";

      const editBtn = document.createElement("button");
      editBtn.className = "history-action-btn";
      editBtn.innerHTML = "✎";
      editBtn.title = "Rename";
      editBtn.onclick = (e) => renameConversation(conv.id, e);

      const deleteBtn = document.createElement("button");
      deleteBtn.className = "history-action-btn";
      deleteBtn.innerHTML = "✕";
      deleteBtn.title = "Delete";
      deleteBtn.onclick = (e) => deleteConversation(conv.id, e);

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      item.appendChild(content);
      item.appendChild(actions);
      historyList.appendChild(item);
    });
  }

  /* ================= CHAT WORKSPACE RENDERING ================= */
  function renderActiveConversation() {
    const conv = getActiveConversation();
    if (!conv) return;

    currentChatTitle.textContent = conv.title;
    detectedFlag.textContent = conv.flag || "🌐";
    detectedLangLabel.textContent = conv.primaryLanguage ? `Language: ${conv.primaryLanguage}` : "Auto-detecting";

    syncNameDisplays();

    // Clear message feed (preserve starter-view)
    const existingRows = chatBox.querySelectorAll(".message-row");
    existingRows.forEach((r) => r.remove());

    if (conv.messages.length === 0) {
      starterView.style.display = "flex";
      const lockedCode = langPicker && langPicker.value ? langPicker.value : "";
      if (lockedCode) {
        const lockedShort = lockedCode.split("-")[0].toLowerCase();
        const lockedLabel = langPicker.options[langPicker.selectedIndex].text.replace(/^[^\s]+\s+/, "");
        detectedFlag.textContent = getFlagForLang(lockedShort);
        detectedLangLabel.textContent = lockedLabel;
        speechCodeBadge.textContent = lockedCode.toUpperCase();
      } else {
        speechCodeBadge.textContent = "MULTI";
      }
    } else {
      starterView.style.display = "none";
      const lastBotMsg = [...conv.messages].reverse().find((m) => m.who === "bot");
      if (lastBotMsg && lastBotMsg.lang_code) {
        speechCodeBadge.textContent = lastBotMsg.lang_code.toUpperCase();
      } else {
        speechCodeBadge.textContent = "MULTI";
      }

      conv.messages.forEach((msg) => {
        appendMessageElement(msg);
      });
    }

    scrollToBottom();
  }

  function appendMessageElement(msg) {
    const row = document.createElement("div");
    row.className = `message-row ${msg.who}`;
    row.id = "msg-" + msg.id;

    const card = document.createElement("div");
    card.className = "message-card";

    // Metadata header
    if (msg.who === "bot") {
      const metaHeader = document.createElement("div");
      metaHeader.className = "message-meta-header";

      const origin = document.createElement("span");
      origin.className = "meta-origin";
      origin.textContent = `${msg.flag || "🎓"} ${msg.language || "SRM LEXA · CSE (ETECH)"}`;

      const time = document.createElement("span");
      time.className = "meta-timestamp";
      time.textContent = msg.timestamp || "";

      metaHeader.appendChild(origin);
      metaHeader.appendChild(document.createTextNode(" · "));
      metaHeader.appendChild(time);

      if (msg.latencyMs) {
        const latencyBadge = document.createElement("span");
        latencyBadge.className = `latency-badge ${msg.cached ? "cached-badge" : ""}`;
        latencyBadge.textContent = msg.cached ? `⚡ ${msg.latencyMs}ms (Instant)` : `⚡ ${msg.latencyMs}ms`;
        metaHeader.appendChild(latencyBadge);
      }

      card.appendChild(metaHeader);
    } else {
      const metaHeader = document.createElement("div");
      metaHeader.className = "message-meta-header";

      const origin = document.createElement("span");
      origin.className = "meta-origin";
      origin.textContent = `👤 ${customerName || "You"}`;

      const time = document.createElement("span");
      time.className = "meta-timestamp";
      time.textContent = msg.timestamp || "";

      metaHeader.appendChild(origin);
      metaHeader.appendChild(document.createTextNode(" · "));
      metaHeader.appendChild(time);
      card.appendChild(metaHeader);
    }

    // Message body text (safe ChatGPT-style formatting)
    const textP = document.createElement("div");
    textP.className = "message-text";
    textP.innerHTML = formatSafeMessageHtml(msg.text || "");
    card.appendChild(textP);

    // Google Maps Card (for campus location, distance & metro replies)
    if (msg.who === "bot" && msg.mapLocation && msg.mapLocation.mapsUrl) {
      const mapsCard = document.createElement("div");
      mapsCard.className = "maps-grounding-card";
      const landmarksHtml = Array.isArray(msg.mapLocation.landmarks)
        ? msg.mapLocation.landmarks.slice(0, 4).map((lm) => `<span class="maps-landmark-chip">${escapeHtml(lm)}</span>`).join("")
        : "";
      mapsCard.innerHTML = `
        <div class="maps-card-header">
          <div class="maps-card-title"><span>📍</span><span>${escapeHtml(msg.mapLocation.name || "SRMIST Vadapalani Campus")}</span></div>
          <span class="grounding-badge">Google Maps</span>
        </div>
        <div class="maps-address-box">${escapeHtml(msg.mapLocation.address || "")}</div>
        <div class="maps-actions-row">
          <a class="maps-btn-primary" href="${escapeHtml(msg.mapLocation.mapsUrl)}" target="_blank" rel="noopener noreferrer">🗺️ Open Google Maps</a>
          ${msg.mapLocation.directionsUrl ? `<a class="maps-btn-secondary" href="${escapeHtml(msg.mapLocation.directionsUrl)}" target="_blank" rel="noopener noreferrer">🚇 Get Directions</a>` : ""}
        </div>
        ${landmarksHtml ? `<div class="maps-landmarks-list">${landmarksHtml}</div>` : ""}
      `;
      card.appendChild(mapsCard);
    }

    // Official Websites & Citations Card (ChatGPT-style external links for deeper reading)
    if (msg.who === "bot" && Array.isArray(msg.groundingSources) && msg.groundingSources.length > 0) {
      const uniqueSources = [];
      const seenUris = new Set();
      msg.groundingSources.forEach((src) => {
        if (src && src.uri && /^https?:\/\//i.test(src.uri) && !seenUris.has(src.uri)) {
          seenUris.add(src.uri);
          uniqueSources.push(src);
        }
      });
      if (uniqueSources.length > 0) {
        const srcCard = document.createElement("div");
        srcCard.className = "search-grounding-card";
        const linksHtml = uniqueSources.slice(0, 4).map((src) => `
          <a class="grounding-source-link" href="${escapeHtml(src.uri)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(src.snippet || src.uri)}">
            <span class="source-link-left"><span>🌐</span><span>${escapeHtml(src.title || src.uri)}</span></span>
            <span class="source-link-arrow">↗</span>
          </a>
        `).join("");
        srcCard.innerHTML = `
          <div class="grounding-header">
            <div class="grounding-title"><span>🔗</span><span>Official Websites &amp; More Info</span></div>
            <span class="grounding-badge">Verified Links</span>
          </div>
          <div class="grounding-sources-grid">${linksHtml}</div>
        `;
        card.appendChild(srcCard);
      }
    }

    // Message actions bar: Listen, Copy, Translate to 23 Indian languages
    const audioDeck = document.createElement("div");
    audioDeck.className = "audio-deck-bar";

    // 1. Listen / Audio button
    const playBtn = document.createElement("button");
    playBtn.type = "button";
    playBtn.className = "studio-play-btn";
    playBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg> <span>Listen</span>`;
    playBtn.onclick = () => handleVoicePlay(playBtn, msg.text, msg.lang_code || "en-US");
    audioDeck.appendChild(playBtn);

    // 2. Copy button
    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "studio-deck-btn";
    copyBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> <span>Copy</span>`;
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(msg.text).then(() => {
        copyBtn.innerHTML = `<span>✓ Copied</span>`;
        showToast("Copied message to clipboard");
        setTimeout(() => {
          copyBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> <span>Copy</span>`;
        }, 1800);
      });
    };
    audioDeck.appendChild(copyBtn);

    // 2.5 Speed toggle pill
    const speedPill = document.createElement("button");
    speedPill.type = "button";
    speedPill.className = "studio-deck-btn";
    speedPill.textContent = (window.speechRate || 1.0) + "x";
    speedPill.title = "Audio Playback Speed";
    speedPill.onclick = () => {
      const cur = window.speechRate || 1.0;
      let nextRate = 1.0;
      if (cur === 1.0) nextRate = 1.25;
      else if (cur === 1.25) nextRate = 1.5;
      else nextRate = 1.0;
      window.speechRate = nextRate;
      speedPill.textContent = nextRate + "x";
      if (speedSlider) speedSlider.value = nextRate;
      if (speedDisplay) speedDisplay.textContent = nextRate + "x";
      showToast(`Audio speed set to ${nextRate}x`);
    };
    audioDeck.appendChild(speedPill);

    // 3. Translate to ANY of the 23 languages dropdown
    const translateWrapper = document.createElement("div");
    translateWrapper.className = "translate-picker-group";

    const translateSelect = document.createElement("select");
    translateSelect.className = "translate-quick-select";
    translateSelect.setAttribute("aria-label", "Translate message to 23 Indian languages");
    translateSelect.innerHTML = `
      <option value="">🌐 Translate to…</option>
      <option value="en">🇬🇧 English</option>
      <option value="as">🇮🇳 Assamese (অসমীয়া)</option>
      <option value="bn">🇮🇳 Bengali (বাংলা)</option>
      <option value="brx">🇮🇳 Bodo (बड़ो)</option>
      <option value="doi">🇮🇳 Dogri (डोगरी)</option>
      <option value="gu">🇮🇳 Gujarati (ગુજરાતી)</option>
      <option value="hi">🇮🇳 Hindi (हिन्दी)</option>
      <option value="kn">🇮🇳 Kannada (ಕನ್ನಡ)</option>
      <option value="ks">🇮🇳 Kashmiri (कॉशुर)</option>
      <option value="kok">🇮🇳 Konkani (कोंकणी)</option>
      <option value="mai">🇮🇳 Maithili (मैथिली)</option>
      <option value="ml">🇮🇳 Malayalam (മലയാളം)</option>
      <option value="mni">🇮🇳 Manipuri (মৈতৈলোন্)</option>
      <option value="mr">🇮🇳 Marathi (मराठी)</option>
      <option value="ne">🇮🇳 Nepali (नेपाली)</option>
      <option value="or">🇮🇳 Odia (ଓଡ଼ିଆ)</option>
      <option value="pa">🇮🇳 Punjabi (ਪੰਜਾਬੀ)</option>
      <option value="sa">🇮🇳 Sanskrit (संस्कृतम्)</option>
      <option value="sat">🇮🇳 Santhali (ᱥᱟᱱᱛᱟᱲᱤ)</option>
      <option value="sd">🇮🇳 Sindhi (سنڌي)</option>
      <option value="ta">🇮🇳 Tamil (தமிழ்)</option>
      <option value="te">🇮🇳 Telugu (తెలుగు)</option>
      <option value="ur">🇮🇳 Urdu (اردو)</option>
    `;

    translateSelect.onchange = async () => {
      const targetLang = translateSelect.value;
      if (!targetLang) return;

      let existingBox = card.querySelector(".custom-translation-box");
      if (existingBox) existingBox.remove();

      const loadingBox = document.createElement("div");
      loadingBox.className = "custom-translation-box";
      loadingBox.innerHTML = `<span>Translating message…</span>`;
      card.appendChild(loadingBox);

      try {
        const res = await fetch("/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: msg.text, targetLang }),
        });
        const data = await res.json();
        loadingBox.remove();

        const translatedText = (data && (data.translatedText || data.text)) ? (data.translatedText || data.text).trim() : "";
        if (translatedText) {
          const transBox = document.createElement("div");
          transBox.className = "custom-translation-box";

          const langName = translateSelect.options[translateSelect.selectedIndex].text;
          transBox.innerHTML = `
            <div class="translation-header-row">
              <span class="trans-tag">Translated to ${langName}</span>
              <div class="trans-controls">
                <button type="button" class="studio-deck-btn trans-listen-btn">▶ Listen</button>
                <button type="button" class="studio-deck-btn trans-copy-btn">Copy</button>
                <button type="button" class="studio-deck-btn trans-close-btn" title="Close translation">✕</button>
              </div>
            </div>
            <div class="trans-body">${escapeHtml(translatedText)}</div>
          `;

          // Listen button on translation
          const transListenBtn = transBox.querySelector(".trans-listen-btn");
          transListenBtn.onclick = () => {
            handleVoicePlay(transListenBtn, translatedText, data.lang_code || targetLang);
          };

          // Copy button on translation
          const transCopyBtn = transBox.querySelector(".trans-copy-btn");
          transCopyBtn.onclick = () => {
            navigator.clipboard.writeText(translatedText).then(() => {
              transCopyBtn.textContent = "✓ Copied";
              setTimeout(() => (transCopyBtn.textContent = "Copy"), 1800);
            });
          };

          // Close button on translation
          const transCloseBtn = transBox.querySelector(".trans-close-btn");
          transCloseBtn.onclick = () => {
            transBox.remove();
            translateSelect.value = "";
          };

          card.appendChild(transBox);
        } else {
          showToast("Translation not available");
        }
      } catch (err) {
        console.error("Translation failed:", err);
        loadingBox.innerHTML = `<span>Translation failed. Try again.</span>`;
        setTimeout(() => loadingBox.remove(), 2500);
      }
    };

    translateWrapper.appendChild(translateSelect);
    audioDeck.appendChild(translateWrapper);

    card.appendChild(audioDeck);

    row.appendChild(card);

    // Contextual Suggestion Pills
    if (msg.who === "bot" && Array.isArray(msg.suggestions) && msg.suggestions.length > 0) {
      const flow = document.createElement("div");
      flow.className = "suggestions-flow";
      msg.suggestions.forEach((sug) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "suggestion-capsule";
        chip.textContent = sug;
        chip.onclick = () => sendQuery(sug);
        flow.appendChild(chip);
      });
      row.appendChild(flow);
    }

    chatBox.appendChild(row);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function formatSafeMessageHtml(raw) {
    let safe = escapeHtml(raw);
    const codeBlocks = [];
    const linkTokens = [];
    safe = safe.replace(/```(?:\w+)?\n?([\s\S]*?)```/g, (_match, code) => {
      const token = `__CODE_BLOCK_${codeBlocks.length}__`;
      codeBlocks.push(`<pre class="message-code-block"><code>${code.trim()}</code></pre>`);
      return token;
    });
    safe = safe.replace(/\[([^\]]+)\]\s*\((https?:\/\/[^\s)]+)\)/g, (_match, label, url) => {
      const token = `__LINK_TOKEN_${linkTokens.length}__`;
      linkTokens.push(`<a class="message-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`);
      return token;
    });
    safe = safe.replace(/^###\s+(.+)$/gm, '<span class="message-heading">$1</span>');
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/(https?:\/\/[^\s<]+?)([.,;!?)}\]]*(?=\s|$|<))/g, '<a class="message-link" href="$1" target="_blank" rel="noopener noreferrer">$1</a>$2');
    linkTokens.forEach((html, idx) => {
      safe = safe.replace(`__LINK_TOKEN_${idx}__`, html);
    });
    codeBlocks.forEach((html, idx) => {
      safe = safe.replace(`__CODE_BLOCK_${idx}__`, html);
    });
    return safe;
  }

  function addTypingBubble() {
    starterView.style.display = "none";
    const row = document.createElement("div");
    row.className = "message-row bot typing-row";

    const card = document.createElement("div");
    card.className = "message-card";
    card.innerHTML = `
      <div class="typing-wave-dots">
        <span></span><span></span><span></span>
      </div>
    `;

    row.appendChild(card);
    chatBox.appendChild(row);
    scrollToBottom();
    return row;
  }

  function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  function formatTime(date = new Date()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  /* ================= AUDIO PLAYBACK HANDLING ================= */
  function handleVoicePlay(button, text, langCode) {
    if (button.classList.contains("speaking")) {
      window.stopSpeaking();
      resetAudioButton(button);
      setVisualizerState("idle", "VOICE READY");
      return;
    }

    if (currentSpeakingButton) {
      resetAudioButton(currentSpeakingButton);
    }

    currentSpeakingButton = button;
    button.classList.add("speaking");
    button.innerHTML = `
      <div class="mini-wave-bars"><span></span><span></span><span></span><span></span></div>
      <span>Speaking…</span>
    `;

    setVoiceStatusBar(true, `Vocalizing in ${langCode || "native accent"}…`);
    setVisualizerState("speaking", "AUDIO OUTPUT ACTIVE");

    window.speak(text, langCode, () => {
      resetAudioButton(button);
      setVoiceStatusBar(false);
      setVisualizerState("idle", "VOICE READY");
    });
  }

  function resetAudioButton(button) {
    if (!button) return;
    button.classList.remove("speaking");
    button.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg> <span>Listen</span>`;
    if (currentSpeakingButton === button) {
      currentSpeakingButton = null;
    }
  }

  function setVoiceStatusBar(visible, label = "") {
    if (visible) {
      voiceStatusText.textContent = label;
      voiceStatusBar.classList.remove("hidden");
    } else {
      voiceStatusBar.classList.add("hidden");
    }
  }

  let activeChatAbortController = null;
  let activeQuerySeq = 0;

  /* ================= SENDING MESSAGES ================= */
  async function sendQuery(rawText, preprocessedData) {
    const text = (rawText || (messageInput ? messageInput.value : "") || "").trim();
    if (!text) return;

    // Immediately stop any active answer vocalization so two answers never talk together
    if (window.stopSpeaking) window.stopSpeaking();

    // Supersede any still-pending previous chat request cleanly
    if (activeChatAbortController) {
      try { activeChatAbortController.abort(); } catch (_e) {}
      activeChatAbortController = null;
    }
    chatBox.querySelectorAll(".typing-row").forEach((el) => el.remove());

    activeQuerySeq += 1;
    const mySeq = activeQuerySeq;
    const abortController = new AbortController();
    activeChatAbortController = abortController;

    if (messageInput) {
      messageInput.value = "";
      messageInput.style.height = "auto";
    }

    const conv = getActiveConversation();
    if (!conv) return;

    const userMsg = {
      id: "u_" + Date.now(),
      who: "user",
      text,
      timestamp: formatTime(),
    };
    conv.messages.push(userMsg);
    conv.updatedAt = Date.now();

    if (conv.messages.length === 1) {
      conv.title = text.length > 34 ? text.substring(0, 34) + "…" : text;
      if (currentChatTitle) currentChatTitle.textContent = conv.title;
    }

    saveConversations();
    starterView.style.display = "none";
    appendMessageElement(userMsg);
    scrollToBottom();

    const typingBubble = addTypingBubble();

    try {
      const isPreprocessed = typeof preprocessedData === "object" && preprocessedData !== null && Boolean(preprocessedData.reply);
      let data = isPreprocessed ? preprocessedData : null;

      if (!data) {
        const preferredLang = (langPicker && langPicker.value) ? langPicker.value : "";
        const historySlice = (conv.messages || []).slice(-7, -1).map((m) => ({ who: m.who, text: m.text }));
        const res = await fetch("/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: abortController.signal,
          body: JSON.stringify({
            message: text,
            name: customerName,
            lang: preferredLang,
            context_lang: conv.activeLang || "",
            sessionId: conv.id,
            history: historySlice,
          }),
        });

        if (!res.ok) {
          throw new Error("Server error " + res.status);
        }

        data = await res.json();
      }

      if (mySeq !== activeQuerySeq) {
        typingBubble.remove();
        return;
      }

      typingBubble.remove();

      if (data.user_query_native && data.user_query_native.trim() && data.user_query_native !== userMsg.text) {
        userMsg.text = data.user_query_native.trim();
        const userRow = document.getElementById("msg-" + userMsg.id);
        if (userRow) {
          const textEl = userRow.querySelector(".message-text");
          if (textEl) textEl.innerHTML = formatSafeMessageHtml(userMsg.text);
        }
      }

      if (data.detected_language) {
        conv.activeLang = data.detected_language;
        window.voxActiveContextLang = data.detected_language;
      }

      const botMsg = {
        id: "b_" + Date.now(),
        who: "bot",
        text: data.reply,
        translation: data.translation,
        language: data.language,
        lang_code: data.lang_code,
        detected_language: data.detected_language,
        flag: getFlagForLang(data.detected_language),
        intent: data.intent || "CSE ETECH Admissions",
        sentiment: data.sentiment || "Positive",
        suggestions: data.suggestions || [],
        groundingType: data.groundingType || "none",
        groundingSources: data.groundingSources || [],
        mapLocation: data.mapLocation || null,
        latencyMs: data.latencyMs,
        cached: data.cached,
        timestamp: formatTime(),
      };

      conv.messages.push(botMsg);
      conv.primaryLanguage = data.language;
      conv.flag = botMsg.flag;
      conv.intent = data.intent || conv.intent;
      conv.sentiment = data.sentiment || conv.sentiment;
      conv.updatedAt = Date.now();

      detectedFlag.textContent = conv.flag;
      detectedLangLabel.textContent = `${data.language} (${(data.detected_language || "en").toUpperCase()})`;
      speechCodeBadge.textContent = (data.lang_code || "EN-US").toUpperCase();

      saveConversations();
      renderSidebarHistory();
      appendMessageElement(botMsg);
      scrollToBottom();

      if (window.autoSpeak !== false && mySeq === activeQuerySeq) {
        window.speak(data.reply, data.lang_code);
      }
    } catch (err) {
      typingBubble.remove();
      if (err && err.name === "AbortError") {
        return;
      }
      if (mySeq !== activeQuerySeq) {
        return;
      }
      console.error("Chat error:", err);

      const errMsg = {
        id: "err_" + Date.now(),
        who: "bot",
        text: "Could not connect to SRM LEXA assistant. Please check your connection and try again.",
        timestamp: formatTime(),
      };
      conv.messages.push(errMsg);
      saveConversations();
      appendMessageElement(errMsg);
      scrollToBottom();
    } finally {
      if (activeChatAbortController === abortController) {
        activeChatAbortController = null;
      }
      if (sendBtn) sendBtn.disabled = false;
      if (messageInput && window.innerWidth > 768) messageInput.focus();
    }
  }

  function getFlagForLang(shortCode) {
    const code = (shortCode || "en").split("-")[0].toLowerCase();
    if (code === "en") return "🇬🇧";
    if (code === "ur") return "🇵🇰";
    return "🇮🇳";
  }

  /* ================= VOICE & EVENTS INTEGRATION ================= */
  let activeSpokenTranscript = "";

  window.addEventListener("vox-listen-start", () => {
    activeSpokenTranscript = "";
    micBtn.classList.add("listening");
    micBtn.querySelector(".mic-btn-text").textContent = "Stop";
    setVoiceStatusBar(true, "🎙️ Listening to your voice… Speak freely in any language");
    setVisualizerState("listening", "MIC AUDIO STREAMING");
    messageInput.value = "";
    messageInput.placeholder = "🎙️ Listening to your speech… (Click Stop or pause when done)";
  });

  window.addEventListener("vox-transcribing-start", () => {
    micBtn.classList.remove("listening");
    micBtn.querySelector(".mic-btn-text").textContent = "Voice";
    setVoiceStatusBar(true, "🧠 Processing voice query…");
    setVisualizerState("listening", "ANALYZING AUDIO...");
  });

  window.addEventListener("vox-voice-response", (e) => {
    micBtn.classList.remove("listening");
    micBtn.querySelector(".mic-btn-text").textContent = "Voice";
    setVoiceStatusBar(false);
    setVisualizerState("idle", "VOICE READY");
    messageInput.placeholder = "Speak or type in any language (Press Enter to send)…";

    const data = e.detail;
    if (!data || !data.reply) return;

    const userMessage = data.user_query_native || "Voice query";
    sendQuery(userMessage, data);
  });

  window.addEventListener("vox-listen-result", (e) => {
    const { interim, final, live } = e.detail;
    const textCaptured = live || final || interim || "";
    if (textCaptured) {
      activeSpokenTranscript = textCaptured;
    }
  });

  window.addEventListener("vox-listen-end", (e) => {
    micBtn.classList.remove("listening");
    micBtn.querySelector(".mic-btn-text").textContent = "Voice";
    if (!window.isSpeaking()) {
      setVoiceStatusBar(false);
      setVisualizerState("idle", "VOICE READY");
    }
    messageInput.placeholder =
      "Speak or type in any language (Press Enter to send)…";

    // Automatically send the recognized speech to server for language detection & same-language reply
    const textToSend = (e.detail?.text || "").trim() || activeSpokenTranscript.trim() || messageInput.value.trim();
    messageInput.value = "";
    activeSpokenTranscript = "";
    if (textToSend) {
      sendQuery(textToSend);
    }
  });

  const micPermissionModal = document.getElementById("mic-permission-modal");
  const micModalCloseBtn = document.getElementById("mic-modal-close-btn");
  const micLaunchStandaloneBtn = document.getElementById("mic-launch-standalone-btn");

  if (micModalCloseBtn && micPermissionModal) {
    micModalCloseBtn.addEventListener("click", () => {
      micPermissionModal.classList.remove("open");
    });
    micPermissionModal.addEventListener("click", (e) => {
      if (e.target === micPermissionModal) micPermissionModal.classList.remove("open");
    });
  }

  if (micLaunchStandaloneBtn) {
    micLaunchStandaloneBtn.addEventListener("click", () => {
      if (micPermissionModal) micPermissionModal.classList.remove("open");
      showToast("ℹ️ Allow microphone permission in your browser address bar lock icon.");
    });
  }

  const standaloneModePill = document.getElementById("standalone-mode-pill");
  if (standaloneModePill) {
    standaloneModePill.addEventListener("click", () => {
      showToast("ℹ️ SRM LEXA is running live in Studio Mode.");
    });
  }

  window.addEventListener("vox-listen-error", (e) => {
    micBtn.classList.remove("listening");
    micBtn.querySelector(".mic-btn-text").textContent = "Voice";
    setVoiceStatusBar(false);
    setVisualizerState("idle", "VOICE READY");
    
    const errType = e.detail?.error || "Notice";
    const customMsg = e.detail?.message;
    if (customMsg) {
      showToast(customMsg);
    } else if (errType === "permission-denied" || errType === "not-allowed" || errType.toLowerCase().includes("permission") || errType.toLowerCase().includes("allowed")) {
      showToast("🎙️ Mic Blocked: Click the 🔒 lock icon in your browser address bar to Allow Microphone.");
    } else {
      showToast("Microphone: " + errType);
    }
  });

  window.addEventListener("vox-speak-start", (e) => {
    setVoiceStatusBar(true, `Vocalizing in ${e.detail?.langCode || "native accent"}…`);
    setVisualizerState("speaking", "NEURAL TTS OUTPUT");
    if (stopSpeechAudioBtn) {
      stopSpeechAudioBtn.style.display = "inline-flex";
    }
  });

  window.addEventListener("vox-speak-end", () => {
    if (!window.isListening()) {
      setVoiceStatusBar(false);
      setVisualizerState("idle", "VOICE READY");
    }
    if (stopSpeechAudioBtn) {
      stopSpeechAudioBtn.style.display = "none";
    }
    if (currentSpeakingButton) {
      resetAudioButton(currentSpeakingButton);
    }
  });

  window.addEventListener("vox-speak-stop", () => {
    setVoiceStatusBar(false);
    setVisualizerState("idle", "VOICE READY");
    if (stopSpeechAudioBtn) {
      stopSpeechAudioBtn.style.display = "none";
    }
    if (currentSpeakingButton) {
      resetAudioButton(currentSpeakingButton);
    }
  });

  /* ================= SIDEBAR UI CONTROLS ================= */
  function openSidebar() {
    chatSidebar.classList.add("mobile-open");
    sidebarBackdrop.classList.add("open");
  }

  function closeSidebar() {
    chatSidebar.classList.remove("mobile-open");
    sidebarBackdrop.classList.remove("open");
  }

  function toggleSidebar() {
    if (window.innerWidth <= 768) {
      if (chatSidebar.classList.contains("mobile-open")) {
        closeSidebar();
      } else {
        openSidebar();
      }
    } else {
      chatSidebar.classList.toggle("collapsed");
    }
  }

  /* ================= EVENT LISTENERS ================= */
  if (messageInput) {
    messageInput.addEventListener("input", () => {
      messageInput.style.height = "auto";
      messageInput.style.height = Math.min(messageInput.scrollHeight, 110) + "px";
    });

    messageInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendQuery();
      }
    });
  }

  if (currentChatTitle) {
    currentChatTitle.addEventListener("dblclick", () => {
      const conv = getActiveConversation();
      if (conv) renameConversation(conv.id);
    });
  }

  if (chatForm) {
    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      sendQuery();
    });
  }

  if (micBtn) {
    micBtn.addEventListener("click", () => {
      if (window.isListening && window.isListening()) {
        window.stopVoiceRecognition();
      } else {
        window.startVoiceRecognition();
      }
    });
  }

  if (stopSpeechAudioBtn) {
    stopSpeechAudioBtn.addEventListener("click", () => {
      window.stopSpeaking();
      if (stopSpeechAudioBtn) stopSpeechAudioBtn.style.display = "none";
      setVoiceStatusBar(false);
      setVisualizerState("idle", "VOICE READY");
      showToast("⏹️ Audio playback stopped");
    });
  }

  if (sidebarToggleBtn) sidebarToggleBtn.addEventListener("click", toggleSidebar);
  if (sidebarBackdrop) sidebarBackdrop.addEventListener("click", closeSidebar);
  if (newChatBtn) newChatBtn.addEventListener("click", () => createNewConversation());
  if (historySearch) historySearch.addEventListener("input", () => renderSidebarHistory(historySearch.value));

  if (langPicker) {
    langPicker.addEventListener("change", () => {
      const selected = langPicker.value || "";
      window.voiceLang = selected || undefined;
      const conv = getActiveConversation();
      if (selected) {
        const shortCode = selected.split("-")[0].toLowerCase();
        const label = langPicker.options[langPicker.selectedIndex].text;
        const cleanLabel = label.replace(/^[^\s]+\s+/, "");
        if (conv) {
          conv.activeLang = shortCode;
          conv.primaryLanguage = cleanLabel;
          conv.flag = getFlagForLang(shortCode);
        }
        window.voxActiveContextLang = shortCode;
        if (detectedFlag) detectedFlag.textContent = getFlagForLang(shortCode);
        if (detectedLangLabel) detectedLangLabel.textContent = cleanLabel;
        if (speechCodeBadge) speechCodeBadge.textContent = selected.toUpperCase();
        saveConversations();
        renderSidebarHistory();
        showToast(`Language locked to ${label}`);
      } else {
        if (conv) {
          conv.activeLang = "";
          conv.primaryLanguage = "Auto-detect (23 Languages)";
          conv.flag = "🇮🇳";
        }
        window.voxActiveContextLang = "";
        if (detectedFlag) detectedFlag.textContent = "🇮🇳";
        if (detectedLangLabel) detectedLangLabel.textContent = "Ready · Auto-Detect (23 Languages)";
        if (speechCodeBadge) speechCodeBadge.textContent = "MULTI";
        saveConversations();
        renderSidebarHistory();
        showToast("Language set to Auto-detect (23 Languages)");
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (clearModal) clearModal.classList.add("open");
    });
  }
  const clearClose = document.getElementById("clear-close");
  if (clearCancel) {
    clearCancel.addEventListener("click", () => {
      if (clearModal) clearModal.classList.remove("open");
    });
  }
  if (clearClose) {
    clearClose.addEventListener("click", () => {
      if (clearModal) clearModal.classList.remove("open");
    });
  }
  if (clearModal) {
    clearModal.addEventListener("click", (e) => {
      if (e.target === clearModal) clearModal.classList.remove("open");
    });
  }
  if (clearConfirm) {
    clearConfirm.addEventListener("click", () => {
      if (window.stopSpeaking) window.stopSpeaking();
      const conv = getActiveConversation();
      if (conv) {
        conv.messages = [];
        conv.title = "CSE (ETECH) Admission Query";
        conv.primaryLanguage = "Ready · Auto-Detect (23 Languages)";
        conv.flag = "🇮🇳";
        conv.activeLang = "";
        syncActiveVoiceContext();
        saveConversations();
        renderSidebarHistory();
        renderActiveConversation();
        showToast("🧹 Chat cleared");
      }
      if (clearModal) clearModal.classList.remove("open");
    });
  }

  const settingsDoneBtn = document.getElementById("settings-done-btn");

  function openSettings() {
    if (settingsUserNameInput) settingsUserNameInput.value = customerName || "";
    if (settingsPanel) settingsPanel.classList.add("open");
    if (settingsBackdrop) {
      settingsBackdrop.classList.add("open");
      settingsBackdrop.setAttribute("aria-hidden", "false");
    }
  }
  function closeSettings() {
    if (settingsUserNameInput) {
      updateCustomerName(settingsUserNameInput.value);
    }
    if (settingsPanel) settingsPanel.classList.remove("open");
    if (settingsBackdrop) {
      settingsBackdrop.classList.remove("open");
      settingsBackdrop.setAttribute("aria-hidden", "true");
    }
  }

  if (settingsBtn) settingsBtn.addEventListener("click", openSettings);
  if (settingsTriggerBtn) settingsTriggerBtn.addEventListener("click", openSettings);
  if (settingsClose) settingsClose.addEventListener("click", closeSettings);
  if (settingsDoneBtn) settingsDoneBtn.addEventListener("click", closeSettings);
  if (settingsBackdrop) {
    settingsBackdrop.addEventListener("click", (e) => {
      if (e.target === settingsBackdrop) closeSettings();
    });
  }

  const darkToggleEl = document.getElementById("dark-toggle");
  if (darkToggleEl) {
    darkToggleEl.addEventListener("change", () => {
      applyTheme(darkToggleEl.checked ? "dark" : "light");
      showToast(darkToggleEl.checked ? "🌙 Dark theme activated" : "☀️ Light theme activated");
    });
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }
  if (homeThemeToggle) {
    homeThemeToggle.addEventListener("click", toggleTheme);
  }
  if (headerThemeToggle) {
    headerThemeToggle.addEventListener("click", toggleTheme);
  }

  if (autospeakToggle) autospeakToggle.addEventListener("change", persistCurrentSettings);
  if (handsfreeToggle) handsfreeToggle.addEventListener("change", persistCurrentSettings);
  if (quickHandsfreeToggle) {
    quickHandsfreeToggle.addEventListener("click", () => {
      if (handsfreeToggle) handsfreeToggle.checked = !handsfreeToggle.checked;
      persistCurrentSettings();
      showToast(window.handsFree ? "Hands-free continuous mode enabled" : "Hands-free continuous mode disabled");
    });
  }
  if (speedSlider) speedSlider.addEventListener("input", persistCurrentSettings);
  if (showTranslationsToggle) showTranslationsToggle.addEventListener("change", persistCurrentSettings);

  /* ================= SHORTCUTS (EMBEDDED IN SETTINGS) ================= */

  /* ================= EXPORT TRANSCRIPTS (TXT, JSON, PRINT) ================= */
  const exportModal = document.getElementById("export-modal");
  const exportModalClose = document.getElementById("export-modal-close");
  const exportModalCancel = document.getElementById("export-modal-cancel");
  const exportFormatTxt = document.getElementById("export-format-txt");
  const exportFormatJson = document.getElementById("export-format-json");
  const exportFormatPrint = document.getElementById("export-format-print");

  function openExportModal() {
    if (exportModal) {
      exportModal.classList.add("open");
      exportModal.setAttribute("aria-hidden", "false");
    }
  }
  function closeExportModal() {
    if (exportModal) {
      exportModal.classList.remove("open");
      exportModal.setAttribute("aria-hidden", "true");
    }
  }

  if (exportChatBtn) exportChatBtn.addEventListener("click", openExportModal);
  if (exportAllBtn) exportAllBtn.addEventListener("click", openExportModal);
  if (exportModalClose) exportModalClose.addEventListener("click", closeExportModal);
  if (exportModalCancel) exportModalCancel.addEventListener("click", closeExportModal);
  if (exportModal) {
    exportModal.addEventListener("click", (e) => {
      if (e.target === exportModal) closeExportModal();
    });
  }

  function downloadFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Saved ${filename}`);
    closeExportModal();
  }

  if (exportFormatTxt) {
    exportFormatTxt.addEventListener("click", () => {
      const conv = getActiveConversation();
      if (!conv || !conv.messages.length) {
        showToast("No messages to save");
        return;
      }
      let txt = `SRM LEXA ADMISSION CHAT TRANSCRIPT\nDepartment: CSE (Emerging Technologies), SRMIST Vadapalani\nName: ${conv.customerName || customerName || "Guest"}\nSession: ${conv.title}\nPrimary Language: ${conv.primaryLanguage || "Auto-detect"}\nDate: ${new Date(conv.createdAt).toLocaleString()}\n${"-".repeat(60)}\n\n`;
      conv.messages.forEach((m) => {
        const who = m.who === "user" ? (conv.customerName || customerName || "You") : "SRM LEXA";
        txt += `[${m.timestamp}] ${who}:\n${m.text}\n`;
        if (m.translation && m.translation !== m.text) {
          txt += `(English Translation: ${m.translation})\n`;
        }
        txt += "\n";
      });
      downloadFile(`srm-lexa-${conv.id || "chat"}.txt`, txt, "text/plain");
    });
  }

  if (exportFormatJson) {
    exportFormatJson.addEventListener("click", () => {
      const conv = getActiveConversation();
      if (!conv || !conv.messages.length) {
        showToast("No messages to save");
        return;
      }
      const dataStr = JSON.stringify(conv, null, 2);
      downloadFile(`srm-lexa-${conv.id || "chat"}.json`, dataStr, "application/json");
    });
  }

  if (exportFormatPrint) {
    exportFormatPrint.addEventListener("click", () => {
      closeExportModal();
      window.print();
    });
  }

  /* ================= DEPARTMENT BROCHURE & PDF DOWNLOAD ================= */
  const brochureModal = document.getElementById("brochure-modal");
  const openBrochureBtn = document.getElementById("open-brochure-btn");
  const brochureToggleBtn = document.getElementById("brochure-toggle-btn");
  const brochureInlinePreview = document.getElementById("brochure-inline-preview");
  const downloadBrochurePdfBtn = document.getElementById("download-brochure-pdf-btn");
  const brochureModalClose = document.getElementById("brochure-modal-close");
  const brochureModalFooterClose = document.getElementById("brochure-modal-footer-close");
  const brochureModalDownloadBtn = document.getElementById("brochure-modal-download-btn");
  const brochureModalDownloadFooterBtn = document.getElementById("brochure-modal-download-footer-btn");

  function openBrochureModal() {
    if (!brochureModal) return;
    brochureModal.classList.add("open");
    brochureModal.setAttribute("aria-hidden", "false");
    if (window.innerWidth <= 960 && chatSidebar && chatSidebar.classList.contains("mobile-open")) {
      chatSidebar.classList.remove("mobile-open");
      if (sidebarBackdrop) sidebarBackdrop.classList.remove("visible");
    }
  }

  function closeBrochureModal() {
    if (!brochureModal) return;
    brochureModal.classList.remove("open");
    brochureModal.setAttribute("aria-hidden", "true");
  }

  async function downloadBrochurePdf() {
    try {
      showToast("📥 Preparing Department Brochure PDF…");
      const res = await fetch("/api/download-brochure-pdf");
      if (!res.ok) throw new Error("Failed to download PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "SRM_CSE_ETECH_Department_Brochure.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("✅ Downloaded SRM CSE (ETECH) Department Brochure PDF");
    } catch (err) {
      console.error("Brochure PDF download error:", err);
      showToast("⚠️ Could not download PDF right now. Please try again.");
    }
  }

  if (brochureToggleBtn && brochureInlinePreview) {
    brochureToggleBtn.addEventListener("click", () => {
      const isCollapsed = brochureInlinePreview.classList.toggle("collapsed");
      brochureToggleBtn.setAttribute("aria-expanded", String(!isCollapsed));
      const labelSpan = brochureToggleBtn.querySelector("span");
      if (labelSpan) labelSpan.textContent = isCollapsed ? "Show" : "Hide";
    });
  }

  if (openBrochureBtn) openBrochureBtn.addEventListener("click", openBrochureModal);
  if (brochureModalClose) brochureModalClose.addEventListener("click", closeBrochureModal);
  if (brochureModalFooterClose) brochureModalFooterClose.addEventListener("click", closeBrochureModal);
  if (brochureModal) {
    brochureModal.addEventListener("click", (e) => {
      if (e.target === brochureModal) closeBrochureModal();
    });
  }
  if (downloadBrochurePdfBtn) downloadBrochurePdfBtn.addEventListener("click", downloadBrochurePdf);
  if (brochureModalDownloadBtn) brochureModalDownloadBtn.addEventListener("click", downloadBrochurePdf);
  if (brochureModalDownloadFooterBtn) brochureModalDownloadFooterBtn.addEventListener("click", downloadBrochurePdf);

  /* ================= UNIVERSAL ESCAPE KEY DISPATCHER ================= */
  window.addEventListener("keydown", (e) => {
    // Check Alt hotkeys first
    if (e.altKey && (e.key === "m" || e.key === "M")) {
      e.preventDefault();
      if (window.toggleVoiceRecognition) window.toggleVoiceRecognition();
      return;
    }
    if (e.altKey && (e.key === "n" || e.key === "N")) {
      e.preventDefault();
      if (newChatBtn) newChatBtn.click();
      return;
    }
    if (e.altKey && (e.key === "t" || e.key === "T")) {
      e.preventDefault();
      if (themeToggle) themeToggle.click();
      return;
    }
    if (e.altKey && (e.key === "s" || e.key === "S")) {
      e.preventDefault();
      openSettings();
      return;
    }

    // Universal Escape Handling across ANY open window / state
    if (e.key === "Escape" || e.code === "Escape") {
      let handled = false;

      // 1. Close Settings Drawer
      if (settingsPanel && settingsPanel.classList.contains("open")) {
        closeSettings();
        handled = true;
      }

      // 2. Close Export Modal
      if (exportModal && exportModal.classList.contains("open")) {
        closeExportModal();
        handled = true;
      }

      // 4. Close Clear Modal
      if (clearModal && clearModal.classList.contains("open")) {
        clearModal.classList.remove("open");
        handled = true;
      }

      // 4.2 Close Delete Session Confirmation Modal
      if (deleteSessionModal && deleteSessionModal.classList.contains("open")) {
        closeDeleteModal();
        handled = true;
      }

      // 4.5 Close Admission Modal
      const admModal = document.getElementById("admission-modal");
      if (admModal && admModal.classList.contains("open")) {
        admModal.classList.remove("open");
        admModal.setAttribute("aria-hidden", "true");
        handled = true;
      }

      // 4.6 Close Department Brochure Modal
      if (brochureModal && brochureModal.classList.contains("open")) {
        closeBrochureModal();
        handled = true;
      }

      // 5. Close Mic Permission Modal
      const micModal = document.getElementById("mic-permission-modal");
      if (micModal && micModal.classList.contains("open")) {
        micModal.classList.remove("open");
        micModal.setAttribute("aria-hidden", "true");
        handled = true;
      }

      // 6. Close Name Entry Modal
      if (nameModal && nameModal.classList.contains("open")) {
        closeNameModal();
        handled = true;
      }

      // 7. Close Rename Conversation Modal
      if (renameModal && renameModal.classList.contains("open")) {
        closeRenameModal();
        handled = true;
      }

      // 8. Close Voice Conversation Studio Modal
      if (voiceConvModal && !voiceConvModal.classList.contains("hidden")) {
        closeVoiceConversationModal();
        handled = true;
      }

      // 7. Close Mobile Sidebar Drawer
      if (chatSidebar && chatSidebar.classList.contains("mobile-open")) {
        chatSidebar.classList.remove("mobile-open");
        if (sidebarBackdrop) sidebarBackdrop.classList.remove("visible");
        handled = true;
      }

      // 8. Stop Voice Playback if actively speaking
      if (window.isSpeaking && window.isSpeaking()) {
        window.stopSpeaking();
        showToast("⏹️ Audio playback stopped (Esc)");
        handled = true;
      }

      // 9. Stop Microphone if actively recording/listening
      if (window.isListening && window.isListening()) {
        window.stopVoiceRecognition();
        showToast("⏹️ Microphone stopped (Esc)");
        handled = true;
      }

      // 10. Blur active element if focused
      if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA")) {
        document.activeElement.blur();
        handled = true;
      }

      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  });

  document.querySelectorAll(".prompt-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const promptText = tile.getAttribute("data-text");
      if (promptText) {
        sendQuery(promptText);
      }
    });
  });

  /* ================= BUSINESS CARE DOCK CHIPS ================= */
  document.querySelectorAll(".care-quick-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (chip.classList.contains("ticket-trigger-btn") || chip.id === "dock-ticket-btn") {
        openTicketModal();
        return;
      }
      const prompt = chip.getAttribute("data-prompt");
      if (prompt) {
        sendQuery(prompt);
      }
    });
  });

  /* ================= SRM CSE (ETECH) ADMISSION DESK MODAL ================= */
  const admissionModal = document.getElementById("admission-modal");
  const openAdmissionModalBtn = document.getElementById("open-admission-modal-btn");
  const openAdmissionModalHomeBtn = document.getElementById("open-admission-modal-home-btn");
  const sidebarOpenDeskBtn = document.getElementById("sidebar-open-desk-btn");
  const admissionCloseBtn = document.getElementById("admission-close-btn");

  function openAdmissionModal() {
    if (admissionModal) {
      admissionModal.classList.add("open");
      admissionModal.setAttribute("aria-hidden", "false");
    }
  }

  function closeAdmissionModal() {
    if (admissionModal) {
      admissionModal.classList.remove("open");
      admissionModal.setAttribute("aria-hidden", "true");
    }
  }

  const sidebarAdmissionDesk = document.getElementById("sidebar-admission-desk");
  if (openAdmissionModalBtn) openAdmissionModalBtn.addEventListener("click", openAdmissionModal);
  if (openAdmissionModalHomeBtn) openAdmissionModalHomeBtn.addEventListener("click", openAdmissionModal);
  if (sidebarOpenDeskBtn) sidebarOpenDeskBtn.addEventListener("click", openAdmissionModal);
  if (sidebarAdmissionDesk) sidebarAdmissionDesk.addEventListener("click", openAdmissionModal);
  if (admissionCloseBtn) admissionCloseBtn.addEventListener("click", closeAdmissionModal);
  if (admissionModal) {
    admissionModal.addEventListener("click", (e) => {
      if (e.target === admissionModal) closeAdmissionModal();
    });
  }

  /* ================= GUEST ENTRY HANDLER ================= */
  const guestEnterHomeBtn = document.getElementById("guest-enter-home-btn");
  const guestEnterModalBtn = document.getElementById("guest-enter-modal-btn");

  function enterAsGuest() {
    updateCustomerName("");
    closeNameModal();
    showChatViewDirect();
    showToast("👋 Welcome to SRM LEXA!");
  }

  if (guestEnterHomeBtn) guestEnterHomeBtn.addEventListener("click", enterAsGuest);
  if (guestEnterModalBtn) guestEnterModalBtn.addEventListener("click", enterAsGuest);

  /* ================= CELESTIAL WELCOMING ENTRY SOUND ================= */
  let audioCtxInstance = null;
  function getAudioContext() {
    if (!audioCtxInstance) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioCtxInstance = new AudioCtx();
      }
    }
    if (audioCtxInstance && audioCtxInstance.state === "suspended") {
      audioCtxInstance.resume();
    }
    return audioCtxInstance;
  }

  function playCuteEntrySound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      // Celestial crystal chime arpeggio: C5 (523Hz), E5 (659Hz), G5 (784Hz), B5 (988Hz), C6 (1046Hz), E6 (1318Hz)
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.50, 1318.51];
      const startT = ctx.currentTime + 0.05;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startT + idx * 0.07);

        gain.gain.setValueAtTime(0, startT + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.18, startT + idx * 0.07 + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, startT + idx * 0.07 + 0.45);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startT + idx * 0.07);
        osc.stop(startT + idx * 0.07 + 0.5);
      });

      triggerMascotGreeting("Welcome to SRM ETECH! 🎓✨ Ask me anything!");
    } catch (_err) {}
  }

  function playCuteChirpSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = [880.0, 1174.66];
      const startT = ctx.currentTime + 0.02;

      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startT + idx * 0.09);
        gain.gain.setValueAtTime(0, startT + idx * 0.09);
        gain.gain.linearRampToValueAtTime(0.2, startT + idx * 0.09 + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, startT + idx * 0.09 + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startT + idx * 0.09);
        osc.stop(startT + idx * 0.09 + 0.25);
      });
    } catch (_err) {}
  }

  function playCuteLiftSound() {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(820, now + 0.09);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch (_err) {}
  }

  /* ================= MOVABLE / DRAGGABLE CUTEST BOBA-EYED LEXA MASCOT ================= */
  const lexaWidget = document.getElementById("lexa-mascot-widget");
  const lexaBubble = document.getElementById("lexa-speech-bubble");
  const lexaBubbleText = document.getElementById("lexa-bubble-text");

  const MASCOT_TIPS = [
    "Hi! I'm Lexa 🎓 Ask in any of the 23 languages!",
    "SRM CSE (ETECH) has 5 labs including the Apple iMac M3 Lab! 💻",
    "HOD: Dr. P. Chithra · Professor & Head, CSE (Emerging Technologies)! 👩‍🏫",
    "95%+ placement rate with Google, Microsoft, Amazon & Zoho! 🚀",
    "Reach Admission Desk: 044 4396 9956 / +91 78239 41999! 📞",
    "Specializations in AI, AI & ML, Big Data, Cloud & Cyber Security! 💻",
    "Drag me anywhere across your screen! ✥✨"
  ];
  let mascotTipIdx = 0;

  function triggerMascotGreeting(customText) {
    if (!lexaWidget) return;
    lexaWidget.classList.remove("happy-bounce");
    void lexaWidget.offsetWidth;
    lexaWidget.classList.add("happy-bounce");

    if (lexaBubble && lexaBubbleText) {
      lexaBubbleText.textContent = customText || MASCOT_TIPS[mascotTipIdx % MASCOT_TIPS.length];
      lexaBubble.classList.add("visible");
      setTimeout(() => {
        if (!lexaWidget.matches(":hover") && !lexaWidget.classList.contains("is-dragging")) {
          lexaBubble.classList.remove("visible");
        }
      }, 4500);
    }
  }

  if (lexaWidget) {
    let isDragging = false;
    let hasMoved = false;
    let startX = 0, startY = 0, initialX = 0, initialY = 0;

    lexaWidget.addEventListener("pointerdown", (e) => {
      isDragging = true;
      hasMoved = false;
      startX = e.clientX;
      startY = e.clientY;
      const rect = lexaWidget.getBoundingClientRect();
      initialX = rect.left;
      initialY = rect.top;

      lexaWidget.style.right = "auto";
      lexaWidget.style.bottom = "auto";
      lexaWidget.style.left = initialX + "px";
      lexaWidget.style.top = initialY + "px";
      lexaWidget.classList.add("is-dragging");
      playCuteLiftSound();

      try { lexaWidget.setPointerCapture(e.pointerId); } catch (_e) {}
    });

    lexaWidget.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        if (!hasMoved && lexaBubble && lexaBubbleText) {
          hasMoved = true;
          lexaBubbleText.textContent = "Wheee! ✨ Taking a flight!";
          lexaBubble.classList.add("visible");
        }
      }

      const rect = lexaWidget.getBoundingClientRect();
      const clampX = Math.max(10, Math.min(window.innerWidth - rect.width - 10, initialX + dx));
      const clampY = Math.max(10, Math.min(window.innerHeight - rect.height - 10, initialY + dy));

      lexaWidget.style.left = clampX + "px";
      lexaWidget.style.top = clampY + "px";
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      lexaWidget.classList.remove("is-dragging");
      try { lexaWidget.releasePointerCapture(e.pointerId); } catch (_e) {}

      if (!hasMoved) {
        playCuteChirpSound();
        mascotTipIdx++;
        triggerMascotGreeting(MASCOT_TIPS[mascotTipIdx % MASCOT_TIPS.length]);
      } else {
        triggerMascotGreeting("Landed safely! 🌟 Ask me about SRM ETECH anytime!");
      }
    };

    lexaWidget.addEventListener("pointerup", endDrag);
    lexaWidget.addEventListener("pointercancel", endDrag);

    lexaWidget.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        playCuteChirpSound();
        mascotTipIdx++;
        triggerMascotGreeting(MASCOT_TIPS[mascotTipIdx % MASCOT_TIPS.length]);
      }
    });
  }

  /* ================= MOVABLE / DRAGGABLE VOCALIZING STATUS BAR ================= */
  if (voiceStatusBar) {
    let isDraggingStatus = false;
    let statusStartX = 0, statusStartY = 0;
    let initialLeft = 0, initialTop = 0;

    voiceStatusBar.addEventListener("pointerdown", (e) => {
      // Don't drag if user clicked stop button
      if (e.target && (e.target.id === "stop-speech-audio-btn" || e.target.closest("#stop-speech-audio-btn"))) {
        return;
      }
      isDraggingStatus = true;
      statusStartX = e.clientX;
      statusStartY = e.clientY;

      const rect = voiceStatusBar.getBoundingClientRect();
      initialLeft = rect.left;
      initialTop = rect.top;

      voiceStatusBar.style.position = "fixed";
      voiceStatusBar.style.bottom = "auto";
      voiceStatusBar.style.right = "auto";
      voiceStatusBar.style.transform = "none";
      voiceStatusBar.style.left = initialLeft + "px";
      voiceStatusBar.style.top = initialTop + "px";
      voiceStatusBar.classList.add("is-dragging");

      try { voiceStatusBar.setPointerCapture(e.pointerId); } catch (_e) {}
    });

    voiceStatusBar.addEventListener("pointermove", (e) => {
      if (!isDraggingStatus) return;
      const dx = e.clientX - statusStartX;
      const dy = e.clientY - statusStartY;

      const rect = voiceStatusBar.getBoundingClientRect();
      const clampX = Math.max(10, Math.min(window.innerWidth - rect.width - 10, initialLeft + dx));
      const clampY = Math.max(10, Math.min(window.innerHeight - rect.height - 10, initialTop + dy));

      voiceStatusBar.style.left = clampX + "px";
      voiceStatusBar.style.top = clampY + "px";
    });

    const endStatusDrag = (e) => {
      if (!isDraggingStatus) return;
      isDraggingStatus = false;
      voiceStatusBar.classList.remove("is-dragging");
      try { voiceStatusBar.releasePointerCapture(e.pointerId); } catch (_e) {}
    };

    voiceStatusBar.addEventListener("pointerup", endStatusDrag);
    voiceStatusBar.addEventListener("pointercancel", endStatusDrag);
  }

  /* ================= VOICE CONVERSATION MODAL CONTROLS ================= */
  const voiceConvModal = document.getElementById("voice-conversation-modal");
  const voiceConvCloseBtn = document.getElementById("voice-conv-close-btn");
  const voiceConvBackdrop = document.getElementById("voice-conv-backdrop");

  function closeVoiceConversationModal() {
    if (voiceConvModal) {
      voiceConvModal.classList.add("hidden");
    }
    if (window.isListening && window.isListening()) {
      window.stopVoiceRecognition();
    }
    if (window.isSpeaking && window.isSpeaking()) {
      window.stopSpeaking();
    }
  }

  if (voiceConvCloseBtn) voiceConvCloseBtn.addEventListener("click", closeVoiceConversationModal);
  if (voiceConvBackdrop) voiceConvBackdrop.addEventListener("click", closeVoiceConversationModal);

  /* ================= INITIALIZATION ================= */
  const savedSettings = loadSettings();
  applySettings(savedSettings);
  updateCustomerName(customerName);
  loadConversations();
  syncActiveVoiceContext();
  renderSidebarHistory();
  renderActiveConversation();
  startVisualizer();

  fetch("/health")
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      window.srmAiReady = Boolean(data && data.aiReady);
    })
    .catch(() => {
      window.srmAiReady = false;
    });

  if (sendBtn) sendBtn.disabled = false;

  window.addEventListener("online", () => {
    showToast("🟢 Connected: Internet access restored.");
  });
  window.addEventListener("offline", () => {
    showToast("⚠️ Network disconnected: You are currently offline.");
  });

  function dismissLoadingScreen() {
    if (loadingScreen && !loadingScreen.classList.contains("hidden")) {
      loadingScreen.classList.add("hidden");
      setTimeout(() => {
        try { loadingScreen.style.display = "none"; } catch (_e) {}
      }, 500);
    }
  }

  if (document.readyState === "complete" || document.readyState === "interactive") {
    setTimeout(dismissLoadingScreen, 120);
  } else {
    window.addEventListener("load", () => setTimeout(dismissLoadingScreen, 150));
    document.addEventListener("DOMContentLoaded", () => setTimeout(dismissLoadingScreen, 150));
  }
  // Safety watchdog fallback
  setTimeout(dismissLoadingScreen, 1200);
})();
