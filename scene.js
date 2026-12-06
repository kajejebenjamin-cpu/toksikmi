// Studio-Grade Cel-Shaded Istanbul Bosphorus Promenade + Animated Character Progression
const Scene = (() => {
  const canvas = document.getElementById("sceneCanvas");
  const ctx = canvas.getContext("2d");

  let w = 0;
  let h = 0;
  let dpr = 1;
  let t = 0;

  // Dynamic game-driven animation states
  let redAlertIntensity = 0;
  let targetRedAlert = 0;
  let shakeMag = 0;
  let stageMood = "idle"; // "idle" | "toxic" | "normal" | "reveal_toxic" | "reveal_normal" | "bullseye"
  let liveGuess = 50;
  let targetScore = 0;
  let displayScore = 0;
  let activeSenLine = "";
  let activeDateLine = "";

  const LINES_DATE_BUSTED = ["Abartma ya!", "Şaka yaptım!", "Yanlış anladın!", "Herkes öyle yapıyor!"];
  const LINES_SEN_TOXIC = ["Engel geliyor 🚩", "Masadan kalktım!", "Kırmızı kart! 🚩", "Hesabı ödeyip kaçtım"];
  const LINES_SEN_NORMAL = ["Abartmayalım 💚", "Masum bence 💚", "Şans verilir ✨"];
  const LINES_SEN_BULLSEYE = ["Beni kimse kandıramaz 😎", "Radar şaşmaz! 🎯"];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  const tableMarkers = [];
  const particles = [];
  const dustPuffs = [];
  const floatingTexts = [];
  const radarRings = [];
  const bokeh = Array.from({ length: 18 }, (_, i) => ({
    x: Math.random(),
    y: 0.15 + Math.random() * 0.55,
    r: 2 + Math.random() * 4,
    speed: 0.004 + Math.random() * 0.008,
    phase: i * 1.3
  }));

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
        vy: -1.15,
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
      radarRings.push({ r: 10, maxR: 130, life: 1, color: "#e03a2f" });
      setTimeout(() => radarRings.push({ r: 10, maxR: 150, life: 1, color: "#ff6b5b" }), 220);
      setTimeout(() => { targetRedAlert = 0; }, 1600);
    } else if (type === "normal") {
      radarRings.push({ r: 10, maxR: 110, life: 1, color: "#4ca35c" });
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
    tableMarkers.length = 0;
    dustPuffs.length = 0;
    floatingTexts.length = 0;
    radarRings.length = 0;
  }

  function spawnBurst(color, count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.6 + Math.random() * 3.4;
      particles.push({
        x: w * 0.5,
        y: h * 0.47,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        life: 1,
        size: 3.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2,
        color: i % 3 === 0 ? "#ffd166" : color
      });
    }
  }

  function drawSpeechBubble(x, y, text, bgColor = "#fffdf8", textColor = "#241f1c") {
    ctx.save();
    ctx.font = "bold 12px system-ui, sans-serif";
    const padX = 10;
    const tw = ctx.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = 26;
    const bx = Math.max(bw / 2 + 8, Math.min(w - bw / 2 - 8, x));
    ctx.shadowColor = "rgba(15, 8, 5, 0.28)";
    ctx.shadowBlur = 8;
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
    ctx.moveTo(bx - 4, y - 0.5);
    ctx.lineTo(bx + 4, y - 0.5);
    ctx.lineTo(bx, y + 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.fillText(text, bx, y - 8);
    ctx.restore();
  }

  function drawSkyAndIstanbul(horizonY) {
    // Rich multi-stop Istanbul twilight gradient
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    sky.addColorStop(0, "#181026");
    sky.addColorStop(0.32, "#3f2242");
    sky.addColorStop(0.68, "#9e4d52");
    sky.addColorStop(0.92, "#e08e5a");
    sky.addColorStop(1, "#fbd088");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 14);

    // Subtle red/green mood wash
    redAlertIntensity += (targetRedAlert - redAlertIntensity) * 0.06;
    if (redAlertIntensity > 0.01) {
      ctx.fillStyle = `rgba(220, 42, 34, ${redAlertIntensity * 0.26})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Soft sunset glow behind Bosphorus
    const sunX = w * 0.68;
    const sunY = horizonY - 12;
    const sunR = Math.min(w, h) * 0.16;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.08, sunX, sunY, sunR * 2.4);
    sunGlow.addColorStop(0, "rgba(255, 248, 215, 0.95)");
    sunGlow.addColorStop(0.28, "rgba(255, 206, 130, 0.48)");
    sunGlow.addColorStop(0.65, "rgba(235, 130, 95, 0.16)");
    sunGlow.addColorStop(1, "rgba(235, 130, 95, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling evening stars
    for (let i = 0; i < 22; i++) {
      const sx = (i * 97 + 29) % w;
      const sy = 10 + ((i * 41) % Math.max(40, horizonY * 0.45));
      const a = 0.25 + Math.sin(t * 2.1 + i * 1.4) * 0.35;
      ctx.fillStyle = `rgba(255, 248, 224, ${Math.max(0.05, a)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 4 === 0 ? 1.6 : 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered distant hills & Istanbul skyline (Galata + Mosque domes + tiny warm city lights)
    ctx.fillStyle = "#351e34";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.quadraticCurveTo(w * 0.16, horizonY - 36, w * 0.35, horizonY - 14);
    ctx.quadraticCurveTo(w * 0.58, horizonY - 40, w * 0.82, horizonY - 16);
    ctx.lineTo(w, horizonY - 26);
    ctx.lineTo(w, horizonY + 6);
    ctx.lineTo(0, horizonY + 6);
    ctx.closePath();
    ctx.fill();

    // Galata Tower silhouette on left hill
    const gx = w * 0.14;
    const gy = horizonY - 22;
    ctx.fillStyle = "#261426";
    ctx.fillRect(gx - 6, gy - 32, 12, 34);
    ctx.beginPath();
    ctx.moveTo(gx - 9, gy - 32); ctx.lineTo(gx, gy - 49); ctx.lineTo(gx + 9, gy - 32);
    ctx.closePath();
    ctx.fill();

    // Historic dome & slender minarets silhouette on right hill
    const mx = w * 0.84;
    const my = horizonY - 14;
    ctx.beginPath();
    ctx.arc(mx, my - 4, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(mx - 23, my - 30, 3, 28);
    ctx.fillRect(mx + 20, my - 30, 3, 28);

    // Tiny warm glowing Istanbul hillside apartment windows
    for (let i = 0; i < 24; i++) {
      const wx = ((i * 53 + 17) % w);
      const wy = horizonY - 4 - ((i * 11) % 14);
      const blink = 0.45 + Math.sin(t * 1.4 + i) * 0.25;
      ctx.fillStyle = `rgba(255, 224, 150, ${blink})`;
      ctx.fillRect(wx, wy, 2.2, 2.2);
    }

    // Bosphorus Bridge with illuminated towers & pulsing LED cables
    const bw = Math.min(w * 0.68, 480);
    const bx0 = (w - bw) / 2;
    const by = horizonY - 4;
    ctx.strokeStyle = "rgba(32, 16, 34, 0.88)";
    ctx.lineWidth = 3;
    [bx0 + bw * 0.24, bx0 + bw * 0.76].forEach((tx) => {
      ctx.beginPath();
      ctx.moveTo(tx, by + 10); ctx.lineTo(tx, by - 46);
      ctx.moveTo(tx + 8, by + 10); ctx.lineTo(tx + 8, by - 46);
      ctx.moveTo(tx, by - 32); ctx.lineTo(tx + 8, by - 32);
      ctx.moveTo(tx, by - 16); ctx.lineTo(tx + 8, by - 16);
      ctx.stroke();
    });
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx0, by + 2);
    ctx.quadraticCurveTo(bx0 + bw * 0.12, by - 9, bx0 + bw * 0.24 + 4, by - 44);
    ctx.quadraticCurveTo(bx0 + bw * 0.5, by + 4, bx0 + bw * 0.76 + 4, by - 44);
    ctx.quadraticCurveTo(bx0 + bw * 0.88, by - 9, bx0 + bw, by + 2);
    ctx.stroke();
    ctx.fillStyle = "#241324";
    ctx.fillRect(bx0 - 12, by + 1, bw + 24, 3.5);
    for (let lx = bx0; lx <= bx0 + bw; lx += 20) {
      const p = 0.55 + Math.sin(t * 2.4 + lx * 0.05) * 0.35;
      ctx.fillStyle = Math.floor(lx) % 40 === 0 ? `rgba(255, 105, 120, ${p})` : `rgba(255, 224, 150, ${p})`;
      ctx.beginPath(); ctx.arc(lx, by - 1, 1.7, 0, Math.PI * 2); ctx.fill();
    }

    // Bosphorus water with animated golden shimmer ripples
    const seaH = 40;
    const sea = ctx.createLinearGradient(0, horizonY, 0, horizonY + seaH);
    sea.addColorStop(0, "#6d3e53");
    sea.addColorStop(0.5, "#42253b");
    sea.addColorStop(1, "#271627");
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizonY, w, seaH);

    // Sun reflection shimmer bars
    ctx.fillStyle = "rgba(255, 225, 160, 0.34)";
    for (let i = 0; i < 6; i++) {
      const ry = horizonY + 5 + i * 5.5;
      const rw = (58 - i * 6) + Math.sin(t * 2.8 + i * 1.1) * 12;
      ctx.fillRect(sunX - rw / 2, ry, rw, 2);
    }

    // Illuminated Istanbul Ferry (Vapur) with wake trail
    const fx = ((t * 17) % (w + 120)) - 60;
    const fy = horizonY + 18;
    ctx.fillStyle = "rgba(255, 238, 210, 0.25)";
    ctx.fillRect(fx - 26, fy + 4, 26, 2);
    ctx.fillStyle = "#1d121d";
    ctx.fillRect(fx, fy, 34, 6);
    ctx.fillStyle = "#f7ead0";
    ctx.fillRect(fx + 5, fy - 6, 22, 6);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(fx + 8, fy - 4, 4, 3);
    ctx.fillRect(fx + 15, fy - 4, 4, 3);
    ctx.fillRect(fx + 22, fy - 4, 4, 3);
  }

  function drawSignpost(x, groundY, topText, subText, reached, isGold = false) {
    // Soft glow halo when reached!
    if (reached) {
      const g = ctx.createRadialGradient(x, groundY - 52, 4, x, groundY - 52, 46);
      g.addColorStop(0, isGold ? "rgba(255, 209, 102, 0.5)" : "rgba(76, 163, 92, 0.42)");
      g.addColorStop(1, "rgba(255, 209, 102, 0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, groundY - 52, 46, 0, Math.PI * 2); ctx.fill();
    }

    // Ground shadow
    ctx.fillStyle = "rgba(15, 8, 5, 0.35)";
    ctx.beginPath(); ctx.ellipse(x, groundY + 1, 12, 3.5, 0, 0, Math.PI * 2); ctx.fill();

    // Wooden post
    ctx.fillStyle = "#5a3623";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.fillRect(x - 3, groundY - 46, 6, 47);
    ctx.strokeRect(x - 3, groundY - 46, 6, 47);

    // Signboard
    const sw = 70;
    const sh = 31;
    ctx.fillStyle = reached ? (isGold ? "#dfa136" : "#3f7d4c") : "#2d231f";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - sw / 2, groundY - 68, sw, sh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = reached && isGold ? "#241f1c" : "#fffdf8";
    ctx.textAlign = "center";
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.fillText(topText, x, groundY - 54);
    ctx.font = "bold 9px system-ui, sans-serif";
    ctx.fillText(subText, x, groundY - 43);
  }

  function drawPromenadeAndCharacters(horizonY) {
    const floorTop = horizonY + 36;
    const groundY = Math.min(h * 0.56, floorTop + 82);

    // Warm stone terrace promenade
    const floorGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    floorGrad.addColorStop(0, "#4f3227");
    floorGrad.addColorStop(0.28, "#3a241c");
    floorGrad.addColorStop(1, "#22140f");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorTop, w, h - floorTop);

    // Subtle perspective stone tile grid on walkway
    ctx.strokeStyle = "rgba(255, 224, 185, 0.07)";
    ctx.lineWidth = 1;
    for (let y = floorTop + 14; y < floorTop + 130; y += 18) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let x = -40; x < w + 40; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, floorTop);
      ctx.lineTo(x + (x - w / 2) * 0.35, h);
      ctx.stroke();
    }

    // Wrought-iron balcony railing + stone top ledge
    ctx.fillStyle = "#6c4333";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.fillRect(0, floorTop - 4, w, 9);
    ctx.strokeRect(0, floorTop - 4, w, 9);

    // Warm golden walkway band
    const pathGrad = ctx.createLinearGradient(0, groundY - 16, 0, groundY + 22);
    pathGrad.addColorStop(0, "rgba(247, 220, 178, 0.06)");
    pathGrad.addColorStop(0.5, "rgba(247, 220, 178, 0.18)");
    pathGrad.addColorStop(1, "rgba(247, 220, 178, 0.04)");
    ctx.fillStyle = pathGrad;
    ctx.fillRect(0, groundY - 16, w, 38);

    // Safe playable track coordinates
    const isMobile = w < 560;
    const trackPad = isMobile ? 36 : Math.max(96, (w - 640) / 2);
    const tableX = w - trackPad - (isMobile ? 46 : 74);
    const startX = tableX - (isMobile ? 54 : 76);
    const endX = trackPad + (isMobile ? 28 : 44);
    const trackSpan = Math.max(120, startX - endX);

    // Milestone signposts
    const sign65X = startX - trackSpan * 0.65;
    const sign85X = startX - trackSpan * 0.90;
    drawSignpost(sign65X, groundY - 10, "65 p", "Uyanık", displayScore >= 65, false);
    drawSignpost(sign85X, groundY - 10, "85 p", "Dedektör", displayScore >= 85, true);

    // Smooth walking physics
    const diff = targetScore - displayScore;
    const isWalking = Math.abs(diff) > 0.35;
    if (isWalking) {
      displayScore += diff * 0.065;
      if (Math.random() < 0.32) {
        const curX = startX - trackSpan * Math.min(1, displayScore / 95);
        dustPuffs.push({ x: curX + 10, y: groundY + 12, r: 3 + Math.random() * 3.5, life: 1 });
      }
    } else {
      displayScore = targetScore;
    }

    // Expanding radar pulse rings around bistro table
    for (let i = radarRings.length - 1; i >= 0; i--) {
      const rr = radarRings[i];
      rr.r += 2.6;
      rr.life -= 0.024;
      if (rr.life <= 0) { radarRings.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = rr.color;
      ctx.globalAlpha = rr.life * 0.7;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tableX, groundY + 4, rr.r, rr.r * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // ===== BISTRO TABLE + KARŞI =====
    const ty = groundY - 19;
    // Warm pool of candlelight on floor under table
    const pool = ctx.createRadialGradient(tableX, groundY + 10, 6, tableX, groundY + 10, 68);
    pool.addColorStop(0, "rgba(255, 200, 115, 0.25)");
    pool.addColorStop(1, "rgba(255, 200, 115, 0)");
    ctx.fillStyle = pool;
    ctx.beginPath(); ctx.ellipse(tableX, groundY + 10, 68, 22, 0, 0, Math.PI * 2); ctx.fill();

    // Table shadow & iron stand
    ctx.fillStyle = "rgba(12, 6, 4, 0.45)";
    ctx.beginPath(); ctx.ellipse(tableX, groundY + 14, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#26150f";
    ctx.fillRect(tableX - 4, ty + 18, 8, 30);

    // Checkered Bistro Tablecloth
    ctx.fillStyle = "#f7f1e3";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(tableX - 38, ty, 76, 22, [8, 8, 4, 4]); ctx.fill();
    ctx.fillStyle = "#c8372d";
    for (let cx = tableX - 34; cx < tableX + 32; cx += 16) {
      ctx.fillRect(cx, ty + 2, 8, 9);
      ctx.fillRect(cx + 8, ty + 11, 8, 9);
    }
    ctx.strokeRect(tableX - 38, ty, 76, 22);

    // Candle + warm halo
    const flick = Math.sin(t * 12) * 1.2;
    const cg = ctx.createRadialGradient(tableX, ty - 14, 1, tableX, ty - 14, 30);
    cg.addColorStop(0, "rgba(255, 232, 145, 0.65)");
    cg.addColorStop(1, "rgba(255, 175, 75, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(tableX, ty - 14, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff5dc";
    ctx.fillRect(tableX - 3, ty - 12, 6, 12);
    ctx.fillStyle = "#ffb703";
    ctx.beginPath(); ctx.ellipse(tableX + flick * 0.3, ty - 16, 2.8, 5, 0, 0, Math.PI * 2); ctx.fill();

    // Planted mini red flags / green hearts
    tableMarkers.slice(-5).forEach((m, i) => {
      const fx = tableX - 24 + i * 12;
      const sway = Math.sin(t * 4 + m.sway) * 2.2;
      ctx.strokeStyle = "#22130e";
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(fx, ty); ctx.lineTo(fx, ty - 22); ctx.stroke();
      if (m.type === "toxic") {
        ctx.fillStyle = "#e0352b";
        ctx.beginPath();
        ctx.moveTo(fx, ty - 22); ctx.lineTo(fx + 12 + sway, ty - 17); ctx.lineTo(fx, ty - 13);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = "#4ca35c";
        ctx.beginPath(); ctx.arc(fx, ty - 22, 4.2, 0, Math.PI * 2); ctx.fill();
      }
    });

    // KARŞI character (with wrought-iron chair & blue phone screen light on face!)
    const dateX = tableX + 36;
    const dateY = groundY - 40 + Math.sin(t * 2.4 + 1.2) * 1.4;
    const shake = stageMood === "reveal_toxic" ? Math.sin(t * 26) * 2.2 : 0;

    // Chair backrest
    ctx.strokeStyle = "#1d120f";
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(dateX + 18, groundY + 12); ctx.lineTo(dateX + 18, dateY + 6); ctx.stroke();

    // Body jacket
    ctx.fillStyle = "#5c416e";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(dateX - 15 + shake, dateY + 14, 30, 36, 11); ctx.fill(); ctx.stroke();
    // Shirt collar detail
    ctx.fillStyle = "#f7f1e3";
    ctx.beginPath(); ctx.moveTo(dateX - 5 + shake, dateY + 14); ctx.lineTo(dateX + shake, dateY + 23); ctx.lineTo(dateX + 5 + shake, dateY + 14); ctx.closePath(); ctx.fill();

    // Glowing phone casting subtle blue light onto KARŞI's face
    const pGlow = ctx.createRadialGradient(dateX - 18 + shake, dateY + 22, 2, dateX - 14 + shake, dateY + 10, 34);
    pGlow.addColorStop(0, "rgba(130, 220, 255, 0.32)");
    pGlow.addColorStop(1, "rgba(130, 220, 255, 0)");
    ctx.fillStyle = pGlow;
    ctx.beginPath(); ctx.arc(dateX - 14 + shake, dateY + 12, 34, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#181822";
    ctx.beginPath(); ctx.roundRect(dateX - 22 + shake, dateY + 18, 10, 16, 3); ctx.fill();
    ctx.fillStyle = "#9be7ff";
    ctx.fillRect(dateX - 20 + shake, dateY + 20, 6, 11);

    // Head & Hair
    ctx.fillStyle = "#f1cfa8";
    ctx.beginPath(); ctx.arc(dateX + shake, dateY, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3a241d";
    ctx.beginPath(); ctx.arc(dateX + 2 + shake, dateY - 4, 15.5, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    // Eyes
    ctx.fillStyle = "#22130e";
    ctx.beginPath();
    ctx.arc(dateX - 8 + shake, dateY - 1, 2.2, 0, Math.PI * 2);
    ctx.arc(dateX - 2 + shake, dateY - 1, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // KARŞI label
    ctx.fillStyle = "rgba(36, 31, 28, 0.85)";
    ctx.beginPath(); ctx.roundRect(dateX - 21, dateY - 34, 42, 16, 8); ctx.fill();
    ctx.fillStyle = "#f7f1e3";
    ctx.font = "bold 9px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("KARŞI", dateX, dateY - 23);

    if (stageMood === "reveal_toxic") {
      ctx.font = "15px Georgia";
      ctx.fillText("💧", dateX + 18, dateY - 8 + (t * 16 % 12));
    }

    // ===== SEN CHARACTER (cel-shaded, shadow, walking stride, flowing scarf, golden crown at 85p!) =====
    const sliderNudge = ((liveGuess - 50) / 50) * 14;
    const senX = Math.max(endX, Math.min(startX + 6, startX - trackSpan * Math.min(1, displayScore / 95) - sliderNudge));
    const walkStride = isWalking ? Math.sin(t * 16) * 7 : 0;
    const walkBounce = isWalking ? Math.abs(Math.sin(t * 16)) * 5.5 : Math.sin(t * 2.6) * 1.6;
    const senY = groundY - 40 - walkBounce;
    const isBlinking = Math.sin(t * 1.8) > 0.96;

    // Dashed distance tether from table to SEN
    if (displayScore > 2) {
      ctx.strokeStyle = "rgba(247, 241, 227, 0.78)";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(senX + 18, groundY + 8);
      ctx.lineTo(tableX - 38, groundY + 8);
      ctx.stroke();
      ctx.setLineDash([]);

      const midTetherX = (senX + 18 + tableX - 38) / 2;
      if (tableX - 38 - (senX + 18) > 44) {
        ctx.fillStyle = "#f7f1e3";
        ctx.strokeStyle = "#22130e";
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(midTetherX - 22, groundY - 2, 44, 20, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#22130e";
        ctx.font = "bold 10.5px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${Math.round(displayScore)} p`, midTetherX, groundY + 11);
      }
    }

    // Dust puffs behind SEN
    for (let i = dustPuffs.length - 1; i >= 0; i--) {
      const d = dustPuffs[i];
      d.life -= 0.04;
      d.r += 0.2;
      if (d.life <= 0) { dustPuffs.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(247, 241, 227, ${d.life * 0.55})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }

    // Dynamic ground shadow under SEN (shrinks slightly when bouncing!)
    const shadowScale = 1 - walkBounce * 0.03;
    ctx.fillStyle = "rgba(12, 6, 4, 0.45)";
    ctx.beginPath(); ctx.ellipse(senX, groundY + 14, 17 * shadowScale, 5.5 * shadowScale, 0, 0, Math.PI * 2); ctx.fill();

    // Legs & Shoes
    ctx.strokeStyle = "#241916";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(senX - 5, senY + 42); ctx.lineTo(senX - 6 - walkStride, groundY + 12);
    ctx.moveTo(senX + 5, senY + 42); ctx.lineTo(senX + 6 + walkStride, groundY + 12);
    ctx.stroke();

    // Coat / Sweater with soft highlight
    const isToxicMood = stageMood === "toxic" || stageMood === "reveal_toxic" || liveGuess >= 72;
    ctx.fillStyle = isToxicMood ? "#c8372d" : "#3f7d4c";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(senX - 15, senY + 14, 30, 31, 11); ctx.fill(); ctx.stroke();
    // Subtle cel-shaded highlight stripe on left shoulder
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.beginPath(); ctx.roundRect(senX - 12, senY + 17, 7, 23, 4); ctx.fill();

    // Holding a waving red flag in hand when toxic mood!
    if (isToxicMood) {
      const fWave = Math.sin(t * 8) * 3;
      ctx.strokeStyle = "#22130e";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(senX - 16, senY + 26); ctx.lineTo(senX - 24, senY - 6); ctx.stroke();
      ctx.fillStyle = "#e0352b";
      ctx.beginPath();
      ctx.moveTo(senX - 24, senY - 6);
      ctx.quadraticCurveTo(senX - 10, senY - 4 + fWave, senX - 4, senY + 1 + fWave);
      ctx.lineTo(senX - 21, senY + 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Flowing 2-segment Red Scarf!
    const sw1 = Math.sin(t * 7.5) * 3.5;
    const sw2 = Math.cos(t * 7.5) * 4.5;
    ctx.fillStyle = "#e53e32";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(senX - 13, senY + 11, 26, 8, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(senX + 9, senY + 14);
    ctx.bezierCurveTo(senX + 18, senY + 13 + sw1, senX + 24, senY + 22 + sw2, senX + 29, senY + 20 + sw1);
    ctx.lineTo(senX + 24, senY + 27 + sw1);
    ctx.quadraticCurveTo(senX + 16, senY + 24 + sw2, senX + 8, senY + 19);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head with soft blush cheeks
    ctx.fillStyle = "#f7d9b8";
    ctx.beginPath(); ctx.arc(senX, senY, 15.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(230, 110, 100, 0.25)";
    ctx.beginPath(); ctx.arc(senX + 10, senY + 4, 3.2, 0, Math.PI * 2); ctx.fill();
    // Hair swoop
    ctx.fillStyle = "#2a1d19";
    ctx.beginPath(); ctx.arc(senX - 1, senY - 4, 15.5, Math.PI * 0.9, Math.PI * 2.08); ctx.fill();

    // Blinking expressive eyes
    ctx.fillStyle = "#22130e";
    if (isBlinking) {
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(senX + 2, senY - 1); ctx.lineTo(senX + 6, senY - 1);
      ctx.moveTo(senX + 8, senY - 1); ctx.lineTo(senX + 12, senY - 1);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(senX + 4, senY - 1, 2.2, 0, Math.PI * 2);
      ctx.arc(senX + 10, senY - 1, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden Crown on SEN when 85+ Toksik Dedektörü reached!
    if (displayScore >= 85) {
      ctx.font = "16px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("👑", senX, senY - 18 - Math.sin(t * 4) * 2);
    }

    // SEN badge
    ctx.fillStyle = "#c8372d";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(senX - 17, senY - 36, 34, 16, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 9.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SEN", senX, senY - 24);

    // Floating "+20 p!" pop-up score texts right above SEN
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.yOff += ft.vy;
      ft.life -= 0.018;
      if (ft.life <= 0) { floatingTexts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = ft.life;
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#22130e";
      ctx.lineWidth = 4;
      ctx.strokeText(ft.text, senX, senY - 46 + ft.yOff);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, senX, senY - 46 + ft.yOff);
      ctx.restore();
    }

    // Live comic speech bubbles
    if (stageMood === "bullseye") {
      if (activeDateLine) drawSpeechBubble(dateX - 8, dateY - 38, activeDateLine, "#fffdf8", "#c8372d");
      drawSpeechBubble(senX, senY - 42, activeSenLine || "Radar şaşmaz! 🎯", "#dfa136", "#241f1c");
    } else if (stageMood === "reveal_toxic") {
      drawSpeechBubble(dateX - 8, dateY - 38, activeDateLine || "Şaka yaptım!", "#fffdf8", "#c8372d");
      drawSpeechBubble(senX, senY - 42, activeSenLine || "Kalkıyorum 🚩", "#c8372d", "#fffdf8");
    } else if (stageMood === "reveal_normal") {
      drawSpeechBubble(senX, senY - 42, activeSenLine || "Abartmayalım 💚", "#3f7d4c", "#fffdf8");
    } else if (liveGuess >= 82) {
      drawSpeechBubble(senX, senY - 42, "Kaçıyorum! 🚩", "#c8372d", "#fffdf8");
    } else if (liveGuess >= 65) {
      drawSpeechBubble(senX, senY - 42, "Şüpheli… 👀", "#fffdf8", "#241f1c");
    } else if (liveGuess <= 28) {
      drawSpeechBubble(senX, senY - 42, "Gayet normal 💚", "#3f7d4c", "#fffdf8");
    }
  }

  function drawBokehAndParticles() {
    // Gentle floating golden evening bokeh lights
    bokeh.forEach((b) => {
      b.x = (b.x + b.speed * 0.08) % 1;
      const bx = b.x * w;
      const by = b.y * h + Math.sin(t * 1.4 + b.phase) * 8;
      const a = 0.12 + Math.sin(t * 2 + b.phase) * 0.08;
      ctx.fillStyle = `rgba(255, 224, 150, ${a})`;
      ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2); ctx.fill();
    });

    // Confetti/burst particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.07;
      p.rot += p.vrot;
      p.life -= 0.02;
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

    const horizonY = h * 0.42;
    drawSkyAndIstanbul(horizonY);
    drawPromenadeAndCharacters(horizonY);
    drawBokehAndParticles();
    ctx.restore();

    requestAnimationFrame(loop);
  }

  loop();

  return { addTableMarker, clearMarkers, spawnBurst, setStageMood, setLiveGuess, setScoreProgress, resetStage };
})();
