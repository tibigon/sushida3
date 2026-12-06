function makeCanvasArt(w, h, fn) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");
  fn(ctx, w, h);
  return '<img src="' + c.toDataURL() + '" style="width:' + w + 'px;height:' + h + 'px;object-fit:contain;display:block;margin:0 auto;">';
}

function renderCounterProps() {
  const shoyuBox = document.getElementById("prop-shoyu");
  const teaBox = document.getElementById("prop-tea");
  if (shoyuBox) {
    shoyuBox.innerHTML = makeCanvasArt(126, 60, (ctx) => {
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.beginPath(); ctx.ellipse(63, 45, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
      const dish = ctx.createRadialGradient(63, 35, 8, 63, 38, 54);
      dish.addColorStop(0, "#ffffff"); dish.addColorStop(0.75, "#f1f5f9"); dish.addColorStop(1, "#94a3b8");
      ctx.fillStyle = dish;
      ctx.beginPath(); ctx.ellipse(63, 38, 52, 16, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 1.5; ctx.stroke();
      const soy = ctx.createRadialGradient(58, 37, 4, 63, 38, 34);
      soy.addColorStop(0, "#991b1b"); soy.addColorStop(1, "#1f0505");
      ctx.fillStyle = soy;
      ctx.beginPath(); ctx.ellipse(63, 38, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.beginPath(); ctx.ellipse(49, 36, 9, 2.2, -0.1, 0, Math.PI * 2); ctx.fill();
    });
  }
  if (teaBox) {
    teaBox.innerHTML = makeCanvasArt(100, 122, (ctx) => {
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.beginPath(); ctx.ellipse(50, 110, 38, 10, 0, 0, Math.PI * 2); ctx.fill();
      const cup = ctx.createLinearGradient(14, 0, 86, 0);
      cup.addColorStop(0, "#cbd5e1"); cup.addColorStop(0.3, "#ffffff"); cup.addColorStop(0.75, "#f8fafc"); cup.addColorStop(1, "#94a3b8");
      ctx.fillStyle = cup;
      ctx.beginPath(); ctx.moveTo(16, 26); ctx.lineTo(20, 98); ctx.quadraticCurveTo(50, 114, 80, 98); ctx.lineTo(84, 26); ctx.fill();
      ctx.strokeStyle = "#1d4ed8"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(50, 26, 34, 11, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(50, 26, 32, 10, 0, 0, Math.PI * 2); ctx.fill();
      const tea = ctx.createRadialGradient(48, 28, 4, 50, 28, 27);
      tea.addColorStop(0, "#a3e635"); tea.addColorStop(0.6, "#65a30d"); tea.addColorStop(1, "#3f6212");
      ctx.fillStyle = tea;
      ctx.beginPath(); ctx.ellipse(50, 28, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.beginPath(); ctx.ellipse(42, 26, 8, 2, 0, 0, Math.PI * 2); ctx.fill();
    });
  }
}

function drawOneNigiri(ctx, ox, oy, kind) {
  ctx.save();
  ctx.translate(ox, oy);

  if (kind === "kappa" || kind === "tekka" || kind === "natto") {
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.roundRect(14, 10, 52, 28, 7); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(40, 12, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = kind === "kappa" ? "#22c55e" : (kind === "tekka" ? "#dc2626" : "#b45309");
    ctx.beginPath(); ctx.arc(40, 12, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  if (["ikura", "uni", "negitoro", "kanimiso", "corn", "yukke"].includes(kind)) {
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.roundRect(12, 11, 56, 27, 6); ctx.fill();
    const colors = { ikura: "#ea580c", uni: "#f59e0b", negitoro: "#fb7185", kanimiso: "#78350f", corn: "#facc15", yukke: "#dc2626" };
    const topC = colors[kind] || "#ea580c";
    for (let ix = 20; ix <= 58; ix += 9) {
      ctx.fillStyle = topC; ctx.beginPath(); ctx.arc(ix, 11, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fef9c3"; ctx.beginPath(); ctx.arc(ix - 1.5, 9.5, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }

  const shari = ctx.createLinearGradient(0, 16, 0, 38);
  shari.addColorStop(0, "#ffffff"); shari.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = shari;
  ctx.beginPath(); ctx.roundRect(12, 18, 56, 20, 9); ctx.fill();
  ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1; ctx.stroke();

  if (["ika", "engawa", "hotate", "tai", "nodoguro"].includes(kind)) {
    const g = ctx.createLinearGradient(6, 4, 74, 24);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.6, kind === "tai" ? "#ffe4e6" : "#f8fafc"); g.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(4, 24); ctx.bezierCurveTo(10, 4, 70, 4, 76, 24); ctx.quadraticCurveTo(40, 28, 4, 24); ctx.fill();
    ctx.strokeStyle = "#94a3b8"; ctx.lineWidth = 1.2; ctx.stroke();
    if (kind === "nodoguro") {
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(18, 12); ctx.lineTo(60, 16); ctx.stroke();
    }
  } else if (["maguro", "ootoro", "tyuutoro", "katsuo", "kalbi"].includes(kind)) {
    const g = ctx.createLinearGradient(6, 4, 74, 24);
    if (kind === "ootoro") { g.addColorStop(0, "#ffe4e6"); g.addColorStop(0.5, "#fda4af"); g.addColorStop(1, "#e11d48"); }
    else if (kind === "kalbi") { g.addColorStop(0, "#9a3412"); g.addColorStop(0.5, "#7c2d12"); g.addColorStop(1, "#451a03"); }
    else { g.addColorStop(0, "#f43f5e"); g.addColorStop(0.5, "#dc2626"); g.addColorStop(1, "#7f1d1d"); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(4, 24); ctx.bezierCurveTo(10, 4, 70, 4, 76, 24); ctx.quadraticCurveTo(40, 28, 4, 24); ctx.fill();
    if (kind === "ootoro" || kind === "tyuutoro") {
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(20, 9); ctx.lineTo(28, 22); ctx.moveTo(36, 8); ctx.lineTo(44, 22); ctx.moveTo(52, 9); ctx.lineTo(58, 22); ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.beginPath(); ctx.ellipse(28, 9, 13, 2.2, 0, 0, Math.PI * 2); ctx.fill();
  } else if (["salmon", "aburi", "hamachi", "salmon_avo"].includes(kind)) {
    const g = ctx.createLinearGradient(6, 4, 74, 24);
    if (kind === "hamachi") { g.addColorStop(0, "#fef2f2"); g.addColorStop(0.5, "#fecdd3"); g.addColorStop(1, "#fb7185"); }
    else { g.addColorStop(0, "#fed7aa"); g.addColorStop(0.5, "#f97316"); g.addColorStop(1, "#9a3412"); }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(4, 24); ctx.bezierCurveTo(10, 4, 70, 4, 76, 24); ctx.quadraticCurveTo(40, 28, 4, 24); ctx.fill();
    if (kind === "salmon_avo") {
      ctx.fillStyle = "#65a30d"; ctx.beginPath(); ctx.ellipse(40, 12, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (kind === "aburi") {
      ctx.strokeStyle = "#451a03"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(16, 12); ctx.lineTo(28, 19); ctx.lineTo(40, 11); ctx.lineTo(52, 19); ctx.stroke();
    }
  } else if (["tamago", "anago", "unagi", "menegi"].includes(kind)) {
    ctx.fillStyle = kind === "tamago" ? "#facc15" : (kind === "menegi" ? "#16a34a" : "#78350f");
    ctx.beginPath(); ctx.roundRect(8, 7, 64, 15, 5); ctx.fill();
    ctx.fillStyle = "#0f172a"; ctx.fillRect(33, 6, 14, 32);
  } else {
    ctx.fillStyle = kind === "kani" ? "#ef4444" : "#fb923c";
    ctx.beginPath(); ctx.moveTo(6, 24); ctx.quadraticCurveTo(38, 4, 68, 10); ctx.lineTo(78, 3); ctx.lineTo(74, 21); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(22, 11); ctx.lineTo(22, 22); ctx.moveTo(36, 9); ctx.lineTo(36, 22); ctx.moveTo(50, 9); ctx.lineTo(50, 22); ctx.stroke();
  }
  ctx.restore();
}

function renderSushiPlateArt(kind, plateTier = 0) {
  const rimColors = new Array("#eab308", "#16a34a", "#dc2626", "#2563eb", "#ca8a04");
  const rim = rimColors[plateTier % rimColors.length];
  return makeCanvasArt(190, 108, (ctx) => {
    ctx.fillStyle = "rgba(0,0,0,0.24)";
    ctx.beginPath(); ctx.ellipse(95, 86, 82, 20, 0, 0, Math.PI * 2); ctx.fill();
    const pGrad = ctx.createRadialGradient(95, 76, 15, 95, 80, 82);
    pGrad.addColorStop(0, "#ffffff"); pGrad.addColorStop(0.75, "#f8fafc"); pGrad.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = pGrad;
    ctx.beginPath(); ctx.ellipse(95, 80, 82, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rim; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(95, 79, 74, 18, 0, 0, Math.PI * 2); ctx.stroke();
    drawOneNigiri(ctx, 68, 30, kind);
    drawOneNigiri(ctx, 44, 46, kind);
  });
}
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

function renderSlotSymbolArt(symIdx) {
  return makeCanvasArt(84, 96, (ctx) => {
    if (symIdx === 0) {
      const g = ctx.createLinearGradient(15, 10, 70, 86);
      g.addColorStop(0, "#f87171"); g.addColorStop(0.5, "#dc2626"); g.addColorStop(1, "#7f1d1d");
      ctx.fillStyle = g; ctx.strokeStyle = "#facc15"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(16, 16); ctx.lineTo(70, 16); ctx.lineTo(42, 84); ctx.lineTo(24, 84); ctx.lineTo(48, 30); ctx.lineTo(16, 30); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (symIdx === 1) {
      ctx.fillStyle = "#facc15"; ctx.strokeStyle = "#b45309"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(14, 74); ctx.lineTo(14, 30); ctx.lineTo(30, 50); ctx.lineTo(42, 22); ctx.lineTo(54, 50); ctx.lineTo(70, 30); ctx.lineTo(70, 74); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ef4444"; ctx.beginPath(); ctx.arc(42, 58, 5, 0, Math.PI * 2); ctx.fill();
    } else if (symIdx === 2) {
      drawOneNigiri(ctx, 2, 26, "ootoro");
    } else if (symIdx === 3) {
      drawOneNigiri(ctx, 2, 26, "ebi");
    } else {
      drawOneNigiri(ctx, 2, 26, "ikura");
    }
  });
}
