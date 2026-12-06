// Full-bleed responsive Istanbul Bosphorus Promenade + koyun.online-style Walking Progression
const Scene = (() => {
  const canvas = document.getElementById("sceneCanvas");
  const ctx = canvas.getContext("2d");

  let w = 0;
  let h = 0;
  let dpr = 1;
  let t = 0;

  let redAlertIntensity = 0;
  let targetRedAlert = 0;
  let stageMood = "idle"; // "idle" | "toxic" | "normal" | "reveal_toxic" | "reveal_normal"
  let liveGuess = 50;
  let targetScore = 0;
  let displayScore = 0;
  const tableMarkers = []; // { type: "toxic" | "normal", born, sway }
  const particles = [];
  const dustPuffs = [];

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

  function setScoreProgress(score) {
    targetScore = Math.max(0, Math.min(100, Number(score) || 0));
  }

  function setLiveGuess(val) {
    liveGuess = Math.max(0, Math.min(100, Number(val) || 50));
  }

  function setStageMood(mood) {
    stageMood = mood;
  }

  function addTableMarker(type, isHighRedFlag) {
    tableMarkers.push({ type, born: t, sway: Math.random() * Math.PI * 2 });
    if (isHighRedFlag) {
      targetRedAlert = 0.52;
      setTimeout(() => { targetRedAlert = 0; }, 1500);
    }
    spawnBurst(type === "toxic" ? "#e03a2f" : "#4ca35c", isHighRedFlag ? 20 : 14);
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
  }

  function spawnBurst(color, count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.4 + Math.random() * 3.0;
      particles.push({
        x: w * 0.5,
        y: h * 0.48,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        life: 1,
        size: 4 + Math.random() * 4.5,
        color
      });
    }
  }

  function drawSpeechBubble(x, y, text, bgColor = "#fffdf8", textColor = "#241f1c") {
    ctx.save();
    ctx.font = "bold 11.5px system-ui, sans-serif";
    const padX = 9;
    const tw = ctx.measureText(text).width;
    const bw = tw + padX * 2;
    const bh = 23;
    const bx = Math.max(bw / 2 + 8, Math.min(w - bw / 2 - 8, x));
    ctx.fillStyle = bgColor;
    ctx.strokeStyle = "#241f1c";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx - bw / 2, y - bh, bw, bh, 9);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 4, y);
    ctx.lineTo(bx + 4, y);
    ctx.lineTo(bx, y + 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.fillText(text, bx, y - 7);
    ctx.restore();
  }

  function drawSkyAndBosphorus(horizonY) {
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 10);
    sky.addColorStop(0, "#1f142c");
    sky.addColorStop(0.4, "#5b304d");
    sky.addColorStop(0.78, "#c76c51");
    sky.addColorStop(1, "#f3ba72");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Subtle atmospheric tint from reveal or live slider
    redAlertIntensity += (targetRedAlert - redAlertIntensity) * 0.06;
    if (redAlertIntensity > 0.01) {
      ctx.fillStyle = `rgba(210, 42, 34, ${redAlertIntensity * 0.28})`;
      ctx.fillRect(0, 0, w, h);
    }

    // Twinkling stars
    for (let i = 0; i < 18; i++) {
      const sx = ((i * 89 + 31) % w);
      const sy = 14 + ((i * 37) % Math.max(40, horizonY * 0.45));
      const a = 0.3 + Math.sin(t * 2.3 + i) * 0.3;
      ctx.fillStyle = `rgba(255, 246, 220, ${a})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 3 === 0 ? 1.5 : 1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Setting sun glow
    const sunX = w * 0.72;
    const sunY = horizonY - 22;
    const sunR = Math.min(w, h) * 0.13;
    const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.1, sunX, sunY, sunR * 2.1);
    glow.addColorStop(0, "rgba(255, 243, 200, 0.92)");
    glow.addColorStop(0.4, "rgba(255, 200, 120, 0.4)");
    glow.addColorStop(1, "rgba(255, 160, 90, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Bosphorus Bridge silhouette across center
    const bw = Math.min(w * 0.72, 520);
    const bx0 = (w - bw) / 2;
    const by = horizonY - 6;
    ctx.strokeStyle = "rgba(38, 22, 38, 0.8)";
    ctx.lineWidth = 3;
    [bx0 + bw * 0.24, bx0 + bw * 0.76].forEach((tx) => {
      ctx.beginPath();
      ctx.moveTo(tx, by + 12); ctx.lineTo(tx, by - 46);
      ctx.moveTo(tx + 9, by + 12); ctx.lineTo(tx + 9, by - 46);
      ctx.moveTo(tx, by - 30); ctx.lineTo(tx + 9, by - 30);
      ctx.stroke();
    });
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx0, by + 2);
    ctx.quadraticCurveTo(bx0 + bw * 0.12, by - 10, bx0 + bw * 0.24 + 4, by - 44);
    ctx.quadraticCurveTo(bx0 + bw * 0.5, by + 4, bx0 + bw * 0.76 + 4, by - 44);
    ctx.quadraticCurveTo(bx0 + bw * 0.88, by - 10, bx0 + bw, by + 2);
    ctx.stroke();
    ctx.fillStyle = "#2b1929";
    ctx.fillRect(bx0 - 15, by + 1, bw + 30, 4);
    for (let lx = bx0; lx <= bx0 + bw; lx += 24) {
      const p = 0.55 + Math.sin(t * 2 + lx * 0.04) * 0.35;
      ctx.fillStyle = Math.floor(lx) % 48 === 0 ? `rgba(255, 110, 120, ${p})` : `rgba(255, 220, 145, ${p})`;
      ctx.beginPath();
      ctx.arc(lx, by - 1, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sea band + passing ferry
    const seaH = 38;
    const sea = ctx.createLinearGradient(0, horizonY, 0, horizonY + seaH);
    sea.addColorStop(0, "#5e364d");
    sea.addColorStop(1, "#2f1c2e");
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizonY, w, seaH);

    const fx = ((t * 16) % (w + 100)) - 50;
    const fy = horizonY + 16;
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
    // Wooden post
    ctx.fillStyle = "#4d2d1d";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.fillRect(x - 3, groundY - 48, 6, 48);
    ctx.strokeRect(x - 3, groundY - 48, 6, 48);

    // Signboard
    const sw = 68;
    const sh = 30;
    ctx.fillStyle = reached ? (isGold ? "#dfa136" : "#3f7d4c") : "#2d2420";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - sw / 2, groundY - 68, sw, sh, 7);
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
    const floorTop = horizonY + 34;
    const groundY = Math.min(h * 0.56, floorTop + 76);

    // Warm terrace promenade floor
    const floorGrad = ctx.createLinearGradient(0, floorTop, 0, h);
    floorGrad.addColorStop(0, "#4b2f24");
    floorGrad.addColorStop(0.35, "#38221a");
    floorGrad.addColorStop(1, "#241510");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorTop, w, h - floorTop);

    // Balcony railing
    ctx.fillStyle = "#623b2c";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.fillRect(0, floorTop - 4, w, 9);
    ctx.strokeRect(0, floorTop - 4, w, 9);

    // Perspective stone promenade path band
    ctx.fillStyle = "rgba(235, 206, 165, 0.14)";
    ctx.fillRect(0, groundY - 12, w, 30);

    // Responsive horizontal track inside safe playable width
    const isMobile = w < 560;
    const trackPad = isMobile ? 38 : Math.max(90, (w - 640) / 2);
    const tableX = w - trackPad - (isMobile ? 48 : 72); // Right side: KARŞI & Bistro table
    const startX = tableX - (isMobile ? 54 : 74);       // SEN starting spot at 0 p
    const endX = trackPad + (isMobile ? 28 : 44);       // SEN destination at 100 p
    const trackSpan = Math.max(120, startX - endX);

    // Milestone signposts at 65 p and 85 p (just like koyun.online's 50 m / 80 m!)
    const sign65X = startX - trackSpan * 0.65;
    const sign85X = startX - trackSpan * 0.90;
    drawSignpost(sign65X, groundY - 8, "65 p", "Uyanık", displayScore >= 65, false);
    drawSignpost(sign85X, groundY - 8, "85 p", "Dedektör", displayScore >= 85, true);

    // Smoothly walk SEN toward targetScore
    const diff = targetScore - displayScore;
    const isWalking = Math.abs(diff) > 0.35;
    if (isWalking) {
      displayScore += diff * 0.065;
      if (Math.random() < 0.25) {
        const curX = startX - trackSpan * Math.min(1, displayScore / 95);
        dustPuffs.push({ x: curX + 12, y: groundY + 10, r: 3 + Math.random() * 3, life: 1 });
      }
    } else {
      displayScore = targetScore;
    }

    // Checkered Bistro Table + KARŞI on the right
    const ty = groundY - 18;
    // Table leg
    ctx.fillStyle = "#26150f";
    ctx.fillRect(tableX - 4, ty + 18, 8, 28);
    // Tablecloth
    ctx.fillStyle = "#f7f1e3";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(tableX - 36, ty, 72, 20, [7, 7, 3, 3]);
    ctx.fill();
    ctx.fillStyle = "#c8372d";
    for (let cx = tableX - 32; cx < tableX + 30; cx += 16) {
      ctx.fillRect(cx, ty + 2, 8, 8);
      ctx.fillRect(cx + 8, ty + 10, 8, 8);
    }
    ctx.strokeRect(tableX - 36, ty, 72, 20);

    // Flickering candle on table
    const flicker = Math.sin(t * 11) * 1.2;
    const cg = ctx.createRadialGradient(tableX, ty - 12, 1, tableX, ty - 12, 24);
    cg.addColorStop(0, "rgba(255, 224, 130, 0.55)");
    cg.addColorStop(1, "rgba(255, 170, 70, 0)");
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(tableX, ty - 12, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff5dc";
    ctx.fillRect(tableX - 3, ty - 11, 6, 11);
    ctx.fillStyle = "#ffb703";
    ctx.beginPath(); ctx.ellipse(tableX + flicker * 0.3, ty - 15, 2.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();

    // Planted mini red flags / green hearts on table
    tableMarkers.slice(-5).forEach((m, i) => {
      const fx = tableX - 24 + i * 12;
      const sway = Math.sin(t * 3.8 + m.sway) * 2;
      ctx.strokeStyle = "#22130e";
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(fx, ty); ctx.lineTo(fx, ty - 20); ctx.stroke();
      if (m.type === "toxic") {
        ctx.fillStyle = "#e0352b";
        ctx.beginPath();
        ctx.moveTo(fx, ty - 20); ctx.lineTo(fx + 11 + sway, ty - 16); ctx.lineTo(fx, ty - 12);
        ctx.closePath(); ctx.fill();
      } else {
        ctx.fillStyle = "#4ca35c";
        ctx.beginPath(); ctx.arc(fx, ty - 20, 4, 0, Math.PI * 2); ctx.fill();
      }
    });

    // KARŞI character sitting at right of table
    const dateX = tableX + 34;
    const dateY = groundY - 38 + Math.sin(t * 2.5 + 1.2) * 1.4;
    const shake = stageMood === "reveal_toxic" ? Math.sin(t * 24) * 2 : 0;

    ctx.fillStyle = "#5c436b";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(dateX - 14 + shake, dateY + 14, 28, 34, 10); ctx.fill(); ctx.stroke();
    // Glowing smartphone
    ctx.fillStyle = "#1a1a22";
    ctx.beginPath(); ctx.roundRect(dateX - 20 + shake, dateY + 18, 9, 15, 2); ctx.fill();
    ctx.fillStyle = "#8ce0ff";
    ctx.fillRect(dateX - 18 + shake, dateY + 20, 5, 10);
    // Head
    ctx.fillStyle = "#f1cfa8";
    ctx.beginPath(); ctx.arc(dateX + shake, dateY, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3a241d";
    ctx.beginPath(); ctx.arc(dateX + 1 + shake, dateY - 3, 14, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillStyle = "#22130e";
    ctx.beginPath();
    ctx.arc(dateX - 8 + shake, dateY - 1, 2, 0, Math.PI * 2);
    ctx.arc(dateX - 2 + shake, dateY - 1, 2, 0, Math.PI * 2);
    ctx.fill();
    // KARŞI label
    ctx.fillStyle = "rgba(36, 31, 28, 0.82)";
    ctx.beginPath(); ctx.roundRect(dateX - 20, dateY - 32, 40, 15, 7); ctx.fill();
    ctx.fillStyle = "#f7f1e3";
    ctx.font = "bold 9px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("KARŞI", dateX, dateY - 21);

    if (stageMood === "reveal_toxic") {
      ctx.font = "14px Georgia";
      ctx.fillText("💧", dateX + 16, dateY - 8 + (t * 15 % 10));
    }

    // ===== SEN CHARACTER (physically walks away from table toward 65p / 85p!) =====
    const sliderNudge = ((liveGuess - 50) / 50) * 14;
    const senX = Math.max(endX, Math.min(startX + 6, startX - trackSpan * Math.min(1, displayScore / 95) - sliderNudge));
    const walkStride = isWalking ? Math.sin(t * 16) * 6 : 0;
    const walkBounce = isWalking ? Math.abs(Math.sin(t * 16)) * 5 : Math.sin(t * 2.6) * 1.5;
    const senY = groundY - 38 - walkBounce;

    // Dashed distance tether from table to SEN (like koyun.online's meter tether!)
    if (displayScore > 2) {
      ctx.strokeStyle = "rgba(247, 241, 227, 0.72)";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(senX + 18, groundY + 6);
      ctx.lineTo(tableX - 36, groundY + 6);
      ctx.stroke();
      ctx.setLineDash([]);

      // Live score pill on the tether
      const midTetherX = (senX + 18 + tableX - 36) / 2;
      if (tableX - 36 - (senX + 18) > 42) {
        ctx.fillStyle = "#f7f1e3";
        ctx.strokeStyle = "#22130e";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(midTetherX - 20, groundY - 3, 40, 18, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#22130e";
        ctx.font = "bold 10px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${Math.round(displayScore)} p`, midTetherX, groundY + 9);
      }
    }

    // Dust puffs behind walking SEN
    for (let i = dustPuffs.length - 1; i >= 0; i--) {
      const d = dustPuffs[i];
      d.life -= 0.04;
      d.r += 0.18;
      if (d.life <= 0) { dustPuffs.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(247, 241, 227, ${d.life * 0.55})`;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
    }

    // Animated legs
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(senX - 5, senY + 42); ctx.lineTo(senX - 6 - walkStride, groundY + 12);
    ctx.moveTo(senX + 5, senY + 42); ctx.lineTo(senX + 6 + walkStride, groundY + 12);
    ctx.stroke();

    // Torso
    ctx.fillStyle = stageMood === "toxic" || stageMood === "reveal_toxic" ? "#c8372d" : "#3f7d4c";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.roundRect(senX - 14, senY + 14, 28, 30, 10); ctx.fill(); ctx.stroke();

    // Fluttering Red Scarf!
    const scarfWave = Math.sin(t * 7) * 3;
    ctx.fillStyle = "#e03a2f";
    ctx.beginPath(); ctx.roundRect(senX - 12, senY + 11, 24, 8, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(senX + 8, senY + 14);
    ctx.quadraticCurveTo(senX + 20, senY + 14 + scarfWave, senX + 24, senY + 22 + scarfWave);
    ctx.lineTo(senX + 18, senY + 24 + scarfWave);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = "#f7d9b8";
    ctx.beginPath(); ctx.arc(senX, senY, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#2a1d19";
    ctx.beginPath(); ctx.arc(senX - 1, senY - 3, 15, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();

    // Eyes
    ctx.fillStyle = "#22130e";
    ctx.beginPath();
    ctx.arc(senX + 3, senY - 1, 2, 0, Math.PI * 2);
    ctx.arc(senX + 9, senY - 1, 2, 0, Math.PI * 2);
    ctx.fill();

    // SEN badge above head
    ctx.fillStyle = "#c8372d";
    ctx.strokeStyle = "#22130e";
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(senX - 17, senY - 34, 34, 16, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 9.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SEN", senX, senY - 22);

    // Live comic speech bubbles reacting to slider & reveal!
    if (stageMood === "reveal_toxic") {
      drawSpeechBubble(dateX - 6, dateY - 36, "Şaka yaptım ya!", "#fffdf8", "#c8372d");
      drawSpeechBubble(senX, senY - 40, "Kalkıyorum 🚩", "#c8372d", "#fffdf8");
    } else if (stageMood === "reveal_normal") {
      drawSpeechBubble(senX, senY - 40, "Abartmayalım 💚", "#3f7d4c", "#fffdf8");
    } else if (liveGuess >= 82) {
      drawSpeechBubble(senX, senY - 40, "Kaçıyorum! 🚩", "#c8372d", "#fffdf8");
    } else if (liveGuess >= 65) {
      drawSpeechBubble(senX, senY - 40, "Şüpheli… 👀", "#fffdf8", "#241f1c");
    } else if (liveGuess <= 28) {
      drawSpeechBubble(senX, senY - 40, "Gayet normal 💚", "#3f7d4c", "#fffdf8");
    }
  }

  function drawParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.life -= 0.022;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function loop() {
    t += 0.016;
    const horizonY = h * 0.42;
    drawSkyAndBosphorus(horizonY);
    drawPromenadeAndCharacters(horizonY);
    drawParticles();
    requestAnimationFrame(loop);
  }

  loop();

  return { addTableMarker, clearMarkers, spawnBurst, setStageMood, setLiveGuess, setScoreProgress, resetStage };
})();
