// Full-Bleed Perspective Istanbul Seaside Café & Escape Path (scales richly from mobile to widescreen desktop)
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
  let activeSenLine = "";
  let activeDateLine = "";

  const LINES_DATE_BUSTED = ["Abartma ya!", "Şaka yaptım!", "Yanlış anladın!", "Herkes öyle yapıyor!"];
  const LINES_SEN_TOXIC = ["Engel geliyor 🚩", "Masadan kalktım!", "Kırmızı kart! 🚩", "Hesabı ödeyip kaçtım"];
  const LINES_SEN_NORMAL = ["Abartmayalım 💚", "Masum bence 💚", "Şans verilir ✨"];
  const LINES_SEN_BULLSEYE = ["Beni kimse kandıramaz 😎", "Radar şaşmaz! 🎯"];

  const tableMarkers = [];
  const particles = [];
  const dustPuffs = [];
  const floatingTexts = [];
  const radarRings = [];
  const bokeh = Array.from({ length: 22 }, (_, i) => ({
    x: Math.random(),
    y: 0.12 + Math.random() * 0.65,
    r: 2 + Math.random() * 4.5,
    speed: 0.003 + Math.random() * 0.007,
    phase: i * 1.3
  }));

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
        text: `+${deltaPts} p!`,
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
    } else if (mood === "reveal_normal") {
      activeDateLine = "";
      activeSenLine = pick(LINES_SEN_NORMAL);
    } else if (mood === "bullseye") {
      activeDateLine = pick(LINES_DATE_BUSTED);
      activeSenLine = pick(LINES_SEN_BULLSEYE);
    } else {
      activeDateLine = "";
      activeSenLine = "";
    }
  }

  function addTableMarker(type, isHighRedFlag) {
    tableMarkers.push({ type, born: t, sway: Math.random() * Math.PI * 2 });
    if (isHighRedFlag) {
      targetRedAlert = 0.55;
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
    activeSenLine = "";
    activeDateLine = "";
    tableMarkers.length = 0;
    dustPuffs.length = 0;
    floatingTexts.length = 0;
    radarRings.length = 0;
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

  function drawSpeechBubble(x, y, text, bgColor = "#fffdf8", textColor = "#241f1c") {
    ctx.save();
    ctx.font = "bold 12.5px system-ui, sans-serif";
    const padX = 11;
    const tw = ctx.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = 27;
    const bx = Math.max(bw / 2 + 10, Math.min(w - bw / 2 - 10, x));
    ctx.shadowColor = "rgba(15, 8, 5, 0.3)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = bgColor;
    ctx.strokeStyle = "#241f1c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx - bw / 2, y - bh, bw, bh, 11);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 5, y - 0.5);
    ctx.lineTo(bx + 5, y - 0.5);
    ctx.lineTo(bx, y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.fillText(text, bx, y - 9);
    ctx.restore();
  }

  function drawTree(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    // Shadow
    ctx.fillStyle = "rgba(18, 10, 8, 0.32)";
    ctx.beginPath(); ctx.ellipse(0, 2, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Trunk
    ctx.fillStyle = "#5a3524";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.fillRect(-5, -32, 10, 34);
    ctx.strokeRect(-5, -32, 10, 34);
    // Layered warm foliage puffs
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
    // Warm light cone on ground
    const cone = ctx.createRadialGradient(0, -76, 4, 0, -76, 72);
    cone.addColorStop(0, "rgba(255, 232, 155, 0.58)");
    cone.addColorStop(0.45, "rgba(255, 196, 105, 0.16)");
    cone.addColorStop(1, "rgba(255, 180, 90, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath(); ctx.arc(0, -76, 72, 0, Math.PI * 2); ctx.fill();
    // Iron post
    ctx.fillStyle = "#23191c";
    ctx.fillRect(-2.5, -76, 5, 76);
    ctx.fillRect(-7, -4, 14, 5);
    // Lantern globe
    ctx.fillStyle = "#fff4cf";
    ctx.strokeStyle = "#23191c";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -80, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawSkyAndIstanbul(horizonY) {
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    sky.addColorStop(0, "#191129");
    sky.addColorStop(0.32, "#432445");
    sky.addColorStop(0.68, "#a65152");
    sky.addColorStop(0.92, "#e3915a");
    sky.addColorStop(1, "#fcd48b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 14);

    redAlertIntensity += (targetRedAlert - redAlertIntensity) * 0.06;
    if (redAlertIntensity > 0.01) {
      ctx.fillStyle = `rgba(220, 42, 34, ${redAlertIntensity * 0.25})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Glowing sunset orb
    const sunX = w * 0.65;
    const sunY = horizonY - 14;
    const sunR = Math.min(w, h) * 0.16;
    const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.08, sunX, sunY, sunR * 2.5);
    glow.addColorStop(0, "rgba(255, 249, 218, 0.95)");
    glow.addColorStop(0.3, "rgba(255, 208, 130, 0.45)");
    glow.addColorStop(1, "rgba(235, 130, 95, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 2.5, 0, Math.PI * 2); ctx.fill();

    // Twinkling stars
    for (let i = 0; i < 24; i++) {
      const sx = (i * 97 + 29) % w;
      const sy = 10 + ((i * 41) % Math.max(40, horizonY * 0.45));
      const a = 0.25 + Math.sin(t * 2.1 + i * 1.4) * 0.35;
      ctx.fillStyle = `rgba(255, 248, 224, ${Math.max(0.05, a)})`;
      ctx.beginPath(); ctx.arc(sx, sy, i % 4 === 0 ? 1.6 : 1, 0, Math.PI * 2); ctx.fill();
    }

    // Layered hills + Galata + Mosque domes
    ctx.fillStyle = "#361e35";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.quadraticCurveTo(w * 0.18, horizonY - 40, w * 0.38, horizonY - 14);
    ctx.quadraticCurveTo(w * 0.62, horizonY - 42, w * 0.85, horizonY - 16);
    ctx.lineTo(w, horizonY - 26);
    ctx.lineTo(w, horizonY + 8);
    ctx.lineTo(0, horizonY + 8);
    ctx.closePath();
    ctx.fill();

    // Galata Tower
    const gx = w * 0.14;
    const gy = horizonY - 24;
    ctx.fillStyle = "#261426";
    ctx.fillRect(gx - 7, gy - 36, 14, 38);
    ctx.beginPath();
    ctx.moveTo(gx - 10, gy - 36); ctx.lineTo(gx, gy - 54); ctx.lineTo(gx + 10, gy - 36);
    ctx.closePath(); ctx.fill();

    // Mosque domes & minarets
    const mx = w * 0.84;
    const my = horizonY - 15;
    ctx.beginPath(); ctx.arc(mx, my - 4, 18, Math.PI, 0); ctx.fill();
    ctx.fillRect(mx - 25, my - 34, 3, 32);
    ctx.fillRect(mx + 22, my - 34, 3, 32);

    // Bosphorus Bridge
    const bw = Math.min(w * 0.64, 520);
    const bx0 = (w - bw) / 2;
    const by = horizonY - 4;
    ctx.strokeStyle = "rgba(32, 16, 34, 0.88)";
    ctx.lineWidth = 3;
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
    ctx.fillStyle = "#241324";
    ctx.fillRect(bx0 - 14, by + 1, bw + 28, 3.5);
    for (let lx = bx0; lx <= bx0 + bw; lx += 22) {
      const p = 0.55 + Math.sin(t * 2.4 + lx * 0.05) * 0.35;
      ctx.fillStyle = Math.floor(lx) % 44 === 0 ? `rgba(255, 105, 120, ${p})` : `rgba(255, 224, 150, ${p})`;
      ctx.beginPath(); ctx.arc(lx, by - 1, 1.8, 0, Math.PI * 2); ctx.fill();
    }

    // Sea + shimmer + vapur
    const seaH = 38;
    const sea = ctx.createLinearGradient(0, horizonY, 0, horizonY + seaH);
    sea.addColorStop(0, "#6d3e53");
    sea.addColorStop(1, "#2a172a");
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizonY, w, seaH);

    ctx.fillStyle = "rgba(255, 225, 160, 0.34)";
    for (let i = 0; i < 5; i++) {
      const ry = horizonY + 6 + i * 6;
      const rw = (64 - i * 7) + Math.sin(t * 2.8 + i * 1.1) * 12;
      ctx.fillRect(sunX - rw / 2, ry, rw, 2.2);
    }

    const fx = ((t * 17) % (w + 120)) - 60;
    const fy = horizonY + 18;
    ctx.fillStyle = "#1d121d"; ctx.fillRect(fx, fy, 36, 6);
    ctx.fillStyle = "#f7ead0"; ctx.fillRect(fx + 5, fy - 6, 24, 6);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(fx + 8, fy - 4, 4, 3); ctx.fillRect(fx + 15, fy - 4, 4, 3); ctx.fillRect(fx + 22, fy - 4, 4, 3);
  }

  function drawSignpost(x, groundY, topText, subText, reached, isGold, s) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.scale(s, s);
    if (reached) {
      const g = ctx.createRadialGradient(0, -52, 4, 0, -52, 48);
      g.addColorStop(0, isGold ? "rgba(255, 209, 102, 0.55)" : "rgba(76, 163, 92, 0.45)");
      g.addColorStop(1, "rgba(255, 209, 102, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, -52, 48, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(15, 8, 5, 0.35)";
    ctx.beginPath(); ctx.ellipse(0, 1, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5a3623";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.fillRect(-3.5, -48, 7, 49);
    ctx.strokeRect(-3.5, -48, 7, 49);
    const sw = 78;
    const sh = 34;
    ctx.fillStyle = reached ? (isGold ? "#dfa136" : "#3f7d4c") : "#2d231f";
    ctx.beginPath(); ctx.roundRect(-sw / 2, -72, sw, sh, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = reached && isGold ? "#241f1c" : "#fffdf8";
    ctx.textAlign = "center";
    ctx.font = "bold 11.5px system-ui, sans-serif";
    ctx.fillText(topText, 0, -57);
    ctx.font = "bold 9.5px system-ui, sans-serif";
    ctx.fillText(subText, 0, -45);
    ctx.restore();
  }

  function drawWorld(horizonY) {
    const floorTop = horizonY + 34;
    const isDesktop = w >= 720;
    const s = Math.max(0.92, Math.min(1.48, Math.min(w / 520, h / 560)));
    const groundY = isDesktop ? Math.min(h * 0.59, floorTop + 128) : Math.min(h * 0.56, floorTop + 86);

    // Lush Seaside Grass / Park lawn + Warm Perspective Cobblestone Promenade (koyun.online richness!)
    const lawnGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    lawnGrad.addColorStop(0, "#4f7a44");
    lawnGrad.addColorStop(0.35, "#3b5f35");
    lawnGrad.addColorStop(1, "#243b22");
    ctx.fillStyle = lawnGrad;
    ctx.fillRect(0, floorTop, w, h - floorTop);

    // 3D Perspective Promenade Road sweeping from bottom-center into horizon!
    const roadGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    roadGrad.addColorStop(0, "#d7b487");
    roadGrad.addColorStop(0.55, "#b98d5f");
    roadGrad.addColorStop(1, "#8c6440");
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(w * 0.44, floorTop);
    ctx.lineTo(w * 0.56, floorTop);
    ctx.lineTo(w * 0.92, h);
    ctx.lineTo(w * 0.08, h);
    ctx.closePath();
    ctx.fill();

    // Branching Escape Path leading left to 65 p / 85 p signposts (like koyun.online's divergence trail!)
    ctx.strokeStyle = "rgba(247, 241, 227, 0.72)";
    ctx.lineWidth = 4 * s;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(w * 0.56, groundY + 10 * s);
    ctx.quadraticCurveTo(w * 0.36, groundY + 4 * s, w * 0.14, groundY - 12 * s);
    ctx.stroke();
    ctx.setLineDash([]);

    // Seaside stone balustrade along horizon
    ctx.fillStyle = "#6c4836";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.fillRect(0, floorTop - 4, w, 9);
    ctx.strokeRect(0, floorTop - 4, w, 9);

    // Framing Trees & Glowing Streetlamps filling the wide desktop wings!
    if (isDesktop) {
      drawTree(w * 0.07, groundY - 6, s * 0.95);
      drawTree(w * 0.18, floorTop + 34, s * 0.62);
      drawTree(w * 0.93, groundY + 6, s * 0.95);
      drawTree(w * 0.84, floorTop + 36, s * 0.62);
      drawStreetLamp(w * 0.25, floorTop + 42, s * 0.72);
      drawStreetLamp(w * 0.75, floorTop + 42, s * 0.72);
    } else {
      drawTree(w * 0.08, floorTop + 28, 0.55);
      drawTree(w * 0.92, floorTop + 28, 0.55);
    }

    // Playable Track Coordinates (wider & bolder on desktop!)
    const trackPad = isDesktop ? Math.max(110, w * 0.12) : 34;
    const tableX = w - trackPad - (isDesktop ? 95 : 46);
    const startX = tableX - (isDesktop ? 105 : 54);
    const endX = trackPad + (isDesktop ? 55 : 28);
    const trackSpan = Math.max(130, startX - endX);

    // Milestone signposts
    const sign65X = startX - trackSpan * 0.62;
    const sign85X = startX - trackSpan * 0.90;
    drawSignpost(sign65X, groundY - 6 * s, "65 p", "🚩 Uyanık", displayScore >= 65, false, s * 0.9);
    drawSignpost(sign85X, groundY - 10 * s, "85 p", "👑 Dedektör", displayScore >= 85, true, s * 0.95);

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

    // Radar pulse rings around bistro table
    for (let i = radarRings.length - 1; i >= 0; i--) {
      const rr = radarRings[i];
      rr.r += 3 * s;
      rr.life -= 0.024;
      if (rr.life <= 0) { radarRings.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = rr.color;
      ctx.globalAlpha = rr.life * 0.72;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tableX, groundY + 6 * s, rr.r, rr.r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // ===== RIGHT: BOUTIQUE CAFÉ UMBRELLA + CHECKERED BISTRO TABLE + KARŞI =====
    ctx.save();
    ctx.translate(tableX, groundY);
    ctx.scale(s, s);

    // Striped Café Umbrella arching over the bistro table!
    ctx.fillStyle = "#3a2319";
    ctx.fillRect(16, -98, 4, 108);
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(18, -90, 56, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = "#c8372d";
    ctx.fill();
    ctx.stroke();
    // Cream umbrella stripes
    ctx.fillStyle = "#f7f1e3";
    ctx.beginPath();
    ctx.moveTo(18, -146); ctx.lineTo(-10, -90); ctx.lineTo(6, -90); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(18, -146); ctx.lineTo(30, -90); ctx.lineTo(46, -90); ctx.closePath(); ctx.fill();

    // Table shadow & iron base
    ctx.fillStyle = "rgba(12, 6, 4, 0.42)";
    ctx.beginPath(); ctx.ellipse(0, 14, 36, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#26150f";
    ctx.fillRect(-4, -2, 8, 18);

    // Checkered tablecloth
    const ty = -20;
    ctx.fillStyle = "#f7f1e3";
    ctx.beginPath(); ctx.roundRect(-38, ty, 76, 22, [8, 8, 4, 4]); ctx.fill();
    ctx.fillStyle = "#c8372d";
    for (let cx = -34; cx < 32; cx += 16) {
      ctx.fillRect(cx, ty + 2, 8, 9);
      ctx.fillRect(cx + 8, ty + 11, 8, 9);
    }
    ctx.strokeRect(-38, ty, 76, 22);

    // Flickering candle
    const flick = Math.sin(t * 12) * 1.2;
    ctx.fillStyle = "#fff5dc"; ctx.fillRect(-3, ty - 12, 6, 12);
    ctx.fillStyle = "#ffb703";
    ctx.beginPath(); ctx.ellipse(flick * 0.3, ty - 16, 2.8, 5, 0, 0, Math.PI * 2); ctx.fill();

    // Planted round flags/hearts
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

    // KARŞI sitting at table
    const shake = stageMood === "reveal_toxic" ? Math.sin(t * 26) * 2.2 : 0;
    const dy = -40 + Math.sin(t * 2.4 + 1.2) * 1.4;
    ctx.fillStyle = "#5c416e"; ctx.strokeStyle = "#22130e"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(21 + shake, dy + 14, 30, 36, 11); ctx.fill(); ctx.stroke();
    // Glowing phone
    ctx.fillStyle = "#181822"; ctx.beginPath(); ctx.roundRect(14 + shake, dy + 18, 10, 16, 3); ctx.fill();
    ctx.fillStyle = "#9be7ff"; ctx.fillRect(16 + shake, dy + 20, 6, 11);
    // Head
    ctx.fillStyle = "#f1cfa8"; ctx.beginPath(); ctx.arc(36 + shake, dy, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3a241d"; ctx.beginPath(); ctx.arc(38 + shake, dy - 4, 15.5, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    ctx.fillStyle = "#22130e";
    ctx.beginPath(); ctx.arc(28 + shake, dy - 1, 2.2, 0, Math.PI * 2); ctx.arc(34 + shake, dy - 1, 2.2, 0, Math.PI * 2); ctx.fill();
    // KARŞI badge
    ctx.fillStyle = "rgba(36, 31, 28, 0.86)";
    ctx.beginPath(); ctx.roundRect(15, dy - 34, 42, 16, 8); ctx.fill();
    ctx.fillStyle = "#f7f1e3"; ctx.font = "bold 9px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("KARŞI", 36, dy - 23);
    if (stageMood === "reveal_toxic") {
      ctx.font = "15px Georgia"; ctx.fillText("💧", 54, dy - 8 + (t * 16 % 12));
    }
    ctx.restore();

    // ===== LEFT/CENTER: BIG EXPRESSIVE SEN CHARACTER WALKING TOWARD SIGNPOSTS =====
    const sliderNudge = ((liveGuess - 50) / 50) * 16 * s;
    const senX = Math.max(endX, Math.min(startX + 6, startX - trackSpan * Math.min(1, displayScore / 95) - sliderNudge));
    const walkStride = isWalking ? Math.sin(t * 16) * 7.5 : 0;
    const walkBounce = isWalking ? Math.abs(Math.sin(t * 16)) * 6 : Math.sin(t * 2.6) * 1.6;
    const isBlinking = Math.sin(t * 1.8) > 0.96;

    // Dashed distance tether from table to SEN
    if (displayScore > 2) {
      ctx.strokeStyle = "rgba(247, 241, 227, 0.85)";
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(senX + 20 * s, groundY + 9 * s);
      ctx.lineTo(tableX - 38 * s, groundY + 9 * s);
      ctx.stroke();
      ctx.setLineDash([]);

      const midTetherX = (senX + 20 * s + tableX - 38 * s) / 2;
      if (tableX - 38 * s - (senX + 20 * s) > 48) {
        ctx.fillStyle = "#f7f1e3"; ctx.strokeStyle = "#22130e"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(midTetherX - 24, groundY - 2 * s, 48, 22, 11); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#22130e"; ctx.font = "bold 11.5px system-ui, sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`${Math.round(displayScore)} p`, midTetherX, groundY - 2 * s + 15);
      }
    }

    // Dust puffs
    for (let i = dustPuffs.length - 1; i >= 0; i--) {
      const d = dustPuffs[i];
      d.life -= 0.04; d.r += 0.22;
      if (d.life <= 0) { dustPuffs.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(247, 241, 227, ${d.life * 0.55})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.translate(senX, groundY);
    ctx.scale(s, s);
    const sy = -40 - walkBounce;

    // Ground shadow
    const shScale = 1 - walkBounce * 0.03;
    ctx.fillStyle = "rgba(12, 6, 4, 0.45)";
    ctx.beginPath(); ctx.ellipse(0, 14, 18 * shScale, 6 * shScale, 0, 0, Math.PI * 2); ctx.fill();

    // Legs
    ctx.strokeStyle = "#241916"; ctx.lineWidth = 4.8; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-5, sy + 42); ctx.lineTo(-6 - walkStride, 12);
    ctx.moveTo(5, sy + 42); ctx.lineTo(6 + walkStride, 12);
    ctx.stroke();

    // Coat
    const isToxicMood = stageMood === "toxic" || stageMood === "reveal_toxic" || liveGuess >= 72;
    ctx.fillStyle = isToxicMood ? "#c8372d" : "#3f7d4c";
    ctx.strokeStyle = "#22130e"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(-15, sy + 14, 30, 31, 11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.beginPath(); ctx.roundRect(-12, sy + 17, 7, 23, 4); ctx.fill();

    // Waving Red Flag in hand!
    if (isToxicMood) {
      const fWave = Math.sin(t * 8) * 3;
      ctx.strokeStyle = "#22130e"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-16, sy + 26); ctx.lineTo(-24, sy - 7); ctx.stroke();
      ctx.fillStyle = "#e0352b";
      ctx.beginPath();
      ctx.moveTo(-24, sy - 7); ctx.quadraticCurveTo(-10, sy - 5 + fWave, -4, sy + 1 + fWave); ctx.lineTo(-21, sy + 6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Flowing 2-segment Red Scarf
    const sw1 = Math.sin(t * 7.5) * 3.5;
    const sw2 = Math.cos(t * 7.5) * 4.5;
    ctx.fillStyle = "#e53e32"; ctx.strokeStyle = "#22130e"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(-13, sy + 11, 26, 8, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, sy + 14);
    ctx.bezierCurveTo(18, sy + 13 + sw1, 24, sy + 22 + sw2, 29, sy + 20 + sw1);
    ctx.lineTo(24, sy + 27 + sw1);
    ctx.quadraticCurveTo(16, sy + 24 + sw2, 8, sy + 19);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Head
    ctx.fillStyle = "#f7d9b8"; ctx.beginPath(); ctx.arc(0, sy, 15.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(230, 110, 100, 0.25)"; ctx.beginPath(); ctx.arc(10, sy + 4, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a1d19"; ctx.beginPath(); ctx.arc(-1, sy - 4, 15.5, Math.PI * 0.9, Math.PI * 2.08); ctx.fill();
    ctx.fillStyle = "#22130e";
    if (isBlinking) {
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(2, sy - 1); ctx.lineTo(6, sy - 1); ctx.moveTo(8, sy - 1); ctx.lineTo(12, sy - 1); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(4, sy - 1, 2.2, 0, Math.PI * 2); ctx.arc(10, sy - 1, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    // Golden Crown at 85+
    if (displayScore >= 85) {
      ctx.font = "17px Georgia"; ctx.textAlign = "center";
      ctx.fillText("👑", 0, sy - 19 - Math.sin(t * 4) * 2);
    }

    // SEN badge
    ctx.fillStyle = "#c8372d"; ctx.strokeStyle = "#22130e"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(-17, sy - 36, 34, 16, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "bold 9.5px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("SEN", 0, sy - 24);
    ctx.restore();

    // Floating "+20 p!" pop-up score texts
    const senTopY = groundY + (sy - 46) * s;
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.yOff += ft.vy; ft.life -= 0.018;
      if (ft.life <= 0) { floatingTexts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = ft.life;
      ctx.font = "900 20px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#22130e"; ctx.lineWidth = 4;
      ctx.strokeText(ft.text, senX, senTopY + ft.yOff);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, senX, senTopY + ft.yOff);
      ctx.restore();
    }

    // Speech Bubbles in screen coordinates
    const dateTopY = groundY - 78 * s;
    const senBubbleY = groundY + (sy - 42) * s;
    if (stageMood === "bullseye") {
      if (activeDateLine) drawSpeechBubble(tableX + 26 * s, dateTopY, activeDateLine, "#fffdf8", "#c8372d");
      drawSpeechBubble(senX, senBubbleY, activeSenLine || "Radar şaşmaz! 🎯", "#dfa136", "#241f1c");
    } else if (stageMood === "reveal_toxic") {
      drawSpeechBubble(tableX + 26 * s, dateTopY, activeDateLine || "Şaka yaptım!", "#fffdf8", "#c8372d");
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

    const horizonY = h * 0.40;
    drawSkyAndIstanbul(horizonY);
    drawWorld(horizonY);
    drawBokehAndParticles();
    ctx.restore();

    requestAnimationFrame(loop);
  }

  loop();

  return { addTableMarker, clearMarkers, spawnBurst, setStageMood, setLiveGuess, setScoreProgress, resetStage };
})();
