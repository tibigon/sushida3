let playMode = "normal";
let gState = {
  active: false, course: "normal", time: 60, maxTime: 60, score: 0, combo: 0, maxCombo: 0,
  streakGauge: 0, plates: new Array(0, 0, 0, 0, 0), word: null, engine: null,
  plateX: 680, loopId: null, timerId: null, isOnline: false, aiScore: 0, aiTarget: 0, roomCode: ""
};
let battleHook = null, activeInterval = null, lastLivePush = 0;

function setPlayMode(m) {
  playMode = m;
  document.querySelectorAll(".mode-tab").forEach(b => b.classList.remove("active"));
  const el = document.getElementById("mode-" + m);
  if (el) el.classList.add("active");
}
function notifyLane(msg) {
  const el = document.getElementById("float-notice");
  if (!el) return;
  el.textContent = msg; el.style.display = "block";
  clearTimeout(el._t); el._t = setTimeout(() => { el.style.display = "none"; }, 1800);
}
function getCoursePool(course) {
  let base = SUSHI_DEX.filter(s => s.tier === course);
  if (!base.length) base = SUSHI_DEX;
  const customs = (saveData.customMenus || new Array()).map((c, idx) => ({ id: "cust_" + idx, name: c.name, kana: c.kana, svg: "ootoro", p: 450, plateTier: 4, tier: "god" }));
  return base.concat(customs);
}

function startGame(course, onlineInfo = null) {
  if (audioCtx.state === "suspended") audioCtx.resume();
  const timeMap = { easy: 60, normal: 90, hard: 120, god: 150 };
  const baseT = (timeMap[course] || 60) + (saveData.skills.timeUp || 0) * 5;
  gState = {
    active: true, course, time: baseT, maxTime: baseT, score: 0, combo: 0, maxCombo: 0,
    streakGauge: 0, plates: new Array(0, 0, 0, 0, 0), word: null, engine: null,
    plateX: 680, loopId: null, timerId: null,
    isOnline: !!onlineInfo, aiScore: 0, aiTarget: onlineInfo ? onlineInfo.target : 0, roomCode: onlineInfo ? onlineInfo.roomCode : ""
  };
  document.getElementById("menu-screen").style.display = "none";
  document.getElementById("game-screen").style.display = "block";
  document.getElementById("ghost-box").style.display = onlineInfo ? "block" : "none";
  if (onlineInfo) document.getElementById("ghost-label").textContent = onlineInfo.label;

  spawnSushi();
  refreshHud();

  clearInterval(gState.timerId);
  gState.timerId = setInterval(() => {
    if (!gState.active) return;
    gState.time = Math.max(0, gState.time - 0.1);
    if (gState.isOnline) {
      gState.aiScore += (gState.aiTarget / gState.maxTime) * 0.1 * (0.85 + Math.random() * 0.3);
      document.getElementById("ghost-me").style.width = Math.min(100, (gState.score / Math.max(1, gState.aiTarget)) * 100) + "%";
      document.getElementById("ghost-ai").style.width = Math.min(100, (gState.aiScore / Math.max(1, gState.aiTarget)) * 100) + "%";
    }
    refreshHud();
    if (gState.time <= 0) finishGame(false);
  }, 100);

  cancelAnimationFrame(gState.loopId);
  let lastTs = performance.now();
  function anim(ts) {
    if (!gState.active) return;
    const dt = (ts - lastTs) / 1000; lastTs = ts;
    const speedBase = { easy: 105, normal: 135, hard: 165, god: 195 }[gState.course] || 130;
    const modeMul = playMode === "speed" ? 1.45 : 1.0;
    gState.plateX -= speedBase * modeMul * (trollState.speedMul || 1) * dt;
    const unit = document.getElementById("plate-unit");
    if (unit) unit.style.transform = "translateX(" + gState.plateX + "px)";
    if (gState.plateX < -170) {
      SFX.miss(); gState.combo = 0; gState.streakGauge = 0;
      notifyLane("お寿司が流れてしまった！"); spawnSushi(); refreshHud();
    }
    gState.loopId = requestAnimationFrame(anim);
  }
  gState.loopId = requestAnimationFrame(anim);
}

