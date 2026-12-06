// Web Audio API: Catchy 32-Step A/B Istanbul Indie Game Groove + Tactile SFX
const SoundFX = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let musicTimer = null;
  let step = 0;
  let musicMaster = null;

  // 32-step (2-section A + B) bouncy, playful Istanbul indie groove (A minor / Hijaz-touched pop)
  // Step duration = 220ms (~136 BPM 8th-note bounce)
  const BASS_SEQ = [
    // Section A (Am - G - F - E7)
    110.0, null, 110.0, 164.8,  98.0, null,  98.0, 146.8,
     87.3, null,  87.3, 130.8,  82.4, null,  98.0, 123.5,
    // Section B (Dm - Am - F - E7 — lifts energy!)
    146.8, null, 146.8, 220.0, 110.0, null, 130.8, 164.8,
     87.3, null, 110.0, 130.8,  82.4, 103.8, 123.5, 164.8
  ];

  // Catchy playful marimba/pluck melody (A section curious, B section cheeky hook)
  const MELODY_SEQ = [
    // Section A
    440.0, null, 523.3, 587.3,  523.3, null, 493.9, 392.0,
    349.2, null, 440.0, 523.3,  493.9, null, 415.3, null,
    // Section B (higher, brighter hook!)
    587.3, null, 659.3, 698.5,  659.3, null, 523.3, 440.0,
    523.3, 587.3, 659.3, null,  622.3, 659.3, 493.9, null
  ];

  // Warm off-beat chords on steps 0, 4, 8, 12, 16, 20, 24, 28
  const CHORD_MAP = {
    0:  [220.0, 261.6, 329.6], // Am
    4:  [196.0, 246.9, 293.7], // G
    8:  [174.6, 220.0, 261.6], // F
    12: [164.8, 207.7, 246.9], // E
    16: [293.7, 349.2, 440.0], // Dm
    20: [220.0, 261.6, 329.6], // Am
    24: [174.6, 220.0, 261.6], // F
    28: [164.8, 207.7, 293.7]  // E7
  };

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
      musicMaster.gain.value = musicEnabled ? 0.30 : 0.0001;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2800;
      musicMaster.connect(lp);
      lp.connect(c.destination);
    }
    return musicMaster;
  }

  function playPluck(freq, dur, vol, type = "triangle", delay = 0) {
    const c = ensureContext();
    const out = getMusicMaster();
    if (!c || !out || !musicEnabled) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function playKick() {
    const c = ensureContext();
    const out = getMusicMaster();
    if (!c || !out || !musicEnabled) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playHat(accent = false) {
    const c = ensureContext();
    const out = getMusicMaster();
    if (!c || !out || !musicEnabled) return;
    const now = c.currentTime;
    const len = Math.floor(c.sampleRate * (accent ? 0.055 : 0.028));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const hp = c.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = accent ? 2400 : 4800;
    const g = c.createGain();
    g.gain.setValueAtTime(accent ? 0.055 : 0.025, now);
    g.gain.exponentialRampToValueAtTime(0.0008, now + (accent ? 0.055 : 0.028));
    src.connect(hp);
    hp.connect(g);
    g.connect(out);
    src.start(now);
  }

  function tickMusic() {
    if (!musicEnabled) return;
    const s = step % 32;

    // Bouncy soft rhythm: kick on 0, 3, 4, 8, 11, 12... / rim-hat on offbeats
    if (s % 4 === 0 || s % 8 === 3) playKick();
    if (s % 4 === 2) playHat(true);
    else if (s % 2 === 1) playHat(false);

    // Walking bass
    const b = BASS_SEQ[s];
    if (b) playPluck(b, 0.24, 0.15, "sine");

    // Warm rhythmic guitar/rhodes stabs
    if (CHORD_MAP[s]) {
      CHORD_MAP[s].forEach((n, idx) => {
        playPluck(n, 0.36, 0.042, "triangle", idx * 0.015);
      });
    } else if (s % 4 === 2 && CHORD_MAP[s - 2]) {
      CHORD_MAP[s - 2].forEach((n) => {
        playPluck(n, 0.16, 0.026, "sine");
      });
    }

    // Playful marimba-like lead melody (octave shimmer on Section B!)
    const m = MELODY_SEQ[s];
    if (m) {
      playPluck(m, 0.28, 0.085, "triangle");
      if (s >= 16) {
        playPluck(m * 2, 0.14, 0.018, "sine", 0.01);
      }
    }

    step = (step + 1) % 32;
  }

  function startMusicIfAllowed() {
    if (!musicEnabled || musicTimer) return;
    ensureContext();
    tickMusic();
    musicTimer = setInterval(tickMusic, 225);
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

  function playApplause(claps = 12, spread = 0.55) {
    if (!sfxEnabled) return;
    const c = ensureContext();
    if (!c) return;
    for (let i = 0; i < claps; i++) {
      const delay = Math.random() * spread;
      const now = c.currentTime + delay;
      const len = Math.floor(c.sampleRate * 0.055);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let j = 0; j < len; j++) {
        d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / len, 1.8);
      }
      const src = c.createBufferSource();
      src.buffer = buf;
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1100 + Math.random() * 1400;
      bp.Q.value = 1.6;
      const g = c.createGain();
      g.gain.setValueAtTime(0.055 + Math.random() * 0.03, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      src.connect(bp);
      bp.connect(g);
      g.connect(c.destination);
      src.start(now);
    }
  }

  function playWompWomp() {
    if (!sfxEnabled) return;
    const c = ensureContext();
    if (!c) return;
    // Classic comedic sad trombone: Bb3 -> A3 -> Ab3 -> G3 with downward bend
    const notes = [
      { f: 233.08, d: 0.24, t: 0.0 },
      { f: 220.00, d: 0.24, t: 0.24 },
      { f: 207.65, d: 0.24, t: 0.48 },
      { f: 196.00, d: 0.52, t: 0.72, bendTo: 181.0 }
    ];
    notes.forEach((n) => {
      const now = c.currentTime + n.t;
      const osc = c.createOscillator();
      const lp = c.createBiquadFilter();
      const g = c.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(n.f, now);
      if (n.bendTo) {
        osc.frequency.exponentialRampToValueAtTime(n.bendTo, now + n.d);
      }
      lp.type = "lowpass";
      lp.frequency.value = 900;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + n.d);
      osc.connect(lp);
      lp.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + n.d + 0.03);
    });
  }

  function playDramaticSplit() {
    if (!sfxEnabled) return;
    // Game-show "Dun-dun!" dramatic hit
    tone(146.83, 0.16, "sawtooth", 0.07, 0);
    tone(110.00, 0.36, "sawtooth", 0.085, 0.16);
    tone(220.00, 0.32, "triangle", 0.06, 0.16);
  }

  function playSlideDown() {
    if (!sfxEnabled) return;
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(580, now);
    osc.frequency.exponentialRampToValueAtTime(195, now + 0.34);
    g.gain.setValueAtTime(0.075, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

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
        musicMaster.gain.setTargetAtTime(musicEnabled ? 0.30 : 0.0001, ctx.currentTime, 0.08);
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
    bullseye() {
      tone(523.25, 0.12, "triangle", 0.09, 0);
      tone(659.25, 0.12, "triangle", 0.09, 0.07);
      tone(783.99, 0.14, "triangle", 0.09, 0.14);
      tone(1046.5, 0.28, "triangle", 0.10, 0.21);
      playApplause(14, 0.55);
    },
    revealGood() {
      tone(523.25, 0.12, "triangle", 0.08, 0);
      tone(659.25, 0.12, "triangle", 0.08, 0.08);
      tone(783.99, 0.22, "triangle", 0.09, 0.16);
      playApplause(8, 0.38);
    },
    revealMid() {
      tone(440, 0.12, "triangle", 0.07, 0);
      tone(523.25, 0.16, "triangle", 0.07, 0.09);
    },
    revealBad() {
      playSlideDown();
    },
    wompWomp() {
      playWompWomp();
    },
    dramaticSplit() {
      playDramaticSplit();
    },
    finishFanfare(score = 70) {
      if (score >= 65) {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          tone(f, 0.24, "triangle", 0.09, i * 0.09);
        });
        playApplause(score >= 85 ? 24 : 14, score >= 85 ? 0.95 : 0.6);
      } else if (score < 45) {
        playWompWomp();
      } else {
        tone(440, 0.15, "triangle", 0.08, 0);
        tone(523.25, 0.22, "triangle", 0.08, 0.12);
      }
    },
    tick() { tone(880, 0.03, "sine", 0.03); }
  };
})();
