// Toksik mi? — Core Game Engine (Option A Full Edition)
(() => {
  const ROUND_SECONDS = 25;
  const TOTAL_ROUNDS = 5;

  const screens = {
    landing: document.getElementById("landingScreen"),
    category: document.getElementById("categoryScreen"),
    duelSetup: document.getElementById("duelSetupScreen"),
    game: document.getElementById("gameScreen"),
    handoff: document.getElementById("duelHandoffScreen"),
    summary: document.getElementById("summaryScreen")
  };

  const landingControls = document.getElementById("landingControls");
  const musicToggleLanding = document.getElementById("musicToggleLanding");
  const musicToggleGame = document.getElementById("musicToggleGame");
  const sfxToggleLanding = document.getElementById("sfxToggleLanding");
  const sfxToggleGame = document.getElementById("sfxToggleGame");

  const dailyNumberEl = document.getElementById("dailyNumber");
  const dailyStatusPill = document.getElementById("dailyStatusPill");
  const poolCountPill = document.getElementById("poolCountPill");
  const dailyCountdownText = document.getElementById("dailyCountdownText");

  const demoPills = document.querySelectorAll(".demo-pill");
  const btnDaily = document.getElementById("btnDaily");
  const btnEndless = document.getElementById("btnEndless");
  const btnDuel = document.getElementById("btnDuel");
  const challengeBanner = document.getElementById("challengeBanner");
  const challengeBannerText = document.getElementById("challengeBannerText");
  const btnAcceptChallenge = document.getElementById("btnAcceptChallenge");

  const categoryGrid = document.getElementById("categoryGrid");
  const btnCancelCategory = document.getElementById("btnCancelCategory");

  const suggestForm = document.getElementById("suggestForm");
  const suggestInput = document.getElementById("suggestInput");
  const suggestMsg = document.getElementById("suggestMsg");

  // Duel
  const p1NameInput = document.getElementById("p1Name");
  const p2NameInput = document.getElementById("p2Name");
  const btnStartDuel = document.getElementById("btnStartDuel");
  const btnCancelDuel = document.getElementById("btnCancelDuel");
  const handoffTitle = document.getElementById("handoffTitle");
  const handoffSub = document.getElementById("handoffSub");
  const btnReadyHandoff = document.getElementById("btnReadyHandoff");

  // In-game
  const roundLabel = document.getElementById("roundLabel");
  const modeLabel = document.getElementById("modeLabel");
  const timerLabel = document.getElementById("timerLabel");
  const scoreLabel = document.getElementById("scoreLabel");
  const btnExitGame = document.getElementById("btnExitGame");
  const radarFill = document.getElementById("radarFill");
  const goalHint = document.getElementById("goalHint");
  const duelTurnBanner = document.getElementById("duelTurnBanner");
  const duelActivePlayer = document.getElementById("duelActivePlayer");
  const caseCategory = document.getElementById("caseCategory");
  const caseVoteCount = document.getElementById("caseVoteCount");
  const casePrompt = document.getElementById("casePrompt");
  const timerBarFill = document.getElementById("timerBarFill");
  const canvasOverlayMsg = document.getElementById("canvasOverlayMsg");

  const playPhase = document.getElementById("playPhase");
  const revealPhase = document.getElementById("revealPhase");
  const btnChoiceRun = document.getElementById("btnChoiceRun");
  const btnChoiceStay = document.getElementById("btnChoiceStay");
  const sliderBlock = document.getElementById("sliderBlock");
  const slideNudge = document.getElementById("slideNudge");
  const guessSlider = document.getElementById("guessSlider");
  const sliderValueDisplay = document.getElementById("sliderValueDisplay");
  const btnLockAnswer = document.getElementById("btnLockAnswer");

  const revealPoints = document.getElementById("revealPoints");
  const bonusChip = document.getElementById("bonusChip");
  const revealDiff = document.getElementById("revealDiff");
  const specialBanner = document.getElementById("specialBanner");
  const resultBarRun = document.getElementById("resultBarRun");
  const resultBarStay = document.getElementById("resultBarStay");
  const guessPin = document.getElementById("guessPin");
  const womenPctEl = document.getElementById("womenPct");
  const menPctEl = document.getElementById("menPct");
  const revealRoast = document.getElementById("revealRoast");
  const btnNextRound = document.getElementById("btnNextRound");

  // Summary
  const summaryBadge = document.getElementById("summaryBadge");
  const summaryScoreLine = document.getElementById("summaryScoreLine");
  const summaryRank = document.getElementById("summaryRank");
  const summaryDesc = document.getElementById("summaryDesc");
  const summaryTrait = document.getElementById("summaryTrait");
  const duelSummaryBox = document.getElementById("duelSummaryBox");
  const summaryEmojiGrid = document.getElementById("summaryEmojiGrid");
  const summaryBreakdown = document.getElementById("summaryBreakdown");
  const btnChallengeLink = document.getElementById("btnChallengeLink");
  const btnShareText = document.getElementById("btnShareText");
  const btnShareStory = document.getElementById("btnShareStory");
  const btnPlayAgain = document.getElementById("btnPlayAgain");
  const btnBackHome = document.getElementById("btnBackHome");
  const shareToast = document.getElementById("shareToast");

  let state = {
    mode: "daily", // "daily" | "endless" | "duel"
    categoryKey: "ALL",
    gender: localStorage.getItem("tm_gender") || "anon",
    cases: [],
    roundIndex: 0,
    score: 0,
    choice: null, // "toxic" | "normal"
    guess: 50,
    hasSlid: false,
    timeLeft: ROUND_SECONDS,
    timerId: null,
    history: [],
    // Duel
    duelPlayers: ["1. Oyuncu", "2. Oyuncu"],
    duelTurn: 0,
    duelPendingP1: null,
    duelScores: [0, 0],
    duelHistories: [[], []],
    // Incoming URL challenge
    incomingChallenge: null // { caseIndexes: number[], targetScore: number }
  };

  // ==================== HELPERS ====================
  function showScreen(name) {
    Object.entries(screens).forEach(([key, el]) => {
      el.hidden = key !== name;
    });
    landingControls.hidden = name === "game";
  }

  function syncAudioButtons() {
    const sfxOn = SoundFX.isEnabled();
    [sfxToggleLanding, sfxToggleGame].forEach((btn) => {
      btn.setAttribute("aria-pressed", String(sfxOn));
      btn.textContent = sfxOn ? "🔊" : "🔇";
    });
    const musOn = SoundFX.isMusicEnabled();
    [musicToggleLanding, musicToggleGame].forEach((btn) => {
      btn.setAttribute("aria-pressed", String(musOn));
      btn.style.opacity = musOn ? "1" : "0.48";
    });
  }

  function toggleAudio() {
    SoundFX.setEnabled(!SoundFX.isEnabled());
    syncAudioButtons();
    if (SoundFX.isEnabled()) SoundFX.click();
  }

  function toggleMusic() {
    SoundFX.setMusicEnabled(!SoundFX.isMusicEnabled());
    syncAudioButtons();
    if (SoundFX.isEnabled()) SoundFX.click();
  }

  function syncGenderPills() {
    demoPills.forEach((p) => {
      p.classList.toggle("active", p.dataset.gender === state.gender);
    });
  }

  // Up to 18 pts for radar accuracy + 2 pts instinct bonus for matching majority = 20 max
  function calculateScore(choice, guess, actualToxicPct) {
    const diff = Math.abs(guess - actualToxicPct);
    let radarPts = 0;
    if (diff <= 3) radarPts = 18;
    else if (diff <= 7) radarPts = 16;
    else if (diff <= 11) radarPts = 13;
    else if (diff <= 16) radarPts = 10;
    else if (diff <= 23) radarPts = 6;
    else if (diff <= 30) radarPts = 3;
    else radarPts = 0;

    const majorityIsToxic = actualToxicPct >= 50;
    const instinctBonus = (choice === "toxic") === majorityIsToxic ? 2 : 0;
    return { total: radarPts + instinctBonus, radarPts, instinctBonus };
  }

  function scoreToEmoji(pts) {
    if (pts >= 18) return "🟩";
    if (pts >= 14) return "🟧";
    if (pts >= 8) return "🟨";
    return "⬜";
  }

  function getRankInfo(score) {
    if (score >= 85) {
      return {
        badge: "👑",
        rank: "Toksik Dedektörü",
        desc: "Gözünden hiçbir kırmızı bayrak kaçmıyor. Bu radarla kolay kolay kandırılmazsın!"
      };
    }
    if (score >= 65) {
      return {
        badge: "🚩",
        rank: "Uyanık Gözlemci",
        desc: "İlişki sinyallerini iyi okuyorsun; toplumun nabzını büyük ölçüde tutturdun."
      };
    }
    if (score >= 45) {
      return {
        badge: "⚖️",
        rank: "İyiniyetli Şüpheci",
        desc: "Kalbinle mantığın arasında gidip geliyorsun. Arada radarın şaşıyor."
      };
    }
    return {
      badge: "💔",
      rank: "Yine Kandırıldın",
      desc: "Aşk gözünü biraz fazla kör etmiş… Bir sonraki buluşmada arkadaşından onay al!"
    };
  }

  function getTraitLabel(history) {
    const toxicCount = history.filter((h) => h.choice === "toxic").length;
    if (toxicCount === 5) return "5/5 TOKSİK · Kimseye güvenin kalmamış";
    if (toxicCount === 4) return "4/5 TOKSİK · Temkinli ve seçici";
    if (toxicCount === 3) return "3/5 TOKSİK · Dengeli realist";
    if (toxicCount === 2) return "2/5 TOKSİK · Umutlu romantik";
    if (toxicCount === 1) return "1/5 TOKSİK · 'Belki değişir' ekolü";
    return "0/5 TOKSİK · İflah olmaz iyimser";
  }

  function getDailyStorageKey() {
    const { dateKey } = getDailyInfo();
    return `tm_daily_${dateKey}`;
  }

  function loadDailyResult() {
    try {
      const raw = localStorage.getItem(getDailyStorageKey());
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveDailyResult(payload) {
    try {
      localStorage.setItem(getDailyStorageKey(), JSON.stringify(payload));
    } catch {}
  }

  function updateLandingStatus() {
    const { dayIndex } = getDailyInfo();
    dailyNumberEl.textContent = `#${dayIndex}`;
    poolCountPill.textContent = `${CASES_POOL.length} VAKA`;
    const saved = loadDailyResult();
    dailyStatusPill.textContent = saved ? `TAMAMLANDI · ${saved.score}p` : "GÜNLÜK";
    updateCountdown();
  }

  function updateCountdown() {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const diffMs = Math.max(0, midnight - now);
    const hrs = Math.floor(diffMs / 3600000);
    const mins = Math.floor((diffMs % 3600000) / 60000);
    dailyCountdownText.textContent = `Yeni vakalar: ${hrs} sa ${mins} dk sonra`;
  }

  function showFloatingPill(text, duration = 1400) {
    canvasOverlayMsg.textContent = text;
    canvasOverlayMsg.hidden = false;
    clearTimeout(canvasOverlayMsg._t);
    canvasOverlayMsg._t = setTimeout(() => {
      canvasOverlayMsg.hidden = true;
    }, duration);
  }

  function renderCategoryPicker() {
    const seen = new Set(getSeenIds());
    categoryGrid.innerHTML = "";
    CATEGORY_META.forEach((cat) => {
      const list = cat.key === "ALL" ? CASES_POOL : CASES_POOL.filter((c) => c.category === cat.key);
      const unseenCount = list.filter((c) => !seen.has(c.id)).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `cat-btn ${cat.key === "ALL" ? "cat-all" : ""}`;
      btn.innerHTML = `
        <span class="cat-title">${cat.label}</span>
        <span class="cat-count">${unseenCount} yeni / ${list.length} vaka</span>
      `;
      btn.addEventListener("click", () => {
        state.categoryKey = cat.key;
        startGame("endless");
      });
      categoryGrid.appendChild(btn);
    });
  }

  // ==================== GAME FLOW ====================
  function startGame(mode) {
    SoundFX.click();
    clearInterval(state.timerId);
    Scene.clearMarkers();
    Scene.resetStage();

    if (mode === "daily") {
      const existing = loadDailyResult();
      if (existing) {
        state.mode = "daily";
        state.score = existing.score;
        state.history = existing.history;
        renderSummary();
        return;
      }
      state.cases = getDailyCases();
    } else if (mode === "endless") {
      state.cases = getCategoryCases(state.categoryKey);
      markSeenIds(state.cases.map((c) => c.id));
    } else if (mode === "challenge" && state.incomingChallenge) {
      state.cases = state.incomingChallenge.caseIndexes
        .map((idx) => CASES_POOL[idx])
        .filter(Boolean);
      if (state.cases.length < 5) state.cases = getDailyCases();
    } else if (mode === "duel") {
      state.cases = getCategoryCases("ALL");
      state.duelTurn = 0;
      state.duelPendingP1 = null;
      state.duelScores = [0, 0];
      state.duelHistories = [[], []];
    }

    state.mode = mode;
    state.roundIndex = 0;
    state.score = 0;
    state.history = [];

    showScreen("game");
    startRound();
  }

  function startRound() {
    clearInterval(state.timerId);
    const c = state.cases[state.roundIndex];
    state.choice = null;
    state.guess = 50;
    state.hasSlid = false;
    state.timeLeft = ROUND_SECONDS;
    Scene.setLiveGuess(50);

    const { dayIndex } = getDailyInfo();
    roundLabel.textContent = `Vaka ${state.roundIndex + 1}/${TOTAL_ROUNDS}`;
    if (state.mode === "daily") {
      modeLabel.textContent = `GÜNÜN VAKALARI #${dayIndex}`;
      duelTurnBanner.hidden = true;
    } else if (state.mode === "endless") {
      modeLabel.textContent = state.categoryKey === "ALL" ? "SONSUZ MOD" : state.categoryKey;
      duelTurnBanner.hidden = true;
    } else if (state.mode === "challenge") {
      modeLabel.textContent = `⚔️ MEYDAN OKUMA (HEDEF: ${state.incomingChallenge.targetScore} p)`;
      duelTurnBanner.hidden = true;
    } else {
      modeLabel.textContent = "YAN YANA KAPIŞ";
      duelTurnBanner.hidden = false;
      duelActivePlayer.textContent = state.duelPlayers[state.duelTurn];
    }

    const activeScore = state.mode === "duel" ? state.duelScores[state.duelTurn] : state.score;
    updateScoreHUD(activeScore);

    caseCategory.textContent = c.category;
    caseVoteCount.textContent = `📊 ${c.votes.toLocaleString("tr-TR")} oy`;
    casePrompt.textContent = c.prompt;
    Scene.setRoundTheme(state.roundIndex);
    Scene.setStageMood("idle");

    playPhase.hidden = false;
    revealPhase.hidden = true;
    btnChoiceRun.classList.remove("selected");
    btnChoiceStay.classList.remove("selected");
    sliderBlock.classList.remove("needs-slide");
    slideNudge.hidden = true;
    guessSlider.value = "50";
    sliderValueDisplay.textContent = "%50";
    btnLockAnswer.disabled = true;
    btnLockAnswer.textContent = "① Önce TOKSİK veya NORMAL seç";

    updateTimerUI();
    state.timerId = setInterval(() => {
      state.timeLeft -= 1;
      updateTimerUI();
      if (state.timeLeft <= 5 && state.timeLeft > 0) SoundFX.tick();
      if (state.timeLeft <= 0) {
        clearInterval(state.timerId);
        if (!state.choice) state.choice = state.guess >= 50 ? "toxic" : "normal";
        lockAnswer(true);
      }
    }, 1000);
  }

  function updateScoreHUD(scoreVal, deltaPts = 0) {
    scoreLabel.textContent = `${scoreVal} p`;
    const pct = Math.min(100, Math.max(0, scoreVal));
    radarFill.style.width = `${pct}%`;
    radarFill.classList.toggle("high", scoreVal >= 65);
    if (goalHint) {
      if (scoreVal >= 85) {
        goalHint.textContent = "👑 TOKSİK DEDEKTÖRÜ OLDUN!";
        goalHint.classList.add("reached");
      } else if (scoreVal >= 65) {
        goalHint.textContent = `🚩 Uyanık oldun! 👑 Dedektör için kalan: ${85 - scoreVal} p`;
        goalHint.classList.add("reached");
      } else {
        goalHint.textContent = `🎯 Hedef: 65 p'ye ulaş, masadan kurtul (kalan: ${65 - scoreVal} p)`;
        goalHint.classList.remove("reached");
      }
    }
    Scene.setScoreProgress(scoreVal, deltaPts);
  }

  function updateTimerUI() {
    timerLabel.textContent = `${state.timeLeft} sn`;
    timerLabel.classList.toggle("urgent", state.timeLeft <= 5);
    const pct = (state.timeLeft / ROUND_SECONDS) * 100;
    timerBarFill.style.width = `${pct}%`;
    timerBarFill.classList.toggle("danger", state.timeLeft <= 6);
  }

  function updateLockButtonState() {
    if (!state.choice) {
      btnLockAnswer.disabled = true;
      btnLockAnswer.textContent = "① Önce TOKSİK veya NORMAL seç";
      return;
    }
    const requireSlideFirstRound = state.roundIndex === 0 && !state.hasSlid;
    if (requireSlideFirstRound) {
      sliderBlock.classList.add("needs-slide");
      slideNudge.hidden = false;
      btnLockAnswer.disabled = true;
      btnLockAnswer.textContent = "② Önce yukarıdaki yüzde çubuğunu kaydır";
      return;
    }
    if (!state.hasSlid) {
      sliderBlock.classList.add("needs-slide");
      slideNudge.hidden = false;
    } else {
      sliderBlock.classList.remove("needs-slide");
      slideNudge.hidden = true;
    }
    btnLockAnswer.disabled = false;
    btnLockAnswer.textContent = state.choice === "toxic"
      ? `🚩 TOKSİK (%${state.guess} tahminiyle kilitle)`
      : `💚 NORMAL (%${state.guess} tahminiyle kilitle)`;
  }

  function selectChoice(choice) {
    state.choice = choice;
    btnChoiceRun.classList.toggle("selected", choice === "toxic");
    btnChoiceStay.classList.toggle("selected", choice === "normal");
    updateLockButtonState();

    if (choice === "toxic") {
      SoundFX.selectRun();
      Scene.setStageMood("toxic");
    } else {
      SoundFX.selectStay();
      Scene.setStageMood("normal");
    }
  }

  function lockAnswer(wasTimeout = false) {
    clearInterval(state.timerId);
    const c = state.cases[state.roundIndex];
    const scored = calculateScore(state.choice, state.guess, c.toxicPct);

    if (state.mode === "duel" && state.duelTurn === 0) {
      SoundFX.click();
      state.duelPendingP1 = {
        caseObj: c,
        choice: state.choice,
        guess: state.guess,
        points: scored.total,
        instinctBonus: scored.instinctBonus
      };
      state.duelScores[0] += scored.total;
      state.duelHistories[0].push(state.duelPendingP1);

      state.duelTurn = 1;
      handoffTitle.textContent = `Sıra ${state.duelPlayers[1]}'da!`;
      handoffSub.textContent = `${state.duelPlayers[0]} kararını kilitledi. Aynı vaka için şimdi sen oyna.`;
      showScreen("handoff");
      return;
    }

    if (state.mode === "duel" && state.duelTurn === 1) {
      const p2Record = {
        caseObj: c,
        choice: state.choice,
        guess: state.guess,
        points: scored.total,
        instinctBonus: scored.instinctBonus
      };
      state.duelScores[1] += scored.total;
      state.duelHistories[1].push(p2Record);
      showReveal(c, scored, wasTimeout, state.duelPendingP1, p2Record);
      return;
    }

    state.score += scored.total;
    state.history.push({
      caseObj: c,
      choice: state.choice,
      guess: state.guess,
      points: scored.total,
      instinctBonus: scored.instinctBonus
    });
    updateScoreHUD(state.score, scored.total);
    showReveal(c, scored, wasTimeout);
  }

  function showReveal(c, scored, wasTimeout, p1Rec = null, p2Rec = null) {
    playPhase.hidden = true;
    revealPhase.hidden = false;

    const normalPct = 100 - c.toxicPct;
    const isHighRedFlag = c.toxicPct >= 75;
    const pts = scored.total;

    Scene.addTableMarker(state.choice, isHighRedFlag);
    Scene.setStageMood(pts === 20 ? "bullseye" : (c.toxicPct >= 50 ? "reveal_toxic" : "reveal_normal"));

    const isSplitCase = c.toxicPct >= 44 && c.toxicPct <= 56;
    const isBlindedByLove = state.choice === "normal" && c.toxicPct >= 75;

    if (pts === 20) {
      SoundFX.bullseye();
      showFloatingPill("🎯 NOKTA ATIŞI! +20 p");
    } else if (isBlindedByLove && pts < 12) {
      SoundFX.wompWomp();
      showFloatingPill(`💔 AŞK KÖR ETMİŞ! +${pts} p`);
    } else if (isSplitCase) {
      SoundFX.dramaticSplit();
      showFloatingPill(`🔥 İKİYE BÖLÜNDÜ! +${pts} p`);
    } else if (pts >= 15) {
      SoundFX.revealGood();
      showFloatingPill(`🔥 HARİKA RADAR! +${pts} p`);
    } else if (pts >= 8) {
      SoundFX.revealMid();
      showFloatingPill(`👀 YAKLAŞTIN · +${pts} p`);
    } else {
      SoundFX.revealBad();
      showFloatingPill(wasTimeout ? "⏰ SÜRE BİTTİ!" : `📡 RADAR ŞAŞTI! +${pts} p`);
    }

    revealPoints.className = "reveal-points";
    if (pts < 8) revealPoints.classList.add("low");
    else if (pts < 15) revealPoints.classList.add("mid");

    if (state.mode === "duel" && p1Rec && p2Rec) {
      revealPoints.textContent = `${state.duelPlayers[0]}: +${p1Rec.points} · ${state.duelPlayers[1]}: +${p2Rec.points}`;
      bonusChip.hidden = true;
      revealDiff.textContent = `Gerçek: %${c.toxicPct} TOKSİK`;
    } else {
      revealPoints.textContent = `+${pts} p`;
      bonusChip.hidden = scored.instinctBonus === 0;
      revealDiff.textContent = `Tahminin %${state.guess} · Gerçek %${c.toxicPct}`;
    }

    // Controversial or Gender Split special banner
    const genderDiff = Math.abs(c.womenPct - c.menPct);
    if (c.toxicPct >= 44 && c.toxicPct <= 56) {
      specialBanner.textContent = "🔥 TÜRKİYE İKİYE BÖLÜNDÜ! Bu vaka çok tartışmalı.";
      specialBanner.hidden = false;
    } else if (genderDiff >= 20) {
      const higher = c.womenPct > c.menPct ? "Kadınlar" : "Erkekler";
      specialBanner.textContent = `⚡ BÜYÜK KADIN-ERKEK FARKI! ${higher} bu konuda çok daha sert.`;
      specialBanner.hidden = false;
    } else {
      specialBanner.hidden = true;
    }

    resultBarRun.style.width = `${c.toxicPct}%`;
    resultBarStay.style.width = `${normalPct}%`;
    resultBarRun.innerHTML = c.toxicPct >= 24 ? `<span>🚩 %${c.toxicPct} TOKSİK</span>` : `<span>%${c.toxicPct}</span>`;
    resultBarStay.innerHTML = normalPct >= 20 ? `<span>💚 %${normalPct}</span>` : "";

    guessPin.style.left = `${state.guess}%`;

    womenPctEl.textContent = `%${c.womenPct}`;
    menPctEl.textContent = `%${c.menPct}`;

    if (state.mode === "duel" && p1Rec && p2Rec) {
      const p1Txt = p1Rec.choice === "toxic" ? "🚩 TOKSİK" : "💚 NORMAL";
      const p2Txt = p2Rec.choice === "toxic" ? "🚩 TOKSİK" : "💚 NORMAL";
      const same = p1Rec.choice === p2Rec.choice;
      revealRoast.textContent = `${state.duelPlayers[0]} (${p1Txt}, %${p1Rec.guess}) vs ${state.duelPlayers[1]} (${p2Txt}, %${p2Rec.guess}). ${same ? "İkiniz de aynı fikirdeydiniz!" : "Burada fena ayrıştınız!"}`;
    } else {
      revealRoast.textContent = state.choice === "toxic" ? c.roastToxic : c.roastNormal;
    }

    const isLast = state.roundIndex >= TOTAL_ROUNDS - 1;
    btnNextRound.textContent = isLast ? "Sonuçları Gör →" : "Sonraki Vaka →";
  }

  function nextRound() {
    SoundFX.click();
    if (state.roundIndex >= TOTAL_ROUNDS - 1) {
      finishGame();
      return;
    }
    state.roundIndex += 1;
    if (state.mode === "duel") {
      state.duelTurn = 0;
      state.duelPendingP1 = null;
      handoffTitle.textContent = `Sıra ${state.duelPlayers[0]}'da!`;
      handoffSub.textContent = `Vaka ${state.roundIndex + 1}/${TOTAL_ROUNDS} geliyor. Hazırsan devam et.`;
      showScreen("handoff");
      return;
    }
    startRound();
  }

  function finishGame() {
    const finalScore = state.mode === "duel" ? Math.max(state.duelScores[0], state.duelScores[1]) : state.score;
    SoundFX.finishFanfare(finalScore);
    Scene.spawnBurst("#dfa136", 24);

    if (state.mode === "daily") {
      saveDailyResult({ score: state.score, history: state.history });
      updateLandingStatus();
    }
    renderSummary();
  }

  function renderSummary() {
    showScreen("summary");
    shareToast.hidden = true;

    if (state.mode === "duel") {
      const [s1, s2] = state.duelScores;
      const [n1, n2] = state.duelPlayers;
      const winner = s1 > s2 ? n1 : s2 > s1 ? n2 : null;
      const bestScore = Math.max(s1, s2);
      const rankInfo = getRankInfo(bestScore);

      // Compatibility % between the 2 players
      let agreedCount = 0;
      for (let i = 0; i < TOTAL_ROUNDS; i++) {
        if (state.duelHistories[0][i].choice === state.duelHistories[1][i].choice) agreedCount++;
      }
      const compatPct = Math.round((agreedCount / TOTAL_ROUNDS) * 100);

      summaryBadge.textContent = winner ? "🏆" : "🤝";
      summaryScoreLine.textContent = `${n1}: ${s1} p  vs  ${n2}: ${s2} p`;
      summaryRank.textContent = winner ? `Kazanan: ${winner}!` : "Berabere!";
      summaryDesc.textContent = winner
        ? `${winner} toksiklik radarında üstünlük kurdu (${rankInfo.rank}).`
        : "İkinizin de radarı birebir aynı frekansta!";
      summaryTrait.textContent = `💞 Karar Uyumunuz: %${compatPct} (${agreedCount}/5 aynı karar)`;

      const p1Grid = state.duelHistories[0].map((h) => scoreToEmoji(h.points)).join("");
      const p2Grid = state.duelHistories[1].map((h) => scoreToEmoji(h.points)).join("");
      duelSummaryBox.hidden = false;
      duelSummaryBox.innerHTML = `
        <div><strong>${escapeHtml(n1)}:</strong> ${p1Grid} (${s1} p)</div>
        <div><strong>${escapeHtml(n2)}:</strong> ${p2Grid} (${s2} p)</div>
      `;
      summaryEmojiGrid.textContent = "";
      renderBreakdown(state.duelHistories[0], state.duelHistories[1]);
      btnPlayAgain.textContent = "Tekrar kapış";
      return;
    }

    if (state.mode === "challenge" && state.incomingChallenge) {
      const opp = state.incomingChallenge.targetScore;
      const diff = state.score - opp;
      duelSummaryBox.hidden = false;
      if (diff > 0) {
        duelSummaryBox.innerHTML = `<strong>🏆 MEYDAN OKUMAYI KAZANDIN!</strong><br/>Sen: <strong>${state.score} p</strong> · Arkadaşın: <strong>${opp} p</strong> (+${diff} p farkla geçtin!)`;
      } else if (diff === 0) {
        duelSummaryBox.innerHTML = `<strong>🤝 BERABERE!</strong><br/>İkiniz de <strong>${state.score} p</strong> aldınız — radarlarınız birebir aynı!`;
      } else {
        duelSummaryBox.innerHTML = `<strong>😅 ARKADAŞIN KAZANDI!</strong><br/>Sen: <strong>${state.score} p</strong> · Arkadaşın: <strong>${opp} p</strong> (Şimdi sen ona yeni 5 vakayla meydan oku!)`;
      }
    } else {
      duelSummaryBox.hidden = true;
    }
    const rankInfo = getRankInfo(state.score);
    summaryBadge.textContent = rankInfo.badge;
    summaryScoreLine.textContent = `Toplam ${state.score} / 100 puan`;
    summaryRank.textContent = rankInfo.rank;
    summaryDesc.textContent = rankInfo.desc;
    summaryTrait.textContent = getTraitLabel(state.history);
    summaryEmojiGrid.textContent = state.history.map((h) => scoreToEmoji(h.points)).join("");
    renderBreakdown(state.history);

    btnPlayAgain.textContent = state.mode === "daily" ? "Sonsuz Mod Oyna" : "Yeni 5 Vaka";
  }

  function renderBreakdown(list, list2 = null) {
    summaryBreakdown.innerHTML = "";
    list.forEach((item, idx) => {
      const div = document.createElement("div");
      div.className = "breakdown-item";
      const c = item.caseObj;
      if (list2) {
        const item2 = list2[idx];
        div.innerHTML = `
          <div class="breakdown-item-q">${idx + 1}. ${escapeHtml(c.prompt)}</div>
          <div class="breakdown-item-meta">
            Gerçek: <strong>%${c.toxicPct} TOKSİK</strong> (👩 %${c.womenPct} · 👨 %${c.menPct})<br/>
            ${escapeHtml(state.duelPlayers[0])}: %${item.guess} (+${item.points}p) ·
            ${escapeHtml(state.duelPlayers[1])}: %${item2.guess} (+${item2.points}p)
          </div>
        `;
      } else {
        const myLabel = item.choice === "toxic" ? "🚩 TOKSİK" : "💚 NORMAL";
        div.innerHTML = `
          <div class="breakdown-item-q">${idx + 1}. ${escapeHtml(c.prompt)}</div>
          <div class="breakdown-item-meta">
            Kararın: ${myLabel} · Tahmin: %${item.guess} · Gerçek: <strong>%${c.toxicPct} TOKSİK</strong> (👩 %${c.womenPct} · 👨 %${c.menPct}) · <strong>+${item.points} p</strong>
          </div>
        `;
      }
      summaryBreakdown.appendChild(div);
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== SHARE & STORY EXPORT ====================
  function buildShareText() {
    const { dayIndex } = getDailyInfo();
    if (state.mode === "duel") {
      const [n1, n2] = state.duelPlayers;
      const [s1, s2] = state.duelScores;
      const g1 = state.duelHistories[0].map((h) => scoreToEmoji(h.points)).join("");
      const g2 = state.duelHistories[1].map((h) => scoreToEmoji(h.points)).join("");
      return `🚩 Toksik mi? · Yan Yana Kapış\n${n1}: ${g1} (${s1}p)\n${n2}: ${g2} (${s2}p)\n"Normal mi, yoksa bildiğin toksik mi?"`;
    }
    const rankInfo = getRankInfo(state.score);
    const grid = state.history.map((h) => scoreToEmoji(h.points)).join("");
    const header = state.mode === "daily"
      ? `🚩 Toksik mi? #${dayIndex}`
      : `🚩 Toksik mi? (${state.categoryKey === "ALL" ? "Sonsuz Mod" : state.categoryKey})`;
    return `${header}\n${grid} · ${state.score}/100 puan\n${rankInfo.badge} ${rankInfo.rank} (${getTraitLabel(state.history)})\n"Normal mi, yoksa bildiğin toksik mi?"`;
  }

  async function copyChallengeLink() {
    SoundFX.click();
    const idxs = state.cases.map((c) => CASES_POOL.findIndex((x) => x.id === c.id)).filter((i) => i >= 0);
    const scoreVal = state.mode === "duel" ? Math.max(state.duelScores[0], state.duelScores[1]) : state.score;
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const url = `${baseUrl}?m=${idxs.join("-")}&s=${scoreVal}`;
    const text = `⚔️ Toksik mi? Meydan Okuması!\nBen bu 5 ilişki vakasında ${scoreVal}/100 puan aldım. Aynı 5 vakada beni geçebilir misin? 👇\n${url}`;
    try {
      await navigator.clipboard.writeText(text);
      shareToast.textContent = "⚔️ Meydan okuma linki kopyalandı! WhatsApp'tan arkadaşına atabilirsin.";
    } catch {
      shareToast.textContent = url;
    }
    shareToast.hidden = false;
  }

  function checkIncomingChallenge() {
    const params = new URLSearchParams(window.location.search);
    const m = params.get("m");
    const s = Number(params.get("s"));
    if (!m || Number.isNaN(s)) return;
    const idxs = m.split("-").map((n) => Number(n)).filter((n) => Number.isInteger(n) && n >= 0 && n < CASES_POOL.length);
    if (idxs.length === 5) {
      state.incomingChallenge = { caseIndexes: idxs, targetScore: Math.max(0, Math.min(100, s)) };
      challengeBannerText.textContent = `⚔️ Bir arkadaşın sana meydan okudu! Skoru: ${state.incomingChallenge.targetScore}/100 p`;
      challengeBanner.hidden = false;
    }
  }

  async function copyShareText() {
    SoundFX.click();
    const text = buildShareText();
    try {
      await navigator.clipboard.writeText(text);
      shareToast.textContent = "Sonuç panoya kopyalandı! WhatsApp veya X'te paylaşabilirsin.";
    } catch {
      shareToast.textContent = text;
    }
    shareToast.hidden = false;
  }

  function exportStoryCard() {
    SoundFX.click();
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");

    const bg = ctx.createLinearGradient(0, 0, 0, 1920);
    bg.addColorStop(0, "#2c1f33");
    bg.addColorStop(0.45, "#7d3e4f");
    bg.addColorStop(1, "#e29a61");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1080, 1920);

    ctx.fillStyle = "#f7f1e3";
    ctx.strokeStyle = "#241f1c";
    ctx.lineWidth = 8;
    roundRect(ctx, 90, 260, 900, 1360, 44);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#241f1c";

    ctx.font = "96px Georgia";
    ctx.fillText("🚩", 540, 405);

    ctx.font = "bold 78px Georgia";
    ctx.fillText("Toksik mi?", 540, 505);

    ctx.font = "italic 34px Georgia";
    ctx.fillStyle = "#5c534b";
    ctx.fillText("normal mi, yoksa bildiğin toksik mi?", 540, 565);

    const { dayIndex } = getDailyInfo();
    const subTag = state.mode === "daily" ? `GÜNÜN VAKALARI #${dayIndex}` : state.mode === "duel" ? "YAN YANA KAPIŞ" : "SONSUZ MOD";
    ctx.font = "bold 28px system-ui, sans-serif";
    ctx.fillStyle = "#c8372d";
    ctx.fillText(subTag, 540, 645);

    if (state.mode === "duel") {
      const [n1, n2] = state.duelPlayers;
      const [s1, s2] = state.duelScores;
      ctx.font = "110px Georgia";
      ctx.fillText("🏆", 540, 810);
      ctx.font = "bold 62px Georgia";
      ctx.fillStyle = "#241f1c";
      const winner = s1 > s2 ? n1 : s2 > s1 ? n2 : "Berabere";
      ctx.fillText(winner === "Berabere" ? "Berabere!" : `Kazanan: ${winner}`, 540, 910);

      ctx.font = "bold 46px system-ui, sans-serif";
      ctx.fillText(`${n1}: ${s1} p   vs   ${n2}: ${s2} p`, 540, 1020);
    } else {
      const rankInfo = getRankInfo(state.score);
      ctx.font = "120px Georgia";
      ctx.fillText(rankInfo.badge, 540, 825);

      ctx.font = "bold 72px Georgia";
      ctx.fillStyle = "#241f1c";
      ctx.fillText(rankInfo.rank, 540, 930);

      ctx.font = "bold 56px system-ui, sans-serif";
      ctx.fillStyle = "#c8372d";
      ctx.fillText(`${state.score} / 100 puan`, 540, 1020);

      ctx.font = "bold 32px system-ui, sans-serif";
      ctx.fillStyle = "#5c534b";
      ctx.fillText(getTraitLabel(state.history), 540, 1090);

      const colors = { "🟩": "#3f7d4c", "🟧": "#e07a2f", "🟨": "#dfa136", "⬜": "#c8c1b4" };
      const startX = 540 - (5 * 105 - 15) / 2;
      state.history.forEach((h, i) => {
        const em = scoreToEmoji(h.points);
        ctx.fillStyle = colors[em];
        ctx.strokeStyle = "#241f1c";
        ctx.lineWidth = 5;
        roundRect(ctx, startX + i * 105, 1170, 90, 90, 18);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fff";
        ctx.font = "bold 34px system-ui, sans-serif";
        ctx.fillText(`${h.points}`, startX + i * 105 + 45, 1228);
      });
    }

    ctx.fillStyle = "#5c534b";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText("toksikmi.vercel.app", 540, 1540);

    const link = document.createElement("a");
    link.download = `toksik-mi-${dayIndex}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    shareToast.textContent = "📸 Hikâye kartı PNG olarak indirildi!";
    shareToast.hidden = false;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // ==================== EVENT LISTENERS ====================
  sfxToggleLanding.addEventListener("click", toggleAudio);
  sfxToggleGame.addEventListener("click", toggleAudio);
  musicToggleLanding.addEventListener("click", toggleMusic);
  musicToggleGame.addEventListener("click", toggleMusic);

  demoPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      SoundFX.click();
      state.gender = pill.dataset.gender;
      try { localStorage.setItem("tm_gender", state.gender); } catch {}
      syncGenderPills();
    });
  });

  btnDaily.addEventListener("click", () => startGame("daily"));
  btnEndless.addEventListener("click", () => {
    SoundFX.click();
    renderCategoryPicker();
    showScreen("category");
  });
  btnCancelCategory.addEventListener("click", () => {
    SoundFX.click();
    showScreen("landing");
  });

  btnDuel.addEventListener("click", () => {
    SoundFX.click();
    showScreen("duelSetup");
  });

  btnStartDuel.addEventListener("click", () => {
    const n1 = p1NameInput.value.trim() || "1. Oyuncu";
    const n2 = p2NameInput.value.trim() || "2. Oyuncu";
    state.duelPlayers = [n1, n2];
    startGame("duel");
  });

  btnCancelDuel.addEventListener("click", () => {
    SoundFX.click();
    showScreen("landing");
  });

  btnReadyHandoff.addEventListener("click", () => {
    SoundFX.click();
    showScreen("game");
    startRound();
  });

  btnExitGame.addEventListener("click", () => {
    SoundFX.click();
    clearInterval(state.timerId);
    Scene.clearMarkers();
    Scene.resetStage();
    showScreen("landing");
  });

  btnChoiceRun.addEventListener("click", () => selectChoice("toxic"));
  btnChoiceStay.addEventListener("click", () => selectChoice("normal"));

  guessSlider.addEventListener("input", () => {
    state.guess = Number(guessSlider.value);
    state.hasSlid = true;
    sliderValueDisplay.textContent = `%${state.guess}`;
    Scene.setLiveGuess(state.guess);
    updateLockButtonState();
  });

  btnLockAnswer.addEventListener("click", () => {
    if (!state.choice) return;
    lockAnswer(false);
  });

  btnNextRound.addEventListener("click", nextRound);
  btnChallengeLink.addEventListener("click", copyChallengeLink);
  btnAcceptChallenge.addEventListener("click", () => startGame("challenge"));
  btnShareText.addEventListener("click", copyShareText);
  btnShareStory.addEventListener("click", exportStoryCard);

  btnPlayAgain.addEventListener("click", () => {
    if (state.mode === "daily") {
      renderCategoryPicker();
      showScreen("category");
    } else if (state.mode === "duel") {
      startGame("duel");
    } else {
      startGame("endless");
    }
  });

  btnBackHome.addEventListener("click", () => {
    SoundFX.click();
    Scene.clearMarkers();
    updateLandingStatus();
    showScreen("landing");
  });

  suggestForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = suggestInput.value.trim();
    if (val.length < 8) {
      suggestMsg.textContent = "Biraz daha detaylı bir vaka yazabilir misin?";
      suggestMsg.hidden = false;
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem("tm_suggestions") || "[]");
      saved.push({ text: val, at: new Date().toISOString() });
      localStorage.setItem("tm_suggestions", JSON.stringify(saved));
    } catch {}
    SoundFX.revealGood();
    suggestInput.value = "";
    suggestMsg.textContent = "Harika vaka! Önerin kaydedildi 🚩";
    suggestMsg.hidden = false;
  });

  // Init
  syncAudioButtons();
  syncGenderPills();
  updateLandingStatus();
  checkIncomingChallenge();
  setInterval(updateCountdown, 60000);
})();
