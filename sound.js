// Web Audio API: Cozy Lo-Fi Istanbul Café Music Loop + Tactile SFX (zero external assets)
const SoundFX = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let musicTimer = null;
  let musicStep = 0;
  let musicMaster = null;

  // Warm jazzy café chord progression (Dm9 -> G13 -> Cmaj9 -> A7b9)
  const CHORDS = [
    { bass: 146.83, notes: [293.66, 349.23, 440.0, 523.25] }, // Dm7
    { bass: 196.00, notes: [293.66, 392.00, 493.88, 587.33] }, // G6/9
    { bass: 130.81, notes: [261.63, 329.63, 392.00, 493.88] }, // Cmaj7
    { bass: 110.00, notes: [220.00, 277.18, 329.63, 392.00] }  // A7
  ];

  // Gentle café melody plucks (relative frequencies, null = rest)
  const MELODY = [
    523.25, null, 587.33, 659.25,
    587.33, null, 493.88, null,
    493.88, 523.25, 659.25, null,
    554.37, null, 440.00, null
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function getMusicMaster() {
    const c = ensureContext();
    if (!c) return null;
    if (!musicMaster) {
      musicMaster = c.createGain();
      musicMaster.gain.value = musicEnabled ? 0.28 : 0.0001;
      // Warm low-pass filter so it sounds like cozy lo-fi vinyl/rhodes
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1450;
      musicMaster.connect(lp);
      lp.connect(c.destination);
    }
    return musicMaster;
  }

  function playMusicNote(freq, dur, type, vol, startOffset = 0) {
    const c = ensureContext();
    const out = getMusicMaster();
    if (!c || !out || !musicEnabled) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0005, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  function playSoftBrush(startOffset = 0) {
    const c = ensureContext();
    const out = getMusicMaster();
    if (!c || !out || !musicEnabled) return;
    const now = c.currentTime + startOffset;
    const bufferSize = Math.floor(c.sampleRate * 0.045);
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = c.createBufferSource();
    noise.buffer = buffer;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3200;
    const g = c.createGain();
    g.gain.setValueAtTime(0.025, now);
    g.gain.exponentialRampToValueAtTime(0.0005, now + 0.045);
    noise.connect(hp);
    hp.connect(g);
    g.connect(out);
    noise.start(now);
  }

  function tickMusic() {
    if (!musicEnabled) return;
    const bar = Math.floor(musicStep / 4) % CHORDS.length;
    const beat = musicStep % 4;
    const chord = CHORDS[bar];

    // Play warm electric piano chord on beat 0, subtle comp on beat 2
    if (beat === 0) {
      playMusicNote(chord.bass, 1.9, "sine", 0.16);
      chord.notes.forEach((n, idx) => {
        playMusicNote(n, 1.65, "triangle", 0.055, idx * 0.028);
      });
    } else if (beat === 2) {
      chord.notes.slice(1).forEach((n, idx) => {
        playMusicNote(n, 0.75, "sine", 0.032, idx * 0.02);
      });
      playSoftBrush(0);
    } else if (beat === 1 || beat === 3) {
      playSoftBrush(0.02);
    }

    // Gentle café melody note
    const mel = MELODY[musicStep % MELODY.length];
    if (mel) {
      playMusicNote(mel, 0.55, "sine", 0.06, 0.04);
    }

    musicStep = (musicStep + 1) % 16;
  }

  function startMusicIfAllowed() {
    if (!musicEnabled || musicTimer) return;
    ensureContext();
    tickMusic();
    musicTimer = setInterval(tickMusic, 560); // ~107 BPM cozy swing feel
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function tone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
    if (!sfxEnabled) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Auto-start cozy music on first user gesture anywhere on page
  function handleFirstGesture() {
    if (musicEnabled) startMusicIfAllowed();
    window.removeEventListener("pointerdown", handleFirstGesture);
    window.removeEventListener("keydown", handleFirstGesture);
  }
  window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
  window.addEventListener("keydown", handleFirstGesture, { passive: true });

  return {
    setEnabled(val) { sfxEnabled = Boolean(val); },
    isEnabled() { return sfxEnabled; },
    setMusicEnabled(val) {
      musicEnabled = Boolean(val);
      if (musicMaster && ctx) {
        musicMaster.gain.setTargetAtTime(musicEnabled ? 0.28 : 0.0001, ctx.currentTime, 0.08);
      }
      if (musicEnabled) startMusicIfAllowed();
      else stopMusic();
    },
    isMusicEnabled() { return musicEnabled; },
    click() { tone(520, 0.06, "triangle", 0.07); },
    selectRun() {
      tone(340, 0.09, "sawtooth", 0.05);
      tone(280, 0.11, "triangle", 0.06, 0.05);
    },
    selectStay() {
      tone(440, 0.08, "sine", 0.07);
      tone(587, 0.12, "sine", 0.07, 0.05);
    },
    revealGood() {
      tone(523.25, 0.12, "triangle", 0.08, 0);
      tone(659.25, 0.12, "triangle", 0.08, 0.08);
      tone(783.99, 0.22, "triangle", 0.09, 0.16);
    },
    revealMid() {
      tone(440, 0.12, "triangle", 0.07, 0);
      tone(523.25, 0.16, "triangle", 0.07, 0.09);
    },
    revealBad() {
      tone(310, 0.15, "sawtooth", 0.05, 0);
      tone(235, 0.24, "sawtooth", 0.05, 0.12);
    },
    finishFanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, 0.22, "triangle", 0.08, i * 0.09);
      });
    },
    tick() { tone(880, 0.03, "sine", 0.03); }
  };
})();