function spawnSushi() {
  const pool = getCoursePool(gState.course);
  const w = pool[Math.floor(Math.random() * pool.length)];
  gState.word = w;
  gState.engine = createTypingEngine(w.kana);
  gState.plateX = 680;
  document.getElementById("sushi-art-box").innerHTML = renderSushiPlateArt(w.svg, w.plateTier);
  document.getElementById("jp-target").textContent = w.name;
  renderRoma();
}
function renderRoma() {
  if (!gState.engine) return;
  const d = gState.engine.getDisplay();
  document.getElementById("ro-done").textContent = d.done;
  document.getElementById("ro-left").textContent = d.left;
}
function refreshHud() {
  document.getElementById("hud-time").textContent = String(Math.ceil(gState.time)).padStart(3, "0");
  document.getElementById("hud-score").textContent = gState.score.toLocaleString();
  for (let i = 0; i < 5; i++) document.getElementById("cnt-" + i).textContent = String(gState.plates[i]).padStart(2, "0");
  const pct = Math.min(100, (gState.streakGauge / 28) * 100);
  document.getElementById("streak-fill").style.width = pct + "%";
  const isServerFever = Date.now() < (cloudCache.serverFeverUntil || 0);
  const od = document.getElementById("hud-od");
  if (isServerFever) { od.textContent = "👑サーバーFEVER 3倍"; od.className = "od-badge od-active"; }
  else if (gState.combo >= 30) { od.textContent = "神速極み 2.5倍"; od.className = "od-badge od-active"; }
  else if (gState.combo >= 15) { od.textContent = "超集中 1.8倍"; od.className = "od-badge od-active"; }
  else { od.textContent = "通常"; od.className = "od-badge"; }
}
window.addEventListener("keydown", (e) => {
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.length !== 1) return;

  if (typeof battleHook === "function") {
    e.preventDefault();
    battleHook(e.key);
    return;
  }
  if (!gState.active || !gState.engine) return;
  e.preventDefault();

  const res = gState.engine.input(e.key);
  if (res === "ok" || res === "done") {
    SFX.type();
    saveData.totalTyped++;
    gState.combo++;
    if (gState.combo > gState.maxCombo) gState.maxCombo = gState.combo;
    gState.streakGauge++;

    if (gState.streakGauge === 7)  { gState.time += 0.3; notifyLane("+0.3秒！"); }
    if (gState.streakGauge === 14) { gState.time += 0.3; notifyLane("+0.3秒！"); }
    if (gState.streakGauge === 21) { gState.time += 0.5; notifyLane("+0.5秒！"); }
    if (gState.streakGauge >= 28)  { gState.time += 0.8; gState.streakGauge = 0; notifyLane("+0.8秒！"); }

    if (res === "done") {
      SFX.eat();
      const shop = SHOPS[saveData.shopLv - 1] || SHOPS[0];
      const job = JOBS[saveData.job] || JOBS.apprentice;
      const feverMul = Date.now() < (cloudCache.serverFeverUntil || 0) ? 3.0 : 1.0;
      const odMul = gState.combo >= 30 ? 2.5 : (gState.combo >= 15 ? 1.8 : 1.0);
      const modeMul = playMode === "perfect" ? 1.5 : (playMode === "speed" ? 1.2 : 1.0);
      const rbMul = 1 + saveData.rebirth * 0.5;
      const shrineLv = Math.min(5, Math.floor(Number(((cloudCache.shrine || {}).total) || 0) / 500000));
      const shrineMul = 1 + shrineLv * 0.1;

      const earned = Math.floor(gState.word.p * (1 + shop.bonus / 100) * job.mul * odMul * modeMul * rbMul * feverMul * shrineMul);
      gState.score += earned;
      gState.plates[gState.word.plateTier] = (gState.plates[gState.word.plateTier] || 0) + 1;

      saveData.zukan = saveData.zukan || {};
      const z = saveData.zukan[gState.word.id] || { count: 0, star: 0 };
      z.count++;
      z.star = Math.min(10, Math.floor(z.count / 3) + 1);
      saveData.zukan[gState.word.id] = z;

      spawnParticles(new Array("#facc15", "#ef4444", "#38bdf8"), 18);
      notifyLane("+" + earned.toLocaleString() + "円！");
      spawnSushi();
    } else {
      renderRoma();
    }
    refreshHud();

    if (Date.now() - lastLivePush > 2200) {
      lastLivePush = Date.now();
      const d = gState.engine ? gState.engine.getDisplay() : { done: "", left: "" };
      pushCloud((db) => {
        db.liveScreens = db.liveScreens || {};
        db.liveScreens[saveData.uid] = {
          uid: saveData.uid, name: saveData.name, course: gState.course,
          remain: gState.time, score: gState.score, combo: gState.combo,
          jp: gState.word ? gState.word.name : "", svg: gState.word ? gState.word.svg : "maguro",
          plateTier: gState.word ? gState.word.plateTier : 1,
          done: d.done, left: d.left, time: Date.now()
        };
      });
    }
  } else {
    SFX.miss();
    gState.combo = 0;
    gState.streakGauge = 0;
    refreshHud();
    if (playMode === "perfect") {
      notifyLane("正確モード：1ミスで終了！");
      finishGame(true);
    }
  }
}, true);

