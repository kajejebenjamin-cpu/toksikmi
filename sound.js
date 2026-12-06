// Lightweight Web Audio API sound effects (zero external assets)
const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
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

  function tone(freq, duration, type = "sine", gainVal = 0.08, delay = 0) {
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

  return {
    setEnabled(val) { enabled = Boolean(val); },
    isEnabled() { return enabled; },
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
