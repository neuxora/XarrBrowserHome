(() => {
  const STORAGE_KEYS = {
    settings: "ios_sp_settings_v2",
    shortcuts: "ios_sp_shortcuts_v2",
    tasks: "ios_sp_tasks_v1",
    note: "ios_sp_note_v1",
    events: "ios_sp_events_v1",
    stickies: "ios_sp_stickies_v1",
    shelf: "ios_sp_shelf_v1",
    media: "ios_sp_media_v1",
    weatherCache: "ios_sp_weather_v1"
  };

  const IDB_NAME = "ios_startpage_media";
  const IDB_STORE = "media";

  const ENGINES = [
    { name: "Google", url: "https://www.google.com/search?q=" },
    { name: "Brave", url: "https://search.brave.com/search?q=" },
    { name: "YouTube", url: "https://www.youtube.com/results?search_query=" },
    { name: "Scholar", url: "https://scholar.google.com/scholar?q=" },
    { name: "GitHub", url: "https://github.com/search?q=" }
  ];

  const DEFAULT_SHORTCUTS = [
    { name: "YouTube", url: "https://www.youtube.com", group: "Santai", color: "#d93025" },
    { name: "Gmail", url: "https://mail.google.com", group: "Kerja", color: "#1a73e8" },
    { name: "GitHub", url: "https://github.com", group: "Kerja", color: "#24292f" },
    { name: "Scholar", url: "https://scholar.google.com", group: "Kuliah", color: "#3b82f6" },
    { name: "Drive", url: "https://drive.google.com", group: "Kuliah", color: "#0f9d58" },
    { name: "ChatGPT", url: "https://chatgpt.com", group: "Kerja", color: "#10a37f" }
  ];

  const DEFAULT_SETTINGS = {
    theme: "dusk",
    engineIndex: 0,
    hour24: true,
    showSeconds: false,
    showRightPanel: true,
    showWeather: true,
    railCollapsed: false,
    activeGroup: "all",
    activeWidget: "focus",
    userName: "",
    city: "Jakarta",
    wpBlur: 0,
    wpDim: 25,
    wallpaperUrl: "",
    wallpaperKind: ""
  };

  const loadJSON = (key, fallback) => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  };

  const saveJSON = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors cleanly
    }
  };

  const openMediaDB = () =>
    new Promise((resolve, reject) => {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });

  const saveLocalMedia = async (blob, kind, name) => {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put({ blob, kind, name }, "wallpaper");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  };

  const loadLocalMedia = async () => {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get("wallpaper");
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  };

  const clearLocalMedia = async () => {
    const db = await openMediaDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).delete("wallpaper");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  };

  let settings = { ...DEFAULT_SETTINGS, ...loadJSON(STORAGE_KEYS.settings, {}) };
  let shortcuts = loadJSON(STORAGE_KEYS.shortcuts, DEFAULT_SHORTCUTS);
  let tasks = loadJSON(STORAGE_KEYS.tasks, [
    { id: 1, text: "Atur Brave Shields ke Aggressive", done: false }
  ]);
  let editingShortcutIndex = null;
  let currentObjectUrl = null;

  const $ = (id) => document.getElementById(id);
  const railToggleBtn = $("railToggleBtn");
  const railToggleLabel = $("railToggleLabel");
  const moodBar = $("moodBar");
  const dynamicIsland = $("dynamicIsland");
  const diCompact = $("diCompact");
  const diBattRing = $("diBattRing");
  const diBattArc = $("diBattArc");
  const diBattBolt = $("diBattBolt");
  const diBattArcTop = $("diBattArcTop");
  const diBattBoltTop = $("diBattBoltTop");
  const diBattPct = $("diBattPct");
  const diMiniArt = $("diMiniArt");
  const islandDot = $("islandDot");
  const islandLabel = $("islandLabel");
  const islandValue = $("islandValue");
  const diWave = $("diWave");
  const diWaveTop = $("diWaveTop");
  const islandActionBtn = $("islandActionBtn");
  const diTrayWrap = $("diTrayWrap");
  const diTray = $("diTray");
  const diAmbientWash = $("diAmbientWash");
  const diPageTitle = $("diPageTitle");
  const diTopDate = $("diTopDate");
  const diTopTime = $("diTopTime");
  const diPrevPageBtn = $("diPrevPageBtn");
  const diNextPageBtn = $("diNextPageBtn");
  const diTabs = $("diTabs");
  const diMediaSplit = $("diMediaSplit");
  const diArtImg = $("diArtImg");
  const diArtFallback = $("diArtFallback");
  const diMediaTitle = $("diMediaTitle");
  const diMediaArtist = $("diMediaArtist");
  const diBarFill = $("diBarFill");
  const diElapsed = $("diElapsed");
  const diRemaining = $("diRemaining");
  const diLyricsToggleBtn = $("diLyricsToggleBtn");
  const diPrevBtn = $("diPrevBtn");
  const diPlayBtn = $("diPlayBtn");
  const diPlayIcon = $("diPlayIcon");
  const diNextBtn = $("diNextBtn");
  const diOpenLyricsBtn = $("diOpenLyricsBtn");
  const diLyricsBox = $("diLyricsBox");
  const diLyricsScroll = $("diLyricsScroll");
  const diShelfForm = $("diShelfForm");
  const diShelfInput = $("diShelfInput");
  const diShelfList = $("diShelfList");
  const diPomoSub = $("diPomoSub");
  const diTimerVal = $("diTimerVal");
  const diPomoDur = $("diPomoDur");
  const diPomoState = $("diPomoState");
  const diPomoBar = $("diPomoBar");
  const diTimerToggle = $("diTimerToggle");
  const diTimerReset = $("diTimerReset");
  const diAmbRow = $("diAmbRow");
  const diToggleRailBtn = $("diToggleRailBtn");
  const diTogglePetBtn = $("diTogglePetBtn");
  const diAddNoteBtn = $("diAddNoteBtn");
  const diBattFull = $("diBattFull");
  const diWeekStrip = $("diWeekStrip");
  const diTaskHeadline = $("diTaskHeadline");
  const diTaskSub = $("diTaskSub");
  const diWeatherTemp = $("diWeatherTemp");
  const diWeatherDesc = $("diWeatherDesc");
  const diEventsList = $("diEventsList");
  const exportBackupBtn = $("exportBackupBtn");
  const importBackupFile = $("importBackupFile");
  const clockEl = $("clock");
  const dateLineEl = $("dateLine");
  const greetingEl = $("greeting");
  const weatherPill = $("weatherPill");
  const weatherIcon = $("weatherIcon");
  const weatherText = $("weatherText");
  const wallpaperEl = $("wallpaper");
  const bgVideo = $("bgVideo");
  const engineBtn = $("engineBtn");
  const engineLabel = $("engineLabel");
  const searchForm = $("searchForm");
  const searchInput = $("searchInput");
  const spotlightMenu = $("spotlightMenu");
  const groupTabs = $("groupTabs");
  const shortcutsGrid = $("shortcutsGrid");
  const rightPanel = $("rightPanel");
  const widgetTabs = $("widgetTabs");
  const taskList = $("taskList");
  const taskForm = $("taskForm");
  const taskInput = $("taskInput");
  const focusCount = $("focusCount");

  const timerModes = $("timerModes");
  const timerDisplay = $("timerDisplay");
  const timerProgress = $("timerProgress");
  const timerToggleBtn = $("timerToggleBtn");
  const timerResetBtn = $("timerResetBtn");
  const ambientPills = $("ambientPills");
  const ambientVolume = $("ambientVolume");
  const ambientVolLabel = $("ambientVolLabel");

  const quickNote = $("quickNote");
  const noteMeta = $("noteMeta");
  const noteSaved = $("noteSaved");
  const copyNoteBtn = $("copyNoteBtn");

  const eventList = $("eventList");
  const eventCount = $("eventCount");
  const eventForm = $("eventForm");
  const eventTitleInput = $("eventTitleInput");
  const eventDateInput = $("eventDateInput");

  const stickyStage = $("stickyStage");
  const addStickyBtn = $("addStickyBtn");

  const npDock = $("npDock");
  const nowPlayingCard = $("nowPlayingCard");
  const amAmbient = $("amAmbient");
  const amProgressWrap = $("amProgressWrap");
  const amBarFill = $("amBarFill");
  const amElapsed = $("amElapsed");
  const amRemaining = $("amRemaining");
  const npThumb = $("npThumb");
  const npFallbackIcon = $("npFallbackIcon");
  const npApp = $("npApp");
  const npTitle = $("npTitle");
  const npArtist = $("npArtist");
  const npPrevBtn = $("npPrevBtn");
  const npPlayBtn = $("npPlayBtn");
  const npPlayIcon = $("npPlayIcon");
  const npNextBtn = $("npNextBtn");
  const npLyricsBtn = $("npLyricsBtn");
  const lyricsPanel = $("lyricsPanel");
  const lyricsBadge = $("lyricsBadge");
  const lyricsExpandBtn = $("lyricsExpandBtn");
  const lyricsCloseBtn = $("lyricsCloseBtn");
  const lyricsScroll = $("lyricsScroll");

  const petStage = $("petStage");
  const quickPetToggle = $("quickPetToggle");
  const newPetType = $("newPetType");
  const addBuiltInPetBtn = $("addBuiltInPetBtn");
  const customPetFile = $("customPetFile");
  const customPetUrlInput = $("customPetUrlInput");
  const addPetUrlBtn = $("addPetUrlBtn");
  const petConfigList = $("petConfigList");
  const petSizeRange = $("petSizeRange");
  const petSizeValue = $("petSizeValue");
  const togglePetNames = $("togglePetNames");
  const togglePetFollow = $("togglePetFollow");

  const settingsTrigger = $("settingsTrigger");
  const settingsDrawer = $("settingsDrawer");
  const drawerBackdrop = $("drawerBackdrop");
  const closeDrawerBtn = $("closeDrawerBtn");
  const themePills = $("themePills");
  const wallpaperFile = $("wallpaperFile");
  const clearWallpaperBtn = $("clearWallpaperBtn");
  const wallpaperUrlInput = $("wallpaperUrlInput");
  const applyUrlBtn = $("applyUrlBtn");
  const wallpaperStatus = $("wallpaperStatus");
  const blurRange = $("blurRange");
  const blurValue = $("blurValue");
  const dimRange = $("dimRange");
  const dimValue = $("dimValue");
  const cityInput = $("cityInput");
  const saveCityBtn = $("saveCityBtn");
  const userNameInput = $("userNameInput");
  const toggleWeather = $("toggleWeather");
  const toggle24h = $("toggle24h");
  const toggleSeconds = $("toggleSeconds");
  const toggleRightPanel = $("toggleRightPanel");

  const addShortcutBtn = $("addShortcutBtn");
  const modalBackdrop = $("modalBackdrop");
  const shortcutModal = $("shortcutModal");
  const modalTitle = $("modalTitle");
  const scName = $("scName");
  const scUrl = $("scUrl");
  const scGroup = $("scGroup");
  const scIconUrl = $("scIconUrl");
  const cancelModalBtn = $("cancelModalBtn");
  const shortcutCtxMenu = $("shortcutCtxMenu");

  // Left Rail Collapse Toggle
  const applyRailCollapse = () => {
    document.documentElement.classList.toggle("rail-collapsed", Boolean(settings.railCollapsed));
    railToggleLabel.textContent = settings.railCollapsed ? "Tampilkan Panel" : "Sembunyikan";
  };

  railToggleBtn.addEventListener("click", () => {
    settings.railCollapsed = !settings.railCollapsed;
    saveJSON(STORAGE_KEYS.settings, settings);
    applyRailCollapse();
  });

  // Wallpaper & Visual Controls
  const setVisualVars = () => {
    document.documentElement.style.setProperty("--wp-blur", `${settings.wpBlur}px`);
    document.documentElement.style.setProperty("--wp-dim", (settings.wpDim / 100).toFixed(2));
    blurRange.value = settings.wpBlur;
    blurValue.textContent = `${settings.wpBlur} px`;
    dimRange.value = settings.wpDim;
    dimValue.textContent = `${settings.wpDim}%`;
  };

  const stopVideoBg = () => {
    bgVideo.pause();
    bgVideo.removeAttribute("src");
    bgVideo.load();
    bgVideo.hidden = true;
  };

  const applyWallpaperMedia = async () => {
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }

    stopVideoBg();
    wallpaperEl.style.backgroundImage = "";
    document.documentElement.classList.remove("has-media-bg");

    if (settings.wallpaperUrl) {
      const url = settings.wallpaperUrl;
      const isVideo =
        settings.wallpaperKind === "video" ||
        /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);

      document.documentElement.classList.add("has-media-bg");
      if (isVideo) {
        bgVideo.src = url;
        bgVideo.hidden = false;
        bgVideo.play().catch(() => {});
        wallpaperStatus.textContent = "Video URL aktif. Otomatis jeda saat pindah tab.";
      } else {
        wallpaperEl.style.backgroundImage = `url("${url}")`;
        wallpaperStatus.textContent = "Gambar URL aktif.";
      }
      return;
    }

    try {
      const stored = await loadLocalMedia();
      if (stored && stored.blob) {
        currentObjectUrl = URL.createObjectURL(stored.blob);
        document.documentElement.classList.add("has-media-bg");
        if (stored.kind === "video") {
          bgVideo.src = currentObjectUrl;
          bgVideo.hidden = false;
          bgVideo.play().catch(() => {});
          wallpaperStatus.textContent = `Video lokal aktif: ${stored.name || "MP4/WebM"}.`;
        } else {
          wallpaperEl.style.backgroundImage = `url("${currentObjectUrl}")`;
          wallpaperStatus.textContent = `Gambar lokal aktif: ${stored.name || "Gambar"}.`;
        }
        return;
      }
    } catch {
      // Fallback to theme wallpaper
    }

    wallpaperStatus.textContent = "Mendukung MP4, WebM, JPG, PNG, WebP. Video otomatis jeda saat pindah tab.";
  };

  document.addEventListener("visibilitychange", () => {
    if (bgVideo.hidden || !bgVideo.src) return;
    if (document.hidden) bgVideo.pause();
    else bgVideo.play().catch(() => {});
  });

  const applySettingsUI = () => {
    document.documentElement.setAttribute("data-theme", settings.theme);
    applyRailCollapse();
    setVisualVars();

    themePills.querySelectorAll(".pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeChoice === settings.theme);
    });

    rightPanel.hidden = !settings.showRightPanel;
    weatherPill.hidden = !settings.showWeather;

    toggleWeather.checked = settings.showWeather;
    toggle24h.checked = settings.hour24;
    toggleSeconds.checked = settings.showSeconds;
    toggleRightPanel.checked = settings.showRightPanel;
    userNameInput.value = settings.userName || "";
    cityInput.value = settings.city || "Jakarta";
    wallpaperUrlInput.value = settings.wallpaperUrl || "";
    const engName = ENGINES[settings.engineIndex % ENGINES.length].name;
    if (window.IOSIcons && window.IOSIcons.getEngineSvg) {
      engineLabel.innerHTML = window.IOSIcons.getEngineSvg(engName);
    } else {
      engineLabel.textContent = engName;
    }
    engineBtn.title = `Mesin pencari: ${engName} (klik untuk ganti)`;

    switchWidget(settings.activeWidget);
    groupTabs.querySelectorAll(".group-tab").forEach((tab) => {
      const active = tab.dataset.group === settings.activeGroup;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
  };

  // Clock & Weather
  const updateClock = () => {
    const now = new Date();
    const timeOpts = {
      hour: "2-digit",
      minute: "2-digit",
      hour12: !settings.hour24
    };
    if (settings.showSeconds) timeOpts.second = "2-digit";
    clockEl.textContent = now.toLocaleTimeString("id-ID", timeOpts).replace(/\./g, ":");

    dateLineEl.textContent = now.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long"
    });

    const hour = now.getHours();
    let greet = "Selamat malam";
    if (hour >= 4 && hour < 11) greet = "Selamat pagi";
    else if (hour >= 11 && hour < 15) greet = "Selamat siang";
    else if (hour >= 15 && hour < 18) greet = "Selamat sore";

    const cleanName = (settings.userName || "").trim();
    greetingEl.textContent = cleanName ? `${greet}, ${cleanName}` : greet;
    if (now.getSeconds() === 0 && typeof syncIslandForTimer === "function") {
      syncIslandForTimer();
    }
  };

  const describeWeatherCode = (code) => {
    if (code === 0) return "Cerah";
    if (code <= 2) return "Cerah berawan";
    if (code === 3) return "Berawan";
    if (code <= 48) return "Berkabut";
    if (code <= 57) return "Gerimis";
    if (code <= 67) return "Hujan";
    if (code <= 82) return "Hujan deras";
    if (code >= 95) return "Badai petir";
    return "Berawan";
  };

  const loadWeather = async (forceRefresh = false) => {
    if (!settings.showWeather) {
      weatherPill.hidden = true;
      return;
    }
    weatherPill.hidden = false;
    const city = (settings.city || "Jakarta").trim() || "Jakarta";
    const cached = loadJSON(STORAGE_KEYS.weatherCache, null);
    const fresh = cached && cached.city.toLowerCase() === city.toLowerCase() && Date.now() - cached.ts < 30 * 60 * 1000;

    if (fresh && !forceRefresh) {
      if (window.IOSIcons && typeof cached.code === "number") {
        weatherIcon.innerHTML = window.IOSIcons.getWeatherSvg(cached.code);
      }
      weatherText.textContent = `${cached.label} · ${cached.temp}°C · ${cached.desc}`;
      if (typeof syncIslandForTimer === "function") syncIslandForTimer();
      return;
    }

    weatherText.textContent = `${city} · Memuat...`;
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=id&format=json`
      );
      const geoData = await geoRes.json();
      if (!geoData.results || !geoData.results.length) {
        weatherText.textContent = `${city} tidak ditemukan`;
        return;
      }
      const loc = geoData.results[0];
      const wxRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,weather_code&timezone=auto`
      );
      const wxData = await wxRes.json();
      const temp = Math.round(wxData.current.temperature_2m);
      const code = wxData.current.weather_code;
      const desc = describeWeatherCode(code);
      const payload = { city, label: loc.name, temp, code, desc, ts: Date.now() };
      saveJSON(STORAGE_KEYS.weatherCache, payload);
      if (window.IOSIcons) {
        weatherIcon.innerHTML = window.IOSIcons.getWeatherSvg(code);
      }
      weatherText.textContent = `${payload.label} · ${payload.temp}°C · ${payload.desc}`;
      if (typeof syncIslandForTimer === "function") syncIslandForTimer();
    } catch {
      weatherText.textContent = cached ? `${cached.label} · ${cached.temp}°C` : `${city} · Offline`;
      if (typeof syncIslandForTimer === "function") syncIslandForTimer();
    }
  };

  // Hanging Top-Edge macOS Dynamic Notch Controller
  let islandToastTimeout = null;
  let islandToastActive = false;
  let diOpen = false;
  let diPinned = false;
  let diHoverOpenTimer = null;
  let diHoverCloseTimer = null;
  const DI_PAGE_ORDER = ["media", "shelf", "pomodoro", "today", "controls"];
  const DI_PAGE_TITLES = {
    media: "Media",
    shelf: "Rak",
    pomodoro: "Pomodoro",
    today: "Hari Ini",
    controls: "Kontrol"
  };
  let diActiveTab = "media";
  let diSplitLyricsOpen = true;
  let currentCompactLyric = "";
  let lastCompactLyricText = "";
  const diMeasureCanvas = document.createElement("canvas");
  const diMeasureCtx = diMeasureCanvas.getContext("2d");

  const setDynamicNotchWidth = (text) => {
    let textW = 140;
    if (diMeasureCtx) {
      diMeasureCtx.font = '700 14.4px "SF Pro Display", "SF Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      textW = Math.ceil(diMeasureCtx.measureText(text || "").width);
    }
    const maxW = Math.min(720, Math.max(240, window.innerWidth - 32));
    const targetW = Math.min(maxW, Math.max(168, textW + 106));
    dynamicIsland.style.setProperty("--di-lyric-w", `${targetW}px`);
  };
  let diBatteryText = "";
  let diBatteryPct = 100;
  let diBatteryCharging = false;
  let shelfItems = loadJSON(STORAGE_KEYS.shelf, []);

  const updateNotchWidthClass = () => {
    const hasLyricsLines = Array.isArray(parsedLyrics) && parsedLyrics.length > 0;
    const showInline = diActiveTab === "media" && diSplitLyricsOpen && Boolean(winMedia && winMedia.active) && hasLyricsLines;
    dynamicIsland.classList.remove("is-wide");
    diLyricsBox.classList.toggle("is-hidden", !showInline);
    diLyricsBox.setAttribute("aria-hidden", showInline ? "false" : "true");
    const mediaRow = diMediaSplit.querySelector(".di-media-row");
    if (mediaRow) mediaRow.classList.toggle("is-centered", !showInline);
    diLyricsToggleBtn.classList.toggle("is-active", showInline);
  };

  const setDiOpen = (open, pinned = false) => {
    diOpen = Boolean(open);
    if (!diOpen) diPinned = false;
    else if (pinned) diPinned = true;
    dynamicIsland.classList.toggle("is-open", diOpen);
    dynamicIsland.setAttribute("aria-expanded", diOpen ? "true" : "false");
    diTrayWrap.setAttribute("aria-hidden", diOpen ? "false" : "true");
    diTrayWrap.inert = !diOpen;
    updateNotchWidthClass();
    if (diOpen) {
      syncIslandPanels();
      requestAnimationFrame(() => {
        const diActive = diLyricsScroll.querySelector(".di-lyric-line.is-active");
        if (diActive) {
          const top = Math.max(0, diActive.offsetTop - diLyricsScroll.clientHeight * 0.42 + diActive.offsetHeight * 0.5);
          diLyricsScroll.scrollTo({ top, behavior: "auto" });
        }
      });
    }
  };
  diTrayWrap.inert = true;

  const setDiTab = (tab) => {
    if (!DI_PAGE_ORDER.includes(tab)) return;
    diActiveTab = tab;
    diPageTitle.textContent = DI_PAGE_TITLES[tab] || "Media";
    diTabs.querySelectorAll(".di-dock-btn").forEach((btn) => {
      const active = btn.dataset.diTab === tab;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    $("diPaneMedia").hidden = tab !== "media";
    $("diPaneShelf").hidden = tab !== "shelf";
    $("diPanePomodoro").hidden = tab !== "pomodoro";
    $("diPaneToday").hidden = tab !== "today";
    $("diPaneControls").hidden = tab !== "controls";
    updateNotchWidthClass();
    syncIslandPanels();
  };

  const stepDiPage = (dir) => {
    const idx = DI_PAGE_ORDER.indexOf(diActiveTab);
    const nextIdx = (idx + dir + DI_PAGE_ORDER.length) % DI_PAGE_ORDER.length;
    diPinned = true;
    setDiTab(DI_PAGE_ORDER[nextIdx]);
  };

  const renderDiWeekStrip = () => {
    const now = new Date();
    const dayOfWeek = (now.getDay() + 6) % 7; // Mon = 0 .. Sun = 6
    const monday = new Date(now);
    monday.setDate(now.getDate() - dayOfWeek);
    const labels = ["S", "S", "R", "K", "J", "S", "M"];
    diWeekStrip.innerHTML = "";
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const cell = document.createElement("div");
      cell.className = "di-week-day" + (i === dayOfWeek ? " is-today" : "");
      const sm = document.createElement("small");
      sm.textContent = labels[i];
      const b = document.createElement("b");
      b.textContent = String(d.getDate());
      cell.append(sm, b);
      diWeekStrip.appendChild(cell);
    }
  };

  const renderDiShelf = () => {
    diShelfList.innerHTML = "";
    if (!shelfItems.length) {
      const empty = document.createElement("li");
      empty.className = "di-empty-msg";
      empty.textContent = "Rak kosong. Tempel link atau tarik teks ke notch.";
      diShelfList.appendChild(empty);
      return;
    }
    shelfItems.forEach((item) => {
      const li = document.createElement("li");
      li.className = "di-shelf-item";

      const txt = document.createElement("span");
      txt.className = "di-shelf-text";
      txt.textContent = item.text;
      txt.title = "Klik untuk salin";
      txt.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(item.text);
          showIslandToast("Disalin dari Rak", "", "", 1600);
        } catch {
          // ignore
        }
      });

      const isUrl = /^https?:\/\//i.test(item.text);
      const actBtn = document.createElement("button");
      actBtn.type = "button";
      actBtn.className = "di-shelf-mini";
      actBtn.textContent = isUrl ? "Buka" : "Salin";
      actBtn.addEventListener("click", async () => {
        if (isUrl) {
          window.open(item.text, "_blank", "noopener");
        } else {
          try {
            await navigator.clipboard.writeText(item.text);
            showIslandToast("Disalin", "", "", 1500);
          } catch {
            // ignore
          }
        }
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "di-shelf-mini";
      delBtn.textContent = "×";
      delBtn.title = "Hapus";
      delBtn.addEventListener("click", () => {
        shelfItems = shelfItems.filter((x) => x.id !== item.id);
        saveJSON(STORAGE_KEYS.shelf, shelfItems);
        renderDiShelf();
      });

      li.append(txt, actBtn, delBtn);
      diShelfList.appendChild(li);
    });
  };

  const addShelfText = (raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return;
    shelfItems.unshift({ id: Date.now(), text: clean.slice(0, 240) });
    if (shelfItems.length > 12) shelfItems = shelfItems.slice(0, 12);
    saveJSON(STORAGE_KEYS.shelf, shelfItems);
    renderDiShelf();
    showIslandToast("Disimpan ke Rak", "", "", 1700);
  };

  const updateBatteryRings = () => {
    const circ = 56.55;
    const offset = circ * (1 - Math.max(0.04, Math.min(1, diBatteryPct / 100)));
    const color = diBatteryCharging
      ? "#30d158"
      : diBatteryPct <= 15
        ? "#ff453a"
        : diBatteryPct <= 30
          ? "#ff9f0a"
          : "#30d158";
    [diBattArc, diBattArcTop].forEach((arc) => {
      if (!arc) return;
      arc.setAttribute("stroke-dashoffset", offset.toFixed(2));
      arc.setAttribute("stroke", color);
    });
    [diBattBolt, diBattBoltTop].forEach((bolt) => {
      if (!bolt) return;
      bolt.style.display = diBatteryCharging ? "" : "none";
    });
    if (diBattRing) {
      diBattRing.title = diBatteryText || `Baterai ${diBatteryPct}%`;
    }
    if (diBattPct) {
      diBattPct.textContent = `${diBatteryPct}%`;
      diBattPct.hidden = false;
    }
  };

  const applyWinBattery = (batt) => {
    if (!batt || typeof batt.percent !== "number") return;
    diBatteryPct = Math.max(0, Math.min(100, Math.round(batt.percent)));
    diBatteryCharging = Boolean(batt.charging);
    diBatteryText = batt.present === false
      ? "Daya AC"
      : `Baterai ${diBatteryPct}%${diBatteryCharging ? " (Mengisi)" : ""}`;
    updateBatteryRings();
  };

  const syncIslandPanels = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    diTopTime.textContent = `${hh}:${mm}`;
    diTopDate.textContent = now.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

    const hasMedia = Boolean(winMedia && winMedia.active);
    const isPlaying = hasMedia && winMedia.status === "Playing";
    diWave.classList.toggle("is-playing", isPlaying);
    diWaveTop.classList.toggle("is-playing", isPlaying);

    if (hasMedia) {
      diMediaTitle.textContent = winMedia.title || "Memutar media";
      diMediaArtist.textContent = winMedia.artist || winMedia.app || "Windows";
      diPlayIcon.querySelector("path").setAttribute("d", isPlaying ? ICON_PAUSE_PATH : ICON_PLAY_PATH);
      if (winMedia.thumbnail) {
        if (diArtImg.src !== winMedia.thumbnail) diArtImg.src = winMedia.thumbnail;
        diArtImg.hidden = false;
        diArtFallback.style.display = "none";
        diAmbientWash.style.backgroundImage = `url("${winMedia.thumbnail}")`;
        diAmbientWash.classList.toggle("is-visible", diActiveTab === "media");
      } else {
        diArtImg.hidden = true;
        diArtFallback.style.display = "";
        diAmbientWash.classList.remove("is-visible");
      }
      diOpenLyricsBtn.disabled = false;
    } else {
      diMediaTitle.textContent = "Tidak ada musik diputar";
      diMediaArtist.textContent = "Putar lagu di Windows untuk kontrol";
      diPlayIcon.querySelector("path").setAttribute("d", ICON_PLAY_PATH);
      diArtImg.hidden = true;
      diArtFallback.style.display = "";
      diBarFill.style.width = "0%";
      diElapsed.textContent = "0:00";
      diRemaining.textContent = "-0:00";
      diOpenLyricsBtn.disabled = true;
      diAmbientWash.classList.remove("is-visible");
    }
    updateNotchWidthClass();

    // Pomodoro pane
    const mins = String(Math.floor(timerRemainingSec / 60)).padStart(2, "0");
    const secs = String(timerRemainingSec % 60).padStart(2, "0");
    diTimerVal.textContent = `${mins}:${secs}`;
    diPomoDur.textContent = `${Math.round(timerTotalSec / 60)} mnt`;
    diPomoState.textContent = timerInterval ? "Berjalan" : (timerRemainingSec < timerTotalSec ? "Dijeda" : "Siap");
    diPomoSub.textContent = timerInterval ? "Fokus aktif · Tetap tenang" : "Fokus · Sesi 1 dari 4";
    const pomoPct = timerTotalSec > 0 ? Math.min(100, ((timerTotalSec - timerRemainingSec) / timerTotalSec) * 100) : 0;
    diPomoBar.style.width = `${pomoPct.toFixed(1)}%`;
    diTimerToggle.textContent = timerInterval ? "Jeda" : "Mulai";
    diAmbRow.querySelectorAll("[data-di-amb]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.diAmb === ambientMode);
    });

    // Quick controls pane
    diToggleRailBtn.classList.toggle("is-active", !settings.railCollapsed);
    if (window.PetCompanion) {
      diTogglePetBtn.classList.toggle("is-active", window.PetCompanion.getState().enabled);
    }
    diBattFull.textContent = diBatteryText || (navigator.onLine ? "Online" : "Offline");

    // Today pane
    if (diActiveTab === "today") {
      renderDiWeekStrip();
      const wt = (weatherText.textContent || "").trim();
      const tempMatch = wt.match(/-?\d+°C?/);
      diWeatherTemp.textContent = tempMatch ? tempMatch[0] : "--°";
      diWeatherDesc.textContent = wt || settings.city || "Cuaca saat ini";

      const openTasks = tasks.filter((t) => !t.done);
      if (openTasks.length === 0) {
        diTaskHeadline.textContent = "Semua tugas selesai";
        diTaskSub.textContent = "Nikmati sisa harimu";
      } else {
        diTaskHeadline.textContent = `${openTasks.length} tugas tersisa`;
        diTaskSub.textContent = openTasks[0].text;
      }

      diEventsList.innerHTML = "";
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const upcoming = [...events]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 2);
      if (!upcoming.length) {
        const li = document.createElement("li");
        li.className = "di-empty-msg";
        li.textContent = "Belum ada acara mendatang";
        diEventsList.appendChild(li);
      } else {
        upcoming.forEach((ev) => {
          const target = new Date(`${ev.date}T00:00:00`);
          const diff = Math.round((target - todayStart) / 86400000);
          const badge = diff === 0 ? "Hari ini" : diff > 0 ? `H-${diff}` : `H+${Math.abs(diff)}`;
          const li = document.createElement("li");
          li.className = "di-event-row";
          const name = document.createElement("span");
          name.className = "di-event-name";
          name.textContent = ev.title;
          const days = document.createElement("span");
          days.className = "di-event-days";
          days.textContent = badge;
          li.append(name, days);
          diEventsList.appendChild(li);
        });
      }
    }
  };

  const showIslandToast = (label, value = "", dotClass = "is-pink", ms = 2200) => {
    clearTimeout(islandToastTimeout);
    islandToastActive = true;
    dynamicIsland.classList.remove("is-playing-lyric");
    diBattRing.hidden = true;
    diMiniArt.hidden = true;
    islandDot.hidden = false;
    islandDot.className = `island-dot ${dotClass}`.trim();
    islandLabel.hidden = false;
    islandLabel.textContent = label;
    islandValue.textContent = value;
    islandValue.hidden = !value;
    diWave.hidden = true;
    islandActionBtn.hidden = true;
    islandToastTimeout = setTimeout(() => {
      islandToastActive = false;
      syncIslandForTimer();
    }, ms);
  };

  const syncIslandForTimer = () => {
    const isPlaying = Boolean(winMedia && winMedia.active && winMedia.status === "Playing");
    diWave.classList.toggle("is-playing", isPlaying);
    diWaveTop.classList.toggle("is-playing", isPlaying);
    if (diOpen) syncIslandPanels();
    if (islandToastActive) return;

    const timerActive = Boolean(timerInterval) || (timerRemainingSec > 0 && timerRemainingSec < timerTotalSec);
    if (timerActive) {
      dynamicIsland.classList.remove("is-playing-lyric");
      const mins = String(Math.floor(timerRemainingSec / 60)).padStart(2, "0");
      const secs = String(timerRemainingSec % 60).padStart(2, "0");
      diBattRing.hidden = true;
      diMiniArt.hidden = true;
      islandDot.hidden = false;
      islandDot.className = timerInterval ? "island-dot" : "island-dot is-paused";
      islandLabel.hidden = false;
      islandLabel.textContent = timerInterval ? "Fokus" : "Dijeda";
      islandValue.hidden = false;
      islandValue.textContent = `${mins}:${secs}`;
      diWave.hidden = true;
      islandActionBtn.textContent = timerInterval ? "Jeda" : "Lanjut";
      islandActionBtn.hidden = false;
      return;
    }

    if (isPlaying) {
      dynamicIsland.classList.add("is-playing-lyric");
      diBattRing.hidden = true;
      if (winMedia.thumbnail) {
        if (diMiniArt.src !== winMedia.thumbnail) diMiniArt.src = winMedia.thumbnail;
        diMiniArt.hidden = false;
        islandDot.hidden = true;
      } else {
        diMiniArt.hidden = true;
        islandDot.hidden = false;
        islandDot.className = "island-dot is-pink";
      }
      const fallbackText = winMedia.artist ? `${winMedia.title} · ${winMedia.artist}` : (winMedia.title || "Musik");
      const nextText = currentCompactLyric || fallbackText;
      setDynamicNotchWidth(nextText);
      islandLabel.hidden = false;
      if (nextText !== lastCompactLyricText) {
        lastCompactLyricText = nextText;
        islandLabel.textContent = nextText;
        islandLabel.classList.remove("is-lyric-swap");
        void islandLabel.offsetWidth;
        islandLabel.classList.add("is-lyric-swap");
      }
      islandValue.hidden = true;
      diWave.hidden = false;
      islandActionBtn.hidden = true;
      return;
    }

    // Idle hanging notch state (Battery Ring | Bold Clock | Waveform)
    dynamicIsland.classList.remove("is-playing-lyric");
    lastCompactLyricText = "";
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    diBattRing.hidden = false;
    diMiniArt.hidden = true;
    islandDot.hidden = true;
    islandLabel.hidden = true;
    islandValue.hidden = false;
    islandValue.textContent = `${hh}:${mm}`;
    diWave.hidden = false;
    islandActionBtn.hidden = true;
  };

  // Hover & click morph interactions
  dynamicIsland.addEventListener("mouseenter", () => {
    clearTimeout(diHoverCloseTimer);
    if (!diOpen) {
      diHoverOpenTimer = setTimeout(() => setDiOpen(true, false), 120);
    }
  });

  dynamicIsland.addEventListener("mouseleave", () => {
    clearTimeout(diHoverOpenTimer);
    if (diPinned) return;
    if (document.activeElement && dynamicIsland.contains(document.activeElement) && document.activeElement.tagName === "INPUT") {
      return;
    }
    diHoverCloseTimer = setTimeout(() => setDiOpen(false), 260);
  });

  diCompact.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    setDiOpen(true, true);
  });

  document.addEventListener("pointerdown", (e) => {
    if (diOpen && !dynamicIsland.contains(e.target)) {
      setDiOpen(false);
    }
  });

  // Drag & drop text/URLs onto the Hanging Notch Shelf
  dynamicIsland.addEventListener("dragover", (e) => {
    e.preventDefault();
    dynamicIsland.classList.add("is-drag-over");
    if (!diOpen) setDiOpen(true, false);
    if (diActiveTab !== "shelf") setDiTab("shelf");
  });

  dynamicIsland.addEventListener("dragleave", (e) => {
    if (!dynamicIsland.contains(e.relatedTarget)) {
      dynamicIsland.classList.remove("is-drag-over");
    }
  });

  dynamicIsland.addEventListener("drop", (e) => {
    e.preventDefault();
    dynamicIsland.classList.remove("is-drag-over");
    const text = e.dataTransfer.getData("text/uri-list") || e.dataTransfer.getData("text/plain");
    if (text) addShelfText(text);
  });

  diPrevPageBtn.addEventListener("click", () => stepDiPage(-1));
  diNextPageBtn.addEventListener("click", () => stepDiPage(1));

  diTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-di-tab]");
    if (!btn) return;
    diPinned = true;
    setDiTab(btn.dataset.diTab);
  });

  diShelfForm.addEventListener("submit", (e) => {
    e.preventDefault();
    addShelfText(diShelfInput.value);
    diShelfInput.value = "";
  });

  diLyricsToggleBtn.addEventListener("click", () => {
    diSplitLyricsOpen = !diSplitLyricsOpen;
    diPinned = true;
    updateNotchWidthClass();
    if (diSplitLyricsOpen) {
      requestAnimationFrame(() => {
        const diActive = diLyricsScroll.querySelector(".di-lyric-line.is-active");
        if (diActive) {
          const top = Math.max(0, diActive.offsetTop - diLyricsScroll.clientHeight * 0.42 + diActive.offsetHeight * 0.5);
          diLyricsScroll.scrollTo({ top, behavior: "auto" });
        }
      });
    }
  });

  diPrevBtn.addEventListener("click", () => sendWinMediaControl("prev"));
  diPlayBtn.addEventListener("click", () => sendWinMediaControl("playpause"));
  diNextBtn.addEventListener("click", () => sendWinMediaControl("next"));
  diOpenLyricsBtn.addEventListener("click", () => {
    if (!winMedia || !winMedia.active) return;
    setDiOpen(false);
    setLyricsOpen(true);
    setLyricsExpanded(true);
  });

  diTimerToggle.addEventListener("click", () => {
    timerToggleBtn.click();
    syncIslandPanels();
  });

  diTimerReset.addEventListener("click", () => {
    timerResetBtn.click();
    syncIslandPanels();
  });

  diAmbRow.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-di-amb]");
    if (!btn) return;
    setAmbientMode(btn.dataset.diAmb);
    syncIslandPanels();
  });

  diToggleRailBtn.addEventListener("click", () => {
    railToggleBtn.click();
    syncIslandPanels();
  });

  diTogglePetBtn.addEventListener("click", () => {
    quickPetToggle.click();
    setTimeout(syncIslandPanels, 60);
  });

  diAddNoteBtn.addEventListener("click", () => {
    addStickyBtn.click();
    setDiOpen(false);
  });

  if (navigator.getBattery) {
    navigator.getBattery().then((batt) => {
      const updateBatt = () => {
        diBatteryPct = Math.round(batt.level * 100);
        diBatteryCharging = Boolean(batt.charging);
        diBatteryText = `Baterai ${diBatteryPct}%${diBatteryCharging ? " (Mengisi)" : ""}`;
        updateBatteryRings();
        syncIslandForTimer();
      };
      updateBatt();
      batt.addEventListener("levelchange", updateBatt);
      batt.addEventListener("chargingchange", updateBatt);
    }).catch(() => {});
  }

  islandActionBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const timerActive = Boolean(timerInterval) || (timerRemainingSec > 0 && timerRemainingSec < timerTotalSec);
    if (timerActive) {
      timerToggleBtn.click();
    } else if (ambientMode !== "off") {
      setAmbientMode("off");
    } else if (winMedia && winMedia.active) {
      sendWinMediaControl("playpause");
    }
  });

  window.addEventListener("pet:petted", (e) => {
    if (e.detail && e.detail.name) {
      showIslandToast(e.detail.name, e.detail.reaction || "♡", "is-pink", 1800);
    }
  });

  // Shortcuts Drag & Drop Reorder
  let draggedShortcutIndex = null;

  const normalizeUrl = (raw) => {
    const trimmed = raw.trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  };

  const pickColor = (str) => {
    const palette = ["#0a84ff", "#30d158", "#ff9f0a", "#5e5ce6", "#bf5af2", "#ff453a", "#64d2ff"];
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return palette[Math.abs(hash) % palette.length];
  };

  // Right-Click iOS Context Menu for Shortcuts
  let ctxShortcutIndex = null;

  const closeCtxMenu = () => {
    shortcutCtxMenu.hidden = true;
    ctxShortcutIndex = null;
  };

  const openCtxMenu = (x, y, idx) => {
    ctxShortcutIndex = idx;
    shortcutCtxMenu.hidden = false;
    const rect = shortcutCtxMenu.getBoundingClientRect();
    const left = Math.min(x, window.innerWidth - rect.width - 12);
    const top = Math.min(y, window.innerHeight - rect.height - 12);
    shortcutCtxMenu.style.left = `${Math.max(8, left)}px`;
    shortcutCtxMenu.style.top = `${Math.max(8, top)}px`;
  };

  shortcutCtxMenu.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ctx]");
    if (!btn || ctxShortcutIndex === null) return;
    const idx = ctxShortcutIndex;
    const sc = shortcuts[idx];
    const action = btn.dataset.ctx;
    closeCtxMenu();
    if (!sc) return;

    if (action === "newtab") {
      window.open(sc.url, "_blank", "noopener");
    } else if (action === "edit") {
      openShortcutModal(idx);
    } else if (action === "delete") {
      shortcuts.splice(idx, 1);
      saveJSON(STORAGE_KEYS.shortcuts, shortcuts);
      renderShortcuts();
    }
  });

  document.addEventListener("click", (e) => {
    if (!shortcutCtxMenu.hidden && !shortcutCtxMenu.contains(e.target)) {
      closeCtxMenu();
    }
  });

  // Smart multi-source site logo loader (direct site icons first, rejects 16px generic globe)
  const loadSiteLogo = (iconEl, sc) => {
    const fallbackMonogram = () => {
      iconEl.innerHTML = "";
      iconEl.style.background = `linear-gradient(145deg, ${sc.color || pickColor(sc.name)}, #1c1e24)`;
      iconEl.textContent = sc.name.slice(0, 1).toUpperCase();
    };

    const candidates = [];
    if (sc.iconUrl) candidates.push({ url: sc.iconUrl, minSize: 1 });

    try {
      const parsed = new URL(sc.url);
      const origin = parsed.origin;
      const host = parsed.hostname;
      candidates.push(
        { url: `${origin}/apple-touch-icon.png`, minSize: 16 },
        { url: `${origin}/apple-touch-icon-precomposed.png`, minSize: 16 },
        { url: `${origin}/favicon.svg`, minSize: 1 },
        { url: `${origin}/favicon.png`, minSize: 16 },
        { url: `${origin}/favicon.ico`, minSize: 16 },
        { url: `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`, minSize: 16 },
        { url: `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`, minSize: 32 }
      );
    } catch {
      fallbackMonogram();
      return;
    }

    const img = document.createElement("img");
    img.alt = "";
    img.loading = "lazy";
    let step = 0;

    const tryNext = () => {
      if (step >= candidates.length) {
        fallbackMonogram();
        return;
      }
      const cur = candidates[step++];
      img.onload = () => {
        if (img.naturalWidth > 0 && img.naturalWidth < cur.minSize) {
          tryNext();
        }
      };
      img.onerror = tryNext;
      img.src = cur.url;
    };

    iconEl.appendChild(img);
    tryNext();
  };

  const renderShortcuts = () => {
    shortcutsGrid.innerHTML = "";
    const filtered = shortcuts
      .map((sc, originalIndex) => ({ sc, originalIndex }))
      .filter(({ sc }) => settings.activeGroup === "all" || (sc.group || "Kerja") === settings.activeGroup);

    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "empty-shortcuts glass";
      empty.textContent = "Belum ada pintasan di grup ini.";
      shortcutsGrid.appendChild(empty);
      return;
    }

    filtered.forEach(({ sc, originalIndex }, visibleIdx) => {
      const a = document.createElement("a");
      a.className = "shortcut-tile";
      a.href = sc.url;
      a.draggable = true;

      if (visibleIdx < 9) {
        const kbd = document.createElement("span");
        kbd.className = "tile-kbd";
        kbd.textContent = String(visibleIdx + 1);
        a.appendChild(kbd);
      }

      a.addEventListener("dragstart", (e) => {
        draggedShortcutIndex = originalIndex;
        a.classList.add("is-dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(originalIndex));
      });

      a.addEventListener("dragend", () => {
        draggedShortcutIndex = null;
        a.classList.remove("is-dragging");
        shortcutsGrid.querySelectorAll(".is-drag-over").forEach((el) => el.classList.remove("is-drag-over"));
      });

      a.addEventListener("dragover", (e) => {
        if (draggedShortcutIndex === null || draggedShortcutIndex === originalIndex) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        a.classList.add("is-drag-over");
      });

      a.addEventListener("dragleave", () => {
        a.classList.remove("is-drag-over");
      });

      a.addEventListener("drop", (e) => {
        e.preventDefault();
        a.classList.remove("is-drag-over");
        if (draggedShortcutIndex === null || draggedShortcutIndex === originalIndex) return;
        const [moved] = shortcuts.splice(draggedShortcutIndex, 1);
        shortcuts.splice(originalIndex, 0, moved);
        saveJSON(STORAGE_KEYS.shortcuts, shortcuts);
        renderShortcuts();
      });

      const icon = document.createElement("div");
      icon.className = "tile-icon";

      const brandSvg = !sc.iconUrl && window.IOSIcons && window.IOSIcons.getBrandSvg(sc.url);
      if (brandSvg) {
        icon.innerHTML = brandSvg;
      } else {
        loadSiteLogo(icon, sc);
      }

      const name = document.createElement("span");
      name.className = "tile-name";
      name.textContent = sc.name;

      a.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        openCtxMenu(e.clientX, e.clientY, originalIndex);
      });

      a.append(icon, name);
      shortcutsGrid.appendChild(a);
    });
  };

  groupTabs.addEventListener("click", (e) => {
    const tab = e.target.closest("[data-group]");
    if (!tab) return;
    settings.activeGroup = tab.dataset.group;
    saveJSON(STORAGE_KEYS.settings, settings);
    groupTabs.querySelectorAll(".group-tab").forEach((t) => {
      const active = t === tab;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    renderShortcuts();
  });

  // Productivity Segmented Switcher
  const switchWidget = (name) => {
    ["focus", "timer", "notes", "events"].forEach((key) => {
      const pane = $(`pane-${key}`);
      if (pane) pane.hidden = key !== name;
    });
    widgetTabs.querySelectorAll(".seg-btn").forEach((btn) => {
      const active = btn.dataset.widget === name;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  };

  widgetTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-widget]");
    if (!btn) return;
    settings.activeWidget = btn.dataset.widget;
    saveJSON(STORAGE_KEYS.settings, settings);
    switchWidget(settings.activeWidget);
  });

  // Tasks
  const renderTasks = () => {
    taskList.innerHTML = "";
    const doneCount = tasks.filter((t) => t.done).length;
    focusCount.textContent = `${doneCount}/${tasks.length}`;

    tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = `task-item${task.done ? " done" : ""}`;

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.className = "task-check";
      cb.checked = task.done;
      cb.addEventListener("change", () => {
        task.done = cb.checked;
        saveJSON(STORAGE_KEYS.tasks, tasks);
        renderTasks();
      });

      const span = document.createElement("span");
      span.className = "task-text";
      span.textContent = task.text;

      const del = document.createElement("button");
      del.type = "button";
      del.className = "task-del";
      del.textContent = "×";
      del.setAttribute("aria-label", "Hapus tugas");
      del.addEventListener("click", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        saveJSON(STORAGE_KEYS.tasks, tasks);
        renderTasks();
      });

      li.append(cb, span, del);
      taskList.appendChild(li);
    });
  };

  taskForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    tasks.push({ id: Date.now(), text, done: false });
    taskInput.value = "";
    saveJSON(STORAGE_KEYS.tasks, tasks);
    renderTasks();
  });

  // Pomodoro Timer
  let timerTotalSec = 25 * 60;
  let timerRemainingSec = timerTotalSec;
  let timerInterval = null;

  const playGentleChime = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.72);
    } catch {
      // Ignore
    }
  };

  const renderTimer = () => {
    const mins = String(Math.floor(timerRemainingSec / 60)).padStart(2, "0");
    const secs = String(timerRemainingSec % 60).padStart(2, "0");
    timerDisplay.textContent = `${mins}:${secs}`;
    const pct = timerTotalSec > 0 ? (timerRemainingSec / timerTotalSec) * 100 : 0;
    timerProgress.style.width = `${pct}%`;
    timerToggleBtn.textContent = timerInterval ? "Jeda" : "Mulai";
    syncIslandForTimer();
  };

  const stopTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    renderTimer();
  };

  timerModes.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-minutes]");
    if (!btn) return;
    stopTimer();
    timerModes.querySelectorAll(".mini-pill").forEach((b) => b.classList.toggle("active", b === btn));
    timerTotalSec = Number(btn.dataset.minutes) * 60;
    timerRemainingSec = timerTotalSec;
    renderTimer();
  });

  timerToggleBtn.addEventListener("click", () => {
    if (timerInterval) {
      stopTimer();
      return;
    }
    if (timerRemainingSec <= 0) timerRemainingSec = timerTotalSec;
    timerInterval = setInterval(() => {
      timerRemainingSec -= 1;
      if (timerRemainingSec <= 0) {
        timerRemainingSec = 0;
        stopTimer();
        playGentleChime();
        showIslandToast("Timer Selesai", "00:00", "", 3500);
      } else {
        renderTimer();
      }
    }, 1000);
    renderTimer();
  });

  timerResetBtn.addEventListener("click", () => {
    stopTimer();
    timerRemainingSec = timerTotalSec;
    renderTimer();
  });

  // Offline Ambient Focus Sound Engine (100% Web Audio API, zero external files)
  const AMBIENT_LABELS = { off: "Mati", rain: "Hujan", brown: "Brown", wind: "Angin" };
  let ambientMode = "off";
  let ambientGainVal = 0.4;
  let ambientCtx = null;
  let ambientNode = null;
  let ambientGainNode = null;

  const stopAmbientAudio = () => {
    if (ambientNode) {
      try { ambientNode.stop(); } catch {}
      ambientNode.disconnect();
      ambientNode = null;
    }
    if (ambientGainNode) {
      ambientGainNode.disconnect();
      ambientGainNode = null;
    }
  };

  const startAmbientAudio = (mode) => {
    stopAmbientAudio();
    if (mode === "off") return;
    try {
      if (!ambientCtx) {
        ambientCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (ambientCtx.state === "suspended") ambientCtx.resume();

      const sampleRate = ambientCtx.sampleRate;
      const length = sampleRate * 3;
      const buffer = ambientCtx.createBuffer(2, length, sampleRate);

      for (let ch = 0; ch < 2; ch++) {
        const out = buffer.getChannelData(ch);
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          if (mode === "brown") {
            lastOut = (lastOut + 0.02 * white) / 1.02;
            out[i] = lastOut * 3.2;
          } else if (mode === "rain") {
            lastOut = (lastOut + 0.09 * white) / 1.09;
            out[i] = lastOut * 1.4 + white * 0.14;
          } else {
            lastOut = (lastOut + 0.04 * white) / 1.04;
            const swell = 0.65 + 0.35 * Math.sin((i / sampleRate) * 0.9);
            out[i] = lastOut * 2.1 * swell;
          }
        }
      }

      const src = ambientCtx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const filter = ambientCtx.createBiquadFilter();
      if (mode === "rain") {
        filter.type = "bandpass";
        filter.frequency.value = 950;
        filter.Q.value = 0.55;
      } else if (mode === "brown") {
        filter.type = "lowpass";
        filter.frequency.value = 380;
      } else {
        filter.type = "bandpass";
        filter.frequency.value = 520;
        filter.Q.value = 0.9;
      }

      const gain = ambientCtx.createGain();
      gain.gain.value = ambientGainVal * 0.35;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ambientCtx.destination);
      src.start();

      ambientNode = src;
      ambientGainNode = gain;
    } catch {
      ambientMode = "off";
    }
  };

  const setAmbientMode = (mode) => {
    ambientMode = mode;
    ambientPills.querySelectorAll("[data-ambient]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.ambient === mode);
    });
    startAmbientAudio(mode);
    syncIslandForTimer();
  };

  ambientPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-ambient]");
    if (!btn) return;
    setAmbientMode(btn.dataset.ambient);
  });

  ambientVolume.addEventListener("input", () => {
    const pct = Number(ambientVolume.value);
    ambientGainVal = pct / 100;
    ambientVolLabel.textContent = `${pct}%`;
    if (ambientGainNode && ambientCtx) {
      ambientGainNode.gain.setTargetAtTime(ambientGainVal * 0.35, ambientCtx.currentTime, 0.05);
    }
    syncIslandForTimer();
  });

  // Quick Notes
  const updateNoteMeta = () => {
    noteMeta.textContent = `${quickNote.value.length} karakter`;
  };

  quickNote.value = localStorage.getItem(STORAGE_KEYS.note) || "";
  updateNoteMeta();

  let noteTimer = null;
  quickNote.addEventListener("input", () => {
    updateNoteMeta();
    noteSaved.textContent = "Menyimpan...";
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.note, quickNote.value);
        noteSaved.textContent = "Tersimpan";
      } catch {
        noteSaved.textContent = "Gagal simpan";
      }
    }, 250);
  });

  copyNoteBtn.addEventListener("click", async () => {
    if (!quickNote.value) return;
    try {
      await navigator.clipboard.writeText(quickNote.value);
      copyNoteBtn.textContent = "Tersalin";
      showIslandToast("Catatan disalin", "", "", 1800);
      setTimeout(() => (copyNoteBtn.textContent = "Salin"), 1400);
    } catch {
      quickNote.select();
      document.execCommand("copy");
    }
  });

  // Countdown Events Widget
  let events = loadJSON(STORAGE_KEYS.events, []);

  const renderEvents = () => {
    eventList.innerHTML = "";
    eventCount.textContent = `${events.length} acara`;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
    sorted.forEach((ev) => {
      const target = new Date(`${ev.date}T00:00:00`);
      const diffDays = Math.round((target - today) / 86400000);
      let badgeText = `H-${diffDays}`;
      let badgeClass = "event-badge";
      if (diffDays === 0) {
        badgeText = "Hari ini";
        badgeClass += " is-today";
      } else if (diffDays < 0) {
        badgeText = `H+${Math.abs(diffDays)}`;
        badgeClass += " is-past";
      }

      const li = document.createElement("li");
      li.className = "event-item";

      const info = document.createElement("div");
      info.className = "event-info";
      const t = document.createElement("span");
      t.className = "event-title";
      t.textContent = ev.title;
      const d = document.createElement("span");
      d.className = "event-date";
      d.textContent = target.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
      info.append(t, d);

      const right = document.createElement("div");
      right.className = "event-right";
      const badge = document.createElement("span");
      badge.className = badgeClass;
      badge.textContent = badgeText;
      const del = document.createElement("button");
      del.type = "button";
      del.className = "task-del";
      del.style.opacity = "1";
      del.textContent = "×";
      del.addEventListener("click", () => {
        events = events.filter((x) => x.id !== ev.id);
        saveJSON(STORAGE_KEYS.events, events);
        renderEvents();
      });
      right.append(badge, del);

      li.append(info, right);
      eventList.appendChild(li);
    });
  };

  eventForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = eventTitleInput.value.trim();
    const date = eventDateInput.value;
    if (!title || !date) return;
    events.push({ id: Date.now(), title, date });
    eventTitleInput.value = "";
    eventDateInput.value = "";
    saveJSON(STORAGE_KEYS.events, events);
    renderEvents();
  });

  // 1-Click Mood Presets (Kerja, Kuliah, Santai)
  const MOODS = {
    kerja: { theme: "obsidian", group: "Kerja", ambient: "brown", widget: "focus", label: "Mode Kerja" },
    kuliah: { theme: "mist", group: "Kuliah", ambient: "rain", widget: "timer", label: "Mode Kuliah" },
    santai: { theme: "dusk", group: "Santai", ambient: "off", widget: "notes", label: "Mode Santai" }
  };

  moodBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-mood]");
    if (!btn) return;
    const key = btn.dataset.mood;
    const mood = MOODS[key];
    if (!mood) return;
    settings.theme = mood.theme;
    settings.activeGroup = mood.group;
    settings.activeWidget = mood.widget;
    saveJSON(STORAGE_KEYS.settings, settings);
    moodBar.querySelectorAll(".mood-btn").forEach((b) => b.classList.toggle("active", b === btn));
    applySettingsUI();
    renderShortcuts();
    setAmbientMode(mood.ambient);
    showIslandToast(mood.label, "Aktif", "", 2000);
  });

  // Floating Draggable Glass Sticky Notes
  let stickies = loadJSON(STORAGE_KEYS.stickies, []);

  const renderStickies = () => {
    stickyStage.innerHTML = "";
    stickies.forEach((st) => {
      const card = document.createElement("div");
      card.className = "sticky-note glass";
      card.dataset.tint = st.tint || "glass";
      card.style.left = `${st.x}px`;
      card.style.top = `${st.y}px`;

      const head = document.createElement("div");
      head.className = "sticky-head";

      const dots = document.createElement("div");
      dots.className = "sticky-dots";
      ["glass", "amber", "blue", "mint", "rose"].forEach((t) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "tint-dot";
        dot.dataset.t = t;
        dot.title = `Warna ${t}`;
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          st.tint = t;
          card.dataset.tint = t;
          saveJSON(STORAGE_KEYS.stickies, stickies);
        });
        dots.appendChild(dot);
      });

      const close = document.createElement("button");
      close.type = "button";
      close.className = "sticky-close";
      close.textContent = "×";
      close.title = "Hapus sticky note";
      close.addEventListener("click", () => {
        stickies = stickies.filter((x) => x.id !== st.id);
        saveJSON(STORAGE_KEYS.stickies, stickies);
        renderStickies();
      });

      head.append(dots, close);

      // Drag sticky note
      let dragging = false;
      let ox = 0;
      let oy = 0;
      head.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        dragging = true;
        head.setPointerCapture(e.pointerId);
        ox = e.clientX - st.x;
        oy = e.clientY - st.y;
      });
      head.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        st.x = Math.max(12, Math.min(window.innerWidth - 236, e.clientX - ox));
        st.y = Math.max(12, Math.min(window.innerHeight - 120, e.clientY - oy));
        card.style.left = `${st.x}px`;
        card.style.top = `${st.y}px`;
      });
      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        saveJSON(STORAGE_KEYS.stickies, stickies);
      };
      head.addEventListener("pointerup", endDrag);
      head.addEventListener("pointercancel", endDrag);

      const body = document.createElement("textarea");
      body.className = "sticky-body";
      body.placeholder = "Tulis pengingat cepat...";
      body.value = st.text || "";
      body.addEventListener("input", () => {
        st.text = body.value;
        saveJSON(STORAGE_KEYS.stickies, stickies);
      });

      card.append(head, body);
      stickyStage.appendChild(card);
    });
  };

  const getStickySpawnPos = (index) => {
    const noteW = 224;
    const dockReserveRight = 408;
    const leftRailRight = 508;
    const step = 28;
    const offset = (index % 5) * step;

    const maxSafeX = window.innerWidth - dockReserveRight - noteW;
    if (maxSafeX >= leftRailRight) {
      const x = Math.min(leftRailRight + offset, maxSafeX);
      const y = 84 + offset;
      return { x: Math.round(x), y: Math.round(y) };
    }

    const dockBottom = !npDock.hidden ? npDock.getBoundingClientRect().bottom + 16 : 168;
    const x = Math.max(24, window.innerWidth - noteW - 24 - (index % 3) * 20);
    const y = Math.min(Math.max(dockBottom, 168) + (index % 4) * 24, Math.max(168, window.innerHeight - 200));
    return { x: Math.round(x), y: Math.round(y) };
  };

  let stickiesShifted = false;
  stickies.forEach((st, idx) => {
    const overlapsTopRightDock = st.x + 224 > window.innerWidth - 404 && st.y < 180;
    if (overlapsTopRightDock) {
      const safe = getStickySpawnPos(idx);
      st.x = safe.x;
      st.y = safe.y;
      stickiesShifted = true;
    }
  });
  if (stickiesShifted) {
    saveJSON(STORAGE_KEYS.stickies, stickies);
  }

  addStickyBtn.addEventListener("click", () => {
    const pos = getStickySpawnPos(stickies.length);
    stickies.push({ id: Date.now(), x: pos.x, y: pos.y, tint: "amber", text: "" });
    saveJSON(STORAGE_KEYS.stickies, stickies);
    renderStickies();
  });

  // Windows System Now Playing + Apple Music Live Synced Lyrics (LRCLIB)
  const WIN_MEDIA_URL = "http://127.0.0.1:47821";
  const ICON_PAUSE_PATH = "M6 5h4v14H6zm8 0h4v14h-4z";
  const ICON_PLAY_PATH = "M8 5v14l11-7z";
  let winMedia = { active: false };
  let lastPollTs = 0;
  let lastLyricsTrackKey = "";
  let lyricsOpen = false;
  let lyricsExpanded = false;
  let parsedLyrics = [];
  let lyricsSynced = false;
  let activeLyricIdx = -1;
  const lyricsCache = new Map();

  const cleanTrackQuery = (str) =>
    (str || "")
      .replace(/\s*[\(\[](official|lyrics?|audio|video|mv|hd|4k|visualizer|remaster(ed)?|feat\.?[^\)\]]*)[\)\]]/gi, "")
      .replace(/\s*\|.*$/g, "")
      .trim();

  const parseLrc = (lrcText) => {
    const out = [];
    const lines = lrcText.split(/\r?\n/);
    const re = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;
    for (const raw of lines) {
      const text = raw.replace(re, "").trim();
      if (!text) continue;
      let m;
      re.lastIndex = 0;
      while ((m = re.exec(raw)) !== null) {
        const mins = Number(m[1]);
        const secs = Number(m[2]);
        const frac = m[3] ? Number(m[3].padEnd(3, "0")) / 1000 : 0;
        out.push({ time: mins * 60 + secs + frac, text });
      }
    }
    return out.sort((a, b) => a.time - b.time);
  };

  const renderLyricsEmpty = (message, showGoogleBtn = false) => {
    lyricsScroll.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "lyrics-empty";
    const p = document.createElement("p");
    p.textContent = message;
    wrap.appendChild(p);
    if (showGoogleBtn && winMedia.title) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill primary-pill";
      btn.textContent = "Cari Lirik di Google";
      btn.addEventListener("click", () => {
        const q = `${winMedia.title} ${winMedia.artist || ""} lirik`;
        window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, "_blank", "noopener");
      });
      wrap.appendChild(btn);
    }
    lyricsScroll.appendChild(wrap);
    if (diLyricsScroll) {
      diLyricsScroll.innerHTML = "";
      const diMsg = document.createElement("div");
      diMsg.className = "di-empty-msg";
      diMsg.textContent = message;
      diLyricsScroll.appendChild(diMsg);
    }
    updateNotchWidthClass();
  };

  const renderLyricsLines = () => {
    lyricsScroll.innerHTML = "";
    if (diLyricsScroll) diLyricsScroll.innerHTML = "";
    activeLyricIdx = -1;
    parsedLyrics.forEach((line, idx) => {
      const p = document.createElement("p");
      p.className = lyricsSynced ? "lyric-line" : "lyric-line is-plain";
      p.dataset.idx = String(idx);
      p.textContent = line.text;
      lyricsScroll.appendChild(p);

      if (diLyricsScroll) {
        const dp = document.createElement("p");
        dp.className = lyricsSynced ? "di-lyric-line" : "di-lyric-line is-plain";
        dp.dataset.idx = String(idx);
        dp.textContent = line.text;
        diLyricsScroll.appendChild(dp);
      }
    });
    updateNotchWidthClass();
    updateActiveLyricLine();
  };

  const fetchLyricsForCurrentTrack = async () => {
    if (!winMedia.active || !winMedia.title) return;
    const key = `${winMedia.title}|${winMedia.artist || ""}`;
    if (key === lastLyricsTrackKey && lyricsCache.has(key)) return;
    lastLyricsTrackKey = key;

    if (lyricsCache.has(key)) {
      const hit = lyricsCache.get(key);
      parsedLyrics = hit.lines;
      lyricsSynced = hit.synced;
      lyricsBadge.textContent = hit.badge;
      if (parsedLyrics.length) renderLyricsLines();
      else renderLyricsEmpty("Lirik belum tersedia di LRCLIB untuk lagu ini.", true);
      return;
    }

    lyricsBadge.textContent = "Mencari...";
    parsedLyrics = [];
    lyricsSynced = false;
    renderLyricsEmpty("Mencari lirik...");

    const title = cleanTrackQuery(winMedia.title);
    const artist = cleanTrackQuery(winMedia.artist || "");
    try {
      let data = null;
      if (title && artist) {
        const res = await fetch(
          `https://lrclib.net/api/get?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`
        );
        if (res.ok) data = await res.json();
      }
      if (!data || (!data.syncedLyrics && !data.plainLyrics)) {
        const q = `${title} ${artist}`.trim();
        const sRes = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`);
        if (sRes.ok) {
          const list = await sRes.json();
          if (Array.isArray(list) && list.length) {
            data = list.find((x) => x.syncedLyrics) || list.find((x) => x.plainLyrics) || null;
          }
        }
      }

      if (key !== `${winMedia.title}|${winMedia.artist || ""}`) return;

      if (data && data.syncedLyrics) {
        const lines = parseLrc(data.syncedLyrics);
        lyricsCache.set(key, { lines, synced: true, badge: "Tersinkron" });
        parsedLyrics = lines;
        lyricsSynced = true;
        lyricsBadge.textContent = "Tersinkron";
        renderLyricsLines();
      } else if (data && data.plainLyrics) {
        const lines = data.plainLyrics.split(/\r?\n/).filter((l) => l.trim()).map((text) => ({ time: 0, text }));
        lyricsCache.set(key, { lines, synced: false, badge: "Teks" });
        parsedLyrics = lines;
        lyricsSynced = false;
        lyricsBadge.textContent = "Teks";
        renderLyricsLines();
      } else {
        lyricsCache.set(key, { lines: [], synced: false, badge: "Kosong" });
        lyricsBadge.textContent = "";
        renderLyricsEmpty("Lirik belum tersedia di LRCLIB untuk lagu ini.", true);
      }
    } catch {
      lyricsBadge.textContent = "";
      renderLyricsEmpty("Gagal memuat lirik saat ini.", true);
    }
  };

  const formatMmSs = (sec) => {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = String(s % 60).padStart(2, "0");
    return `${m}:${r}`;
  };

  const updateActiveLyricLine = () => {
    if (!winMedia.active) return;
    const basePos = Number(winMedia.position) || 0;
    const dur = Number(winMedia.duration) || 0;
    const elapsed = winMedia.status === "Playing" ? (performance.now() - lastPollTs) / 1000 : 0;
    const nowPos = dur > 0 ? Math.min(dur, basePos + Math.max(0, elapsed)) : basePos + Math.max(0, elapsed);

    if (dur > 0) {
      const pct = `${Math.min(100, (nowPos / dur) * 100).toFixed(2)}%`;
      const elStr = formatMmSs(nowPos);
      const remStr = `-${formatMmSs(Math.max(0, dur - nowPos))}`;
      amProgressWrap.hidden = false;
      amBarFill.style.width = pct;
      amElapsed.textContent = elStr;
      amRemaining.textContent = remStr;
      diBarFill.style.width = pct;
      diElapsed.textContent = elStr;
      diRemaining.textContent = remStr;
    } else {
      amProgressWrap.hidden = true;
      diBarFill.style.width = "0%";
      diElapsed.textContent = "0:00";
      diRemaining.textContent = "-0:00";
    }

    if (!lyricsSynced || !parsedLyrics.length) return;

    let idx = -1;
    for (let i = 0; i < parsedLyrics.length; i++) {
      if (parsedLyrics[i].time <= nowPos + 0.25) idx = i;
      else break;
    }
    if (idx === activeLyricIdx) return;
    activeLyricIdx = idx;

    const scrollContainerTo = (container, node, smooth = true) => {
      if (!container || !node) return;
      const targetTop = Math.max(0, node.offsetTop - container.clientHeight * 0.42 + node.offsetHeight * 0.5);
      container.scrollTo({ top: targetTop, behavior: smooth ? "smooth" : "auto" });
    };

    const nodes = lyricsScroll.querySelectorAll(".lyric-line");
    nodes.forEach((node, i) => {
      node.classList.toggle("is-active", i === idx);
      node.classList.toggle("is-past", idx >= 0 && i < idx);
    });
    if (lyricsExpanded && idx >= 0 && nodes[idx]) {
      scrollContainerTo(lyricsScroll, nodes[idx], true);
    }

    if (diLyricsScroll) {
      const diNodes = diLyricsScroll.querySelectorAll(".di-lyric-line");
      diNodes.forEach((node, i) => {
        node.classList.toggle("is-active", i === idx);
        node.classList.toggle("is-past", idx >= 0 && i < idx);
      });
      if (diOpen && idx >= 0 && diNodes[idx]) {
        scrollContainerTo(diLyricsScroll, diNodes[idx], true);
      }
    }

    const activeLineText = idx >= 0 && parsedLyrics[idx] ? parsedLyrics[idx].text : "";
    if (activeLineText !== currentCompactLyric) {
      currentCompactLyric = activeLineText;
      syncIslandForTimer();
    }
  };

  const renderWinMedia = (data) => {
    if (data && data.battery) {
      applyWinBattery(data.battery);
    }
    const prevKey = `${winMedia.title || ""}|${winMedia.artist || ""}`;
    winMedia = data && data.active ? data : { active: false };
    lastPollTs = performance.now();

    if (!winMedia.active) {
      npDock.hidden = true;
      nowPlayingCard.classList.remove("is-playing");
      syncIslandForTimer();
      return;
    }

    npDock.hidden = false;
    const isPlaying = winMedia.status === "Playing";
    nowPlayingCard.classList.toggle("is-playing", isPlaying);
    npApp.textContent = winMedia.app || "Windows";
    npTitle.textContent = winMedia.title || "Memutar media";
    npArtist.textContent = winMedia.artist || "";
    npPlayIcon.querySelector("path").setAttribute("d", isPlaying ? ICON_PAUSE_PATH : ICON_PLAY_PATH);

    if (winMedia.thumbnail) {
      if (npThumb.src !== winMedia.thumbnail) npThumb.src = winMedia.thumbnail;
      npThumb.hidden = false;
      npFallbackIcon.style.display = "none";
      amAmbient.style.backgroundImage = `url("${winMedia.thumbnail}")`;
      amAmbient.classList.add("has-art");
    } else {
      npThumb.hidden = true;
      npFallbackIcon.style.display = "";
      amAmbient.style.backgroundImage = "";
      amAmbient.classList.remove("has-art");
    }
    updateActiveLyricLine();

    const nextKey = `${winMedia.title || ""}|${winMedia.artist || ""}`;
    if (nextKey !== prevKey) {
      currentCompactLyric = "";
      fetchLyricsForCurrentTrack();
    }
    syncIslandForTimer();
  };

  const pollWinMedia = async () => {
    if (document.hidden) return;
    try {
      const res = await fetch(`${WIN_MEDIA_URL}/now-playing`, { cache: "no-store" });
      if (!res.ok) throw new Error("bridge");
      const data = await res.json();
      renderWinMedia(data);
    } catch {
      renderWinMedia({ active: false });
    }
  };

  const sendWinMediaControl = async (action) => {
    try {
      await fetch(`${WIN_MEDIA_URL}/control?action=${encodeURIComponent(action)}`, { method: "POST" });
      setTimeout(pollWinMedia, 280);
    } catch {
      // Ignore if bridge offline
    }
  };

  npPrevBtn.addEventListener("click", () => sendWinMediaControl("prev"));
  npPlayBtn.addEventListener("click", () => sendWinMediaControl("playpause"));
  npNextBtn.addEventListener("click", () => sendWinMediaControl("next"));

  localStorage.removeItem("ios_sp_np_pos_v1");

  const setLyricsExpanded = (expanded) => {
    lyricsExpanded = Boolean(expanded);
    npDock.classList.toggle("is-expanded", lyricsExpanded);
    document.documentElement.classList.toggle("am-fullscreen", lyricsExpanded);
    lyricsExpandBtn.textContent = lyricsExpanded ? "Kecilkan" : "Perbesar";
    nowPlayingCard.scrollTop = 0;
    requestAnimationFrame(() => {
      nowPlayingCard.scrollTop = 0;
      const activeNode = lyricsScroll.querySelector(".lyric-line.is-active");
      if (activeNode) {
        const targetTop = Math.max(0, activeNode.offsetTop - lyricsScroll.clientHeight * 0.42 + activeNode.offsetHeight * 0.5);
        lyricsScroll.scrollTo({ top: targetTop, behavior: "auto" });
      }
    });
  };

  const setLyricsOpen = (open) => {
    lyricsOpen = open;
    lyricsPanel.hidden = !open;
    npLyricsBtn.classList.toggle("is-active", open);
    if (!open) {
      setLyricsExpanded(false);
    } else {
      fetchLyricsForCurrentTrack();
    }
  };

  npLyricsBtn.addEventListener("click", () => setLyricsOpen(!lyricsOpen));
  lyricsCloseBtn.addEventListener("click", () => setLyricsOpen(false));
  lyricsExpandBtn.addEventListener("click", () => setLyricsExpanded(!lyricsExpanded));

  setInterval(updateActiveLyricLine, 250);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) pollWinMedia();
  });

  // Pet Companion UI Wiring
  const renderPetConfigList = () => {
    if (!window.PetCompanion) return;
    const pst = window.PetCompanion.getState();
    quickPetToggle.classList.toggle("is-off", !pst.enabled);
    petSizeRange.value = pst.size;
    petSizeValue.textContent = `${pst.size} px`;
    togglePetNames.checked = pst.showNames;
    togglePetFollow.checked = pst.followCursor;

    petConfigList.innerHTML = "";
    pst.pets.forEach((pet) => {
      const row = document.createElement("div");
      row.className = "pet-row";

      const nameIn = document.createElement("input");
      nameIn.type = "text";
      nameIn.className = "pet-name-input";
      nameIn.value = pet.name || "";
      nameIn.maxLength = 16;
      nameIn.placeholder = "Nama pet";
      nameIn.addEventListener("change", () => {
        window.PetCompanion.updatePet(pet.id, { name: nameIn.value.trim() || "Pet" });
      });

      const rightCtrl = document.createElement("div");
      const meta = window.PetCompanion.CATALOG && window.PetCompanion.CATALOG[pet.type];
      const badge = document.createElement("span");
      badge.className = "mono-meta";
      badge.textContent = meta ? (meta.pixel ? "Pixel" : "Chibi") : pet.type === "url" ? "URL" : "GIF";
      rightCtrl.appendChild(badge);

      const del = document.createElement("button");
      del.type = "button";
      del.className = "pet-del-btn";
      del.textContent = "×";
      del.title = "Hapus pet";
      del.addEventListener("click", async () => {
        await window.PetCompanion.removePet(pet.id);
        renderPetConfigList();
      });

      row.append(nameIn, rightCtrl, del);
      petConfigList.appendChild(row);
    });
  };

  quickPetToggle.addEventListener("click", () => {
    if (!window.PetCompanion) return;
    const cur = window.PetCompanion.getState().enabled;
    window.PetCompanion.setEnabled(!cur);
    renderPetConfigList();
  });

  addBuiltInPetBtn.addEventListener("click", async () => {
    if (!window.PetCompanion) return;
    await window.PetCompanion.addBuiltIn(newPetType.value);
    renderPetConfigList();
  });

  customPetFile.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file || !window.PetCompanion) return;
    await window.PetCompanion.addCustomFile(file);
    customPetFile.value = "";
    renderPetConfigList();
  });

  addPetUrlBtn.addEventListener("click", async () => {
    const url = customPetUrlInput.value.trim();
    if (!url || !window.PetCompanion) return;
    await window.PetCompanion.addCustomUrl(url);
    customPetUrlInput.value = "";
    renderPetConfigList();
  });

  petSizeRange.addEventListener("input", () => {
    if (!window.PetCompanion) return;
    window.PetCompanion.setSize(Number(petSizeRange.value));
    petSizeValue.textContent = `${petSizeRange.value} px`;
  });

  togglePetNames.addEventListener("change", () => {
    if (window.PetCompanion) window.PetCompanion.setShowNames(togglePetNames.checked);
  });

  togglePetFollow.addEventListener("change", () => {
    if (window.PetCompanion) window.PetCompanion.setFollowCursor(togglePetFollow.checked);
  });

  // Smart Spotlight: CSP-safe Math Parser + Shortcut Jump + Quick Commands
  const evalSafeMath = (expr) => {
    const cleaned = expr.replace(/,/g, ".").replace(/×/g, "*").replace(/÷/g, "/").replace(/\s+/g, "");
    if (!/^[\d.+\-*/()%^]+$/.test(cleaned) || !/[+\-*/%^]/.test(cleaned)) return null;
    const tokens = cleaned.match(/\d*\.?\d+|[+\-*/()%^]/g);
    if (!tokens) return null;
    let pos = 0;

    const parseExpr = () => {
      let left = parseTerm();
      while (tokens[pos] === "+" || tokens[pos] === "-") {
        const op = tokens[pos++];
        const right = parseTerm();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    };
    const parseTerm = () => {
      let left = parsePow();
      while (tokens[pos] === "*" || tokens[pos] === "/" || tokens[pos] === "%") {
        const op = tokens[pos++];
        const right = parsePow();
        if (op === "*") left *= right;
        else if (op === "/") left = right === 0 ? NaN : left / right;
        else left %= right;
      }
      return left;
    };
    const parsePow = () => {
      let left = parseUnary();
      if (tokens[pos] === "^") {
        pos++;
        left = Math.pow(left, parsePow());
      }
      return left;
    };
    const parseUnary = () => {
      if (tokens[pos] === "-") { pos++; return -parseUnary(); }
      if (tokens[pos] === "+") { pos++; return parseUnary(); }
      if (tokens[pos] === "(") {
        pos++;
        const val = parseExpr();
        if (tokens[pos] !== ")") return NaN;
        pos++;
        return val;
      }
      const num = parseFloat(tokens[pos++]);
      return Number.isFinite(num) ? num : NaN;
    };

    const result = parseExpr();
    if (pos !== tokens.length || !Number.isFinite(result)) return null;
    return Number(result.toFixed(6));
  };

  let spotlightItems = [];
  let spotlightSelected = 0;

  const hideSpotlight = () => {
    spotlightMenu.hidden = true;
    spotlightItems = [];
    spotlightSelected = 0;
  };

  const renderSpotlight = (rawQuery) => {
    const q = rawQuery.trim();
    if (!q) {
      hideSpotlight();
      return;
    }

    const items = [];
    const mathVal = evalSafeMath(q);
    if (mathVal !== null) {
      const formatted = mathVal.toLocaleString("id-ID", { maximumFractionDigits: 6 });
      items.push({
        kind: "math",
        title: `= ${formatted}`,
        tag: "Salin hasil",
        action: async () => {
          try { await navigator.clipboard.writeText(String(mathVal)); } catch {}
          showIslandToast("Hasil disalin", formatted, "", 2000);
          searchInput.value = "";
          hideSpotlight();
        }
      });
    }

    const qLow = q.toLowerCase().replace(/^>/, "");
    shortcuts.forEach((sc) => {
      if (sc.name.toLowerCase().includes(qLow) || sc.url.toLowerCase().includes(qLow)) {
        items.push({
          kind: "shortcut",
          title: sc.name,
          tag: sc.group || "Pintasan",
          action: () => {
            window.location.href = sc.url;
          }
        });
      }
    });

    const quickCmds = [
      { keys: ["timer", "pomodoro", "fokus"], title: "Mulai atau Jeda Timer Pomodoro", tag: "Perintah", run: () => { switchWidget("timer"); timerToggleBtn.click(); } },
      { keys: ["hujan", "rain", "suara"], title: "Toggle Suara Hujan Fokus", tag: "Suara", run: () => setAmbientMode(ambientMode === "rain" ? "off" : "rain") },
      { keys: ["brown", "noise"], title: "Toggle Brown Noise Fokus", tag: "Suara", run: () => setAmbientMode(ambientMode === "brown" ? "off" : "brown") },
      { keys: ["pet", "anime"], title: "Tampilkan atau Sembunyikan Pet", tag: "Pet", run: () => quickPetToggle.click() },
      { keys: ["sembunyi", "hide", "panel"], title: "Sembunyikan Panel Kiri", tag: "Tampilan", run: () => railToggleBtn.click() }
    ];

    quickCmds.forEach((cmd) => {
      if (cmd.keys.some((k) => k.includes(qLow) || qLow.includes(k))) {
        items.push({
          kind: "cmd",
          title: cmd.title,
          tag: cmd.tag,
          action: () => {
            cmd.run();
            searchInput.value = "";
            hideSpotlight();
          }
        });
      }
    });

    spotlightItems = items.slice(0, 5);
    spotlightSelected = 0;

    if (!spotlightItems.length) {
      hideSpotlight();
      return;
    }

    spotlightMenu.innerHTML = "";
    spotlightItems.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `spot-item${idx === 0 ? " is-selected" : ""}`;
      btn.innerHTML = `<span class="spot-main"><span class="${item.kind === "math" ? "spot-math" : "spot-title"}"></span></span><span class="spot-tag"></span>`;
      btn.querySelector(item.kind === "math" ? ".spot-math" : ".spot-title").textContent = item.title;
      btn.querySelector(".spot-tag").textContent = item.tag;
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        item.action();
      });
      spotlightMenu.appendChild(btn);
    });
    spotlightMenu.hidden = false;
  };

  searchInput.addEventListener("input", () => renderSpotlight(searchInput.value));
  searchInput.addEventListener("blur", () => setTimeout(hideSpotlight, 120));
  searchInput.addEventListener("keydown", (e) => {
    if (spotlightMenu.hidden || !spotlightItems.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      spotlightSelected = (spotlightSelected + 1) % spotlightItems.length;
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      spotlightSelected = (spotlightSelected - 1 + spotlightItems.length) % spotlightItems.length;
    } else if (e.key === "Enter" && (spotlightItems[spotlightSelected].kind === "math" || searchInput.value.startsWith(">"))) {
      e.preventDefault();
      spotlightItems[spotlightSelected].action();
      return;
    } else {
      return;
    }
    spotlightMenu.querySelectorAll(".spot-item").forEach((el, idx) => {
      el.classList.toggle("is-selected", idx === spotlightSelected);
    });
  });

  // Search & Keyboard Shortcuts (incl. Alt+1..9)
  engineBtn.addEventListener("click", () => {
    settings.engineIndex = (settings.engineIndex + 1) % ENGINES.length;
    saveJSON(STORAGE_KEYS.settings, settings);
    const engName = ENGINES[settings.engineIndex].name;
    if (window.IOSIcons && window.IOSIcons.getEngineSvg) {
      engineLabel.innerHTML = window.IOSIcons.getEngineSvg(engName);
    } else {
      engineLabel.textContent = engName;
    }
    engineBtn.title = `Mesin pencari: ${engName} (klik untuk ganti)`;
    searchInput.focus();
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = searchInput.value.trim();
    if (!q) return;
    if (spotlightItems.length && (spotlightItems[spotlightSelected].kind === "math" || q.startsWith(">"))) {
      spotlightItems[spotlightSelected].action();
      return;
    }
    if (/^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/.*)?$/i.test(q) && !q.includes(" ")) {
      window.location.href = normalizeUrl(q);
      return;
    }
    const eng = ENGINES[settings.engineIndex % ENGINES.length];
    window.location.href = eng.url + encodeURIComponent(q);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Alt") {
      document.documentElement.classList.add("alt-held");
    }
    if (e.altKey && e.key >= "1" && e.key <= "9") {
      const idx = Number(e.key) - 1;
      const visible = shortcuts.filter(
        (sc) => settings.activeGroup === "all" || (sc.group || "Kerja") === settings.activeGroup
      );
      if (visible[idx]) {
        e.preventDefault();
        window.location.href = visible[idx].url;
        return;
      }
    }
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      if (e.key === "Escape") {
        document.activeElement.blur();
        hideSpotlight();
        closeDrawer();
        closeModal();
      }
      return;
    }
    if (e.key === "/") {
      e.preventDefault();
      if (settings.railCollapsed) {
        settings.railCollapsed = false;
        saveJSON(STORAGE_KEYS.settings, settings);
        applyRailCollapse();
      }
      searchInput.focus();
    } else if (e.key === "h" || e.key === "H") {
      settings.railCollapsed = !settings.railCollapsed;
      saveJSON(STORAGE_KEYS.settings, settings);
      applyRailCollapse();
    } else if (e.key === "Escape") {
      if (lyricsExpanded) {
        setLyricsExpanded(false);
      }
      if (diOpen) {
        setDiOpen(false);
      }
      hideSpotlight();
      closeCtxMenu();
      closeDrawer();
      closeModal();
    }
  });

  document.addEventListener("keyup", (e) => {
    if (e.key === "Alt") {
      document.documentElement.classList.remove("alt-held");
    }
  });

  window.addEventListener("blur", () => {
    document.documentElement.classList.remove("alt-held");
  });

  // Settings Drawer
  const openDrawer = () => {
    renderPetConfigList();
    settingsDrawer.hidden = false;
    drawerBackdrop.hidden = false;
  };
  const closeDrawer = () => {
    settingsDrawer.hidden = true;
    drawerBackdrop.hidden = true;
  };

  settingsTrigger.addEventListener("click", openDrawer);
  closeDrawerBtn.addEventListener("click", closeDrawer);
  drawerBackdrop.addEventListener("click", closeDrawer);

  themePills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-theme-choice]");
    if (!btn) return;
    settings.theme = btn.dataset.themeChoice;
    saveJSON(STORAGE_KEYS.settings, settings);
    applySettingsUI();
  });

  wallpaperFile.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const kind = file.type.startsWith("video/") ? "video" : "image";
    wallpaperStatus.textContent = "Menyimpan media ke IndexedDB...";
    try {
      await saveLocalMedia(file, kind, file.name);
      settings.wallpaperUrl = "";
      settings.wallpaperKind = kind;
      saveJSON(STORAGE_KEYS.settings, settings);
      wallpaperUrlInput.value = "";
      await applyWallpaperMedia();
    } catch {
      wallpaperStatus.textContent = "Gagal menyimpan file ke browser.";
    }
  });

  applyUrlBtn.addEventListener("click", async () => {
    const url = wallpaperUrlInput.value.trim();
    if (!url) return;
    const isVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);
    await clearLocalMedia().catch(() => {});
    settings.wallpaperUrl = url;
    settings.wallpaperKind = isVideo ? "video" : "image";
    saveJSON(STORAGE_KEYS.settings, settings);
    await applyWallpaperMedia();
  });

  clearWallpaperBtn.addEventListener("click", async () => {
    await clearLocalMedia().catch(() => {});
    settings.wallpaperUrl = "";
    settings.wallpaperKind = "";
    wallpaperFile.value = "";
    wallpaperUrlInput.value = "";
    saveJSON(STORAGE_KEYS.settings, settings);
    await applyWallpaperMedia();
  });

  blurRange.addEventListener("input", () => {
    settings.wpBlur = Number(blurRange.value);
    saveJSON(STORAGE_KEYS.settings, settings);
    setVisualVars();
  });

  dimRange.addEventListener("input", () => {
    settings.wpDim = Number(dimRange.value);
    saveJSON(STORAGE_KEYS.settings, settings);
    setVisualVars();
  });

  saveCityBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) return;
    settings.city = city;
    saveJSON(STORAGE_KEYS.settings, settings);
    loadWeather(true);
  });

  userNameInput.addEventListener("input", () => {
    settings.userName = userNameInput.value;
    saveJSON(STORAGE_KEYS.settings, settings);
    updateClock();
  });

  toggleWeather.addEventListener("change", () => {
    settings.showWeather = toggleWeather.checked;
    saveJSON(STORAGE_KEYS.settings, settings);
    loadWeather();
  });

  toggle24h.addEventListener("change", () => {
    settings.hour24 = toggle24h.checked;
    saveJSON(STORAGE_KEYS.settings, settings);
    updateClock();
  });

  toggleSeconds.addEventListener("change", () => {
    settings.showSeconds = toggleSeconds.checked;
    saveJSON(STORAGE_KEYS.settings, settings);
    updateClock();
  });

  toggleRightPanel.addEventListener("change", () => {
    settings.showRightPanel = toggleRightPanel.checked;
    saveJSON(STORAGE_KEYS.settings, settings);
    applySettingsUI();
  });

  // Backup & Restore JSON
  exportBackupBtn.addEventListener("click", () => {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      settings,
      shortcuts,
      tasks,
      note: quickNote.value,
      pets: window.PetCompanion ? window.PetCompanion.getState() : null
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ios-startpage-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showIslandToast("Cadangan disimpan", "JSON", "", 2200);
  });

  importBackupFile.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed.settings && typeof parsed.settings === "object") {
        settings = { ...DEFAULT_SETTINGS, ...parsed.settings };
        saveJSON(STORAGE_KEYS.settings, settings);
      }
      if (Array.isArray(parsed.shortcuts)) {
        shortcuts = parsed.shortcuts;
        saveJSON(STORAGE_KEYS.shortcuts, shortcuts);
      }
      if (Array.isArray(parsed.tasks)) {
        tasks = parsed.tasks;
        saveJSON(STORAGE_KEYS.tasks, tasks);
      }
      if (typeof parsed.note === "string") {
        quickNote.value = parsed.note;
        localStorage.setItem(STORAGE_KEYS.note, parsed.note);
        updateNoteMeta();
      }
      if (parsed.pets && typeof parsed.pets === "object") {
        localStorage.setItem("ios_sp_pets_v2", JSON.stringify(parsed.pets));
      }
      applySettingsUI();
      await applyWallpaperMedia();
      renderShortcuts();
      renderTasks();
      loadWeather();
      showIslandToast("Cadangan dipulihkan", "OK", "", 2400);
    } catch {
      showIslandToast("File JSON tidak valid", "", "is-paused", 2600);
    } finally {
      importBackupFile.value = "";
    }
  });

  // Add / Edit Shortcut Modal
  const openShortcutModal = (editIndex = null) => {
    editingShortcutIndex = editIndex;
    if (editIndex !== null && shortcuts[editIndex]) {
      const sc = shortcuts[editIndex];
      modalTitle.textContent = "Edit Pintasan";
      scName.value = sc.name;
      scUrl.value = sc.url;
      scGroup.value = sc.group || "Kerja";
      scIconUrl.value = sc.iconUrl || "";
    } else {
      modalTitle.textContent = "Tambah Pintasan";
      scName.value = "";
      scUrl.value = "";
      scGroup.value = settings.activeGroup !== "all" ? settings.activeGroup : "Kerja";
      scIconUrl.value = "";
    }
    modalBackdrop.hidden = false;
    scName.focus();
  };

  const closeModal = () => {
    modalBackdrop.hidden = true;
    editingShortcutIndex = null;
  };

  addShortcutBtn.addEventListener("click", () => openShortcutModal(null));
  cancelModalBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  shortcutModal.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = scName.value.trim();
    const url = normalizeUrl(scUrl.value);
    const group = scGroup.value;
    const iconUrl = scIconUrl.value.trim();
    if (!name || !url) return;

    if (editingShortcutIndex !== null && shortcuts[editingShortcutIndex]) {
      shortcuts[editingShortcutIndex] = {
        ...shortcuts[editingShortcutIndex],
        name,
        url,
        group,
        iconUrl
      };
    } else {
      shortcuts.push({ name, url, group, iconUrl, color: pickColor(name) });
    }
    saveJSON(STORAGE_KEYS.shortcuts, shortcuts);
    renderShortcuts();
    closeModal();
  });

  // Boot
  applySettingsUI();
  applyWallpaperMedia();
  updateClock();
  renderShortcuts();
  renderTasks();
  renderEvents();
  renderStickies();
  renderDiShelf();
  renderTimer();
  syncIslandForTimer();
  loadWeather();
  pollWinMedia();
  setInterval(pollWinMedia, 2000);
  if (window.PetCompanion) {
    window.PetCompanion.init(petStage);
    renderPetConfigList();
  }
  setInterval(updateClock, 1000);
})();