function abortGame() {
  gState.active = false;
  clearInterval(gState.timerId);
  cancelAnimationFrame(gState.loopId);
  document.getElementById("game-screen").style.display = "none";
  document.getElementById("menu-screen").style.display = "block";
}

function finishGame(isFail) {
  gState.active = false;
  clearInterval(gState.timerId);
  cancelAnimationFrame(gState.loopId);
  document.getElementById("game-screen").style.display = "none";
  document.getElementById("menu-screen").style.display = "block";

  const feeMap = { easy: 3000, normal: 5000, hard: 10000, god: 20000 };
  const fee = feeMap[gState.course] || 3000;
  const diff = gState.score - fee;
  saveData.money += gState.score;
  saveData.jobExp[saveData.job] = (saveData.jobExp[saveData.job] || 0) + Math.floor(gState.score / 80);
  if (saveData.pet) {
    saveData.pet.exp = (saveData.pet.exp || 0) + Math.floor(gState.score / 120);
    saveData.pet.lv = Math.min(20, Math.floor(saveData.pet.exp / 100) + 1);
  }
  persist(true);
  SFX.win();

  const html =
    "<div style='background:#fffbeb;border:3px solid #d97706;border-radius:12px;padding:16px;text-align:center;'>" +
    "<div style='font-size:1.2rem;font-weight:900;color:#92400e;'>🧾 江戸前お会計伝票（" + (isFail ? "途中終了" : "タイムアップ") + "）</div>" +
    "<div style='font-size:1.8rem;font-weight:900;color:#b91c1c;margin:8px 0;'>食べたお寿司合計: " + gState.score.toLocaleString() + " 円</div>" +
    "<div style='font-size:0.95rem;color:#555;'>コース基準額 " + fee.toLocaleString() + "円 との差額: <strong style='color:" + (diff >= 0 ? "#16a34a" : "#dc2626") + ";'>" + (diff >= 0 ? "+" + diff.toLocaleString() : diff.toLocaleString()) + " 円お得！</strong></div>" +
    "<div style='margin-top:8px;font-size:0.9rem;'>最大コンボ: <strong>" + gState.maxCombo + "</strong> | 現在の所持金: <strong>" + saveData.money.toLocaleString() + " 円</strong></div></div>";
  openModal("🍣 お会計結果", html);
}
