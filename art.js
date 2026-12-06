function makeCanvasArt(w, h, fn) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  fn(ctx, w, h);
  return '<img src="' + c.toDataURL() + '" style="width:' + w + 'px;height:' + h + 'px;object-fit:contain;display:block;">';
}

// ===== 1. 手前の醤油小皿＆湯呑み（本家寿司打風） =====
function renderCounterProps() {
  const shoyuBox = document.getElementById("prop-shoyu");
  const teaBox = document.getElementById("prop-tea");
  if (shoyuBox) {
    shoyuBox.innerHTML = makeCanvasArt(120, 56, (ctx) => {
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.beginPath(); ctx.ellipse(60, 42, 50, 12, 0, 0, Math.PI * 2); ctx.fill();
      const dish = ctx.createRadialGradient(60, 34, 8, 60, 36, 52);
      dish.addColorStop(0, "#ffffff"); dish.addColorStop(0.8, "#f1f5f9"); dish.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = dish;
      ctx.beginPath(); ctx.ellipse(60, 36, 50, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.5; ctx.stroke();
      const soy = ctx.createRadialGradient(56, 35, 4, 60, 36, 32);
      soy.addColorStop(0, "#7f1d1d"); soy.addColorStop(1, "#2a0808");
      ctx.fillStyle = soy;
      ctx.beginPath(); ctx.ellipse(60, 36, 32, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath(); ctx.ellipse(48, 34, 8, 2, -0.1, 0, Math.PI * 2); ctx.fill();
    });
  }
  if (teaBox) {
    teaBox.innerHTML = makeCanvasArt(96, 118, (ctx) => {
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath(); ctx.ellipse(48, 106, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
      const cup = ctx.createLinearGradient(14, 0, 82, 0);
      cup.addColorStop(0, "#e2e8f0"); cup.addColorStop(0.35, "#ffffff"); cup.addColorStop(0.8, "#f8fafc"); cup.addColorStop(1, "#cbd5e1");
      ctx.fillStyle = cup;
      ctx.beginPath(); ctx.moveTo(16, 26); ctx.lineTo(20, 96); ctx.quadraticCurveTo(48, 110, 76, 96); ctx.lineTo(80, 26); ctx.fill();
      // 飲み口の青い縁取りライン
      ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(48, 26, 32, 11, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(48, 26, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
      // 緑茶の液面
      const tea = ctx.createRadialGradient(46, 28, 4, 48, 28, 26);
      tea.addColorStop(0, "#84cc16"); tea.addColorStop(1, "#4d7c0f");
      ctx.fillStyle = tea;
      ctx.beginPath(); ctx.ellipse(48, 28, 25, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.beginPath(); ctx.ellipse(40, 26, 8, 2, 0, 0, Math.PI * 2); ctx.fill();
    });
  }
}

// ===== 2. 本家寿司打風「お皿＋二貫（2個）セットの立体お寿司」 =====
function drawOneNigiri(ctx, ox, oy, kind) {
  ctx.save();
  ctx.translate(ox, oy);
  // シャリ（立体米粒）
  const shari = ctx.createLinearGradient(0, 16, 0, 38);
  shari.addColorStop(0, "#ffffff"); shari.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = shari;
  ctx.beginPath(); ctx.roundRect(12, 18, 56, 20, 9); ctx.fill();
  ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1; ctx.stroke();
  for (let x = 18; x <= 60; x += 9) {
    ctx.fillStyle = "rgba(148,163,184,0.35)";
    ctx.beginPath(); ctx.ellipse(x, 28, 3.2, 1.8, 0.2, 0, Math.PI * 2); ctx.fill();
  }

  if (kind === "ika" || kind === "engawa" || kind === "hotate") {
    const ikaG = ctx.createLinearGradient(6, 4, 74, 24);
    ikaG.addColorStop(0, "#ffffff"); ikaG.addColorStop(0.6, "#f8fafc"); ikaG.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = ikaG;
    ctx.beginPath(); ctx.moveTo(4, 24); ctx.bezierCurveTo(10, 4, 70, 4, 76, 24); ctx.quadraticCurveTo(40, 28, 4, 24); ctx.fill();
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, 11); ctx.lineTo(58, 19); ctx.moveTo(58, 11); ctx.lineTo(22, 19); ctx.stroke();
  } else if (kind === "maguro" || kind === "ootoro" || kind === "tyuutoro") {
    const g = ctx.createLinearGradient(6, 4, 74, 24);
    if (kind === "ootoro") { g.addColorStop(0, "#ffe4e6"); g.addColorStop(0.5, "#fda4af"); g.addColorStop(1, "#e11d48"); }
    else { g.addColorStop(0, "#f43f5e"); g.addColorStop(0.5, "#dc2626"); g.addColorStop(1, "#881337"); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(4, 24); ctx.bezierCurveTo(10, 4, 70, 4, 76, 24); ctx.quadraticCurveTo(40, 28, 4, 24); ctx.fill();
    if (kind !== "maguro") {
      ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(20, 9); ctx.lineTo(28, 22); ctx.moveTo(36, 8); ctx.lineTo(44, 22); ctx.moveTo(52, 9); ctx.lineTo(58, 22); ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath(); ctx.ellipse(28, 9, 12, 2, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "salmon" || kind === "aburi") {
    const g = ctx.createLinearGradient(6, 4, 74, 24);
    g.addColorStop(0, "#fed7aa"); g.addColorStop(0.5, "#f97316"); g.addColorStop(1, "#9a3412");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(4, 24); ctx.bezierCurveTo(10, 4, 70, 4, 76, 24); ctx.quadraticCurveTo(40, 28, 4, 24); ctx.fill();
    ctx.strokeStyle = "#ffedd5"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(22, 9); ctx.lineTo(30, 22); ctx.moveTo(40, 8); ctx.lineTo(48, 22); ctx.stroke();
    if (kind === "aburi") {
      ctx.strokeStyle = "#451a03"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(16, 12); ctx.lineTo(28, 19); ctx.lineTo(40, 11); ctx.lineTo(52, 19); ctx.stroke();
    }
  } else if (kind === "tamago" || kind === "anago") {
    ctx.fillStyle = kind === "tamago" ? "#facc15" : "#78350f";
    ctx.beginPath(); ctx.roundRect(8, 7, 64, 15, 5); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.fillRect(33, 6, 14, 32);
  } else if (kind === "ebi" || kind === "amaebi") {
    ctx.fillStyle = "#fb923c";
    ctx.beginPath(); ctx.moveTo(6, 24); ctx.quadraticCurveTo(38, 4, 68, 10); ctx.lineTo(78, 3); ctx.lineTo(74, 21); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(22, 11); ctx.lineTo(22, 22); ctx.moveTo(36, 9); ctx.lineTo(36, 22); ctx.moveTo(50, 9); ctx.lineTo(50, 22); ctx.stroke();
  } else {
    // 軍艦（いくら・うに・ねぎとろ）
    ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.roundRect(12, 11, 56, 27, 6); ctx.fill();
    const topC = kind === "uni" ? "#f59e0b" : (kind === "negitoro" ? "#fb7185" : "#ea580c");
    for (let ix = 20; ix <= 58; ix += 9) {
      ctx.fillStyle = topC; ctx.beginPath(); ctx.arc(ix, 11, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(ix - 1.5, 9.5, 1.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function renderSushiPlateArt(kind, plateTier = 0) {
  const rimColors = new Array("#eab308", "#16a34a", "#dc2626", "#2563eb", "#ca8a04");
  const rim = rimColors[plateTier % rimColors.length];
  return makeCanvasArt(190, 108, (ctx) => {
    // お皿の影
    ctx.fillStyle = "rgba(0,0,0,0.24)";
    ctx.beginPath(); ctx.ellipse(95, 86, 82, 20, 0, 0, Math.PI * 2); ctx.fill();
    // 立体丸皿
    const pGrad = ctx.createRadialGradient(95, 76, 15, 95, 80, 82);
    pGrad.addColorStop(0, "#ffffff"); pGrad.addColorStop(0.75, "#f8fafc"); pGrad.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = pGrad;
    ctx.beginPath(); ctx.ellipse(95, 80, 82, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(95, 79, 74, 18, 0, 0, Math.PI * 2); ctx.stroke();

    // 奥と手前に二貫（2個）並べて本家寿司打を完全再現！
    drawOneNigiri(ctx, 68, 30, kind);
    drawOneNigiri(ctx, 44, 46, kind);
  });
}
// ===== 3. ファイター専用キャラクターアート =====
function renderFighterArt(fid) {
  return makeCanvasArt(88, 88, (ctx) => {
    const bg = ctx.createRadialGradient(44, 44, 6, 44, 44, 42);
    if (fid === "f_dragon") { bg.addColorStop(0, "#38bdf8"); bg.addColorStop(0.6, "#312e81"); bg.addColorStop(1, "#0f172a"); }
    else if (fid === "f_otoro") { bg.addColorStop(0, "#fda4af"); bg.addColorStop(0.6, "#991b1b"); bg.addColorStop(1, "#450a0a"); }
    else if (fid === "f_salmon") { bg.addColorStop(0, "#fed7aa"); bg.addColorStop(0.6, "#c2410c"); bg.addColorStop(1, "#431407"); }
    else { bg.addColorStop(0, "#93c5fd"); bg.addColorStop(0.6, "#1e40af"); bg.addColorStop(1, "#172554"); }
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(44, 44, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = fid === "f_dragon" ? "#facc15" : "#f59e0b"; ctx.lineWidth = 3; ctx.stroke();

    if (fid === "f_otoro") {
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(14, 72); ctx.lineTo(74, 14); ctx.stroke();
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(22, 54); ctx.lineTo(34, 66); ctx.stroke();
    } else if (fid === "f_dragon") {
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.moveTo(22, 48); ctx.lineTo(4, 24); ctx.lineTo(14, 58); ctx.fill();
      ctx.beginPath(); ctx.moveTo(66, 48); ctx.lineTo(84, 24); ctx.lineTo(74, 58); ctx.fill();
    } else if (fid === "f_salmon") {
      ctx.fillStyle = "#ef4444";
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(20 + i * 9, 22 + (i % 2) * 5, 7, 0, Math.PI * 2); ctx.fill(); }
    }

    ctx.fillStyle = fid === "f_dragon" ? "#0284c7" : (fid === "f_otoro" ? "#be123c" : "#ffffff");
    ctx.beginPath(); ctx.moveTo(22, 82); ctx.quadraticCurveTo(44, 62, 66, 82); ctx.fill();
    ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 2; ctx.stroke();

    const skin = ctx.createLinearGradient(0, 26, 0, 62);
    skin.addColorStop(0, "#ffedd5"); skin.addColorStop(1, "#fed7aa");
    ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(44, 46, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7c2d12"; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.fillStyle = fid === "f_dragon" ? "#38bdf8" : (fid === "f_salmon" ? "#ea580c" : "#1e293b");
    ctx.beginPath();
    ctx.moveTo(24, 42); ctx.lineTo(28, 22); ctx.lineTo(38, 30); ctx.lineTo(44, 18);
    ctx.lineTo(52, 30); ctx.lineTo(60, 22); ctx.lineTo(64, 42); ctx.fill();
    ctx.fillStyle = "#dc2626"; ctx.fillRect(26, 33, 36, 6);
    ctx.fillStyle = "#facc15"; ctx.beginPath(); ctx.arc(44, 36, 3, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.ellipse(37, 46, 3.2, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(51, 46, 3.2, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(36, 44.5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(50, 44.5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#991b1b"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(44, 53, 4.5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  });
}

// ===== 4. 進化ペットアート（3段階進化） =====
function renderPetArt(lv) {
  return makeCanvasArt(170, 140, (ctx) => {
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(85, 126, 48, 9, 0, 0, Math.PI * 2); ctx.fill();
    if (lv >= 15) {
      ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(85, 32, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.moveTo(42, 78); ctx.lineTo(10, 44); ctx.lineTo(30, 92); ctx.fill();
      ctx.beginPath(); ctx.moveTo(128, 78); ctx.lineTo(160, 44); ctx.lineTo(140, 92); ctx.fill();
      const bodyG = ctx.createRadialGradient(85, 72, 8, 85, 78, 42);
      bodyG.addColorStop(0, "#7dd3fc"); bodyG.addColorStop(1, "#0284c7");
      ctx.fillStyle = bodyG; ctx.beginPath(); ctx.arc(85, 78, 38, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#0369a1"; ctx.lineWidth = 2.5; ctx.stroke();
    } else if (lv >= 6) {
      ctx.fillStyle = "#fb923c";
      ctx.beginPath(); ctx.ellipse(122, 92, 22, 12, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(52, 52); ctx.lineTo(40, 18); ctx.lineTo(72, 42); ctx.fill();
      ctx.beginPath(); ctx.moveTo(118, 52); ctx.lineTo(130, 18); ctx.lineTo(98, 42); ctx.fill();
      const foxG = ctx.createRadialGradient(85, 72, 8, 85, 78, 40);
      foxG.addColorStop(0, "#fed7aa"); foxG.addColorStop(1, "#ea580c");
      ctx.fillStyle = foxG; ctx.beginPath(); ctx.arc(85, 78, 36, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = "#d97706";
      ctx.beginPath(); ctx.ellipse(46, 74, 13, 24, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(124, 74, 13, 24, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(48, 46, 74, 68, 34); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f43f5e";
      ctx.beginPath(); ctx.moveTo(60, 46); ctx.quadraticCurveTo(85, 28, 110, 46); ctx.fill();
    }
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(71, 76, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(99, 76, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(69, 74, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(97, 74, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7c2d12"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(85, 86, 6, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  });
}

// ===== 5. 本格パチスロ専用図柄アート（絵文字ゼロ） =====
function renderSlotSymbolArt(symIdx) {
  return makeCanvasArt(84, 96, (ctx) => {
    if (symIdx === 0) {
      // 赤7（黄金縁取り・立体グラデーション）
      const g = ctx.createLinearGradient(15, 10, 70, 86);
      g.addColorStop(0, "#f87171"); g.addColorStop(0.5, "#dc2626"); g.addColorStop(1, "#7f1d1d");
      ctx.fillStyle = g; ctx.strokeStyle = "#facc15"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(16, 16); ctx.lineTo(70, 16); ctx.lineTo(42, 84); ctx.lineTo(24, 84); ctx.lineTo(48, 30); ctx.lineTo(16, 30); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (symIdx === 1) {
      // 黄金王冠（宝石付き）
      ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(14, 74); ctx.lineTo(14, 30); ctx.lineTo(30, 50); ctx.lineTo(42, 22); ctx.lineTo(54, 50); ctx.lineTo(70, 30); ctx.lineTo(70, 74); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(42, 58, 5, 0, Math.PI * 2); ctx.fill();
    } else if (symIdx === 2) {
      // 極上大トロ握り
      drawOneNigiri(ctx, 2, 26, "ootoro");
    } else if (symIdx === 3) {
      // 車海老握り
      drawOneNigiri(ctx, 2, 26, "ebi");
    } else {
      // 黄金イクラ軍艦
      drawOneNigiri(ctx, 2, 26, "ikura");
    }
  });
}