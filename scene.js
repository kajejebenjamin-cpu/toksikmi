// Full-screen animated Istanbul dusk café terrace canvas
const Scene = (() => {
  const canvas = document.getElementById("sceneCanvas");
  const ctx = canvas.getContext("2d");

  let w = 0;
  let h = 0;
  let dpr = 1;
  let t = 0;

  let redAlertIntensity = 0;
  let targetRedAlert = 0;
  const tableMarkers = [];
  const particles = [];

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

  function addTableMarker(type, isHighRedFlag) {
    const slot = tableMarkers.length % 5;
    const xFrac = 0.26 + slot * 0.12;
    tableMarkers.push({
      type,
      xFrac,
      born: t,
      swayOffset: Math.random() * Math.PI * 2
    });
    if (isHighRedFlag) {
      targetRedAlert = 0.55;
      setTimeout(() => { targetRedAlert = 0; }, 1600);
    }
    spawnBurst(type === "toxic" ? "#d93b30" : "#4ca35c", isHighRedFlag ? 18 : 12);
  }

  function clearMarkers() {
    tableMarkers.length = 0;
    targetRedAlert = 0;
  }

  function spawnBurst(color, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.2 + Math.random() * 2.8;
      particles.push({
        x: w * 0.5,
        y: h * 0.5,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.4,
        life: 1,
        size: 4 + Math.random() * 5,
        color
      });
    }
  }

  function drawSky() {
    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.72);
    grad.addColorStop(0, "#2c1f33");
    grad.addColorStop(0.38, "#6a3a4c");
    grad.addColorStop(0.72, "#c86d51");
    grad.addColorStop(1, "#f2b66d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    redAlertIntensity += (targetRedAlert - redAlertIntensity) * 0.06;
    if (redAlertIntensity > 0.01) {
      ctx.fillStyle = `rgba(200, 42, 34, ${redAlertIntensity * 0.32})`;
      ctx.fillRect(0, 0, w, h);
    }

    const sunX = w * 0.76;
    const sunY = h * 0.42;
    const sunR = Math.min(w, h) * 0.14;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.1, sunX, sunY, sunR * 2.2);
    sunGlow.addColorStop(0, "rgba(255, 241, 198, 0.95)");
    sunGlow.addColorStop(0.35, "rgba(255, 200, 120, 0.45)");
    sunGlow.addColorStop(1, "rgba(255, 160, 90, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 224, 190, 0.22)";
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (7 + i * 3) + i * w * 0.38) % (w + 260)) - 130;
      const cy = h * (0.17 + i * 0.08);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 78 + i * 16, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 35, cy - 8, 45, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBosphorusAndCity() {
    const horizonY = h * 0.52;

    ctx.fillStyle = "#3f2738";
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.quadraticCurveTo(w * 0.2, horizonY - 42, w * 0.42, horizonY - 12);
    ctx.quadraticCurveTo(w * 0.65, horizonY - 38, w * 0.85, horizonY - 14);
    ctx.lineTo(w, horizonY - 22);
    ctx.lineTo(w, horizonY + 10);
    ctx.lineTo(0, horizonY + 10);
    ctx.closePath();
    ctx.fill();

    const tx = w * 0.2;
    const ty = horizonY - 16;
    ctx.fillStyle = "#331e2d";
    ctx.fillRect(tx - 8, ty - 42, 16, 44);
    ctx.beginPath();
    ctx.moveTo(tx - 11, ty - 42);
    ctx.lineTo(tx, ty - 62);
    ctx.lineTo(tx + 11, ty - 42);
    ctx.closePath();
    ctx.fill();

    const seaGrad = ctx.createLinearGradient(0, horizonY, 0, h * 0.66);
    seaGrad.addColorStop(0, "#754457");
    seaGrad.addColorStop(1, "#3b2638");
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, horizonY, w, h * 0.16);

    ctx.fillStyle = "rgba(255, 224, 155, 0.35)";
    for (let i = 0; i < 6; i++) {
      const sy = horizonY + 8 + i * 10;
      const sw = (68 - i * 7) + Math.sin(t * 2.2 + i) * 10;
      ctx.fillRect(w * 0.76 - sw / 2, sy, sw, 2.5);
    }

    const fx = ((t * 14) % (w + 120)) - 60;
    const fy = horizonY + 20;
    ctx.fillStyle = "#261923";
    ctx.fillRect(fx, fy, 36, 7);
    ctx.fillStyle = "#f7ead0";
    ctx.fillRect(fx + 5, fy - 6, 24, 6);
    ctx.fillStyle = "#f2c15a";
    ctx.fillRect(fx + 9, fy - 4, 4, 3);
    ctx.fillRect(fx + 16, fy - 4, 4, 3);
    ctx.fillRect(fx + 23, fy - 4, 4, 3);
  }

  function drawTerraceAndTable() {
    const railY = h * 0.64;

    ctx.fillStyle = "#322229";
    ctx.fillRect(0, railY, w, h - railY);

    ctx.strokeStyle = "#1f151a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, railY);
    ctx.lineTo(w, railY);
    ctx.stroke();

    ctx.lineWidth = 2;
    for (let x = 20; x < w; x += 68) {
      ctx.beginPath();
      ctx.moveTo(x, railY);
      ctx.lineTo(x, railY + 46);
      ctx.stroke();
    }

    // Sleeping Istanbul cat
    const catX = w * 0.11;
    const catY = railY - 2;
    ctx.fillStyle = "#1e161a";
    ctx.beginPath();
    ctx.ellipse(catX, catY - 7, 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(catX + 14, catY - 11, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(catX + 9, catY - 17);
    ctx.lineTo(catX + 11, catY - 24);
    ctx.lineTo(catX + 15, catY - 18);
    ctx.moveTo(catX + 15, catY - 18);
    ctx.lineTo(catX + 19, catY - 24);
    ctx.lineTo(catX + 21, catY - 16);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 240, 215, 0.55)";
    ctx.font = "italic 11px Georgia";
    const zShift = (t * 12) % 18;
    ctx.fillText("z", catX + 24, catY - 18 - zShift);

    const tableY = h * 0.74;
    const tableW = Math.min(w * 0.78, 560);
    const tableX = (w - tableW) / 2;

    ctx.fillStyle = "rgba(12, 7, 9, 0.45)";
    ctx.beginPath();
    ctx.ellipse(w / 2, tableY + 52, tableW * 0.48, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    const tableGrad = ctx.createLinearGradient(0, tableY - 24, 0, tableY + 56);
    tableGrad.addColorStop(0, "#7c4b32");
    tableGrad.addColorStop(1, "#4e2d1d");
    ctx.fillStyle = tableGrad;
    ctx.strokeStyle = "#241610";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(w / 2, tableY + 14, tableW * 0.5, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawTeaGlass(w / 2 - tableW * 0.26, tableY + 6, 0);
    drawTeaGlass(w / 2 + tableW * 0.26, tableY + 8, 1.8);

    tableMarkers.forEach((m) => {
      const age = Math.min((t - m.born) * 3.5, 1);
      const scale = age < 1 ? 0.3 + age * 0.7 : 1;
      const mx = tableX + tableW * m.xFrac;
      const my = tableY + 4;
      const sway = Math.sin(t * 2.8 + m.swayOffset) * 3;

      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(scale, scale);

      if (m.type === "toxic") {
        ctx.strokeStyle = "#241610";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sway * 0.4, -38);
        ctx.stroke();
        ctx.fillStyle = "#d9382e";
        ctx.beginPath();
        ctx.moveTo(sway * 0.4, -38);
        ctx.quadraticCurveTo(14 + sway, -34, 26 + sway, -30);
        ctx.lineTo(sway * 0.2, -20);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#241610";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        ctx.strokeStyle = "#241610";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -24);
        ctx.stroke();

        ctx.fillStyle = "#4ca35c";
        ctx.beginPath();
        ctx.arc(-5, -28 + sway * 0.2, 6, 0, Math.PI * 2);
        ctx.arc(5, -28 + sway * 0.2, 6, 0, Math.PI * 2);
        ctx.moveTo(-10.5, -26 + sway * 0.2);
        ctx.lineTo(0, -15 + sway * 0.2);
        ctx.lineTo(10.5, -26 + sway * 0.2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  function drawTeaGlass(x, y, phase) {
    ctx.fillStyle = "#efe5d1";
    ctx.strokeStyle = "#241610";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#a32e1d";
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 5);
    ctx.quadraticCurveTo(x - 4, y - 4, x - 8, y - 14);
    ctx.lineTo(x + 8, y - 14);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 7, y + 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 248, 235, 0.35)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 2; i++) {
      const sx = x - 3 + i * 6;
      const offset = ((t * 14 + phase * 10 + i * 11) % 24);
      ctx.beginPath();
      ctx.moveTo(sx, y - 16 - offset * 0.3);
      ctx.quadraticCurveTo(sx + Math.sin(t * 2 + i) * 5, y - 24 - offset * 0.5, sx, y - 34 - offset * 0.6);
      ctx.stroke();
    }
  }

  function drawStringLights() {
    const bulbs = Math.max(7, Math.floor(w / 95));
    const sag = 34;

    ctx.strokeStyle = "rgba(30, 18, 22, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, 26);
    ctx.quadraticCurveTo(w * 0.5, 26 + sag * 2, w + 10, 26);
    ctx.stroke();

    for (let i = 1; i < bulbs; i++) {
      const u = i / bulbs;
      const bx = -10 + (w + 20) * u;
      const by = (1 - u) * (1 - u) * 26 + 2 * (1 - u) * u * (26 + sag * 2) + u * u * 26;
      const flicker = 0.85 + Math.sin(t * 3 + i * 1.7) * 0.15;

      const glow = ctx.createRadialGradient(bx, by + 6, 2, bx, by + 6, 22);
      glow.addColorStop(0, `rgba(255, 232, 160, ${0.85 * flicker})`);
      glow.addColorStop(1, "rgba(255, 195, 95, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by + 6, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff5d1";
      ctx.beginPath();
      ctx.arc(bx, by + 6, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.life -= 0.022;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // ==================== MINI DATE-TABLE CHARACTER STAGE ====================
  const stageCanvas = document.getElementById("dateStageCanvas");
  const sctx = stageCanvas ? stageCanvas.getContext("2d") : null;
  let stageMood = "idle"; // "idle" | "toxic" | "normal" | "reveal_toxic" | "reveal_normal"
  let liveGuess = 50; // 0..100 live slider value driving character lean & comic bubbles
  let escapeStep = 0; // 0..5 how far SEN has slid away from the table
  let targetEscape = 0;
  let stageFlags = []; // "toxic" | "normal"
  let stageSparkles = [];

  function setLiveGuess(val) {
    liveGuess = Math.max(0, Math.min(100, Number(val) || 50));
  }

  function setStageMood(mood, incrementEscape = false) {
    stageMood = mood;
    if (incrementEscape) {
      targetEscape = Math.min(5, targetEscape + 1);
    }
    if (mood === "reveal_toxic" || mood === "reveal_normal") {
      stageFlags.push(mood === "reveal_toxic" ? "toxic" : "normal");
      for (let i = 0; i < 12; i++) {
        stageSparkles.push({
          x: 280 + (Math.random() - 0.5) * 160,
          y: 78 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 2.5,
          vy: -1.2 - Math.random() * 2,
          life: 1,
          color: mood === "reveal_toxic" ? "#e03a2f" : "#4ca35c"
        });
      }
    }
  }

  function resetStage() {
    stageMood = "idle";
    liveGuess = 50;
    targetEscape = 0;
    escapeStep = 0;
    stageFlags = [];
    stageSparkles = [];
  }

  function drawSpeechBubble(ctx2, x, y, text, bgColor = "#fffdf8", textColor = "#241f1c") {
    ctx2.save();
    ctx2.font = "bold 11px system-ui, sans-serif";
    const padX = 9;
    const tw = ctx2.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = 22;
    ctx2.fillStyle = bgColor;
    ctx2.strokeStyle = "#241f1c";
    ctx2.lineWidth = 1.8;
    ctx2.beginPath();
    ctx2.roundRect(x - bw / 2, y - bh, bw, bh, 9);
    ctx2.fill();
    ctx2.stroke();
    // Little pointer triangle
    ctx2.beginPath();
    ctx2.moveTo(x - 4, y);
    ctx2.lineTo(x + 4, y);
    ctx2.lineTo(x, y + 5);
    ctx2.closePath();
    ctx2.fill();
    ctx2.fillStyle = textColor;
    ctx2.textAlign = "center";
    ctx2.fillText(text, x, y - 7);
    ctx2.restore();
  }

  function drawDateStage() {
    if (!sctx || !stageCanvas) return;
    const sw = 560;
    const sh = 186;
    if (stageCanvas.width !== sw || stageCanvas.height !== sh) {
      stageCanvas.width = sw;
      stageCanvas.height = sh;
    }

    escapeStep += (targetEscape - escapeStep) * 0.08;

    // 1. Deep Istanbul twilight sky & Bosphorus water
    const sky = sctx.createLinearGradient(0, 0, 0, sh * 0.68);
    sky.addColorStop(0, "#1f142c");
    sky.addColorStop(0.45, "#592f4c");
    sky.addColorStop(0.85, "#c56950");
    sky.addColorStop(1, "#f4b972");
    sctx.fillStyle = sky;
    sctx.fillRect(0, 0, sw, sh * 0.68);

    // Twinkling stars in upper sky
    for (let i = 0; i < 14; i++) {
      const sx = (i * 47 + 23) % sw;
      const sy = 10 + ((i * 29) % 42);
      const alpha = 0.35 + Math.sin(t * 2.5 + i) * 0.35;
      sctx.fillStyle = `rgba(255, 246, 220, ${alpha})`;
      sctx.beginPath();
      sctx.arc(sx, sy, i % 3 === 0 ? 1.5 : 1, 0, Math.PI * 2);
      sctx.fill();
    }

    // Distant Bosphorus Bridge silhouette with glowing suspension lights
    const bridgeY = 92;
    sctx.strokeStyle = "rgba(38, 22, 38, 0.85)";
    sctx.lineWidth = 3;
    // Two bridge towers
    [185, 375].forEach((tx) => {
      sctx.beginPath();
      sctx.moveTo(tx, bridgeY + 12);
      sctx.lineTo(tx, bridgeY - 40);
      sctx.moveTo(tx + 9, bridgeY + 12);
      sctx.lineTo(tx + 9, bridgeY - 40);
      sctx.moveTo(tx, bridgeY - 26);
      sctx.lineTo(tx + 9, bridgeY - 26);
      sctx.stroke();
    });
    // Suspension cables
    sctx.lineWidth = 1.6;
    sctx.beginPath();
    sctx.moveTo(110, bridgeY + 4);
    sctx.quadraticCurveTo(150, bridgeY - 8, 189, bridgeY - 38);
    sctx.quadraticCurveTo(284, bridgeY + 4, 379, bridgeY - 38);
    sctx.quadraticCurveTo(420, bridgeY - 8, 460, bridgeY + 4);
    sctx.stroke();
    // Deck line & animated bridge lights
    sctx.fillStyle = "#2b1929";
    sctx.fillRect(90, bridgeY + 2, 390, 4);
    for (let bx = 120; bx <= 440; bx += 22) {
      const pulse = 0.55 + Math.sin(t * 2 + bx * 0.05) * 0.35;
      sctx.fillStyle = bx % 44 === 0 ? `rgba(255, 110, 120, ${pulse})` : `rgba(255, 220, 145, ${pulse})`;
      sctx.beginPath();
      sctx.arc(bx, bridgeY, 1.7, 0, Math.PI * 2);
      sctx.fill();
    }

    // Bosphorus water band + shimmering lights
    const sea = sctx.createLinearGradient(0, 96, 0, 122);
    sea.addColorStop(0, "#4b2b42");
    sea.addColorStop(1, "#2a1929");
    sctx.fillStyle = sea;
    sctx.fillRect(0, 96, sw, 28);

    // Passing illuminated ferry (vapur)
    const vx = ((t * 16) % (sw + 80)) - 40;
    sctx.fillStyle = "#1d121d";
    sctx.fillRect(vx, 108, 28, 5);
    sctx.fillStyle = "#f7ead0";
    sctx.fillRect(vx + 4, 103, 19, 5);
    sctx.fillStyle = "#ffd166";
    sctx.fillRect(vx + 7, 105, 3, 2);
    sctx.fillRect(vx + 13, 105, 3, 2);
    sctx.fillRect(vx + 18, 105, 3, 2);

    // 2. Cozy wooden café terrace floor & balcony parapet
    sctx.fillStyle = "#3a221c";
    sctx.fillRect(0, 120, sw, sh - 120);
    // Floor plank lines
    sctx.strokeStyle = "rgba(22, 11, 8, 0.45)";
    sctx.lineWidth = 1.2;
    for (let fy = 134; fy < sh; fy += 14) {
      sctx.beginPath();
      sctx.moveTo(0, fy);
      sctx.lineTo(sw, fy);
      sctx.stroke();
    }
    // Balcony ledge
    sctx.fillStyle = "#563428";
    sctx.strokeStyle = "#22130e";
    sctx.lineWidth = 2;
    sctx.fillRect(0, 116, sw, 9);
    sctx.strokeRect(0, 116, sw, 9);

    // Cute potted olive/monstera plant on far right corner
    sctx.fillStyle = "#b55239";
    sctx.strokeStyle = "#22130e";
    sctx.lineWidth = 1.8;
    sctx.beginPath();
    sctx.moveTo(516, 168);
    sctx.lineTo(546, 168);
    sctx.lineTo(550, 144);
    sctx.lineTo(512, 144);
    sctx.closePath();
    sctx.fill();
    sctx.stroke();
    sctx.fillStyle = "#3c7a49";
    [[-12, -16], [0, -24], [12, -15], [-6, -28], [8, -26]].forEach(([dx, dy]) => {
      sctx.beginPath();
      sctx.ellipse(531 + dx, 144 + dy, 9, 5, dx * 0.05, 0, Math.PI * 2);
      sctx.fill();
      sctx.stroke();
    });

    // Cute Istanbul tabby cat sitting on the balcony ledge (right side) with swishing tail
    const cx = 486;
    const cy = 115;
    sctx.strokeStyle = "#d98c45";
    sctx.lineWidth = 3.5;
    sctx.lineCap = "round";
    sctx.beginPath();
    sctx.moveTo(cx + 8, cy - 3);
    sctx.quadraticCurveTo(cx + 22, cy - 8 + Math.sin(t * 3) * 5, cx + 18, cy - 19);
    sctx.stroke();
    sctx.fillStyle = "#e0944b";
    sctx.strokeStyle = "#22130e";
    sctx.lineWidth = 1.6;
    sctx.beginPath();
    sctx.ellipse(cx, cy - 8, 10, 8, 0, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();
    sctx.beginPath();
    sctx.arc(cx - 2, cy - 18, 6.5, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();
    // Ears
    sctx.beginPath();
    sctx.moveTo(cx - 7, cy - 22); sctx.lineTo(cx - 6, cy - 28); sctx.lineTo(cx - 2, cy - 24);
    sctx.moveTo(cx, cy - 24); sctx.lineTo(cx + 3, cy - 28); sctx.lineTo(cx + 4, cy - 22);
    sctx.fill();

    // Warm "ÇIKIŞ ←" wooden café exit sign on the far left (destination when escaping!)
    const exitGlow = escapeStep > 1.5 ? 0.95 : 0.65;
    sctx.fillStyle = `rgba(200, 55, 45, ${exitGlow})`;
    sctx.strokeStyle = "#22130e";
    sctx.lineWidth = 2;
    sctx.beginPath();
    sctx.roundRect(10, 62, 58, 22, 6);
    sctx.fill();
    sctx.stroke();
    sctx.fillStyle = "#fffdf8";
    sctx.font = "bold 10px system-ui, sans-serif";
    sctx.textAlign = "center";
    sctx.fillText("← ÇIKIŞ", 39, 77);

    // Mood & live slider atmospheric tint
    if (stageMood === "toxic" || stageMood === "reveal_toxic" || liveGuess >= 72) {
      const intensity = stageMood === "reveal_toxic" ? 0.18 : Math.max(0.08, ((liveGuess - 50) / 50) * 0.22);
      sctx.fillStyle = `rgba(215, 40, 34, ${intensity})`;
      sctx.fillRect(0, 0, sw, sh);
    } else if (stageMood === "normal" || stageMood === "reveal_normal" || liveGuess <= 30) {
      const intensity = stageMood === "reveal_normal" ? 0.15 : Math.max(0.08, ((50 - liveGuess) / 50) * 0.18);
      sctx.fillStyle = `rgba(63, 155, 86, ${intensity})`;
      sctx.fillRect(0, 0, sw, sh);
    }

    // Overhead warm fairy string lights with glow halos
    sctx.strokeStyle = "rgba(26, 15, 18, 0.7)";
    sctx.lineWidth = 1.5;
    sctx.beginPath();
    sctx.moveTo(-4, 12);
    sctx.quadraticCurveTo(sw * 0.5, 38, sw + 4, 12);
    sctx.stroke();
    for (let i = 1; i <= 8; i++) {
      const u = i / 9;
      const lx = -4 + (sw + 8) * u;
      const ly = (1 - u) * (1 - u) * 12 + 2 * (1 - u) * u * 38 + u * u * 12;
      const halo = sctx.createRadialGradient(lx, ly + 4, 1, lx, ly + 4, 15);
      halo.addColorStop(0, "rgba(255, 232, 150, 0.85)");
      halo.addColorStop(1, "rgba(255, 195, 95, 0)");
      sctx.fillStyle = halo;
      sctx.beginPath();
      sctx.arc(lx, ly + 4, 15, 0, Math.PI * 2);
      sctx.fill();
      sctx.fillStyle = "#fff8dc";
      sctx.beginPath();
      sctx.arc(lx, ly + 4, 3, 0, Math.PI * 2);
      sctx.fill();
    }

    // 3. Bistro Table with Red-Cream Checkered Tablecloth & Flickering Candle
    const tx = sw * 0.52;
    const ty = 122;

    // Table base/leg
    sctx.fillStyle = "#2b1812";
    sctx.fillRect(tx - 6, ty + 20, 12, 44);
    sctx.beginPath();
    sctx.ellipse(tx, ty + 64, 34, 7, 0, 0, Math.PI * 2);
    sctx.fill();

    // Checkered tablecloth drape
    sctx.fillStyle = "#f7f1e3";
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 2.2;
    sctx.beginPath();
    sctx.roundRect(tx - 78, ty, 156, 26, [8, 8, 4, 4]);
    sctx.fill();
    sctx.stroke();
    // Red checker pattern on cloth
    sctx.fillStyle = "#c8372d";
    for (let cx2 = tx - 72; cx2 < tx + 72; cx2 += 24) {
      sctx.fillRect(cx2, ty + 2, 12, 11);
      sctx.fillRect(cx2 + 12, ty + 13, 12, 11);
    }
    sctx.strokeRect(tx - 78, ty, 156, 26);

    // Center flickering bistro candle + warm glow
    const flicker = Math.sin(t * 11) * 1.4;
    const candleGlow = sctx.createRadialGradient(tx, ty - 16, 2, tx, ty - 16, 36);
    candleGlow.addColorStop(0, "rgba(255, 224, 130, 0.55)");
    candleGlow.addColorStop(1, "rgba(255, 170, 70, 0)");
    sctx.fillStyle = candleGlow;
    sctx.beginPath();
    sctx.arc(tx, ty - 16, 36, 0, Math.PI * 2);
    sctx.fill();

    sctx.fillStyle = "#fff5dc";
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 1.5;
    sctx.fillRect(tx - 4, ty - 14, 8, 14);
    sctx.strokeRect(tx - 4, ty - 14, 8, 14);
    // Flame
    sctx.fillStyle = "#ffb703";
    sctx.beginPath();
    sctx.ellipse(tx + flicker * 0.3, ty - 19, 3.2, 5.5, 0, 0, Math.PI * 2);
    sctx.fill();

    // Two Turkish coffee cups + saucers on table
    [tx - 46, tx + 46].forEach((gx, idx) => {
      sctx.fillStyle = "#f7f1e3";
      sctx.strokeStyle = "#241610";
      sctx.lineWidth = 1.5;
      sctx.beginPath();
      sctx.ellipse(gx, ty + 1, 13, 3.5, 0, 0, Math.PI * 2);
      sctx.fill();
      sctx.stroke();
      sctx.beginPath();
      sctx.roundRect(gx - 7, ty - 11, 14, 12, [2, 2, 5, 5]);
      sctx.fill();
      sctx.stroke();
      // Rising coffee steam
      sctx.strokeStyle = "rgba(255, 248, 232, 0.5)";
      const st = (t * 14 + idx * 11) % 16;
      sctx.beginPath();
      sctx.moveTo(gx, ty - 13 - st * 0.3);
      sctx.quadraticCurveTo(gx + Math.sin(t * 3 + idx) * 4, ty - 20 - st * 0.4, gx, ty - 27 - st * 0.4);
      sctx.stroke();
    });

    // Planted round flags/hearts along the table edge
    stageFlags.forEach((fType, i) => {
      const fx = tx - 30 + i * 15;
      const sway = Math.sin(t * 3.8 + i) * 2.5;
      sctx.strokeStyle = "#241610";
      sctx.lineWidth = 2;
      sctx.beginPath();
      sctx.moveTo(fx, ty);
      sctx.lineTo(fx, ty - 25);
      sctx.stroke();
      if (fType === "toxic") {
        sctx.fillStyle = "#e0352b";
        sctx.beginPath();
        sctx.moveTo(fx, ty - 25);
        sctx.lineTo(fx + 14 + sway, ty - 20);
        sctx.lineTo(fx, ty - 15);
        sctx.closePath();
        sctx.fill();
      } else {
        sctx.fillStyle = "#4ca35c";
        sctx.beginPath();
        sctx.arc(fx, ty - 25, 4.8, 0, Math.PI * 2);
        sctx.fill();
      }
    });

    // ===== 4. LEFT CHARACTER: SEN (reacts live to slider & toxic flags!) =====
    const sliderLean = ((liveGuess - 50) / 50) * 18; // leans back as % rises, leans in as % drops
    const senX = Math.max(66, 172 - escapeStep * 17 - sliderLean - (stageMood === "toxic" ? 8 : 0));
    const bob = Math.sin(t * 2.6) * 1.6;
    const senY = 96 + bob;
    const isBlinking = Math.sin(t * 1.9) > 0.96;

    // Skid marks on floor when scooting back
    if (escapeStep > 0.25) {
      sctx.strokeStyle = "rgba(247, 241, 227, 0.48)";
      sctx.setLineDash([5, 4]);
      sctx.lineWidth = 2;
      sctx.beginPath();
      sctx.moveTo(senX + 18, 166);
      sctx.lineTo(188, 166);
      sctx.stroke();
      sctx.setLineDash([]);
    }

    // Café chair backrest behind SEN
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 4;
    sctx.beginPath();
    sctx.moveTo(senX - 24, 168);
    sctx.lineTo(senX - 24, 108);
    sctx.stroke();

    // SEN torso (warm cream sweater + signature red scarf!)
    sctx.fillStyle = stageMood === "toxic" || stageMood === "reveal_toxic" ? "#b8322a" : "#3a7547";
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 2.4;
    sctx.beginPath();
    sctx.roundRect(senX - 19, senY + 18, 38, 46, 14);
    sctx.fill();
    sctx.stroke();

    // Red scarf around neck
    sctx.fillStyle = "#e03a2f";
    sctx.beginPath();
    sctx.roundRect(senX - 15, senY + 14, 30, 9, 4);
    sctx.fill();
    sctx.stroke();

    // Head
    sctx.fillStyle = "#f7d9b8";
    sctx.beginPath();
    sctx.arc(senX, senY, 18, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();

    // Stylish hair swoop
    sctx.fillStyle = "#2a1d19";
    sctx.beginPath();
    sctx.arc(senX - 2, senY - 4, 18, Math.PI * 0.95, Math.PI * 2.05);
    sctx.fill();

    // Blinking expressive eyes
    sctx.fillStyle = "#241610";
    if (isBlinking) {
      sctx.lineWidth = 2;
      sctx.beginPath();
      sctx.moveTo(senX + 3, senY - 1); sctx.lineTo(senX + 8, senY - 1);
      sctx.moveTo(senX + 10, senY - 1); sctx.lineTo(senX + 15, senY - 1);
      sctx.stroke();
    } else {
      sctx.beginPath();
      sctx.arc(senX + 5, senY - 1, 2.3, 0, Math.PI * 2);
      sctx.arc(senX + 12, senY - 1, 2.3, 0, Math.PI * 2);
      sctx.fill();
    }

    // Mouth & brows
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 2;
    sctx.beginPath();
    if (stageMood === "toxic" || stageMood === "reveal_toxic") {
      sctx.moveTo(senX + 2, senY - 7); sctx.lineTo(senX + 15, senY - 4);
      sctx.moveTo(senX + 5, senY + 8); sctx.lineTo(senX + 12, senY + 6);
    } else if (stageMood === "normal" || stageMood === "reveal_normal") {
      sctx.arc(senX + 8, senY + 5, 5, 0.15, Math.PI - 0.15);
    } else {
      sctx.moveTo(senX + 6, senY + 7); sctx.lineTo(senX + 11, senY + 7);
    }
    sctx.stroke();

    // SEN badge
    sctx.fillStyle = "#c8372d";
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 1.8;
    sctx.beginPath();
    sctx.roundRect(senX - 18, senY - 40, 36, 17, 8);
    sctx.fill();
    sctx.stroke();
    sctx.fillStyle = "#fff";
    sctx.font = "bold 10px system-ui, sans-serif";
    sctx.textAlign = "center";
    sctx.fillText("SEN", senX, senY - 28);

    // Floating reaction bubble next to SEN
    sctx.font = "17px Georgia";
    if (stageMood === "normal" || stageMood === "reveal_normal") {
      sctx.fillText("💚", senX + 26, senY - 15 - Math.abs(Math.sin(t * 3) * 6));
    } else if (stageMood === "toxic" || stageMood === "reveal_toxic") {
      sctx.fillText("🚩", senX + 26, senY - 15 - Math.abs(Math.sin(t * 4) * 5));
    } else {
      sctx.fillStyle = "rgba(255, 248, 232, 0.9)";
      sctx.font = "bold 14px Georgia";
      sctx.fillText("?", senX + 25, senY - 18 + Math.sin(t * 2.5) * 3);
    }

    // ===== 5. RIGHT CHARACTER: KARŞI (holding glowing smartphone!) =====
    const dateX = 408;
    const dateY = 96 + Math.sin(t * 2.6 + 1.4) * 1.6;
    const bustedShake = stageMood === "reveal_toxic" ? Math.sin(t * 22) * 2 : 0;

    // Chair behind KARŞI
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 4;
    sctx.beginPath();
    sctx.moveTo(dateX + 24, 168);
    sctx.lineTo(dateX + 24, 108);
    sctx.stroke();

    // Torso
    sctx.fillStyle = "#5c436b";
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 2.4;
    sctx.beginPath();
    sctx.roundRect(dateX - 19 + bustedShake, dateY + 18, 38, 46, 14);
    sctx.fill();
    sctx.stroke();

    // Glowing smartphone held in hand!
    const phoneX = dateX - 24 + bustedShake;
    const phoneY = dateY + 26;
    sctx.fillStyle = "#1c1c24";
    sctx.beginPath();
    sctx.roundRect(phoneX - 5, phoneY - 8, 11, 18, 3);
    sctx.fill();
    sctx.fillStyle = "#8ce0ff";
    sctx.fillRect(phoneX - 3, phoneY - 5, 7, 12);

    // Head
    sctx.fillStyle = "#f1cfa8";
    sctx.beginPath();
    sctx.arc(dateX + bustedShake, dateY, 18, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();

    // Hair
    sctx.fillStyle = "#3a241d";
    sctx.beginPath();
    sctx.arc(dateX + 2 + bustedShake, dateY - 4, 18, Math.PI * 0.95, Math.PI * 2.05);
    sctx.fill();

    // Eyes
    sctx.fillStyle = "#241610";
    sctx.beginPath();
    sctx.arc(dateX - 11 + bustedShake, dateY - 1, 2.3, 0, Math.PI * 2);
    sctx.arc(dateX - 4 + bustedShake, dateY - 1, 2.3, 0, Math.PI * 2);
    sctx.fill();

    // Mouth expression
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 2;
    sctx.beginPath();
    if (stageMood === "reveal_toxic") {
      // Awkward nervous wiggle mouth
      sctx.moveTo(dateX - 11 + bustedShake, dateY + 7);
      sctx.lineTo(dateX - 4 + bustedShake, dateY + 7);
    } else {
      sctx.arc(dateX - 7 + bustedShake, dateY + 5, 4.5, 0.2, Math.PI - 0.2);
    }
    sctx.stroke();

    // KARŞI badge
    sctx.fillStyle = "rgba(36, 31, 28, 0.82)";
    sctx.beginPath();
    sctx.roundRect(dateX - 24, dateY - 40, 48, 17, 8);
    sctx.fill();
    sctx.fillStyle = "#f7f1e3";
    sctx.font = "bold 9.5px system-ui, sans-serif";
    sctx.fillText("KARŞI", dateX, dateY - 28);

    // Busted sweat drop or casual chat icon
    if (stageMood === "reveal_toxic") {
      sctx.font = "16px Georgia";
      sctx.fillText("💧", dateX + 22, dateY - 10 + (t * 16 % 12));
    } else if (stageMood === "reveal_normal") {
      sctx.font = "16px Georgia";
      sctx.fillText("✨", dateX - 26, dateY - 16);
    } else {
      sctx.font = "14px Georgia";
      sctx.fillText("💬", dateX - 26, dateY - 16);
    }

    // Live comic speech bubbles reacting to slider & reveal!
    if (stageMood === "reveal_toxic") {
      drawSpeechBubble(sctx, dateX - 8, dateY - 46, "Şaka yaptım ya!", "#fffdf8", "#c8372d");
      drawSpeechBubble(sctx, senX + 12, senY - 46, "Kalkıyorum 🚩", "#c8372d", "#fffdf8");
    } else if (stageMood === "reveal_normal") {
      drawSpeechBubble(sctx, senX + 12, senY - 46, "Abartmayalım 💚", "#3f7d4c", "#fffdf8");
    } else if (liveGuess >= 82) {
      drawSpeechBubble(sctx, senX + 12, senY - 46, "Kaçıyorum! 🚩", "#c8372d", "#fffdf8");
    } else if (liveGuess >= 65) {
      drawSpeechBubble(sctx, senX + 12, senY - 46, "Şüpheli… 👀", "#fffdf8", "#241f1c");
    } else if (liveGuess <= 28) {
      drawSpeechBubble(sctx, senX + 12, senY - 46, "Gayet normal 💚", "#3f7d4c", "#fffdf8");
    }

    // Burst sparkles
    for (let i = stageSparkles.length - 1; i >= 0; i--) {
      const p = stageSparkles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life -= 0.03;
      if (p.life <= 0) { stageSparkles.splice(i, 1); continue; }
      sctx.globalAlpha = p.life;
      sctx.fillStyle = p.color;
      sctx.beginPath();
      sctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      sctx.fill();
      sctx.globalAlpha = 1;
    }
  }

  function loop() {
    t += 0.016;
    drawSky();
    drawBosphorusAndCity();
    drawTerraceAndTable();
    drawStringLights();
    drawParticles();
    drawDateStage();
    requestAnimationFrame(loop);
  }

  loop();

  return { addTableMarker, clearMarkers, spawnBurst, setStageMood, setLiveGuess, resetStage };
})();
