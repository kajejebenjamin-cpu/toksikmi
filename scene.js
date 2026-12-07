// Living 5-Act Turkish Street Comedy Scene — 5 Real Illustrated Characters + Istanbul Taksi + Kız Kulesi Fireworks
const Scene = (() => {
  const canvas = document.getElementById("sceneCanvas");
  const ctx = canvas.getContext("2d");

  let w = 0;
  let h = 0;
  let dpr = 1;
  let t = 0;

  let redAlertIntensity = 0;
  let targetRedAlert = 0;
  let shakeMag = 0;
  let stageMood = "idle";
  let liveGuess = 50;
  let targetScore = 0;
  let displayScore = 0;
  let roundTheme = 0; // 0..4 (5 distinct Istanbul evening-to-midnight backdrops!)
  let activeSenLine = "";
  let activeDateLine = "";
  let activeGarsonLine = "";
  let activeTeyzeLine = "";
  let taxiProgress = 0; // 0 (offscreen left) -> 1 (pulled up on promenade!)
  let fireworkTimer = 0;

  const ROUND_THEMES = [
    {
      label: "🌅 Kız Kulesi · 19:30",
      sky: ["#3a2242", "#9e4850", "#e68555", "#ffcf82"],
      sea: ["#8c4b59", "#4f2a42", "#2b1629"],
      celestial: "sun",
      landmark: "kizkulesi",
      starAlpha: 0.18
    },
    {
      label: "🌆 Boğaz Köprüsü · 20:45",
      sky: ["#1b112c", "#4d254a", "#a84952", "#e88e5a"],
      sea: ["#6d3c54", "#3d223b", "#221326"],
      celestial: "dusk",
      landmark: "bridge",
      starAlpha: 0.42
    },
    {
      label: "🌃 Galata Kulesi · 22:00",
      sky: ["#0f142d", "#242c54", "#553f66", "#ad6e5d"],
      sea: ["#3d385c", "#242442", "#15162b"],
      celestial: "crescent",
      landmark: "galata",
      starAlpha: 0.72
    },
    {
      label: "🌙 Moda Sahili · 23:15",
      sky: ["#091024", "#152447", "#263f6b", "#4b6994"],
      sea: ["#2a4269", "#192a4a", "#101b33"],
      celestial: "fullmoon",
      landmark: "moda",
      starAlpha: 0.9
    },
    {
      label: "✨ Gece Yarısı · 00:00",
      sky: ["#080718", "#1a1138", "#3a1e54", "#6b315e"],
      sea: ["#3b234f", "#221436", "#140c24"],
      celestial: "midnight",
      landmark: "finale",
      starAlpha: 1.0
    }
  ];

  function setRoundTheme(idx) {
    roundTheme = Math.max(0, Math.min(ROUND_THEMES.length - 1, Number(idx) || 0));
  }

  const LINES_DATE_BUSTED = ["Abartma ya!", "Şaka yaptım!", "Yanlış anladın!", "Herkes öyle yapıyor!"];
  const LINES_SEN_TOXIC = ["Engel geliyor 🚩", "Masadan kalktım!", "Kırmızı kart! 🚩", "Hesabı ödeyip kaçtım"];
  const LINES_SEN_NORMAL = ["Abartmayalım 💚", "Masum bence 💚", "Şans verilir ✨"];
  const LINES_SEN_BULLSEYE = ["Beni kimse kandıramaz 😎", "Radar şaşmaz! 🎯"];
  const LINES_GARSON = ["Abi bunu deme ya…", "Çaylar soğudu!", "Bu masa kalkar!", "Yuh artık!"];
  const LINES_TEYZE = ["Kaç kızım kaç!", "Ayy rezillik!", "Ben bunun annesini bilirim!", "Hiç yakıştıramadım!"];

  const tableMarkers = [];
  const particles = [];
  const dustPuffs = [];
  const floatingTexts = [];
  const radarRings = [];
  const fireworks = [];
  const bokeh = Array.from({ length: 22 }, (_, i) => ({
    x: Math.random(),
    y: 0.12 + Math.random() * 0.62,
    r: 2 + Math.random() * 4,
    speed: 0.003 + Math.random() * 0.007,
    phase: i * 1.3
  }));

  // ==================== TRANSPARENT GRAPHIC-NOVEL SPRITE LOADER ====================
  const sprites = { sen: null, date: null, garson: null, teyze: null, kedi: null };

  function loadCutoutSprite(url, key, maxH = 360) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const scale = Math.min(1, maxH / img.height);
      const sw = Math.round(img.width * scale);
      const sh = Math.round(img.height * scale);
      const off = document.createElement("canvas");
      off.width = sw;
      off.height = sh;
      const octx = off.getContext("2d", { willReadFrequently: true });
      octx.drawImage(img, 0, 0, sw, sh);

      const imgData = octx.getImageData(0, 0, sw, sh);
      const d = imgData.data;
      const visited = new Uint8Array(sw * sh);
      const stack = [];

      function isBg(idx) {
        const p = idx * 4;
        return d[p] > 230 && d[p + 1] > 230 && d[p + 2] > 230;
      }

      for (let x = 0; x < sw; x++) stack.push(x, (sh - 1) * sw + x);
      for (let y = 0; y < sh; y++) stack.push(y * sw, y * sw + (sw - 1));

      while (stack.length > 0) {
        const idx = stack.pop();
        if (visited[idx]) continue;
        visited[idx] = 1;
        if (!isBg(idx)) continue;
        d[idx * 4 + 3] = 0;
        const x = idx % sw;
        const y = (idx - x) / sw;
        if (x > 0 && !visited[idx - 1]) stack.push(idx - 1);
        if (x < sw - 1 && !visited[idx + 1]) stack.push(idx + 1);
        if (y > 0 && !visited[idx - sw]) stack.push(idx - sw);
        if (y < sh - 1 && !visited[idx + sw]) stack.push(idx + sw);
      }

      // 1px fringe cleanup
      for (let y = 1; y < sh - 1; y++) {
        for (let x = 1; x < sw - 1; x++) {
          const idx = y * sw + x;
          const p = idx * 4;
          if (d[p + 3] > 0 && d[p] > 212 && d[p + 1] > 212 && d[p + 2] > 212) {
            if (
              d[(idx - 1) * 4 + 3] === 0 ||
              d[(idx + 1) * 4 + 3] === 0 ||
              d[(idx - sw) * 4 + 3] === 0 ||
              d[(idx + sw) * 4 + 3] === 0
            ) {
              d[p + 3] = 0;
            }
          }
        }
      }

      octx.putImageData(imgData, 0, 0);
      sprites[key] = off;
    };
    img.src = url;
  }

  loadCutoutSprite("char-sen-woman.jpg", "sen", 380);
  loadCutoutSprite("char-date.jpg", "date", 360);
  loadCutoutSprite("char-garson.jpg", "garson", 340);
  loadCutoutSprite("char-teyze.jpg", "teyze", 340);
  loadCutoutSprite("char-kedi.jpg", "kedi", 220);

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resize);
  resize();

  function setScoreProgress(score, deltaPts = 0) {
    targetScore = Math.max(0, Math.min(100, Number(score) || 0));
    if (deltaPts > 0) {
      floatingTexts.push({
        text: `+${deltaPts} m!`,
        life: 1,
        vy: -1.25,
        yOff: 0,
        color: deltaPts >= 18 ? "#ffd166" : "#fffdf8"
      });
    }
  }

  function setLiveGuess(val) {
    liveGuess = Math.max(0, Math.min(100, Number(val) || 50));
  }

  function setStageMood(mood) {
    stageMood = mood;
    if (mood === "reveal_toxic") {
      activeDateLine = pick(LINES_DATE_BUSTED);
      activeSenLine = pick(LINES_SEN_TOXIC);
      activeGarsonLine = pick(LINES_GARSON);
      activeTeyzeLine = pick(LINES_TEYZE);
    } else if (mood === "reveal_normal") {
      activeDateLine = "";
      activeSenLine = pick(LINES_SEN_NORMAL);
      activeGarsonLine = "";
      activeTeyzeLine = "";
    } else if (mood === "bullseye") {
      activeDateLine = pick(LINES_DATE_BUSTED);
      activeSenLine = pick(LINES_SEN_BULLSEYE);
      activeGarsonLine = pick(LINES_GARSON);
      activeTeyzeLine = pick(LINES_TEYZE);
    } else {
      activeDateLine = "";
      activeSenLine = "";
      activeGarsonLine = "";
      activeTeyzeLine = "";
    }
  }

  function addTableMarker(type, isHighRedFlag) {
    tableMarkers.push({ type, born: t, sway: Math.random() * Math.PI * 2 });
    if (isHighRedFlag) {
      targetRedAlert = 0.52;
      shakeMag = 6.5;
      radarRings.push({ r: 12, life: 1, color: "#e03a2f" });
      setTimeout(() => radarRings.push({ r: 12, life: 1, color: "#ff7262" }), 220);
      setTimeout(() => { targetRedAlert = 0; }, 1600);
    } else if (type === "normal") {
      radarRings.push({ r: 12, life: 1, color: "#4ca35c" });
    }
    spawnBurst(type === "toxic" ? "#e03a2f" : "#4ca35c", isHighRedFlag ? 24 : 14);
  }

  function clearMarkers() {
    tableMarkers.length = 0;
    targetRedAlert = 0;
  }

  function resetStage() {
    stageMood = "idle";
    liveGuess = 50;
    targetScore = 0;
    displayScore = 0;
    roundTheme = 0;
    taxiProgress = 0;
    activeSenLine = "";
    activeDateLine = "";
    activeGarsonLine = "";
    activeTeyzeLine = "";
    tableMarkers.length = 0;
    dustPuffs.length = 0;
    floatingTexts.length = 0;
    radarRings.length = 0;
    fireworks.length = 0;
  }

  function spawnBurst(color, count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.8 + Math.random() * 3.6;
      particles.push({
        x: w * 0.5,
        y: h * 0.48,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        life: 1,
        size: 4 + Math.random() * 4.5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.22,
        color: i % 3 === 0 ? "#ffd166" : color
      });
    }
  }

  function spawnFirework(cx, cy) {
    const palette = ["#ffd166", "#ff6b6b", "#70e000", "#fff4cf", "#ff9f1c"];
    const baseColor = pick(palette);
    for (let i = 0; i < 20; i++) {
      const a = (Math.PI * 2 * i) / 20 + Math.random() * 0.2;
      const sp = 1.2 + Math.random() * 2.6;
      fireworks.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        color: i % 4 === 0 ? "#fffdf8" : baseColor
      });
    }
  }

  function drawSpeechBubble(x, y, text, bgColor = "#fffdf8", textColor = "#241f1c", fontSize = 12) {
    ctx.save();
    ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
    const padX = 10;
    const tw = ctx.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = fontSize + 14;
    const bx = Math.max(bw / 2 + 8, Math.min(w - bw / 2 - 8, x));
    ctx.shadowColor = "rgba(15, 8, 5, 0.3)";
    ctx.shadowBlur = 9;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = bgColor;
    ctx.strokeStyle = "#241f1c";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx - bw / 2, y - bh, bw, bh, 10);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 4.5, y - 0.5);
    ctx.lineTo(bx + 4.5, y - 0.5);
    ctx.lineTo(bx, y + 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.fillText(text, bx, y - 8);
    ctx.restore();
  }

  // Illustrated Yellow Istanbul Taksi (pulls up when score >= 60!)
  function drawIstanbulTaxi(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const engineVib = Math.sin(t * 28) * 0.6;
    ctx.translate(0, engineVib);

    // Shadow
    ctx.fillStyle = "rgba(12, 6, 4, 0.42)";
    ctx.beginPath(); ctx.ellipse(0, 6, 48, 8, 0, 0, Math.PI * 2); ctx.fill();

    // Yellow body
    ctx.fillStyle = "#f4b922";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-44, -22, 88, 24, [10, 14, 5, 5]);
    ctx.fill();
    ctx.stroke();

    // Cabin roof
    ctx.beginPath();
    ctx.moveTo(-26, -22);
    ctx.lineTo(-16, -38);
    ctx.lineTo(18, -38);
    ctx.lineTo(28, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Windows
    ctx.fillStyle = "#3a2e45";
    ctx.beginPath();
    ctx.moveTo(-21, -23); ctx.lineTo(-13, -34); ctx.lineTo(0, -34); ctx.lineTo(0, -23); ctx.closePath();
    ctx.moveTo(4, -23); ctx.lineTo(4, -34); ctx.lineTo(15, -34); ctx.lineTo(23, -23); ctx.closePath();
    ctx.fill();

    // Glowing "TAKSİ" roof sign
    ctx.fillStyle = "#fff4cf";
    ctx.beginPath(); ctx.roundRect(-10, -46, 20, 8, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#22130e";
    ctx.font = "900 5.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TAKSİ", 0, -40);

    // Classic Istanbul checkered taxi stripe
    ctx.fillStyle = "#22130e";
    for (let cx = -32; cx < 32; cx += 10) {
      ctx.fillRect(cx, -12, 5, 4);
      ctx.fillRect(cx + 5, -8, 5, 4);
    }

    // Headlight beam & blinking hazard light (dörtlüler!)
    const hazardOn = Math.sin(t * 9) > 0;
    ctx.fillStyle = "#fff5cc";
    ctx.beginPath(); ctx.arc(41, -13, 3.5, 0, Math.PI * 2); ctx.fill();
    if (hazardOn) {
      ctx.fillStyle = "#ff6b00";
      ctx.beginPath(); ctx.arc(42, -7, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-42, -10, 3, 0, Math.PI * 2); ctx.fill();
    }

    // Wheels
    [-24, 24].forEach((wx) => {
      ctx.fillStyle = "#1c181a";
      ctx.beginPath(); ctx.arc(wx, 2, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#cfc7bd";
      ctx.beginPath(); ctx.arc(wx, 2, 4, 0, Math.PI * 2); ctx.fill();
    });

    // License plate "34 TKS"
    ctx.fillStyle = "#fff";
    ctx.fillRect(-13, -5, 26, 6);
    ctx.fillStyle = "#22130e";
    ctx.font = "bold 5px system-ui, sans-serif";
    ctx.fillText("34 TKS", 0, -0.5);

    ctx.restore();
  }

  function drawTree(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(18, 10, 8, 0.32)";
    ctx.beginPath(); ctx.ellipse(0, 2, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5a3524"; ctx.strokeStyle = "#22130e"; ctx.lineWidth = 2;
    ctx.fillRect(-5, -32, 10, 34); ctx.strokeRect(-5, -32, 10, 34);
    ctx.fillStyle = "#33613c";
    ctx.beginPath(); ctx.arc(0, -48, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#457d4d";
    ctx.beginPath(); ctx.arc(-13, -38, 16, 0, Math.PI * 2); ctx.arc(14, -38, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5c995f";
    ctx.beginPath(); ctx.arc(-5, -52, 12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawStreetLamp(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const cone = ctx.createRadialGradient(0, -76, 4, 0, -76, 72);
    cone.addColorStop(0, "rgba(255, 232, 155, 0.55)");
    cone.addColorStop(0.45, "rgba(255, 196, 105, 0.15)");
    cone.addColorStop(1, "rgba(255, 180, 90, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.arc(0, -76, 72, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#23191c";
    ctx.fillRect(-2.5, -76, 5, 76);
    ctx.fillRect(-7, -4, 14, 5);
    ctx.fillStyle = "#fff4cf"; ctx.strokeStyle = "#23191c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -80, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawNaturalLandmark(x, groundY, ptsText, labelText, reached, isLantern, s) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(14, 8, 5, 0.34)";
    ctx.beginPath(); ctx.ellipse(0, 2, 16, 4.5, 0, 0, Math.PI * 2); ctx.fill();

    if (isLantern) {
      const glowAlpha = reached ? 0.72 : 0.32;
      const halo = ctx.createRadialGradient(18, -76, 3, 18, -76, reached ? 58 : 34);
      halo.addColorStop(0, `rgba(255, 224, 130, ${glowAlpha})`);
      halo.addColorStop(1, "rgba(255, 190, 90, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(18, -76, reached ? 58 : 34, 0, Math.PI * 2); ctx.fill();

      ctx.strokeStyle = "#23191c"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, -86); ctx.quadraticCurveTo(0, -96, 18, -90); ctx.stroke();
      ctx.fillStyle = reached ? "#ffe07d" : "#f5dca0"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(12, -84, 12, 14, 4); ctx.fill(); ctx.stroke();

      ctx.fillStyle = reached ? "#dfa136" : "#f3e7cf"; ctx.strokeStyle = "#3a2318"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-28, -58, 62, 26, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#241914"; ctx.textAlign = "center";
      ctx.font = "bold 10.5px Georgia, serif"; ctx.fillText(ptsText, 3, -46);
      ctx.font = "italic bold 9.5px Georgia, serif"; ctx.fillText(labelText, 3, -36);
    } else {
      ctx.fillStyle = "#6b422a"; ctx.strokeStyle = "#241610"; ctx.lineWidth = 2;
      ctx.fillRect(-3.5, -56, 7, 58); ctx.strokeRect(-3.5, -56, 7, 58);
      ctx.fillStyle = "#4a8a52";
      [[-5, -16], [5, -24], [-4, -34], [5, -42]].forEach(([ix, iy]) => {
        ctx.beginPath(); ctx.ellipse(ix, iy, 5, 3, ix * 0.1, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = reached ? "#4a8a52" : "#f3e7cf"; ctx.strokeStyle = "#3a2318"; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-34, -56); ctx.lineTo(26, -56); ctx.lineTo(26, -32); ctx.lineTo(-34, -32); ctx.lineTo(-42, -44);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = reached ? "#fffdf8" : "#2b1c15"; ctx.textAlign = "center";
      ctx.font = "bold 10.5px Georgia, serif"; ctx.fillText(ptsText, -4, -45);
      ctx.font = "italic bold 9.5px Georgia, serif"; ctx.fillText(labelText, -4, -35);
    }
    ctx.restore();
  }

  function drawSkyAndIstanbul(horizonY) {
    const theme = ROUND_THEMES[roundTheme] || ROUND_THEMES[0];
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    sky.addColorStop(0, theme.sky[0]);
    sky.addColorStop(0.34, theme.sky[1]);
    sky.addColorStop(0.72, theme.sky[2]);
    sky.addColorStop(1, theme.sky[3]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 14);

    redAlertIntensity += (targetRedAlert - redAlertIntensity) * 0.06;
    if (redAlertIntensity > 0.01) {
      ctx.fillStyle = `rgba(220, 42, 34, ${redAlertIntensity * 0.25})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Celestial body per round (Setting sun -> Dusk glow -> Crescent -> Bright Full Moon -> Starry Midnight)
    const sunX = theme.celestial === "fullmoon" ? w * 0.72 : w * 0.65;
    const sunY = theme.celestial === "fullmoon" ? horizonY * 0.42 : horizonY - 14;
    if (theme.celestial === "sun" || theme.celestial === "dusk") {
      const sunR = Math.min(w, h) * (theme.celestial === "sun" ? 0.17 : 0.14);
      const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.08, sunX, sunY, sunR * 2.5);
      glow.addColorStop(0, "rgba(255, 249, 218, 0.95)");
      glow.addColorStop(0.3, "rgba(255, 208, 130, 0.45)");
      glow.addColorStop(1, "rgba(235, 130, 95, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (theme.celestial === "fullmoon") {
      const mGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 92);
      mGlow.addColorStop(0, "rgba(235, 245, 255, 0.92)");
      mGlow.addColorStop(0.3, "rgba(180, 215, 255, 0.35)");
      mGlow.addColorStop(1, "rgba(120, 170, 235, 0)");
      ctx.fillStyle = mGlow;
      ctx.beginPath(); ctx.arc(sunX, sunY, 92, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f4f8ff";
      ctx.beginPath(); ctx.arc(sunX, sunY, 22, 0, Math.PI * 2); ctx.fill();
    } else if (theme.celestial === "crescent") {
      const cx = w * 0.74; const cy = horizonY * 0.38;
      ctx.fillStyle = "#fff4cf";
      ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = theme.sky[1];
      ctx.beginPath(); ctx.arc(cx + 7, cy - 3, 14, 0, Math.PI * 2); ctx.fill();
    }

    // Shooting star on Midnight Finale (Vaka 5/5)
    if (theme.celestial === "midnight") {
      const sCycle = (t * 0.45) % 1;
      if (sCycle < 0.25) {
        const sx = w * 0.2 + sCycle * w * 1.4;
        const sy = horizonY * 0.18 + sCycle * 90;
        ctx.strokeStyle = "rgba(255, 248, 220, 0.85)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 28, sy - 10); ctx.stroke();
      }
    }

    // Celebration Fireworks behind Kız Kulesi when 85+ reached OR on Vaka 5/5 finale!
    if (displayScore >= 85 || (roundTheme === 4 && stageMood !== "idle")) {
      fireworkTimer += 0.016;
      if (fireworkTimer > 1.35) {
        fireworkTimer = 0;
        spawnFirework(w * (0.24 + Math.random() * 0.48), horizonY * (0.3 + Math.random() * 0.35));
      }
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const fw = fireworks[i];
      fw.x += fw.vx; fw.y += fw.vy; fw.vy += 0.03; fw.life -= 0.018;
      if (fw.life <= 0) { fireworks.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = fw.life;
      ctx.fillStyle = fw.color;
      ctx.beginPath(); ctx.arc(fw.x, fw.y, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Twinkling stars scaled by time of evening
    for (let i = 0; i < 28; i++) {
      const sx = (i * 97 + 29) % w;
      const sy = 10 + ((i * 41) % Math.max(40, horizonY * 0.55));
      const a = (0.25 + Math.sin(t * 2.1 + i * 1.4) * 0.35) * theme.starAlpha;
      ctx.fillStyle = `rgba(255, 248, 224, ${Math.max(0.02, a)})`;
      ctx.beginPath(); ctx.arc(sx, sy, i % 4 === 0 ? 1.7 : 1, 0, Math.PI * 2); ctx.fill();
    }

    // Distant Istanbul Hills
    ctx.fillStyle = roundTheme >= 3 ? "#191c33" : "#361e35";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.quadraticCurveTo(w * 0.18, horizonY - 40, w * 0.38, horizonY - 14);
    ctx.quadraticCurveTo(w * 0.62, horizonY - 42, w * 0.85, horizonY - 16);
    ctx.lineTo(w, horizonY - 26); ctx.lineTo(w, horizonY + 8); ctx.lineTo(0, horizonY + 8);
    ctx.closePath(); ctx.fill();

    // Glowing city hillside lights (brighter at night!)
    if (roundTheme >= 1) {
      for (let i = 0; i < 26; i++) {
        const wx = (i * 57 + 19) % w;
        const wy = horizonY - 4 - ((i * 11) % 14);
        ctx.fillStyle = `rgba(255, 224, 150, ${0.35 + roundTheme * 0.14})`;
        ctx.fillRect(wx, wy, 2.4, 2.4);
      }
    }

    // Featured Iconic Landmark per Round!
    if (theme.landmark === "galata") {
      // Grand illuminated Galata Tower focal silhouette (Vaka 3/5)
      const gx = w * 0.36; const gy = horizonY - 8;
      const gg = ctx.createRadialGradient(gx, gy - 44, 6, gx, gy - 44, 64);
      gg.addColorStop(0, "rgba(255, 214, 130, 0.45)"); gg.addColorStop(1, "rgba(255, 190, 90, 0)");
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(gx, gy - 44, 64, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#1a172b";
      ctx.fillRect(gx - 13, gy - 60, 26, 62);
      ctx.beginPath(); ctx.moveTo(gx - 17, gy - 60); ctx.lineTo(gx, gy - 90); ctx.lineTo(gx + 17, gy - 60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd97d";
      for (let wy = -52; wy <= -18; wy += 12) {
        ctx.fillRect(gx - 6, gy + wy, 4, 5);
        ctx.fillRect(gx + 2, gy + wy, 4, 5);
      }
    } else {
      const gx = w * 0.14; const gy = horizonY - 24;
      ctx.fillStyle = "#201426";
      ctx.fillRect(gx - 7, gy - 36, 14, 38);
      ctx.beginPath(); ctx.moveTo(gx - 10, gy - 36); ctx.lineTo(gx, gy - 54); ctx.lineTo(gx + 10, gy - 36); ctx.closePath(); ctx.fill();
    }

    const mx = w * 0.84; const my = horizonY - 15;
    ctx.fillStyle = roundTheme >= 3 ? "#14182b" : "#261426";
    ctx.beginPath(); ctx.arc(mx, my - 4, 18, Math.PI, 0); ctx.fill();
    ctx.fillRect(mx - 25, my - 34, 3, 32); ctx.fillRect(mx + 22, my - 34, 3, 32);

    // Bosphorus Bridge (extra prominent on Vaka 2/5 & 5/5)
    if (theme.landmark === "bridge" || theme.landmark === "finale" || theme.landmark === "kizkulesi") {
      const bw = Math.min(w * 0.64, 520);
      const bx0 = (w - bw) / 2;
      const by = horizonY - 4;
      ctx.strokeStyle = "rgba(32, 16, 34, 0.88)"; ctx.lineWidth = 3;
      [bx0 + bw * 0.24, bx0 + bw * 0.76].forEach((tx) => {
        ctx.beginPath();
        ctx.moveTo(tx, by + 10); ctx.lineTo(tx, by - 50);
        ctx.moveTo(tx + 9, by + 10); ctx.lineTo(tx + 9, by - 50);
        ctx.moveTo(tx, by - 34); ctx.lineTo(tx + 9, by - 34);
        ctx.stroke();
      });
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx0, by + 2);
      ctx.quadraticCurveTo(bx0 + bw * 0.12, by - 10, bx0 + bw * 0.24 + 4, by - 48);
      ctx.quadraticCurveTo(bx0 + bw * 0.5, by + 4, bx0 + bw * 0.76 + 4, by - 48);
      ctx.quadraticCurveTo(bx0 + bw * 0.88, by - 10, bx0 + bw, by + 2);
      ctx.stroke();
      ctx.fillStyle = "#241324"; ctx.fillRect(bx0 - 14, by + 1, bw + 28, 3.5);
      for (let lx = bx0; lx <= bx0 + bw; lx += 22) {
        const p = 0.55 + Math.sin(t * 2.4 + lx * 0.05) * 0.35;
        ctx.fillStyle = Math.floor(lx) % 44 === 0 ? `rgba(255, 105, 120, ${p})` : `rgba(255, 224, 150, ${p})`;
        ctx.beginPath(); ctx.arc(lx, by - 1, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Sea colored by current round theme
    const seaH = 42;
    const sea = ctx.createLinearGradient(0, horizonY, 0, horizonY + seaH);
    sea.addColorStop(0, theme.sea[0]); sea.addColorStop(0.5, theme.sea[1]); sea.addColorStop(1, theme.sea[2]);
    ctx.fillStyle = sea; ctx.fillRect(0, horizonY, w, seaH);

    // Golden sunset or Silver moonlight reflection ripples
    ctx.fillStyle = theme.celestial === "fullmoon" ? "rgba(215, 235, 255, 0.38)" : "rgba(255, 225, 160, 0.36)";
    for (let i = 0; i < 6; i++) {
      const ry = horizonY + 5 + i * 6;
      const rw = (68 - i * 7) + Math.sin(t * 2.8 + i * 1.1) * 12;
      ctx.fillRect(sunX - rw / 2, ry, rw, 2.2);
    }

    // Kız Kulesi (featured on Vaka 1/5, 4/5 & 5/5)
    if (theme.landmark === "kizkulesi" || theme.landmark === "moda" || theme.landmark === "finale") {
      const kx = w * 0.34; const ky = horizonY + 14;
      const kg = ctx.createRadialGradient(kx, ky - 22, 4, kx, ky - 22, 52);
      kg.addColorStop(0, "rgba(255, 215, 140, 0.44)"); kg.addColorStop(1, "rgba(255, 180, 100, 0)");
      ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(kx, ky - 22, 52, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#261524";
      ctx.beginPath(); ctx.ellipse(kx, ky + 2, 34, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(kx - 20, ky - 10, 40, 12);
      ctx.fillRect(kx - 8, ky - 34, 16, 26);
      ctx.beginPath(); ctx.moveTo(kx - 10, ky - 34); ctx.quadraticCurveTo(kx, ky - 46, kx + 10, ky - 34); ctx.closePath(); ctx.fill();
      ctx.fillRect(kx - 1, ky - 52, 2, 10);
      ctx.fillStyle = "#ffd97d";
      ctx.fillRect(kx - 3, ky - 28, 2.5, 4); ctx.fillRect(kx + 1, ky - 28, 2.5, 4);
      ctx.fillRect(kx - 14, ky - 6, 3, 3); ctx.fillRect(kx + 11, ky - 6, 3, 3);
      ctx.fillStyle = "rgba(255, 218, 130, 0.28)";
      ctx.fillRect(kx - 6, ky + 9, 12, 2); ctx.fillRect(kx - 4, ky + 14, 8, 1.8);
    }

    const fx = ((t * 17) % (w + 120)) - 60;
    const fy = horizonY + 22;
    ctx.fillStyle = "#1d121d"; ctx.fillRect(fx, fy, 36, 6);
    ctx.fillStyle = "#f7ead0"; ctx.fillRect(fx + 5, fy - 6, 24, 6);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(fx + 8, fy - 4, 4, 3); ctx.fillRect(fx + 15, fy - 4, 4, 3); ctx.fillRect(fx + 22, fy - 4, 4, 3);

    // Subtle location/time chapter badge on left horizon
    ctx.save();
    ctx.font = "bold 10.5px system-ui, sans-serif";
    const lw = ctx.measureText(theme.label).width + 16;
    ctx.fillStyle = "rgba(24, 15, 24, 0.45)";
    ctx.beginPath(); ctx.roundRect(12, horizonY - 22, lw, 20, 10); ctx.fill();
    ctx.fillStyle = "rgba(255, 248, 232, 0.9)";
    ctx.textAlign = "left";
    ctx.fillText(theme.label, 20, horizonY - 9);
    ctx.restore();

    // Drifting clouds
    ctx.fillStyle = roundTheme >= 3 ? "rgba(160, 185, 225, 0.14)" : "rgba(255, 214, 178, 0.2)";
    for (let c = 0; c < 3; c++) {
      const cx = ((t * (9 + c * 3.5) + c * w * 0.36) % (w + 260)) - 130;
      const cy = horizonY * (0.24 + c * 0.16);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 74 + c * 18, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy - 7, 42, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gliding Istanbul seagulls
    ctx.strokeStyle = roundTheme >= 3 ? "rgba(220, 232, 255, 0.45)" : "rgba(42, 22, 34, 0.72)";
    ctx.lineWidth = 1.8;
    for (let b = 0; b < 4; b++) {
      const bx = ((t * (22 + b * 6) + b * 190) % (w + 140)) - 70;
      const by = horizonY * (0.28 + b * 0.11) + Math.sin(t * 2.4 + b * 1.7) * 9;
      const flap = Math.sin(t * 7 + b * 2.1) * 4.5;
      ctx.beginPath();
      ctx.moveTo(bx - 8, by + flap);
      ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 3, by - 4, bx + 8, by + flap);
      ctx.stroke();
    }
  }

  function drawWorld(horizonY) {
    const floorTop = horizonY + 38;
    const isDesktop = w >= 720;
    const s = Math.max(0.92, Math.min(1.42, Math.min(w / 520, h / 560)));
    const groundY = isDesktop ? Math.min(h * 0.62, floorTop + 140) : Math.min(h * 0.58, floorTop + 96);

    // Park grass + perspective boardwalk
    const lawnGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    lawnGrad.addColorStop(0, "#4f7a44"); lawnGrad.addColorStop(0.35, "#3b5f35"); lawnGrad.addColorStop(1, "#243b22");
    ctx.fillStyle = lawnGrad; ctx.fillRect(0, floorTop, w, h - floorTop);

    const roadGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    roadGrad.addColorStop(0, "#d7b487"); roadGrad.addColorStop(0.55, "#b98d5f"); roadGrad.addColorStop(1, "#8c6440");
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(w * 0.44, floorTop); ctx.lineTo(w * 0.56, floorTop);
    ctx.lineTo(w * 0.92, h); ctx.lineTo(w * 0.08, h);
    ctx.closePath(); ctx.fill();

    ctx.fillStyle = "#6c4836"; ctx.strokeStyle = "#22130e"; ctx.lineWidth = 2;
    ctx.fillRect(0, floorTop - 4, w, 9); ctx.strokeRect(0, floorTop - 4, w, 9);

    if (isDesktop) {
      drawTree(w * 0.05, groundY - 6, s * 0.92);
      drawTree(w * 0.17, floorTop + 34, s * 0.60);
      drawTree(w * 0.95, groundY + 6, s * 0.92);
      drawTree(w * 0.85, floorTop + 36, s * 0.60);
      drawStreetLamp(w * 0.27, floorTop + 42, s * 0.70);
      drawStreetLamp(w * 0.73, floorTop + 42, s * 0.70);
    } else {
      drawTree(w * 0.07, floorTop + 28, 0.52);
      drawTree(w * 0.93, floorTop + 28, 0.52);
    }

    const trackPad = isDesktop ? Math.max(115, w * 0.12) : 34;
    const tableX = w - trackPad - (isDesktop ? 105 : 52);
    const startX = tableX - (isDesktop ? 115 : 58);
    const endX = trackPad + (isDesktop ? 62 : 30);
    const trackSpan = Math.max(130, startX - endX);

    // ===== ACT 4 EVENT: YELLOW ISTANBUL TAKSİ PULLS UP AT 60+ m! =====
    const taxiTarget = displayScore >= 60 ? 1 : 0;
    taxiProgress += (taxiTarget - taxiProgress) * 0.04;
    if (taxiProgress > 0.02) {
      const taxiX = -80 + taxiProgress * (endX + 68);
      const taxiY = floorTop + 44 * s;
      drawIstanbulTaxi(taxiX, taxiY, s * 0.78);
      if (taxiProgress > 0.85 && Math.sin(t * 2.2) > 0.5) {
        drawSpeechBubble(taxiX + 12, taxiY - 42 * s, "Bip bip! 🚕", "#f4b922", "#22130e", 11);
      }
    }

    // ===== PATROLLING ÇAYCI ABİ (WALKS ACROSS TERRACE WITH TEA TRAY!) =====
    if (sprites.garson) {
      // Smooth patrol loop along upper terrace behind the main action
      const patrolSpan = Math.max(140, w * 0.42);
      const patrolWave = (Math.sin(t * 0.36) + 1) * 0.5; // 0..1 smoothly back and forth
      const garsonDir = Math.cos(t * 0.36) >= 0 ? -1 : 1; // flips sprite to face walking direction!
      const garsonX = (w * 0.32) + (1 - patrolWave) * patrolSpan;
      const garsonY = floorTop + 56 * s;
      const gBounce = Math.abs(Math.sin(t * 6.5)) * 3.5;
      const gh = 86 * s;
      const gw = (sprites.garson.width / sprites.garson.height) * gh;

      ctx.save();
      ctx.fillStyle = "rgba(12, 6, 4, 0.3)";
      ctx.beginPath(); ctx.ellipse(garsonX, garsonY + 4, 18 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.translate(garsonX, garsonY + 6 - gBounce);
      ctx.scale(garsonDir, 1); // naturally walks both ways!
      ctx.drawImage(sprites.garson, -gw / 2, -gh, gw, gh);
      ctx.restore();

      if ((stageMood === "reveal_toxic" || stageMood === "bullseye") && activeGarsonLine && isDesktop) {
        drawSpeechBubble(garsonX, garsonY - gh - 4, activeGarsonLine, "#f7f1e3", "#241f1c", 11);
      }
    }

    // ===== MERAKLI TEYZE (POPS OUT FROM LEFT TREE WHEN DRAMA HEATS UP!) =====
    const showTeyze = displayScore >= 30 || liveGuess >= 76 || stageMood === "reveal_toxic" || stageMood === "bullseye";
    if (sprites.teyze && showTeyze) {
      const teyzeX = isDesktop ? Math.max(58, endX - 42) : 34;
      const teyzeY = groundY + 14 * s;
      const tBounce = Math.sin(t * 4.5) * 2.2;
      const th = (isDesktop ? 104 : 82) * s;
      const tw = (sprites.teyze.width / sprites.teyze.height) * th;

      ctx.save();
      ctx.fillStyle = "rgba(12, 6, 4, 0.36)";
      ctx.beginPath(); ctx.ellipse(teyzeX, teyzeY + 4, 20 * s, 5.5 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(sprites.teyze, teyzeX - tw / 2, teyzeY + 6 - th + tBounce, tw, th);
      ctx.restore();

      if ((stageMood === "reveal_toxic" || stageMood === "bullseye") && activeTeyzeLine) {
        drawSpeechBubble(teyzeX + 18, teyzeY - th - 2, activeTeyzeLine, "#fff3cd", "#8a2c1e", 11);
      }
    }

    // Natural Istanbul Landmarks (65 m & 85 m)
    const sign65X = startX - trackSpan * 0.62;
    const sign85X = startX - trackSpan * 0.90;
    drawNaturalLandmark(sign65X, groundY - 6 * s, "65 m", "Uyanık", displayScore >= 65, false, s * 0.9);
    drawNaturalLandmark(sign85X, groundY - 8 * s, "85 m", "Dedektör", displayScore >= 85, true, s * 0.94);

    // Smooth walking progress
    const diff = targetScore - displayScore;
    const isWalking = Math.abs(diff) > 0.35;
    if (isWalking) {
      displayScore += diff * 0.065;
      if (Math.random() < 0.34) {
        const curX = startX - trackSpan * Math.min(1, displayScore / 95);
        dustPuffs.push({ x: curX + 12 * s, y: groundY + 12 * s, r: (3 + Math.random() * 3.5) * s, life: 1 });
      }
    } else {
      displayScore = targetScore;
    }

    // Radar pulse rings
    for (let i = radarRings.length - 1; i >= 0; i--) {
      const rr = radarRings[i];
      rr.r += 3 * s; rr.life -= 0.024;
      if (rr.life <= 0) { radarRings.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = rr.color; ctx.globalAlpha = rr.life * 0.72; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(tableX, groundY + 6 * s, rr.r, rr.r * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // ===== RIGHT: CAFÉ UMBRELLA + BISTRO TABLE + ILLUSTRATED DATE SPRITE =====
    ctx.save();
    ctx.translate(tableX, groundY);
    ctx.scale(s, s);

    const umbSway = Math.sin(t * 2.1) * 0.025;
    ctx.save();
    ctx.translate(16, -10);
    ctx.rotate(umbSway);
    ctx.fillStyle = "#3a2319"; ctx.fillRect(-2, -102, 4, 122);
    ctx.strokeStyle = "#22130e"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -94, 58, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = "#c8372d"; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f7f1e3";
    ctx.beginPath(); ctx.moveTo(0, -152); ctx.lineTo(-28, -94); ctx.lineTo(-12, -94); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -152); ctx.lineTo(12, -94); ctx.lineTo(28, -94); ctx.closePath(); ctx.fill();
    ctx.restore();

    ctx.fillStyle = "rgba(12, 6, 4, 0.42)";
    ctx.beginPath(); ctx.ellipse(0, 14, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#26150f"; ctx.fillRect(-4, -2, 8, 18);

    const ty = -20;
    ctx.fillStyle = "#f7f1e3";
    ctx.beginPath(); ctx.roundRect(-36, ty, 72, 21, [8, 8, 4, 4]); ctx.fill();
    ctx.fillStyle = "#c8372d";
    for (let cx = -32; cx < 30; cx += 16) {
      ctx.fillRect(cx, ty + 2, 8, 9); ctx.fillRect(cx + 8, ty + 11, 8, 8);
    }
    ctx.strokeRect(-36, ty, 72, 21);

    const flick = Math.sin(t * 12) * 1.2;
    ctx.fillStyle = "#fff5dc"; ctx.fillRect(-3, ty - 12, 6, 12);
    ctx.fillStyle = "#ffb703";
    ctx.beginPath(); ctx.ellipse(flick * 0.3, ty - 16, 2.8, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255, 248, 232, 0.45)"; ctx.lineWidth = 1.6;
    for (let st = 0; st < 2; st++) {
      const sOff = (t * 15 + st * 14) % 24;
      const sx = -20 + st * 40;
      ctx.beginPath();
      ctx.moveTo(sx, ty - 6 - sOff * 0.35);
      ctx.quadraticCurveTo(sx + Math.sin(t * 3 + st) * 4, ty - 16 - sOff * 0.5, sx, ty - 26 - sOff * 0.6);
      ctx.stroke();
    }

    tableMarkers.slice(-5).forEach((m, i) => {
      const fx = -24 + i * 12;
      const sway = Math.sin(t * 4 + m.sway) * 2.2;
      ctx.strokeStyle = "#22130e"; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(fx, ty); ctx.lineTo(fx, ty - 22); ctx.stroke();
      if (m.type === "toxic") {
        ctx.fillStyle = "#e0352b";
        ctx.beginPath(); ctx.moveTo(fx, ty - 22); ctx.lineTo(fx + 12 + sway, ty - 17); ctx.lineTo(fx, ty - 13); ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = "#4ca35c";
        ctx.beginPath(); ctx.arc(fx, ty - 22, 4.2, 0, Math.PI * 2); ctx.fill();
      }
    });

    // Illustrated Date Character + continuous floating notifications
    const shake = stageMood === "reveal_toxic" ? Math.sin(t * 26) * 2.5 : 0;
    const scrollBob = Math.sin(t * 4.2) * 2.4;
    const scrollTilt = Math.sin(t * 2.8) * 0.032;
    if (sprites.date) {
      const dh = 114;
      const dw = (sprites.date.width / sprites.date.height) * dh;
      ctx.fillStyle = "rgba(12, 6, 4, 0.38)";
      ctx.beginPath(); ctx.ellipse(46, 16, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(46 + shake, 19);
      ctx.rotate(scrollTilt);
      ctx.drawImage(sprites.date, -dw / 2, -dh + scrollBob, dw, dh);
      ctx.restore();
    }
    ["💬", "❤️", "🔔"].forEach((em, idx) => {
      const cycle = ((t * 0.45 + idx * 0.33) % 1);
      const ny = -48 - cycle * 42;
      const nx = 22 + Math.sin(t * 3 + idx * 2) * 7;
      ctx.save();
      ctx.globalAlpha = cycle < 0.2 ? cycle * 5 : (1 - cycle) * 1.1;
      ctx.font = "12px Georgia"; ctx.fillText(em, nx, ny);
      ctx.restore();
    });
    if (stageMood === "reveal_toxic") {
      ctx.font = "16px Georgia"; ctx.fillText("💧", 64, -76 + (t * 16 % 12));
    }
    ctx.restore();

    // ===== GLOWING TOKSIK METRE RIBBON + FOOTPRINTS =====
    const sliderNudge = ((liveGuess - 50) / 50) * 16 * s;
    const senX = Math.max(endX, Math.min(startX + 6, startX - trackSpan * Math.min(1, displayScore / 95) - sliderNudge));
    const walkBounce = isWalking ? Math.abs(Math.sin(t * 14)) * 7 : Math.abs(Math.sin(t * 3.6)) * 2.8;
    const walkTilt = isWalking ? Math.sin(t * 14) * 0.05 : Math.sin(t * 3.6) * 0.018;

    const tetherStart = tableX - 38 * s;
    const tetherEnd = senX + 24 * s;
    const tetherLen = tetherStart - tetherEnd;
    if (displayScore > 1 && tetherLen > 12) {
      const meterGrad = ctx.createLinearGradient(tetherStart, 0, tetherEnd, 0);
      meterGrad.addColorStop(0, "rgba(200, 55, 45, 0.85)");
      meterGrad.addColorStop(0.65, "rgba(223, 161, 54, 0.92)");
      meterGrad.addColorStop(1, "rgba(76, 163, 92, 0.95)");

      ctx.save();
      ctx.strokeStyle = "#22130e"; ctx.lineWidth = 8 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(tetherStart, groundY + 11 * s); ctx.lineTo(tetherEnd, groundY + 11 * s); ctx.stroke();
      ctx.strokeStyle = meterGrad; ctx.lineWidth = 5 * s;
      ctx.beginPath(); ctx.moveTo(tetherStart, groundY + 11 * s); ctx.lineTo(tetherEnd, groundY + 11 * s); ctx.stroke();
      ctx.strokeStyle = "rgba(255, 250, 235, 0.65)"; ctx.lineWidth = 2.2 * s;
      ctx.setLineDash([6, 12]); ctx.lineDashOffset = t * 28;
      ctx.beginPath(); ctx.moveTo(tetherStart, groundY + 11 * s); ctx.lineTo(tetherEnd, groundY + 11 * s); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(36, 22, 16, 0.42)";
      const stepGap = 20 * s;
      for (let fx = tetherStart - stepGap; fx > tetherEnd + 10 * s; fx -= stepGap) {
        const alt = Math.floor((tetherStart - fx) / stepGap) % 2 === 0 ? -3 * s : 3 * s;
        ctx.beginPath(); ctx.ellipse(fx, groundY + 18 * s + alt, 4.5 * s, 2.2 * s, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      const midTetherX = (tetherEnd + tetherStart) / 2;
      if (tetherLen > 46) {
        ctx.fillStyle = displayScore >= 85 ? "#dfa136" : displayScore >= 65 ? "#3f7d4c" : "#f7f1e3";
        ctx.strokeStyle = "#22130e"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(midTetherX - 28, groundY - 2 * s, 56, 24, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = displayScore >= 65 && displayScore < 85 ? "#fffdf8" : "#22130e";
        ctx.font = "900 12px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`${Math.round(displayScore)} m`, midTetherX, groundY - 2 * s + 16);
      }
    }

    for (let i = dustPuffs.length - 1; i >= 0; i--) {
      const d = dustPuffs[i];
      d.life -= 0.04; d.r += 0.22;
      if (d.life <= 0) { dustPuffs.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(247, 241, 227, ${d.life * 0.55})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }

    // ===== ILLUSTRATED WOMAN CHARACTER WALKING AWAY =====
    ctx.save();
    ctx.translate(senX, groundY);
    ctx.scale(s, s);
    const shScale = 1 - walkBounce * 0.025;
    ctx.fillStyle = "rgba(12, 6, 4, 0.42)";
    ctx.beginPath(); ctx.ellipse(0, 15, 24 * shScale, 7 * shScale, 0, 0, Math.PI * 2); ctx.fill();

    if (sprites.sen) {
      const sh2 = 122;
      const sw2 = (sprites.sen.width / sprites.sen.height) * sh2;
      ctx.save();
      ctx.translate(0, 18 - walkBounce);
      ctx.rotate(walkTilt);
      ctx.drawImage(sprites.sen, -sw2 / 2, -sh2, sw2, sh2);
      ctx.restore();
    }
    if (displayScore >= 85) {
      ctx.font = "19px Georgia"; ctx.textAlign = "center";
      ctx.fillText("👑", -2, -108 - walkBounce - Math.sin(t * 4) * 2);
    }
    ctx.restore();

    // ===== STROLLING ISTANBUL GINGER TABBY CAT (FOREGROUND!) =====
    if (sprites.kedi) {
      const catSpan = Math.max(120, w * 0.55);
      const catCycle = (Math.sin(t * 0.28 + 1.2) + 1) * 0.5;
      const catDir = Math.cos(t * 0.28 + 1.2) >= 0 ? 1 : -1;
      const catX = w * 0.22 + catCycle * catSpan;
      const catY = groundY + 32 * s;
      const cBounce = Math.abs(Math.sin(t * 5.2)) * 2.2;
      const ch = 46 * s;
      const cw = (sprites.kedi.width / sprites.kedi.height) * ch;

      ctx.save();
      ctx.fillStyle = "rgba(12, 6, 4, 0.3)";
      ctx.beginPath(); ctx.ellipse(catX, catY + 2, 16 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.translate(catX, catY + 4 - cBounce);
      ctx.scale(catDir, 1);
      ctx.drawImage(sprites.kedi, -cw / 2, -ch, cw, ch);
      ctx.restore();
    }

    // Floating "+20 m!" pop-ups
    const senTopY = groundY - 118 * s;
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.yOff += ft.vy; ft.life -= 0.018;
      if (ft.life <= 0) { floatingTexts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = ft.life;
      ctx.font = "900 20px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.strokeStyle = "#22130e"; ctx.lineWidth = 4;
      ctx.strokeText(ft.text, senX, senTopY + ft.yOff);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, senX, senTopY + ft.yOff);
      ctx.restore();
    }

    // Main Dialogue Bubbles
    const dateBubbleY = groundY - 102 * s;
    const senBubbleY = groundY - 112 * s;
    if (stageMood === "bullseye") {
      if (activeDateLine) drawSpeechBubble(tableX + 38 * s, dateBubbleY, activeDateLine, "#fffdf8", "#c8372d");
      drawSpeechBubble(senX, senBubbleY, activeSenLine || "Radar şaşmaz! 🎯", "#dfa136", "#241f1c");
    } else if (stageMood === "reveal_toxic") {
      drawSpeechBubble(tableX + 38 * s, dateBubbleY, activeDateLine || "Şaka yaptım!", "#fffdf8", "#c8372d");
      drawSpeechBubble(senX, senBubbleY, activeSenLine || "Kalkıyorum 🚩", "#c8372d", "#fffdf8");
    } else if (stageMood === "reveal_normal") {
      drawSpeechBubble(senX, senBubbleY, activeSenLine || "Abartmayalım 💚", "#3f7d4c", "#fffdf8");
    } else if (liveGuess >= 82) {
      drawSpeechBubble(senX, senBubbleY, "Kaçıyorum! 🚩", "#c8372d", "#fffdf8");
    } else if (liveGuess >= 65) {
      drawSpeechBubble(senX, senBubbleY, "Şüpheli… 👀", "#fffdf8", "#241f1c");
    } else if (liveGuess <= 28) {
      drawSpeechBubble(senX, senBubbleY, "Gayet normal 💚", "#3f7d4c", "#fffdf8");
    }
  }

  function drawBokehAndParticles() {
    bokeh.forEach((b) => {
      b.x = (b.x + b.speed * 0.08) % 1;
      const bx = b.x * w;
      const by = b.y * h + Math.sin(t * 1.4 + b.phase) * 8;
      const a = 0.12 + Math.sin(t * 2 + b.phase) * 0.08;
      ctx.fillStyle = `rgba(255, 224, 150, ${a})`;
      ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2); ctx.fill();
    });

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.rot += p.vrot; p.life -= 0.02;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      ctx.restore();
    }
  }

  function loop() {
    t += 0.016;
    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
      shakeMag *= 0.86;
    } else {
      shakeMag = 0;
    }

    const horizonY = h * 0.39;
    drawSkyAndIstanbul(horizonY);
    drawWorld(horizonY);
    drawBokehAndParticles();
    ctx.restore();

    requestAnimationFrame(loop);
  }

  loop();

  return { addTableMarker, clearMarkers, spawnBurst, setStageMood, setLiveGuess, setScoreProgress, setRoundTheme, resetStage };
})();
