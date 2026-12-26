(function () {
  "use strict";

  const STORAGE_KEY = "lingozero_state_v1";

  const DAILY_TIPS = [
    "Hafalkan 20 kata di pagi hari, lalu baca ulang 5 menit sebelum tidur agar masuk ke ingatan jangka panjang.",
    "Jangan takut salah grammar saat mulai bicara. Biasakan dulu mulutmu mengucapkan bunyi bahasa Inggris.",
    "Gunakan tombol 'Pelan' jika pengucapan terasa cepat, lalu ulangi lagi dengan kecepatan normal.",
    "Setelah hafal 20 kata, klik '🎙️ Ucapkan Hari Ini' agar kata tersebut langsung terlatih di mulutmu.",
    "Konsisten 15 menit setiap hari jauh lebih efektif daripada belajar 3 jam tapi hanya seminggu sekali.",
    "Perhatikan kotak merah 'Kesalahan Umum' di tiap modul Grammar agar tidak terjebak terjemahan kaku."
  ];

  const RANKS = [
    { min: 0, label: "🌱 Pemula 0" },
    { min: 100, label: "📖 Penjelajah Kata" },
    { min: 300, label: "🧩 Perangkai Kalimat" },
    { min: 600, label: "🎙️ Berani Bicara" },
    { min: 1000, label: "🏆 Fasih & Konsisten" }
  ];

  function dateStrOffset(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function todayStr() {
    return dateStrOffset(0);
  }

  function defaultState() {
    return {
      xp: 0,
      streak: 1,
      lastActiveDate: todayStr(),
      daily: {
        date: todayStr(),
        vocabIds: [],
        grammarDone: false,
        speakCount: 0
      },
      history: {}, // { "YYYY-MM-DD": actionCount }
      wordStatus: {},
      completedDays: [],
      grammarMastered: [],
      grammarScores: {},
      speakTrained: 0,
      blitzHighScore: 0,
      settings: {
        darkMode: false,
        accent: "en-US",
        fullWidth: false,
        rate: 1
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = {
        ...base,
        ...parsed,
        history: { ...(parsed.history || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) },
        daily: { ...base.daily, ...(parsed.daily || {}) }
      };
      const today = todayStr();
      if (merged.daily.date !== today) {
        const prev = new Date(merged.lastActiveDate);
        const now = new Date(today);
        const diffDays = Math.round((now - prev) / 86400000);
        if (diffDays === 1) {
          merged.streak = (merged.streak || 0) + 1;
        } else if (diffDays > 1) {
          merged.streak = 1;
        }
        merged.lastActiveDate = today;
        merged.daily = {
          date: today,
          vocabIds: [],
          grammarDone: false,
          speakCount: 0
        };
      }
      return merged;
    } catch {
      return defaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn("Gagal menyimpan progres:", e);
    }
  }

  function recordActivity(points = 1) {
    const t = todayStr();
    state.history[t] = (state.history[t] || 0) + points;
  }

  let tipIndex = 0;

  let vocabState = {
    view: "learn",
    day: 1,
    mode: "cards", // 'cards' | 'list' | 'quiz' | 'blitz' | 'speak'
    hardMode: false,
    cardIndex: 0,
    revealed: false,
    bankFilter: "all",
    bankQuery: "",
    quiz: null,
    vsIdx: 0,
    blitz: {
      running: false,
      finished: false,
      timeLeft: 60,
      score: 0,
      combo: 0,
      timerId: null,
      q: null
    }
  };

  let grammarState = {
    activeLevel: 1,
    activeModuleId: null,
    tab: "material",
    quiz: null
  };

  let speakState = {
    mode: "shadowing",
    shadowCatIdx: 0,
    shadowItemIdx: 0,
    activeRoleplayId: null,
    rpTurnIdx: 0,
    rpHistory: [],
    freestyleIdx: 0
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2400);
  }

  function addXP(amount) {
    state.xp += amount;
    recordActivity(1);
    saveState();
    updateHeaderStats();
  }

  function updateHeaderStats() {
    $("#stat-streak").textContent = state.streak;
    $("#stat-xp").textContent = state.xp;
  }

  function getRankInfo(xp) {
    let current = RANKS[0];
    let next = RANKS[1] || null;
    for (let i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].min) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    return { current, next };
  }

  function getBadges() {
    const knownCount = Object.values(state.wordStatus).filter((v) => v === "known").length;
    return [
      { id: "first_20", icon: "🌱", name: "20 Kata Pertama", desc: "Hafal minimal 20 kata", unlocked: knownCount >= 20 },
      { id: "day_done", icon: "📅", name: "Penakluk Hari", desc: "Lulus 1 kuis harian Vocab", unlocked: state.completedDays.length >= 1 },
      { id: "vocab_100", icon: "📚", name: "Kolektor 100 Kata", desc: "Hafal 100 kosakata", unlocked: knownCount >= 100 },
      { id: "grammar_1", icon: "🧩", name: "Fondasi Kokoh", desc: "Kuasai 1 modul Grammar", unlocked: state.grammarMastered.length >= 1 },
      { id: "grammar_5", icon: "🎓", name: "Ahli Pola", desc: "Kuasai 5 modul Grammar", unlocked: state.grammarMastered.length >= 5 },
      { id: "speak_5", icon: "🎙️", name: "Berani Bersuara", desc: "Latih 5 kalimat speaking", unlocked: state.speakTrained >= 5 },
      { id: "blitz_10", icon: "⚡", name: "Kilat 60 Detik", desc: "Skor ≥ 10 di Tantangan 60s", unlocked: (state.blitzHighScore || 0) >= 10 },
      { id: "streak_3", icon: "🔥", name: "Konsisten 3 Hari", desc: "Pertahankan streak 3 hari", unlocked: state.streak >= 3 }
    ];
  }

  function speak(text, rateOverride) {
    if (!("speechSynthesis" in window)) {
      showToast("Browser ini belum mendukung pemutar suara.");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const accent = state.settings.accent || "en-US";
    utter.lang = accent;
    utter.rate = typeof rateOverride === "number" ? rateOverride : state.settings.rate || 1;
    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang === accent) ||
      voices.find((v) => v.lang && v.lang.startsWith("en"));
    if (match) utter.voice = match;
    window.speechSynthesis.speak(utter);
  }

  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRecognition = null;

  function startMicRecognition({ onResult, onError, onEnd }) {
    if (!SpeechRec) {
      onError("Mikrofon otomatis butuh Chrome/Edge di localhost atau HTTPS. Kamu tetap bisa berlatih dengan tombol '✅ Bisa'.");
      return;
    }
    if (activeRecognition) {
      try { activeRecognition.stop(); } catch {}
    }
    const rec = new SpeechRec();
    activeRecognition = rec;
    rec.lang = state.settings.accent || "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    rec.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || "";
      onResult(transcript);
    };
    rec.onerror = (e) => {
      let msg = "Suara kurang jelas. Coba ucapkan lagi.";
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        msg = "Izin mikrofon diblokir browser. Gunakan tombol '✅ Bisa' atau izinkan mic.";
      } else if (e.error === "no-speech") {
        msg = "Suara tidak terdengar. Pastikan mikrofon aktif.";
      }
      onError(msg);
    };
    rec.onend = () => {
      activeRecognition = null;
      onEnd();
    };
    try {
      rec.start();
    } catch {
      onError("Mikrofon tidak dapat dijalankan di mode ini.");
      onEnd();
    }
  }

  function normalizeText(str) {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function compareSpeech(target, spoken) {
    const tWords = normalizeText(target).split(" ").filter(Boolean);
    const sWords = normalizeText(spoken).split(" ").filter(Boolean);
    const sSet = new Set(sWords);
    let hits = 0;
    const diffs = tWords.map((w) => {
      const ok = sSet.has(w);
      if (ok) hits++;
      return { word: w, ok };
    });
    const score = tWords.length ? Math.round((hits / tWords.length) * 100) : 0;
    return { score, diffs };
  }

  function stopBlitzTimer() {
    if (vocabState.blitz.timerId) {
      clearInterval(vocabState.blitz.timerId);
      vocabState.blitz.timerId = null;
    }
  }

  function switchTab(tabName) {
    if (tabName !== "vocab") stopBlitzTimer();
    $$(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${tabName}`));
    $$(".nav-item").forEach((n) => n.classList.toggle("active", n.dataset.tab === tabName));
    $("#main-content").scrollTop = 0;
    if (tabName === "home") renderHome();
    if (tabName === "vocab") renderVocab();
    if (tabName === "grammar") renderGrammarOverview();
    if (tabName === "speak") renderSpeak();
  }

  // ================= HOME TAB =================
  function renderHome() {
    const vocabTodayCount = state.daily.vocabIds.length;
    const vocabTarget = 20;
    const grammarDone = state.daily.grammarDone ? 1 : 0;
    const speakDone = Math.min(state.daily.speakCount, 5);

    const pct = Math.min(
      100,
      Math.round(
        ((Math.min(vocabTodayCount, vocabTarget) / vocabTarget) * 50) +
        (grammarDone * 25) +
        ((speakDone / 5) * 25)
      )
    );

    const { current, next } = getRankInfo(state.xp);
    const badges = getBadges();
    const unlockedCount = badges.filter((b) => b.unlocked).length;

    $("#home-rank-label").textContent = current.label;
    $("#home-badge-count").textContent = `🏆 ${unlockedCount}/${badges.length}`;
    $("#home-rank-next").textContent = next
      ? `${Math.max(0, next.min - state.xp)} XP lagi ke ${next.label}`
      : "Pangkat tertinggi tercapai!";

    $("#daily-overall-pct").textContent = `${pct}%`;
    $("#daily-overall-bar").style.width = `${pct}%`;

    $("#daily-checklist").innerHTML = `
      <div class="mission-tile">
        <span class="m-val">${vocabTodayCount >= 20 ? "✅ " : ""}${Math.min(vocabTodayCount, 20)}/20</span>
        <span class="m-lbl">Vocab</span>
      </div>
      <div class="mission-tile">
        <span class="m-val">${grammarDone ? "✅ " : ""}${grammarDone}/1</span>
        <span class="m-lbl">Grammar</span>
      </div>
      <div class="mission-tile">
        <span class="m-val">${speakDone >= 5 ? "✅ " : ""}${speakDone}/5</span>
        <span class="m-lbl">Speaking</span>
      </div>
    `;

    render7DayActivity();

    const totalKnown = Object.values(state.wordStatus).filter((v) => v === "known").length;
    const totalWords = window.VOCAB_DAYS.reduce((acc, d) => acc + d.words.length, 0);
    $("#home-vocab-stat").textContent = `${totalKnown} / ${totalWords}`;

    const totalModules = window.GRAMMAR_LEVELS.reduce((acc, l) => acc + l.modules.length, 0);
    $("#home-grammar-stat").textContent = `${state.grammarMastered.length} / ${totalModules}`;
    $("#home-speak-stat").textContent = `${state.speakTrained} dilatih`;

    $("#daily-tip-text").textContent = DAILY_TIPS[tipIndex % DAILY_TIPS.length];
  }

  function render7DayActivity() {
    const dayLetters = ["M", "S", "S", "R", "K", "J", "S"]; // Min..Sab
    let weekActions = 0;
    const cells = [];

    for (let offset = -6; offset <= 0; offset++) {
      const ds = dateStrOffset(offset);
      const count = state.history[ds] || 0;
      weekActions += count;
      const dObj = new Date(ds + "T00:00:00");
      const letter = dayLetters[dObj.getDay()];
      const isToday = offset === 0;
      cells.push(`
        <div class="act-day">
          <div class="act-dot ${count > 0 ? "done" : ""} ${isToday ? "today" : ""}">${count > 0 ? "✓" : ""}</div>
          <span class="act-lbl">${isToday ? "Hr Ini" : letter}</span>
        </div>
      `);
    }

    $("#activity-7days").innerHTML = cells.join("");
    $("#activity-week-total").textContent = `${weekActions} aktivitas minggu ini`;
  }

  function openBadgesModal() {
    const { current, next } = getRankInfo(state.xp);
    const badges = getBadges();
    const unlockedCount = badges.filter((b) => b.unlocked).length;

    $("#badges-modal-body").innerHTML = `
      <div class="lesson-block" style="background: var(--bg-subtle); border: none;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <strong>${current.label}</strong>
          <span class="badge-soft">${state.xp} XP</span>
        </div>
        <p class="muted-sm" style="margin-top:4px;">
          ${next ? `Butuh ${Math.max(0, next.min - state.xp)} XP lagi untuk naik ke ${next.label}.` : "Kamu sudah mencapai pangkat tertinggi!"}
        </p>
      </div>
      <div style="font-size:13px; font-weight:700;">Lencana Terbuka (${unlockedCount}/${badges.length})</div>
      <div class="badges-grid">
        ${badges
          .map(
            (b) => `
          <div class="badge-card ${b.unlocked ? "unlocked" : ""}">
            <div class="b-ico">${b.icon}</div>
            <div class="b-name">${b.name}</div>
            <div class="b-desc">${b.desc}</div>
          </div>
        `
          )
          .join("")}
      </div>
    `;
    $("#badges-modal").classList.remove("hidden");
  }

  // ================= VOCAB TAB =================
  function getDayObj(dayNum) {
    return window.VOCAB_DAYS.find((d) => d.day === dayNum) || window.VOCAB_DAYS[0];
  }

  function getHardWords() {
    return window.VOCAB_DAYS.flatMap((d) => d.words).filter(
      (w) => state.wordStatus[w.id] === "hard"
    );
  }

  function renderVocab() {
    const isLearn = vocabState.view === "learn";
    $("#vocab-learn-view").classList.toggle("hidden", !isLearn);
    $("#vocab-bank-view").classList.toggle("hidden", isLearn);
    $$("[data-vocab-view]").forEach((b) =>
      b.classList.toggle("active", b.dataset.vocabView === vocabState.view)
    );

    if (isLearn) {
      renderDayScroller();
      renderVocabDaySummary();
      renderVocabSubpanel();
    } else {
      stopBlitzTimer();
      renderVocabBank();
    }
  }

  function renderDayScroller() {
    const scroller = $("#vocab-day-scroller");
    scroller.innerHTML = window.VOCAB_DAYS.map((d) => {
      const knownInDay = d.words.filter((w) => state.wordStatus[w.id] === "known").length;
      const isDone = state.completedDays.includes(d.day) || knownInDay === d.words.length;
      const active = vocabState.day === d.day ? "active" : "";
      const completed = isDone ? "completed" : "";
      return `
        <button class="day-chip ${active} ${completed}" data-day="${d.day}">
          <span class="d-num">Hari ${d.day}</span>
          <span class="d-stat">${knownInDay}/20 ${isDone ? "✓" : ""}</span>
        </button>
      `;
    }).join("");

    scroller.querySelectorAll(".day-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopBlitzTimer();
        vocabState.day = Number(btn.dataset.day);
        vocabState.hardMode = false;
        vocabState.cardIndex = 0;
        vocabState.vsIdx = 0;
        vocabState.revealed = false;
        vocabState.quiz = null;
        renderVocab();
      });
    });
  }

  function renderVocabDaySummary() {
    const dayObj = getDayObj(vocabState.day);
    const knownCount = dayObj.words.filter((w) => state.wordStatus[w.id] === "known").length;
    $("#vocab-day-badge").textContent = `Hari ${dayObj.day}`;
    $("#vocab-day-title").textContent = dayObj.title;
    $("#vocab-day-memorized").textContent = `${knownCount}/20`;
    $("#vocab-day-bar").style.width = `${Math.round((knownCount / dayObj.words.length) * 100)}%`;

    $("#hard-count-badge").textContent = getHardWords().length;

    $$("[data-vocab-mode]").forEach((b) =>
      b.classList.toggle("active", b.dataset.vocabMode === vocabState.mode)
    );
  }

  function renderVocabSubpanel() {
    $("#vocab-mode-cards").classList.toggle("hidden", vocabState.mode !== "cards");
    $("#vocab-mode-list").classList.toggle("hidden", vocabState.mode !== "list");
    $("#vocab-mode-quiz").classList.toggle("hidden", vocabState.mode !== "quiz");
    $("#vocab-mode-blitz").classList.toggle("hidden", vocabState.mode !== "blitz");
    $("#vocab-mode-speak").classList.toggle("hidden", vocabState.mode !== "speak");

    if (vocabState.mode !== "blitz") stopBlitzTimer();

    if (vocabState.mode === "cards") renderFlashcard();
    if (vocabState.mode === "list") renderDayWordList();
    if (vocabState.mode === "quiz") {
      if (!vocabState.quiz) initVocabQuiz();
      renderVocabQuiz();
    }
    if (vocabState.mode === "blitz") renderBlitz();
    if (vocabState.mode === "speak") renderVocabSpeakBridge();
  }

  function getActiveCardDeck() {
    if (vocabState.hardMode) {
      const hard = getHardWords();
      if (hard.length > 0) return hard;
      vocabState.hardMode = false;
    }
    return getDayObj(vocabState.day).words;
  }

  function renderFlashcard() {
    const deck = getActiveCardDeck();
    if (vocabState.cardIndex >= deck.length) vocabState.cardIndex = 0;
    const word = deck[vocabState.cardIndex];
    const st = state.wordStatus[word.id];

    $("#hard-mode-banner").classList.toggle("hidden", !vocabState.hardMode);
    $("#fc-counter").textContent = `${vocabState.cardIndex + 1} / ${deck.length}`;
    $("#fc-pos").textContent = word.pos;
    $("#fc-word").textContent = word.en;
    $("#fc-ipa").textContent = word.ipa;
    $("#fc-indo-read").textContent = word.read;
    $("#fc-meaning").textContent = word.idMeaning;
    $("#fc-ex-en").textContent = `"${word.exEn}"`;
    $("#fc-ex-id").textContent = `"${word.exId}"`;

    const badge = $("#fc-status-badge");
    badge.className = "fav-btn";
    if (st === "known") {
      badge.textContent = "✅ Hafal";
      badge.classList.add("known");
    } else if (st === "hard") {
      badge.textContent = "🔄 Ulang";
      badge.classList.add("hard");
    } else {
      badge.textContent = "Baru";
    }

    $("#fc-reveal-btn").classList.toggle("hidden", vocabState.revealed);
    $("#fc-answer-box").classList.toggle("hidden", !vocabState.revealed);
  }

  function markWord(wordId, status) {
    const prev = state.wordStatus[wordId];
    state.wordStatus[wordId] = status;
    if (status === "known") {
      if (!state.daily.vocabIds.includes(wordId)) {
        state.daily.vocabIds.push(wordId);
      }
      if (prev !== "known") addXP(5);
      else recordActivity(1);
    } else {
      recordActivity(1);
    }
    saveState();
  }

  function renderDayWordList() {
    const dayObj = getDayObj(vocabState.day);
    const container = $("#vocab-day-list");
    container.innerHTML = dayObj.words
      .map((w, idx) => {
        const isKnown = state.wordStatus[w.id] === "known";
        return `
          <div class="word-row">
            <div class="word-row-left">
              <div class="word-row-en">
                <span>${idx + 1}. ${w.en}</span>
                <span class="word-row-phon">(${w.read})</span>
              </div>
              <div class="word-row-id">${w.idMeaning}</div>
            </div>
            <div class="word-row-actions">
              <button class="mini-audio-btn" data-say="${encodeURIComponent(w.en)}" title="Dengar">🔊</button>
              <button class="status-toggle-btn ${isKnown ? "known" : ""}" data-toggle-word="${w.id}">
                ${isKnown ? "✅ Hafal" : "Tandai"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    container.querySelectorAll("[data-say]").forEach((b) => {
      b.addEventListener("click", () => speak(decodeURIComponent(b.dataset.say)));
    });
    container.querySelectorAll("[data-toggle-word]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.toggleWord;
        const next = state.wordStatus[id] === "known" ? "hard" : "known";
        markWord(id, next);
        renderVocabDaySummary();
        renderDayWordList();
        renderDayScroller();
      });
    });
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function initVocabQuiz() {
    const dayObj = getDayObj(vocabState.day);
    const pool = dayObj.words;
    const selected = shuffle(pool).slice(0, 10);
    const questions = selected.map((w, idx) => {
      const distractors = shuffle(pool.filter((x) => x.id !== w.id)).slice(0, 3);
      const qType = idx % 3;
      if (qType === 1) {
        const opts = shuffle([w, ...distractors]);
        return {
          type: "id2en",
          word: w,
          prompt: `Apa bahasa Inggrisnya "${w.idMeaning}"?`,
          sub: `Cara baca: ${w.read}`,
          options: opts.map((o) => o.en),
          answer: opts.findIndex((o) => o.id === w.id)
        };
      }
      const opts = shuffle([w, ...distractors]);
      return {
        type: qType === 2 ? "listen" : "en2id",
        word: w,
        prompt: qType === 2 ? "Dengarkan audio lalu pilih artinya:" : `Apa arti kata "${w.en}"?`,
        sub: qType === 2 ? "Ketuk tombol speaker di bawah" : `${w.ipa} • ${w.read}`,
        options: opts.map((o) => o.idMeaning),
        answer: opts.findIndex((o) => o.id === w.id)
      };
    });

    vocabState.quiz = { questions, index: 0, score: 0, answered: null };
  }

  function renderVocabQuiz() {
    const qz = vocabState.quiz;
    const box = $("#vocab-quiz-container");
    if (qz.index >= qz.questions.length) {
      const pct = Math.round((qz.score / qz.questions.length) * 100);
      const passed = pct >= 70;
      if (passed && !state.completedDays.includes(vocabState.day)) {
        state.completedDays.push(vocabState.day);
        addXP(30);
        showToast(`Hari ${vocabState.day} selesai! (+30 XP)`);
      }
      box.innerHTML = `
        <div style="text-align:center; padding: 10px 0;">
          <div style="font-size:44px; margin-bottom:6px;">${passed ? "🏆" : "💪"}</div>
          <h3>Skor Kamu: ${qz.score} / ${qz.questions.length} (${pct}%)</h3>
          <p class="muted" style="margin:8px 0 18px;">
            ${passed ? "Mantap! Sekarang coba ucapkan kata-kata hari ini agar menempel." : "Minimal 70% untuk menuntaskan hari ini. Ayo coba lagi!"}
          </p>
          <div style="display:grid; gap:8px;">
            <button id="vq-to-speak" class="btn-solid emerald">🎙️ Latih Ucapkan Kata Hari Ini</button>
            <div style="display:flex; gap:10px;">
              <button id="vq-retry" class="btn-outline" style="flex:1;">🔄 Ulangi</button>
              ${vocabState.day < window.VOCAB_DAYS.length ? `<button id="vq-next-day" class="btn-solid indigo" style="flex:1;">Hari ${vocabState.day + 1} ›</button>` : ""}
            </div>
          </div>
        </div>
      `;
      $("#vq-to-speak").addEventListener("click", () => {
        vocabState.mode = "speak";
        vocabState.vsIdx = 0;
        renderVocab();
      });
      $("#vq-retry").addEventListener("click", () => {
        initVocabQuiz();
        renderVocabQuiz();
      });
      const nextBtn = $("#vq-next-day");
      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          vocabState.day += 1;
          vocabState.cardIndex = 0;
          vocabState.revealed = false;
          vocabState.quiz = null;
          vocabState.mode = "cards";
          renderVocab();
        });
      }
      renderDayScroller();
      return;
    }

    const q = qz.questions[qz.index];
    box.innerHTML = `
      <div class="quiz-top">
        <span>Soal ${qz.index + 1} / ${qz.questions.length}</span>
        <span>Benar: ${qz.score}</span>
      </div>
      <div class="quiz-question">${q.prompt}</div>
      <div class="quiz-sub">${q.sub}</div>
      ${q.type === "listen" ? `<button id="vq-play-audio" class="audio-btn primary" style="margin-bottom:14px;">🔊 Putar Suara Kata</button>` : ""}
      <div class="quiz-options">
        ${q.options
          .map((opt, idx) => {
            let cls = "quiz-opt";
            if (qz.answered !== null) {
              if (idx === q.answer) cls += " correct";
              else if (idx === qz.answered) cls += " wrong";
            }
            return `<button class="${cls}" data-opt="${idx}" ${qz.answered !== null ? "disabled" : ""}>${opt}</button>`;
          })
          .join("")}
      </div>
      ${
        qz.answered !== null
          ? `<div class="quiz-feedback ${qz.answered === q.answer ? "ok" : "err"}">
              ${qz.answered === q.answer ? "✅ Benar!" : `❌ Kurang tepat.`}
              <strong>${q.word.en}</strong> = ${q.word.idMeaning}
            </div>
            <button id="vq-next" class="btn-solid indigo" style="width:100%;">
              ${qz.index + 1 === qz.questions.length ? "Lihat Hasil Kuis" : "Soal Berikutnya ›"}
            </button>`
          : ""
      }
    `;

    const playBtn = $("#vq-play-audio");
    if (playBtn) {
      playBtn.addEventListener("click", () => speak(q.word.en));
      if (qz.answered === null) speak(q.word.en);
    }

    box.querySelectorAll("[data-opt]").forEach((b) => {
      b.addEventListener("click", () => {
        const chosen = Number(b.dataset.opt);
        qz.answered = chosen;
        if (chosen === q.answer) {
          qz.score++;
          markWord(q.word.id, "known");
        } else {
          markWord(q.word.id, "hard");
        }
        renderVocabDaySummary();
        renderVocabQuiz();
      });
    });

    const nextQ = $("#vq-next");
    if (nextQ) {
      nextQ.addEventListener("click", () => {
        qz.index++;
        qz.answered = null;
        renderVocabQuiz();
      });
    }
  }

  // ================= 60-SECOND BLITZ CHALLENGE =================
  function generateBlitzQuestion() {
    const unlockedDays = window.VOCAB_DAYS.filter((d) => d.day <= Math.max(1, vocabState.day));
    const pool = unlockedDays.flatMap((d) => d.words);
    const w = pool[Math.floor(Math.random() * pool.length)];
    const distractors = shuffle(pool.filter((x) => x.id !== w.id)).slice(0, 3);
    const en2id = Math.random() > 0.4;
    const opts = shuffle([w, ...distractors]);
    return {
      prompt: en2id ? w.en : w.idMeaning,
      sub: en2id ? `dibaca: ${w.read}` : "Pilih padanan bahasa Inggrisnya",
      options: opts.map((o) => (en2id ? o.idMeaning : o.en)),
      answer: opts.findIndex((o) => o.id === w.id)
    };
  }

  function startBlitz() {
    stopBlitzTimer();
    vocabState.blitz = {
      running: true,
      finished: false,
      timeLeft: 60,
      score: 0,
      combo: 0,
      timerId: null,
      q: generateBlitzQuestion()
    };
    vocabState.blitz.timerId = setInterval(() => {
      vocabState.blitz.timeLeft--;
      const timerEl = $("#blitz-timer-text");
      if (timerEl) timerEl.textContent = `⏱️ ${vocabState.blitz.timeLeft}s`;
      if (vocabState.blitz.timeLeft <= 0) {
        stopBlitzTimer();
        vocabState.blitz.running = false;
        vocabState.blitz.finished = true;
        const sc = vocabState.blitz.score;
        if (sc > (state.blitzHighScore || 0)) {
          state.blitzHighScore = sc;
        }
        if (sc > 0) addXP(Math.max(10, sc * 2));
        else saveState();
        renderBlitz();
      }
    }, 1000);
    renderBlitz();
  }

  function renderBlitz() {
    const box = $("#vocab-blitz-container");
    const bl = vocabState.blitz;

    if (!bl.running && !bl.finished) {
      box.innerHTML = `
        <div style="text-align:center; padding: 10px 0;">
          <div style="font-size:44px; margin-bottom:8px;">⚡</div>
          <h3>Tantangan 60 Detik</h3>
          <p class="muted" style="margin:8px 0 14px;">
            Jawab sebanyak mungkin kosakata dari Hari 1–${vocabState.day} sebelum waktu habis!
          </p>
          <div style="margin-bottom:16px;">
            <span class="badge-soft">🏆 Rekor Terbaikmu: ${state.blitzHighScore || 0} poin</span>
          </div>
          <button id="blitz-start-btn" class="btn-solid indigo" style="width:100%;">Mulai Sekarang</button>
        </div>
      `;
      $("#blitz-start-btn").addEventListener("click", startBlitz);
      return;
    }

    if (bl.finished) {
      const isNewRecord = bl.score > 0 && bl.score >= (state.blitzHighScore || 0);
      const earned = bl.score > 0 ? Math.max(10, bl.score * 2) : 0;
      box.innerHTML = `
        <div style="text-align:center; padding: 10px 0;">
          <div style="font-size:44px; margin-bottom:6px;">${isNewRecord ? "🏆" : "⚡"}</div>
          <h3>Waktu Habis! Skor: ${bl.score}</h3>
          <p class="muted" style="margin:8px 0 16px;">
            ${isNewRecord ? "Rekor Baru! " : ""}Rekor tertinggi: ${state.blitzHighScore || 0} poin${earned ? ` • +${earned} XP` : ""}.
          </p>
          <button id="blitz-retry-btn" class="btn-solid indigo" style="width:100%;">🔄 Main Lagi (60 Detik)</button>
        </div>
      `;
      $("#blitz-retry-btn").addEventListener("click", startBlitz);
      return;
    }

    const q = bl.q;
    box.innerHTML = `
      <div class="quiz-top">
        <span class="blitz-timer" id="blitz-timer-text">⏱️ ${bl.timeLeft}s</span>
        <span>Skor: <strong>${bl.score}</strong> ${bl.combo >= 2 ? `🔥x${bl.combo}` : ""}</span>
      </div>
      <div class="quiz-question">${q.prompt}</div>
      <div class="quiz-sub">${q.sub}</div>
      <div class="quiz-options">
        ${q.options
          .map((opt, idx) => `<button class="quiz-opt" data-bopt="${idx}">${opt}</button>`)
          .join("")}
      </div>
    `;

    box.querySelectorAll("[data-bopt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.bopt);
        if (idx === q.answer) {
          bl.score++;
          bl.combo++;
          btn.classList.add("correct");
        } else {
          bl.combo = 0;
          btn.classList.add("wrong");
        }
        setTimeout(() => {
          if (bl.running) {
            bl.q = generateBlitzQuestion();
            renderBlitz();
          }
        }, 160);
      });
    });
  }

  // ================= VOCAB -> SPEAK BRIDGE =================
  function renderVocabSpeakBridge() {
    const dayObj = getDayObj(vocabState.day);
    const len = dayObj.words.length;
    if (vocabState.vsIdx >= len) vocabState.vsIdx = 0;
    const w = dayObj.words[vocabState.vsIdx];

    $("#vs-day-label").textContent = `Hari ${dayObj.day}`;
    $("#vs-word-badge").textContent = w.en;
    $("#vs-counter").textContent = `${vocabState.vsIdx + 1} / ${len}`;
    $("#vs-sentence").textContent = w.exEn;
    $("#vs-read").textContent = `kata "${w.en}" dibaca: ${w.read}`;
    $("#vs-id").textContent = w.exId;
    $("#vs-result-box").classList.add("hidden");
    $("#vs-mic-hint").textContent = SpeechRec
      ? "Ucapkan contoh kalimat di atas dengan lantang"
      : "Tanpa mic otomatis? Dengarkan lalu ketuk '✅ Bisa'";
  }

  function renderVocabBank() {
    const allWords = window.VOCAB_DAYS.flatMap((d) =>
      d.words.map((w) => ({ ...w, day: d.day }))
    );
    const q = vocabState.bankQuery.trim().toLowerCase();
    const filtered = allWords.filter((w) => {
      const st = state.wordStatus[w.id];
      if (vocabState.bankFilter === "known" && st !== "known") return false;
      if (vocabState.bankFilter === "hard" && st !== "hard") return false;
      if (q && !w.en.toLowerCase().includes(q) && !w.idMeaning.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    $$("[data-bank-filter]").forEach((b) =>
      b.classList.toggle("active", b.dataset.bankFilter === vocabState.bankFilter)
    );

    const listEl = $("#vocab-bank-list");
    if (!filtered.length) {
      listEl.innerHTML = `<div class="lesson-block"><p class="muted">Tidak ada kata yang cocok.</p></div>`;
      return;
    }

    listEl.innerHTML = filtered
      .slice(0, 100)
      .map((w) => {
        const isKnown = state.wordStatus[w.id] === "known";
        return `
          <div class="word-row">
            <div class="word-row-left">
              <div class="word-row-en">
                <span>${w.en}</span>
                <span class="word-row-phon">• Hari ${w.day}</span>
              </div>
              <div class="word-row-id">${w.idMeaning}</div>
            </div>
            <div class="word-row-actions">
              <button class="mini-audio-btn" data-say="${encodeURIComponent(w.en)}">🔊</button>
              <button class="status-toggle-btn ${isKnown ? "known" : ""}" data-toggle-word="${w.id}">
                ${isKnown ? "✅ Hafal" : "Belum"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    listEl.querySelectorAll("[data-say]").forEach((b) => {
      b.addEventListener("click", () => speak(decodeURIComponent(b.dataset.say)));
    });
    listEl.querySelectorAll("[data-toggle-word]").forEach((b) => {
      b.addEventListener("click", () => {
        const id = b.dataset.toggleWord;
        const next = state.wordStatus[id] === "known" ? "hard" : "known";
        markWord(id, next);
        renderVocabBank();
      });
    });
  }

  // ================= GRAMMAR TAB =================
  function findGrammarModule(modId) {
    for (const lvl of window.GRAMMAR_LEVELS) {
      const m = lvl.modules.find((x) => x.id === modId);
      if (m) return { level: lvl, module: m };
    }
    return null;
  }

  function renderGrammarOverview() {
    const showDetail = Boolean(grammarState.activeModuleId);
    $("#grammar-overview").classList.toggle("hidden", showDetail);
    $("#grammar-detail").classList.toggle("hidden", !showDetail);

    if (showDetail) {
      renderGrammarDetail();
      return;
    }

    const total = window.GRAMMAR_LEVELS.reduce((a, l) => a + l.modules.length, 0);
    const mastered = state.grammarMastered.length;
    $("#grammar-mastered-count").textContent = `${mastered} / ${total} Modul Dikuasai`;
    $("#grammar-overall-bar").style.width = `${Math.round((mastered / total) * 100)}%`;

    const levelTabs = $("#grammar-level-tabs");
    levelTabs.innerHTML = window.GRAMMAR_LEVELS.map(
      (lvl) =>
        `<button class="seg-btn ${grammarState.activeLevel === lvl.level ? "active" : ""}" data-glvl="${lvl.level}">Lv ${lvl.level}</button>`
    ).join("");

    levelTabs.querySelectorAll("[data-glvl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        grammarState.activeLevel = Number(btn.dataset.glvl);
        renderGrammarOverview();
      });
    });

    const activeLvl =
      window.GRAMMAR_LEVELS.find((l) => l.level === grammarState.activeLevel) ||
      window.GRAMMAR_LEVELS[0];

    const container = $("#grammar-levels-container");
    container.innerHTML = `
      <div class="grammar-level-header">
        <h3>${activeLvl.name}</h3>
        <p class="muted-sm">${activeLvl.desc}</p>
      </div>
      <div class="grammar-card-list">
        ${activeLvl.modules
          .map((m) => {
            const isMastered = state.grammarMastered.includes(m.id);
            const best = state.grammarScores[m.id];
            return `
              <button class="grammar-item-card ${isMastered ? "mastered" : ""}" data-mod="${m.id}">
                <div class="grammar-item-num">${isMastered ? "✓" : m.num}</div>
                <div class="grammar-item-body">
                  <h4>${m.title}</h4>
                  <p>${m.subtitle}${typeof best === "number" ? ` • Terbaik: ${best}%` : ""}</p>
                </div>
                <span class="chevron">›</span>
              </button>
            `;
          })
          .join("")}
      </div>
    `;

    container.querySelectorAll("[data-mod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        grammarState.activeModuleId = btn.dataset.mod;
        grammarState.tab = "material";
        grammarState.quiz = null;
        renderGrammarOverview();
        $("#main-content").scrollTop = 0;
      });
    });
  }

  function renderGrammarDetail() {
    const found = findGrammarModule(grammarState.activeModuleId);
    if (!found) {
      grammarState.activeModuleId = null;
      renderGrammarOverview();
      return;
    }
    const { level, module: m } = found;
    $("#gl-level-badge").textContent = `Level ${level.level} • Modul ${m.num}`;
    $("#gl-title").textContent = m.title;
    $("#gl-subtitle").textContent = m.subtitle;

    $$("[data-gl-tab]").forEach((b) =>
      b.classList.toggle("active", b.dataset.glTab === grammarState.tab)
    );

    const isMaterial = grammarState.tab === "material";
    $("#gl-material-pane").classList.toggle("hidden", !isMaterial);
    $("#gl-practice-pane").classList.toggle("hidden", isMaterial);

    if (isMaterial) {
      $("#gl-material-pane").innerHTML = `
        <div class="lesson-block">
          <h4>💡 Konsep Inti</h4>
          <p>${m.summary}</p>
        </div>
        <div class="lesson-block">
          <h4>📐 Rumus Praktis</h4>
          ${m.formulas.map((f) => `<div class="formula-box">${f}</div>`).join("")}
        </div>
        <div class="lesson-block">
          <h4>📌 Poin Penting</h4>
          <ul>${m.points.map((pt) => `<li>${pt}</li>`).join("")}</ul>
        </div>
        <div class="lesson-block">
          <h4>⚠️ Kesalahan Umum</h4>
          <div class="mistake-box">${m.mistake}</div>
        </div>
        <div class="lesson-block">
          <h4>🔊 Contoh Kalimat</h4>
          ${m.examples
            .map(
              (ex) => `
            <div class="example-row">
              <div>
                <strong>${ex.en}</strong>
                <span>${ex.id}</span>
              </div>
              <button class="mini-audio-btn" data-say="${encodeURIComponent(ex.en)}">🔊</button>
            </div>
          `
            )
            .join("")}
        </div>
        <button id="gl-go-practice" class="btn-solid indigo" style="width:100%;">
          🎯 Latihan Soal (${m.quiz.length} Soal) ›
        </button>
      `;

      $("#gl-material-pane")
        .querySelectorAll("[data-say]")
        .forEach((b) => b.addEventListener("click", () => speak(decodeURIComponent(b.dataset.say))));

      $("#gl-go-practice").addEventListener("click", () => {
        grammarState.tab = "practice";
        initGrammarQuiz(m);
        renderGrammarDetail();
        $("#main-content").scrollTop = 0;
      });
    } else {
      if (!grammarState.quiz) initGrammarQuiz(m);
      renderGrammarPractice(m);
    }
  }

  function initGrammarQuiz(m) {
    grammarState.quiz = {
      index: 0,
      score: 0,
      answered: false,
      isCorrect: false,
      chosenMcq: null,
      builderPlaced: [],
      shuffledTokens: null
    };
    prepareCurrentGrammarQuestion(m);
  }

  function prepareCurrentGrammarQuestion(m) {
    const qz = grammarState.quiz;
    const q = m.quiz[qz.index];
    if (q && q.type === "builder") {
      qz.shuffledTokens = shuffle(q.tokens.map((t, i) => ({ text: t, id: i })));
      qz.builderPlaced = [];
    }
  }

  function renderGrammarPractice(m) {
    const qz = grammarState.quiz;
    const pane = $("#gl-practice-pane");

    if (qz.index >= m.quiz.length) {
      const pct = Math.round((qz.score / m.quiz.length) * 100);
      const passed = pct >= 70;
      const prevBest = state.grammarScores[m.id] || 0;
      if (pct > prevBest) state.grammarScores[m.id] = pct;

      if (passed) {
        if (!state.grammarMastered.includes(m.id)) {
          state.grammarMastered.push(m.id);
          addXP(40);
          showToast(`Modul ${m.num} Dikuasai! (+40 XP)`);
        } else {
          recordActivity(1);
        }
        state.daily.grammarDone = true;
      }
      saveState();

      pane.innerHTML = `
        <div class="quiz-box" style="text-align:center;">
          <div style="font-size:44px; margin-bottom:6px;">${passed ? "🎓" : "📖"}</div>
          <h3>Hasil Latihan: ${qz.score} / ${m.quiz.length} (${pct}%)</h3>
          <p class="muted" style="margin:8px 0 18px;">
            ${
              passed
                ? "Luar biasa! Kamu sudah menguasai materi grammar ini."
                : "Skor minimal 70% untuk menandai modul ini dikuasai."
            }
          </p>
          <div style="display:flex; gap:10px;">
            <button id="gp-retry" class="btn-outline" style="flex:1;">🔄 Ulangi</button>
            <button id="gp-back-list" class="btn-solid indigo" style="flex:1;">Daftar Modul ›</button>
          </div>
        </div>
      `;
      $("#gp-retry").addEventListener("click", () => {
        initGrammarQuiz(m);
        renderGrammarPractice(m);
      });
      $("#gp-back-list").addEventListener("click", () => {
        grammarState.activeModuleId = null;
        renderGrammarOverview();
      });
      return;
    }

    const q = m.quiz[qz.index];

    if (q.type === "mcq") {
      pane.innerHTML = `
        <div class="quiz-box">
          <div class="quiz-top">
            <span>Soal ${qz.index + 1} / ${m.quiz.length}</span>
            <span>Skor: ${qz.score}</span>
          </div>
          <div class="quiz-question">${q.q}</div>
          <div class="quiz-options" style="margin-top:14px;">
            ${q.options
              .map((opt, idx) => {
                let cls = "quiz-opt";
                if (qz.answered) {
                  if (idx === q.answer) cls += " correct";
                  else if (idx === qz.chosenMcq) cls += " wrong";
                }
                return `<button class="${cls}" data-gopt="${idx}" ${qz.answered ? "disabled" : ""}>${opt}</button>`;
              })
              .join("")}
          </div>
          ${
            qz.answered
              ? `<div class="quiz-feedback ${qz.isCorrect ? "ok" : "err"}">
                  <strong>${qz.isCorrect ? "✅ Tepat!" : "❌ Kurang tepat."}</strong> ${q.exp}
                </div>
                <button id="gp-next" class="btn-solid indigo" style="width:100%;">
                  ${qz.index + 1 === m.quiz.length ? "Lihat Hasil" : "Soal Berikutnya ›"}
                </button>`
              : ""
          }
        </div>
      `;

      pane.querySelectorAll("[data-gopt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.gopt);
          qz.answered = true;
          qz.chosenMcq = idx;
          qz.isCorrect = idx === q.answer;
          if (qz.isCorrect) qz.score++;
          renderGrammarPractice(m);
        });
      });
    } else {
      const placedTokens = qz.builderPlaced.map((idx) => qz.shuffledTokens[idx]);
      const builtText = placedTokens.map((t) => t.text).join(" ");

      pane.innerHTML = `
        <div class="quiz-box">
          <div class="quiz-top">
            <span>Susun Kalimat • ${qz.index + 1} / ${m.quiz.length}</span>
            <span>Skor: ${qz.score}</span>
          </div>
          <div class="quiz-question">${q.q}</div>
          <p class="quiz-sub">Ketuk kata-kata di bawah secara berurutan:</p>

          <div class="builder-answer-area" id="builder-answer-area">
            ${
              placedTokens.length
                ? placedTokens
                    .map(
                      (t, pos) =>
                        `<button class="word-token placed" data-remove-pos="${pos}" ${qz.answered ? "disabled" : ""}>${t.text}</button>`
                    )
                    .join("")
                : `<span class="muted-sm" style="margin:auto;">Ketuk kata di bawah untuk menyusun...</span>`
            }
          </div>

          <div class="builder-bank">
            ${qz.shuffledTokens
              .map((t, idx) => {
                const used = qz.builderPlaced.includes(idx);
                return `<button class="word-token ${used ? "used" : ""}" data-pick-idx="${idx}" ${qz.answered || used ? "disabled" : ""}>${t.text}</button>`;
              })
              .join("")}
          </div>

          ${
            !qz.answered
              ? `<div style="display:flex; gap:10px;">
                  <button id="gb-reset" class="btn-outline" style="flex:1;">↺ Ulang</button>
                  <button id="gb-check" class="btn-solid indigo" style="flex:1.4;" ${placedTokens.length === 0 ? "disabled" : ""}>Periksa</button>
                </div>`
              : `<div class="quiz-feedback ${qz.isCorrect ? "ok" : "err"}">
                  <strong>${qz.isCorrect ? "✅ Benar!" : "❌ Belum tepat."}</strong>
                  Jawaban: <em>"${q.answer}"</em><br/>${q.exp}
                </div>
                <div style="display:flex; gap:10px;">
                  <button class="audio-btn" id="gb-listen">🔊 Dengar</button>
                  <button id="gp-next" class="btn-solid indigo" style="flex:1;">
                    ${qz.index + 1 === m.quiz.length ? "Lihat Hasil" : "Soal Berikutnya ›"}
                  </button>
                </div>`
          }
        </div>
      `;

      pane.querySelectorAll("[data-pick-idx]").forEach((b) => {
        b.addEventListener("click", () => {
          qz.builderPlaced.push(Number(b.dataset.pickIdx));
          renderGrammarPractice(m);
        });
      });

      pane.querySelectorAll("[data-remove-pos]").forEach((b) => {
        b.addEventListener("click", () => {
          qz.builderPlaced.splice(Number(b.dataset.removePos), 1);
          renderGrammarPractice(m);
        });
      });

      const resetBtn = $("#gb-reset");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          qz.builderPlaced = [];
          renderGrammarPractice(m);
        });
      }

      const checkBtn = $("#gb-check");
      if (checkBtn) {
        checkBtn.addEventListener("click", () => {
          qz.answered = true;
          qz.isCorrect = normalizeText(builtText) === normalizeText(q.answer);
          if (qz.isCorrect) qz.score++;
          renderGrammarPractice(m);
        });
      }

      const listenBtn = $("#gb-listen");
      if (listenBtn) listenBtn.addEventListener("click", () => speak(q.answer));
    }

    const nextBtn = $("#gp-next");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        qz.index++;
        qz.answered = false;
        qz.isCorrect = false;
        qz.chosenMcq = null;
        prepareCurrentGrammarQuestion(m);
        renderGrammarPractice(m);
      });
    }
  }

  // ================= SPEAK TAB =================
  function renderSpeak() {
    $$("[data-speak-mode]").forEach((b) =>
      b.classList.toggle("active", b.dataset.speakMode === speakState.mode)
    );

    $("#speak-shadowing").classList.toggle("hidden", speakState.mode !== "shadowing");
    $("#speak-roleplay").classList.toggle("hidden", speakState.mode !== "roleplay");
    $("#speak-freestyle").classList.toggle("hidden", speakState.mode !== "freestyle");
    $("#speak-pronounce").classList.toggle("hidden", speakState.mode !== "pronounce");

    if (speakState.mode === "shadowing") renderShadowing();
    if (speakState.mode === "roleplay") renderRoleplay();
    if (speakState.mode === "freestyle") renderFreestyle();
    if (speakState.mode === "pronounce") renderPronounce();
  }

  function recordSpeakTraining(xp = 5) {
    state.speakTrained++;
    state.daily.speakCount++;
    addXP(xp);
  }

  function renderShadowing() {
    const cats = window.SPEAKING_DATA.shadowingCategories;
    const pills = $("#shadow-category-pills");
    pills.innerHTML = cats
      .map(
        (c, i) =>
          `<button class="chip-btn ${i === speakState.shadowCatIdx ? "active" : ""}" data-shcat="${i}">${c.label}</button>`
      )
      .join("");

    pills.querySelectorAll("[data-shcat]").forEach((b) => {
      b.addEventListener("click", () => {
        speakState.shadowCatIdx = Number(b.dataset.shcat);
        speakState.shadowItemIdx = 0;
        $("#sh-result-box").classList.add("hidden");
        renderShadowing();
      });
    });

    const cat = cats[speakState.shadowCatIdx];
    const item = cat.items[speakState.shadowItemIdx];

    $("#sh-level").textContent = cat.level;
    $("#sh-counter").textContent = `${speakState.shadowItemIdx + 1} / ${cat.items.length}`;
    $("#sh-en").textContent = item.en;
    $("#sh-phonetic").textContent = item.read;
    $("#sh-id").textContent = item.id;
    $("#sh-mic-hint").textContent = SpeechRec
      ? "Ucapkan kalimat di atas dengan lantang"
      : "Browser tanpa mic otomatis? Latih suara lalu ketuk '✅ Bisa'";
  }

  function renderRoleplay() {
    const scenarios = window.SPEAKING_DATA.roleplays;
    const selector = $("#roleplay-selector");
    const stage = $("#roleplay-stage");

    if (!speakState.activeRoleplayId) {
      selector.classList.remove("hidden");
      stage.classList.add("hidden");
      selector.innerHTML = scenarios
        .map(
          (rp) => `
          <button class="rp-card" data-rp="${rp.id}">
            <div class="rp-emoji">${rp.emoji}</div>
            <div style="flex:1;">
              <h4>${rp.title}</h4>
              <p class="muted-sm">${rp.desc}</p>
            </div>
            <span class="chevron">›</span>
          </button>
        `
        )
        .join("");

      selector.querySelectorAll("[data-rp]").forEach((b) => {
        b.addEventListener("click", () => {
          const id = b.dataset.rp;
          const rp = scenarios.find((x) => x.id === id);
          speakState.activeRoleplayId = id;
          speakState.rpTurnIdx = 0;
          speakState.rpHistory = [{ role: "bot", en: rp.turns[0].botEn, id: rp.turns[0].botId }];
          renderRoleplay();
          speak(rp.turns[0].botEn);
        });
      });
      return;
    }

    selector.classList.add("hidden");
    stage.classList.remove("hidden");

    const rp = scenarios.find((x) => x.id === speakState.activeRoleplayId);
    $("#rp-title").textContent = `${rp.emoji} ${rp.title}`;
    $("#rp-desc").textContent = rp.desc;

    $("#rp-chat-thread").innerHTML = speakState.rpHistory
      .map(
        (msg) => `
        <div class="chat-bubble ${msg.role}">
          <div>${msg.en}</div>
          <div class="tr-id">${msg.id}</div>
        </div>
      `
      )
      .join("");

    const turnArea = $("#rp-user-turn");
    if (speakState.rpTurnIdx >= rp.turns.length) {
      turnArea.innerHTML = `
        <div style="text-align:center;">
          <div style="font-size:36px;">🎉</div>
          <h4>Dialog Selesai!</h4>
          <p class="muted-sm" style="margin:6px 0 14px;">Bagus sekali! Lidahmu makin terbiasa merespons dalam bahasa Inggris.</p>
          <button id="rp-restart" class="btn-solid indigo" style="width:100%;">↺ Ulangi Situasi Ini</button>
        </div>
      `;
      $("#rp-restart").addEventListener("click", () => {
        speakState.rpTurnIdx = 0;
        speakState.rpHistory = [{ role: "bot", en: rp.turns[0].botEn, id: rp.turns[0].botId }];
        renderRoleplay();
        speak(rp.turns[0].botEn);
      });
      return;
    }

    const turn = rp.turns[speakState.rpTurnIdx];
    turnArea.innerHTML = `
      <div class="muted-sm" style="margin-bottom:4px;">Giliran Kamu (${speakState.rpTurnIdx + 1}/${rp.turns.length}):</div>
      <div style="font-size:17px; font-weight:800; margin-bottom:2px;">"${turn.userPromptEn}"</div>
      <div class="sh-phonetic" style="margin-bottom:2px;">${turn.userHint}</div>
      <div class="muted-sm" style="margin-bottom:12px;">${turn.userPromptId}</div>
      <div style="display:flex; gap:8px; margin-bottom:12px;">
        <button id="rp-listen-bot" class="audio-btn" style="flex:1;">🔊 Partner</button>
        <button id="rp-listen-sample" class="audio-btn primary" style="flex:1;">🔊 Contoh</button>
      </div>
      <div class="mic-zone" style="margin-bottom:10px;">
        <button id="rp-mic-btn" class="mic-btn">
          <span>🎙️</span>
          <span id="rp-mic-label">Ucapkan Jawabanmu</span>
        </button>
        <p class="mic-hint" id="rp-mic-feedback">Ketuk mikrofon lalu ucapkan kalimat di atas</p>
      </div>
      <button id="rp-advance-manual" class="btn-outline emerald-text" style="width:100%;">
        ✅ Sudah Ucapkan — Lanjut ›
      </button>
    `;

    $("#rp-listen-bot").addEventListener("click", () => speak(turn.botEn));
    $("#rp-listen-sample").addEventListener("click", () => speak(turn.userPromptEn));

    const advanceTurn = () => {
      speakState.rpHistory.push({
        role: "user",
        en: turn.userPromptEn,
        id: turn.userPromptId
      });
      speakState.rpTurnIdx++;
      recordSpeakTraining(8);
      if (speakState.rpTurnIdx < rp.turns.length) {
        const nextTurn = rp.turns[speakState.rpTurnIdx];
        speakState.rpHistory.push({
          role: "bot",
          en: nextTurn.botEn,
          id: nextTurn.botId
        });
        renderRoleplay();
        speak(nextTurn.botEn);
      } else {
        addXP(20);
        showToast("Dialog selesai! +20 XP bonus");
        renderRoleplay();
      }
    };

    $("#rp-advance-manual").addEventListener("click", advanceTurn);

    $("#rp-mic-btn").addEventListener("click", () => {
      const btn = $("#rp-mic-btn");
      const lbl = $("#rp-mic-label");
      const fb = $("#rp-mic-feedback");
      btn.classList.add("recording");
      lbl.textContent = "Mendengarkan...";
      startMicRecognition({
        onResult: (transcript) => {
          const { score } = compareSpeech(turn.userPromptEn, transcript);
          fb.textContent = `Terdengar: "${transcript}" (${score}%)`;
          if (score >= 45) {
            showToast(`Bagus! (${score}%)`);
            setTimeout(advanceTurn, 700);
          } else {
            showToast("Coba ulangi atau ketuk Lanjut.");
          }
        },
        onError: (msg) => {
          fb.textContent = msg;
        },
        onEnd: () => {
          btn.classList.remove("recording");
          lbl.textContent = "Ucapkan Jawabanmu";
        }
      });
    });
  }

  function renderFreestyle() {
    const prompts = window.SPEAKING_DATA.freestylePrompts;
    const p = prompts[speakState.freestyleIdx % prompts.length];
    $("#fs-topic-title").textContent = p.title;
    $("#fs-topic-desc").textContent = p.desc;
    $("#fs-starters").innerHTML = p.starters.map((s) => `<li>${s}</li>`).join("");
  }

  function renderPronounce() {
    const guides = window.SPEAKING_DATA.pronunciationGuides;
    $("#pronounce-list").innerHTML = guides
      .map(
        (g) => `
        <div class="pronounce-card">
          <div class="pronounce-head">
            <strong>${g.sound}</strong>
            <span class="badge-soft">Tap kata</span>
          </div>
          <p class="muted-sm">${g.tip}</p>
          <div class="pronounce-examples">
            ${g.words
              .map(
                (item) =>
                  `<button class="audio-btn" data-say="${encodeURIComponent(item.w)}">🔊 ${item.w} <span class="muted-sm">(${item.read})</span></button>`
              )
              .join("")}
          </div>
        </div>
      `
      )
      .join("");

    $("#pronounce-list")
      .querySelectorAll("[data-say]")
      .forEach((b) => b.addEventListener("click", () => speak(decodeURIComponent(b.dataset.say), 0.85)));
  }

  // ================= EVENT BINDINGS =================
  function bindEvents() {
    $$(".nav-item").forEach((b) =>
      b.addEventListener("click", () => switchTab(b.dataset.tab))
    );
    $$("[data-nav]").forEach((b) =>
      b.addEventListener("click", () => switchTab(b.dataset.nav))
    );

    $("#btn-open-badges").addEventListener("click", openBadgesModal);
    $("#btn-open-badges-link").addEventListener("click", openBadgesModal);
    $("#close-badges").addEventListener("click", () => $("#badges-modal").classList.add("hidden"));
    $("#badges-modal").addEventListener("click", (e) => {
      if (e.target.id === "badges-modal") $("#badges-modal").classList.add("hidden");
    });

    $("#home-blitz-shortcut").addEventListener("click", () => {
      vocabState.view = "learn";
      vocabState.mode = "blitz";
      switchTab("vocab");
    });

    $("#btn-next-tip").addEventListener("click", () => {
      tipIndex = (tipIndex + 1) % DAILY_TIPS.length;
      $("#daily-tip-text").textContent = DAILY_TIPS[tipIndex];
    });

    $$("[data-vocab-view]").forEach((b) =>
      b.addEventListener("click", () => {
        vocabState.view = b.dataset.vocabView;
        renderVocab();
      })
    );

    $$("[data-vocab-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        vocabState.mode = b.dataset.vocabMode;
        vocabState.hardMode = false;
        if (vocabState.mode === "quiz") vocabState.quiz = null;
        renderVocab();
      })
    );

    $("#btn-hard-deck").addEventListener("click", () => {
      const hard = getHardWords();
      if (!hard.length) {
        showToast("Belum ada kata sulit! Semua aman 👍");
        return;
      }
      vocabState.hardMode = true;
      vocabState.mode = "cards";
      vocabState.cardIndex = 0;
      vocabState.revealed = false;
      renderVocab();
    });

    $("#btn-exit-hard").addEventListener("click", () => {
      vocabState.hardMode = false;
      vocabState.cardIndex = 0;
      vocabState.revealed = false;
      renderVocab();
    });

    $("#btn-vocab-speak-bridge").addEventListener("click", () => {
      vocabState.mode = "speak";
      vocabState.vsIdx = 0;
      renderVocab();
    });

    $("#btn-exit-vspeak").addEventListener("click", () => {
      vocabState.mode = "cards";
      renderVocab();
    });

    $("#vs-listen-normal").addEventListener("click", () => {
      const w = getDayObj(vocabState.day).words[vocabState.vsIdx];
      speak(w.exEn, 1);
    });
    $("#vs-listen-slow").addEventListener("click", () => {
      const w = getDayObj(vocabState.day).words[vocabState.vsIdx];
      speak(w.exEn, 0.68);
    });
    $("#vs-prev").addEventListener("click", () => {
      const len = getDayObj(vocabState.day).words.length;
      vocabState.vsIdx = (vocabState.vsIdx - 1 + len) % len;
      renderVocabSpeakBridge();
    });
    $("#vs-next").addEventListener("click", () => {
      const len = getDayObj(vocabState.day).words.length;
      vocabState.vsIdx = (vocabState.vsIdx + 1) % len;
      renderVocabSpeakBridge();
    });
    $("#vs-ok").addEventListener("click", () => {
      recordSpeakTraining(5);
      showToast("Mantap! Kosakata terlatih (+5 XP)");
      $("#vs-next").click();
    });
    $("#vs-mic-btn").addEventListener("click", () => {
      const w = getDayObj(vocabState.day).words[vocabState.vsIdx];
      const btn = $("#vs-mic-btn");
      const lbl = $("#vs-mic-label");
      const hint = $("#vs-mic-hint");
      btn.classList.add("recording");
      lbl.textContent = "Mendengarkan...";
      startMicRecognition({
        onResult: (transcript) => {
          const { score, diffs } = compareSpeech(w.exEn, transcript);
          $("#vs-result-box").classList.remove("hidden");
          $("#vs-score-pct").textContent = `${score}%`;
          $("#vs-heard-text").textContent = transcript;
          $("#vs-word-diff").innerHTML = diffs
            .map((d) => `<span class="diff-word ${d.ok ? "ok" : "miss"}">${d.word}</span>`)
            .join("");
          if (score >= 60) {
            recordSpeakTraining(10);
            showToast(`Bagus! (${score}%) +10 XP`);
          }
        },
        onError: (msg) => { hint.textContent = msg; },
        onEnd: () => {
          btn.classList.remove("recording");
          lbl.textContent = "Ucapkan Kalimat Ini";
        }
      });
    });

    $("#fc-reveal-btn").addEventListener("click", () => {
      vocabState.revealed = true;
      renderFlashcard();
    });
    $("#fc-speak-word").addEventListener("click", () => {
      const w = getActiveCardDeck()[vocabState.cardIndex];
      speak(w.en, 1);
    });
    $("#fc-speak-slow").addEventListener("click", () => {
      const w = getActiveCardDeck()[vocabState.cardIndex];
      speak(w.en, 0.65);
    });
    $("#fc-speak-ex").addEventListener("click", () => {
      const w = getActiveCardDeck()[vocabState.cardIndex];
      speak(w.exEn);
    });

    const moveCard = (delta) => {
      const len = getActiveCardDeck().length;
      vocabState.cardIndex = (vocabState.cardIndex + delta + len) % len;
      vocabState.revealed = false;
      renderFlashcard();
    };

    $("#fc-prev").addEventListener("click", () => moveCard(-1));
    $("#fc-next").addEventListener("click", () => moveCard(1));
    $("#fc-mark-hard").addEventListener("click", () => {
      const w = getActiveCardDeck()[vocabState.cardIndex];
      markWord(w.id, "hard");
      showToast("Masuk daftar Kata Sulit 🔄");
      renderVocabDaySummary();
      renderDayScroller();
      moveCard(1);
    });
    $("#fc-mark-known").addEventListener("click", () => {
      const w = getActiveCardDeck()[vocabState.cardIndex];
      markWord(w.id, "known");
      showToast("Mantap! Sudah hafal (+5 XP) ✅");
      renderVocabDaySummary();
      renderDayScroller();
      if (vocabState.hardMode && getHardWords().length === 0) {
        vocabState.hardMode = false;
        vocabState.cardIndex = 0;
        showToast("Semua kata sulit selesai diulang! 🎉");
        renderVocab();
      } else {
        moveCard(1);
      }
    });

    $("#vocab-search-input").addEventListener("input", (e) => {
      vocabState.bankQuery = e.target.value;
      renderVocabBank();
    });
    $$("[data-bank-filter]").forEach((b) =>
      b.addEventListener("click", () => {
        vocabState.bankFilter = b.dataset.bankFilter;
        renderVocabBank();
      })
    );

    $("#grammar-back-btn").addEventListener("click", () => {
      grammarState.activeModuleId = null;
      renderGrammarOverview();
    });
    $$("[data-gl-tab]").forEach((b) =>
      b.addEventListener("click", () => {
        grammarState.tab = b.dataset.glTab;
        if (grammarState.tab === "practice" && !grammarState.quiz) {
          const found = findGrammarModule(grammarState.activeModuleId);
          if (found) initGrammarQuiz(found.module);
        }
        renderGrammarDetail();
      })
    );

    $$("[data-speak-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        speakState.mode = b.dataset.speakMode;
        renderSpeak();
      })
    );

    $("#sh-listen-normal").addEventListener("click", () => {
      const item = window.SPEAKING_DATA.shadowingCategories[speakState.shadowCatIdx].items[speakState.shadowItemIdx];
      speak(item.en, 1);
    });
    $("#sh-listen-slow").addEventListener("click", () => {
      const item = window.SPEAKING_DATA.shadowingCategories[speakState.shadowCatIdx].items[speakState.shadowItemIdx];
      speak(item.en, 0.68);
    });
    $("#sh-prev").addEventListener("click", () => {
      const items = window.SPEAKING_DATA.shadowingCategories[speakState.shadowCatIdx].items;
      speakState.shadowItemIdx = (speakState.shadowItemIdx - 1 + items.length) % items.length;
      $("#sh-result-box").classList.add("hidden");
      renderShadowing();
    });
    $("#sh-next").addEventListener("click", () => {
      const items = window.SPEAKING_DATA.shadowingCategories[speakState.shadowCatIdx].items;
      speakState.shadowItemIdx = (speakState.shadowItemIdx + 1) % items.length;
      $("#sh-result-box").classList.add("hidden");
      renderShadowing();
    });
    $("#sh-self-ok").addEventListener("click", () => {
      recordSpeakTraining(5);
      showToast("Bagus! Teruskan (+5 XP)");
      $("#sh-next").click();
    });

    $("#sh-mic-btn").addEventListener("click", () => {
      const item = window.SPEAKING_DATA.shadowingCategories[speakState.shadowCatIdx].items[speakState.shadowItemIdx];
      const btn = $("#sh-mic-btn");
      const lbl = $("#sh-mic-label");
      const hint = $("#sh-mic-hint");
      btn.classList.add("recording");
      lbl.textContent = "Mendengarkan...";
      hint.textContent = "Ucapkan kalimat di atas sekarang";

      startMicRecognition({
        onResult: (transcript) => {
          const { score, diffs } = compareSpeech(item.en, transcript);
          $("#sh-result-box").classList.remove("hidden");
          $("#sh-score-pct").textContent = `${score}%`;
          $("#sh-heard-text").textContent = transcript;
          $("#sh-word-diff").innerHTML = diffs
            .map((d) => `<span class="diff-word ${d.ok ? "ok" : "miss"}">${d.word}</span>`)
            .join("");
          if (score >= 60) {
            recordSpeakTraining(10);
            showToast(`Keren! Akurasi ${score}% (+10 XP)`);
          } else {
            showToast("Coba ulangi pelan-pelan ya!");
          }
        },
        onError: (msg) => { hint.textContent = msg; },
        onEnd: () => {
          btn.classList.remove("recording");
          lbl.textContent = "Ketuk & Bicara";
        }
      });
    });

    $("#rp-back-btn").addEventListener("click", () => {
      speakState.activeRoleplayId = null;
      renderRoleplay();
    });

    $("#fs-next-prompt").addEventListener("click", () => {
      speakState.freestyleIdx++;
      $("#fs-transcript-box").classList.add("hidden");
      renderFreestyle();
    });

    $("#fs-mic-btn").addEventListener("click", () => {
      const btn = $("#fs-mic-btn");
      const lbl = $("#fs-mic-label");
      const hint = $("#fs-mic-hint");
      btn.classList.add("recording");
      lbl.textContent = "Sedang Merekam...";
      startMicRecognition({
        onResult: (transcript) => {
          const words = transcript.trim().split(/\s+/).filter(Boolean).length;
          $("#fs-transcript-box").classList.remove("hidden");
          $("#fs-transcript-text").textContent = transcript;
          $("#fs-word-count").textContent = `${words} kata`;
        },
        onError: (msg) => { hint.textContent = msg; },
        onEnd: () => {
          btn.classList.remove("recording");
          lbl.textContent = "Mulai Bicara Bebas";
        }
      });
    });

    $("#fs-playback-btn").addEventListener("click", () => {
      const txt = $("#fs-transcript-text").textContent;
      if (txt) speak(txt);
    });

    $("#fs-save-btn").addEventListener("click", () => {
      recordSpeakTraining(15);
      showToast("Latihan bicara bebas tersimpan! (+15 XP)");
    });

    $("#btn-settings").addEventListener("click", () => {
      $("#toggle-dark-mode").checked = Boolean(state.settings.darkMode);
      $("#select-accent").value = state.settings.accent || "en-US";
      $("#toggle-full-width").checked = Boolean(state.settings.fullWidth);
      $("#settings-modal").classList.remove("hidden");
    });

    $("#close-settings").addEventListener("click", () => $("#settings-modal").classList.add("hidden"));
    $("#settings-modal").addEventListener("click", (e) => {
      if (e.target.id === "settings-modal") $("#settings-modal").classList.add("hidden");
    });

    $("#toggle-dark-mode").addEventListener("change", (e) => {
      state.settings.darkMode = e.target.checked;
      applyThemeSettings();
      saveState();
    });

    $("#select-accent").addEventListener("change", (e) => {
      state.settings.accent = e.target.value;
      saveState();
      showToast(`Aksen diubah ke ${e.target.value}`);
    });

    $("#toggle-full-width").addEventListener("change", (e) => {
      state.settings.fullWidth = e.target.checked;
      applyThemeSettings();
      saveState();
    });

    $("#btn-reset-progress").addEventListener("click", () => {
      if (confirm("Yakin ingin menghapus semua progres belajar dan mengulang dari 0?")) {
        stopBlitzTimer();
        state = defaultState();
        saveState();
        applyThemeSettings();
        $("#settings-modal").classList.add("hidden");
        switchTab("home");
        showToast("Progres berhasil direset ke awal.");
      }
    });
  }

  function applyThemeSettings() {
    document.body.classList.toggle("dark", Boolean(state.settings.darkMode));
    $("#app-shell").classList.toggle("full-width", Boolean(state.settings.fullWidth));
  }

  function init() {
    applyThemeSettings();
    updateHeaderStats();
    bindEvents();
    renderHome();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
