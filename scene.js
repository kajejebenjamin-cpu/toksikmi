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
  let escapeStep = 0; // 0..5 how far SEN has slid away from the table
  let targetEscape = 0;
  let stageFlags = []; // "toxic" | "normal"
  let stageSparkles = [];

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
    targetEscape = 0;
    escapeStep = 0;
    stageFlags = [];
    stageSparkles = [];
  }

  function drawDateStage() {
    if (!sctx || !stageCanvas) return;
    const sw = 560;
    const sh = 158;
    if (stageCanvas.width !== sw || stageCanvas.height !== sh) {
      stageCanvas.width = sw;
      stageCanvas.height = sh;
    }

    // Smoothly slide SEN away from table as toxic flags accumulate
    escapeStep += (targetEscape - escapeStep) * 0.08;

    // Warm dusk café window backdrop
    const bg = sctx.createLinearGradient(0, 0, 0, sh);
    bg.addColorStop(0, "#46283c");
    bg.addColorStop(0.55, "#b8644f");
    bg.addColorStop(0.62, "#f0b46b");
    bg.addColorStop(0.63, "#3c241d");
    bg.addColorStop(1, "#2a1813");
    sctx.fillStyle = bg;
    sctx.fillRect(0, 0, sw, sh);

    // Subtle red alert tint when toxic selected/revealed
    if (stageMood === "toxic" || stageMood === "reveal_toxic") {
      sctx.fillStyle = "rgba(210, 42, 34, 0.16)";
      sctx.fillRect(0, 0, sw, sh);
    } else if (stageMood === "normal" || stageMood === "reveal_normal") {
      sctx.fillStyle = "rgba(63, 145, 82, 0.12)";
      sctx.fillRect(0, 0, sw, sh);
    }

    // Mini café string lights across top
    sctx.strokeStyle = "rgba(28, 16, 18, 0.65)";
    sctx.lineWidth = 1.5;
    sctx.beginPath();
    sctx.moveTo(0, 10);
    sctx.quadraticCurveTo(sw / 2, 32, sw, 10);
    sctx.stroke();
    for (let i = 1; i <= 7; i++) {
      const u = i / 8;
      const lx = sw * u;
      const ly = (1 - u) * (1 - u) * 10 + 2 * (1 - u) * u * 32 + u * u * 10;
      sctx.fillStyle = "rgba(255, 232, 165, 0.9)";
      sctx.beginPath();
      sctx.arc(lx, ly + 4, 3.2, 0, Math.PI * 2);
      sctx.fill();
    }

    // Café table in center
    const tableCenterX = sw * 0.52;
    const tableTopY = 104;
    sctx.fillStyle = "#7a472e";
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 2.5;
    sctx.beginPath();
    sctx.roundRect(tableCenterX - 78, tableTopY, 156, 16, 6);
    sctx.fill();
    sctx.stroke();
    // Table leg
    sctx.fillStyle = "#3f2419";
    sctx.fillRect(tableCenterX - 8, tableTopY + 16, 16, 38);

    // Two mini steaming tea glasses on the café table
    [tableCenterX - 42, tableCenterX + 42].forEach((gx, idx) => {
      sctx.fillStyle = "#b53320";
      sctx.strokeStyle = "#241610";
      sctx.lineWidth = 1.5;
      sctx.beginPath();
      sctx.roundRect(gx - 6, tableTopY - 14, 12, 14, 3);
      sctx.fill();
      sctx.stroke();
      // Steam
      sctx.strokeStyle = "rgba(255, 245, 225, 0.45)";
      const stOff = (t * 14 + idx * 12) % 16;
      sctx.beginPath();
      sctx.moveTo(gx, tableTopY - 16 - stOff * 0.3);
      sctx.lineTo(gx + Math.sin(t * 3 + idx) * 3, tableTopY - 26 - stOff * 0.4);
      sctx.stroke();
    });

    // Planted mini flags/hearts on the table from completed rounds
    stageFlags.forEach((fType, i) => {
      const fx = tableCenterX - 24 + i * 12;
      const sway = Math.sin(t * 3.5 + i) * 2;
      sctx.strokeStyle = "#241610";
      sctx.lineWidth = 2;
      sctx.beginPath();
      sctx.moveTo(fx, tableTopY);
      sctx.lineTo(fx, tableTopY - 22);
      sctx.stroke();
      if (fType === "toxic") {
        sctx.fillStyle = "#d9382e";
        sctx.beginPath();
        sctx.moveTo(fx, tableTopY - 22);
        sctx.lineTo(fx + 14 + sway, tableTopY - 17);
        sctx.lineTo(fx, tableTopY - 12);
        sctx.closePath();
        sctx.fill();
      } else {
        sctx.fillStyle = "#4ca35c";
        sctx.beginPath();
        sctx.arc(fx, tableTopY - 22, 4.5, 0, Math.PI * 2);
        sctx.fill();
      }
    });

    // ===== LEFT CHARACTER: SEN (slides left as toxic cases add up!) =====
    const senBaseX = 165 - escapeStep * 18 - (stageMood === "toxic" ? 14 : 0);
    const bob = Math.sin(t * 2.8) * 1.8;
    const senY = 82 + bob;

    // Dashed escape trail if SEN moved away
    if (escapeStep > 0.3) {
      sctx.strokeStyle = "rgba(247, 241, 227, 0.55)";
      sctx.setLineDash([4, 4]);
      sctx.lineWidth = 2;
      sctx.beginPath();
      sctx.moveTo(senBaseX + 22, 132);
      sctx.lineTo(185, 132);
      sctx.stroke();
      sctx.setLineDash([]);
    }

    // SEN body (cream/red scarf nod to playful Turkish editorial style)
    sctx.fillStyle = "#f2d6b3";
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 2.5;
    // Torso
    sctx.fillStyle = stageMood === "toxic" || stageMood === "reveal_toxic" ? "#c8372d" : "#3f7d4c";
    sctx.beginPath();
    sctx.roundRect(senBaseX - 18, senY + 14, 36, 44, 12);
    sctx.fill();
    sctx.stroke();
    // Head
    sctx.fillStyle = "#f5d6b5";
    sctx.beginPath();
    sctx.arc(senBaseX, senY, 17, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();
    // Hair
    sctx.fillStyle = "#2a1e1a";
    sctx.beginPath();
    sctx.arc(senBaseX - 2, senY - 5, 16, Math.PI, Math.PI * 2);
    sctx.fill();
    // Eyes & expression
    sctx.fillStyle = "#241610";
    sctx.beginPath();
    sctx.arc(senBaseX + 4, senY - 1, 2.2, 0, Math.PI * 2);
    sctx.arc(senBaseX + 11, senY - 1, 2.2, 0, Math.PI * 2);
    sctx.fill();
    // Mouth / brow based on mood
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 2;
    sctx.beginPath();
    if (stageMood === "toxic" || stageMood === "reveal_toxic") {
      // Suspicious furrowed brow + flat mouth
      sctx.moveTo(senBaseX + 2, senY - 6);
      sctx.lineTo(senBaseX + 13, senY - 4);
      sctx.moveTo(senBaseX + 4, senY + 7);
      sctx.lineTo(senBaseX + 11, senY + 6);
    } else if (stageMood === "normal" || stageMood === "reveal_normal") {
      // Warm smile
      sctx.arc(senBaseX + 7, senY + 5, 4.5, 0.1, Math.PI - 0.1);
    } else {
      // Thinking dot
      sctx.moveTo(senBaseX + 5, senY + 7);
      sctx.lineTo(senBaseX + 10, senY + 7);
    }
    sctx.stroke();

    // "SEN" pill badge above left character
    sctx.fillStyle = "#c8372d";
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 1.8;
    sctx.beginPath();
    sctx.roundRect(senBaseX - 18, senY - 38, 36, 17, 8);
    sctx.fill();
    sctx.stroke();
    sctx.fillStyle = "#fff";
    sctx.font = "bold 10px system-ui, sans-serif";
    sctx.textAlign = "center";
    sctx.fillText("SEN", senBaseX, senY - 26);

    // Floating heart when normal selected
    if (stageMood === "normal" || stageMood === "reveal_normal") {
      sctx.font = "16px Georgia";
      sctx.fillText("💚", senBaseX + 24, senY - 16 - Math.abs(Math.sin(t * 3) * 6));
    } else if (stageMood === "toxic" || stageMood === "reveal_toxic") {
      sctx.font = "16px Georgia";
      sctx.fillText("🚩", senBaseX + 24, senY - 16 - Math.abs(Math.sin(t * 4) * 5));
    }

    // ===== RIGHT CHARACTER: FLÖRT =====
    const dateX = 415;
    const dateY = 82 + Math.sin(t * 2.8 + 1.4) * 1.8;
    sctx.fillStyle = "#5c436b";
    sctx.strokeStyle = "#241610";
    sctx.lineWidth = 2.5;
    sctx.beginPath();
    sctx.roundRect(dateX - 18, dateY + 14, 36, 44, 12);
    sctx.fill();
    sctx.stroke();
    sctx.fillStyle = "#f1cfa8";
    sctx.beginPath();
    sctx.arc(dateX, dateY, 17, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();
    sctx.fillStyle = "#3a241d";
    sctx.beginPath();
    sctx.arc(dateX + 2, dateY - 5, 16, Math.PI, Math.PI * 2);
    sctx.fill();
    // Eyes looking left
    sctx.fillStyle = "#241610";
    sctx.beginPath();
    sctx.arc(dateX - 10, dateY - 1, 2.2, 0, Math.PI * 2);
    sctx.arc(dateX - 3, dateY - 1, 2.2, 0, Math.PI * 2);
    sctx.fill();
    // Sweat drop if busted as toxic!
    if (stageMood === "reveal_toxic") {
      sctx.font = "15px Georgia";
      sctx.fillText("💧", dateX + 20, dateY - 10 + (t * 14 % 10));
    } else {
      sctx.font = "13px Georgia";
      sctx.fillStyle = "rgba(255,248,235,0.85)";
      sctx.fillText("💬", dateX - 24, dateY - 16);
    }

    // Label below right character
    sctx.fillStyle = "rgba(36, 31, 28, 0.78)";
    sctx.beginPath();
    sctx.roundRect(dateX - 24, dateY - 38, 48, 17, 8);
    sctx.fill();
    sctx.fillStyle = "#f7f1e3";
    sctx.font = "bold 9.5px system-ui, sans-serif";
    sctx.fillText("KARŞI", dateX, dateY - 26);

    // Stage burst sparkles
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

  return { addTableMarker, clearMarkers, spawnBurst, setStageMood, resetStage };
})();
