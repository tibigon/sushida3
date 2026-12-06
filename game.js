function getCoursePool(course) {
  if (course === "easy") return SUSHI_DEX.filter(s => s.tier === "easy");
  if (course === "normal") return SUSHI_DEX.filter(s => s.tier === "easy" || s.tier === "normal");
  if (course === "hard") return SUSHI_DEX.filter(s => s.tier === "normal" || s.tier === "hard");
  return SUSHI_DEX.filter(s => s.tier === "hard" || s.tier === "god");
}

let playMode = "normal";
function setPlayMode(m) {
  playMode = m;
  new Array("normal", "perfect", "speed").forEach(id => document.getElementById("mode-" + id).classList.toggle("active", id === m));
}

let gState = { active: false, timerId: null, syncId: null };
function startGame(course, onlineRoom = null) {
  const times = { easy: 60, normal: 90, hard: 120, god: 150 }, fees = { easy: 3000, normal: 5000, hard: 10000, god: 20000 };
  const totalSec = times[course] + (saveData.skills.timeUp || 0) * 3;
  gState = {
    active: true, course, fee: fees[course], time: totalSec, maxTime: totalSec,
    score: 0, combo: 0, maxCombo: 0, miss: 0, streakGauge: 0, streakStage: 0,
    plateCounts: new Array(0, 0, 0, 0, 0),
    word: null, engine: null, x: 240, timerId: null, syncId: null, room: onlineRoom, rivalScore: 0
  };
  document.getElementById("menu-screen").style.display = "none";
  document.getElementById("game-screen").style.display = "block";
  renderCounterProps();
  const gBox = document.getElementById("ghost-box");
  if (onlineRoom) {
    gBox.style.display = "block";
    document.getElementById("ghost-label").textContent = "部屋[" + onlineRoom.code + "] 相手【" + onlineRoom.rivalName + "】とリアルタイム対戦中";
    gState.syncId = setInterval(async () => {
      if (!gState.active || !gState.room) return;
      await pushCloud((db) => {
        db.rooms = db.rooms || {};
        const rm = db.rooms[gState.room.code];
        if (rm && rm.players) {
          rm.players[saveData.uid] = { name: saveData.name, score: gState.score };
          const other = Object.entries(rm.players).find(e => e[0] !== saveData.uid);
          if (other) { gState.room.rivalName = other[1].name; gState.rivalScore = Number(other[1].score || 0); }
        }
      });
    }, 2200);
  } else { gBox.style.display = "none"; }

  spawnSushi();
  let liveTick = 0;
  gState.timerId = setInterval(() => {
    if (!gState.active) return;
    gState.time -= 0.1;
    gState.x -= (playMode === "speed" ? 4.8 : 3.2) * (trollState.speedMul || 1);
    document.getElementById("plate-unit").style.transform = "translateX(" + gState.x + "px)";
    if (gState.x < -360) {
      gState.combo = 0; gState.streakGauge = 0; gState.streakStage = 0;
      spawnSushi();
    }
    liveTick++;
    if (liveTick % 18 === 0 && gState.word && gState.engine) {
      const disp = gState.engine.getDisplay();
      pushCloud((db) => {
        db.liveScreens = db.liveScreens || {};
        db.liveScreens[saveData.uid] = {
          uid: saveData.uid, name: saveData.name, course: gState.course,
          remain: gState.time, score: gState.score, combo: gState.combo,
          jp: gState.word.name, svg: gState.word.svg, plateTier: gState.word.plateTier || 0,
          done: disp.done, left: disp.left, time: Date.now()
        };
      });
    }
    if (gState.time <= 0) { gState.time = 0; endGame(); }
    refreshHud();
  }, 100);
}
function spawnSushi() {
  const customs = (saveData.customMenus || new Array()).map((c, i) => ({ id: "custom_" + i, name: c.jp, kana: c.kana, svg: "ootoro", p: 380, plateTier: 3 }));
  const pool = getCoursePool(gState.course).concat(customs);
  gState.word = pool[Math.floor(Math.random() * pool.length)];
  gState.engine = createTypingEngine(gState.word.kana);
  gState.x = 240;
  document.getElementById("plate-unit").style.transform = "translateX(" + gState.x + "px)";
  document.getElementById("sushi-art-box").innerHTML = renderSushiPlateArt(gState.word.svg, gState.word.plateTier || 0);
  drawTypingWord();
}

function showCutin(msg) {
  const lane = document.getElementById("sushi-lane");
  if (!lane) return;
  const el = document.createElement("div");
  el.className = "cutin-banner";
  el.textContent = msg;
  lane.appendChild(el);
  setTimeout(() => el.remove(), 650);
}

function drawTypingWord() {
  const disp = gState.engine.getDisplay();
  document.getElementById("jp-target").textContent = gState.word.name;
  document.getElementById("ro-done").textContent = disp.done;
  document.getElementById("ro-left").textContent = disp.left;
}

function notifyLane(txt) {
  const el = document.getElementById("float-notice"); el.textContent = txt;
  setTimeout(() => { if (el.textContent === txt) el.textContent = ""; }, 1200);
}

function refreshHud() {
  const secStr = String(Math.ceil(gState.time)).padStart(3, "0");
  document.getElementById("hud-time").textContent = secStr;
  document.getElementById("hud-score").textContent = gState.score.toLocaleString();
  document.getElementById("streak-fill").style.width = Math.min(100, gState.streakGauge) + "%";
  for (let i = 0; i < 5; i++) {
    document.getElementById("cnt-" + i).textContent = String(gState.plateCounts[i]).padStart(2, "0");
  }
  const od = document.getElementById("hud-od");
  const lane = document.getElementById("sushi-lane");
  if (gState.combo >= 100) {
    od.textContent = "OVERDRIVE 2倍"; od.classList.add("od-on");
    if (lane) lane.classList.add("fever-aura");
  } else {
    od.textContent = gState.combo + "連打"; od.classList.remove("od-on");
    if (lane) lane.classList.remove("fever-aura");
  }
  if (gState.room) {
    const topRef = Math.max(5000, gState.score, gState.rivalScore);
    document.getElementById("ghost-label").textContent = "部屋[" + gState.room.code + "] あなた:" + gState.score.toLocaleString() + "円 vs " + gState.room.rivalName + ":" + gState.rivalScore.toLocaleString() + "円";
    document.getElementById("ghost-me").style.width = Math.min(100, (gState.score / topRef) * 100) + "%";
    document.getElementById("ghost-ai").style.width = Math.min(100, (gState.rivalScore / topRef) * 100) + "%";
  }
}

function abortGame() {
  clearInterval(gState.timerId); clearInterval(gState.syncId); gState.active = false;
  document.getElementById("game-screen").style.display = "none"; document.getElementById("menu-screen").style.display = "block";
}

function endGame(failedPerfect = false) {
  clearInterval(gState.timerId); clearInterval(gState.syncId); gState.active = false;
  document.getElementById("game-screen").style.display = "none"; document.getElementById("menu-screen").style.display = "block";
  const perfectBonus = (!failedPerfect && gState.miss === 0) ? 2000 : 0, finalScore = gState.score + perfectBonus, diff = finalScore - gState.fee;
  let roomBonus = 0, roomMsg = "";
  if (gState.room) {
    if (finalScore >= gState.rivalScore) { roomBonus = 25000; roomMsg = "<div style='background:#dcfce7;color:#15803d;padding:6px;border-radius:6px;font-weight:bold;margin-bottom:8px;'>🏆 オンライン対戦勝利！賞金 +25,000円！</div>"; }
    else roomMsg = "<div style='background:#fee2e2;color:#b91c1c;padding:6px;border-radius:6px;font-weight:bold;margin-bottom:8px;'>オンライン対戦惜敗…相手(" + gState.rivalScore.toLocaleString() + "円)に一歩及ばず！</div>";
  }
  saveData.money += finalScore + roomBonus;
  saveData.jobExp[saveData.job] = (saveData.jobExp[saveData.job] || 0) + Math.floor(finalScore / 200);
  saveData.pet.exp += 20;
  if (saveData.pet.exp >= saveData.pet.lv * 100) { saveData.pet.exp = 0; saveData.pet.lv++; }
  if (gState.maxCombo > saveData.maxCombo) saveData.maxCombo = gState.maxCombo;
  checkTrophies(); persist(true);
  if (finalScore > 0) {
    spawnParticles(new Array("#facc15", "#ef4444", "#22c55e"), 35);
    pushCloud((db) => {
      db.ranking = (db.ranking || new Array()).filter(r => r.uid !== saveData.uid);
      db.ranking.push({ uid: saveData.uid, name: saveData.name, score: finalScore, combo: gState.maxCombo, title: saveData.activeTitle });
      db.ranking.sort((a, b) => b.score - a.score); db.ranking = db.ranking.slice(0, 30);
    });
  }
  const rankGrade = diff >= 15000 ? "S【伝説の寿司神】" : (diff >= 5000 ? "A【特級板前】" : (diff >= 0 ? "B【一人前】" : "C【見習い】"));
  const totalPlates = gState.plateCounts.reduce((a, b) => a + b, 0);
  const receiptHtml =
    "<div style='background:#fffbeb;border:3px double #b45309;border-radius:12px;padding:16px;font-family:\"Meiryo\",sans-serif;'>" +
    (failedPerfect ? "<div style='background:#fee2e2;color:#dc2626;padding:6px;border-radius:6px;font-weight:bold;margin-bottom:8px;text-align:center;'>❌ 正確モード失敗（1ミスで終了）</div>" : "") +
    roomMsg +
    "<div style='text-align:center;border-bottom:2px dashed #d97706;padding-bottom:8px;margin-bottom:10px;'>" +
    "<div style='font-size:0.85rem;color:#92400e;'>評価ランク</div>" +
    "<div style='font-size:1.5rem;font-weight:900;color:#b91c1c;'>" + rankGrade + "</div></div>" +
    "<div style='display:grid;grid-template-columns:repeat(5,1fr);gap:4px;text-align:center;background:#fff;padding:8px;border-radius:8px;border:1px solid #fcd34d;margin-bottom:10px;font-size:0.8rem;'>" +
    "<div>⚪¥100<br><strong>" + gState.plateCounts[0] + "皿</strong></div>" +
    "<div>🟢¥180<br><strong>" + gState.plateCounts[1] + "皿</strong></div>" +
    "<div>🔴¥240<br><strong>" + gState.plateCounts[2] + "皿</strong></div>" +
    "<div>🥈¥380<br><strong>" + gState.plateCounts[3] + "皿</strong></div>" +
    "<div>🟡¥500<br><strong>" + gState.plateCounts[4] + "皿</strong></div></div>" +
    "<div style='display:flex;justify-content:space-between;margin-bottom:4px;'><span>食べた皿数 / 最大コンボ</span><strong>" + totalPlates + "皿 / " + gState.maxCombo + "連打</strong></div>" +
    "<div style='display:flex;justify-content:space-between;margin-bottom:4px;'><span>お寿司売上合計</span><strong>" + gState.score.toLocaleString() + " 円</strong></div>" +
    "<div style='display:flex;justify-content:space-between;margin-bottom:4px;'><span>ノーミスPERFECT賞</span><strong style='color:#d97706;'>+" + perfectBonus.toLocaleString() + " 円</strong></div>" +
    "<div style='display:flex;justify-content:space-between;margin-bottom:8px;color:#64748b;'><span>コース料金（基準）</span><span>" + gState.fee.toLocaleString() + " 円</span></div>" +
    "<div style='background:#fef2f2;border:2px solid #dc2626;border-radius:8px;padding:10px;text-align:center;'>" +
    "<div style='font-size:0.85rem;color:#991b1b;'>今回のお会計獲得額</div>" +
    "<div style='font-size:1.6rem;font-weight:900;color:#dc2626;'>+" + (finalScore + roomBonus).toLocaleString() + " 円</div>" +
    "<div style='font-size:0.95rem;font-weight:bold;color:" + (diff >= 0 ? "#16a34a" : "#64748b") + ";'>(" + (diff >= 0 ? "+" + diff.toLocaleString() + "円 分お得！" : diff.toLocaleString() + "円") + ")</div></div></div>";
  openModal("🧾 江戸前お会計・伝票リザルト", receiptHtml);
}
const TROPHIES = new Array(
  { id: "t1", name: "初握り", desc: "累計10打達成", check: s => s.totalTyped >= 10, reward: 2000 },
  { id: "t2", name: "見習い卒業", desc: "累計300打達成", check: s => s.totalTyped >= 300, reward: 10000 },
  { id: "t3", name: "千本ノック", desc: "累計1,000打達成", check: s => s.totalTyped >= 1000, reward: 30000 },
  { id: "t4", name: "人間国宝", desc: "累計5,000打達成", check: s => s.totalTyped >= 5000, reward: 150000 },
  { id: "t5", name: "50コンボ達成", desc: "最大50コンボ記録", check: s => s.maxCombo >= 50, reward: 15000 },
  { id: "t6", name: "OVERDRIVE覚醒", desc: "最大100コンボ記録", check: s => s.maxCombo >= 100, reward: 50000 },
  { id: "t7", name: "商店街の星", desc: "店舗Lv.2到達", check: s => s.shopLv >= 2, reward: 10000 },
  { id: "t8", name: "銀座のオーナー", desc: "店舗Lv.5到達", check: s => s.shopLv >= 5, reward: 100000 },
  { id: "t9", name: "銀河の支配者", desc: "店舗Lv.8到達", check: s => s.shopLv >= 8, reward: 1000000 },
  { id: "t10", name: "竜宮踏破", desc: "表ダンジョン50層到達", check: s => s.dungeonFloor >= 50, reward: 80000 },
  { id: "t11", name: "竜宮完全制覇", desc: "表ダンジョン100層到達", check: s => s.dungeonFloor >= 100, reward: 300000 },
  { id: "t12", name: "深淵の探求者", desc: "裏ダンジョン50層到達", check: s => (s.abyssFloor || 1) >= 50, reward: 500000 },
  { id: "t13", name: "輪廻の始まり", desc: "転生★1達成", check: s => s.rebirth >= 1, reward: 50000 },
  { id: "t14", name: "転生マスター", desc: "転生★5達成", check: s => s.rebirth >= 5, reward: 500000 },
  { id: "t15", name: "ガチャ好き", desc: "ガチャ10回以上", check: s => s.gachaBox.length >= 10, reward: 20000 }
);

function checkTrophies() {
  saveData.unlockedTrophies = saveData.unlockedTrophies || new Array();
  let newly = 0;
  TROPHIES.forEach(t => { if (!saveData.unlockedTrophies.includes(t.id) && t.check(saveData)) { saveData.unlockedTrophies.push(t.id); saveData.money += t.reward; newly++; } });
  if (newly > 0) { SFX.win(); spawnParticles(new Array("#facc15", "#f97316", "#38bdf8"), 40); }
}

let battleHook = null, activeInterval = null, useSpecialSkillFn = null;
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;
  const k = e.key.toLowerCase(); if (k.length !== 1) return;
  if (typeof battleHook === "function") { battleHook(k); return; }
  if (!gState.active || !gState.engine) return;
  const res = gState.engine.input(k);
  if (res === "ok" || res === "done") {
    SFX.type(); saveData.totalTyped++;
    gState.streakGauge += 1.8;
    if (gState.streakStage === 0 && gState.streakGauge >= 25) { gState.streakStage = 1; gState.time += 0.3; notifyLane("連打 +0.3秒"); }
    else if (gState.streakStage === 1 && gState.streakGauge >= 50) { gState.streakStage = 2; gState.time += 0.3; notifyLane("連打 +0.3秒"); }
    else if (gState.streakStage === 2 && gState.streakGauge >= 75) { gState.streakStage = 3; gState.time += 0.5; notifyLane("連打 +0.5秒"); }
    else if (gState.streakStage === 3 && gState.streakGauge >= 100) { gState.streakStage = 0; gState.streakGauge = 0; gState.time += 0.8; SFX.win(); notifyLane("MAX +0.8秒"); }

    if (res === "done") {
      SFX.eat(); gState.combo++; if (gState.combo > gState.maxCombo) gState.maxCombo = gState.combo;
      const tierIdx = Math.min(4, Math.max(0, gState.word.plateTier || 0));
      gState.plateCounts[tierIdx]++;
      saveData.zukan = saveData.zukan || {};
      const zInfo = saveData.zukan[gState.word.id] || { count: 0, star: 1 }; zInfo.count++; saveData.zukan[gState.word.id] = zInfo;
      const feverMul = (cloudCache.serverFeverUntil && Date.now() < cloudCache.serverFeverUntil) ? 3.0 : 1.0;
      const gain = Math.floor(gState.word.p * (1 + (zInfo.star - 1) * 0.15) * (1 + SHOPS[saveData.shopLv - 1].bonus / 100) * JOBS[saveData.job].mul * (1 + saveData.rebirth * 0.5) * (1 + (saveData.skills.goldUp || 0) * 0.1) * (playMode === "speed" ? 1.2 : (playMode === "perfect" ? 1.5 : 1.0)) * (gState.combo >= 100 ? 2.0 : 1.0) * (1 + (saveData.pet.lv - 1) * 0.03) * feverMul);
      gState.score += gain;
      const calls = new Array("へいお待ち！", "極上の一貫！", "特上上がり！", "見事な手さばき！");
      showCutin((feverMul > 1 ? "🔥FEVER3倍！ " : "") + calls[Math.floor(Math.random() * calls.length)] + " +" + gain + "円");
      spawnParticles(new Array("#facc15", "#ef4444", "#22c55e"), 14);
      spawnSushi();
    } else drawTypingWord();
    refreshHud();
  } else {
    SFX.miss(); gState.miss++; gState.combo = 0; gState.streakGauge = 0; gState.streakStage = 0;
    const p = document.getElementById("type-panel"); p.classList.remove("shake"); void p.offsetWidth; p.classList.add("shake");
    if (playMode === "perfect") { endGame(true); return; }
    refreshHud();
  }
});

function startBattleMode(mode, param) {
  let floor = param, eHp = 100, eMax = 100, time = 15.0, taScore = 0, word = SUSHI_DEX[0], eng = null, spGauge = 0, title = "", lastDmg = "";
  const fAtk = saveData.fighters.reduce((s, f) => s + f.atk * f.lv, 0);
  const atkPower = Math.floor((48 + fAtk * 0.45) * JOBS[saveData.job].atk * (1 + saveData.rebirth * 0.5) * (1 + saveData.skills.atkUp * 0.2));
  if (mode === "dungeon" || mode === "abyss") {
    const isAbyss = mode === "abyss", isBoss = floor % 10 === 0;
    eMax = Math.floor((isAbyss ? 1200 : 100) + floor * (isAbyss ? 140 : 40) * (isBoss ? 2.2 : 1));
    eHp = eMax; time = isBoss ? 14 : 10; title = (isAbyss ? "深淵 第" : "竜宮 第") + floor + "層" + (isBoss ? "【大ボス】" : "");
  } else if (mode === "boss") {
    const bList = new Array({ n: "暴走マグロロボ", h: 700 }, { n: "深海クラーケン大将", h: 2000 }, { n: "黄金竜宮帝王", h: 5000 }, { n: "銀河宇宙寿司神・Ω", h: 14000 });
    eMax = bList[param].h; eHp = eMax; time = 25.0; title = bList[param].n;
  } else if (mode === "ta") { time = 30.0; title = "30秒タイムアタック"; }

  function nextW() {
    const pool = mode === "ta" ? getCoursePool("normal") : (mode === "abyss" || floor >= 25 ? getCoursePool("hard") : getCoursePool("normal"));
    word = pool[Math.floor(Math.random() * pool.length)]; eng = createTypingEngine(word.kana);
  }
  nextW();

  useSpecialSkillFn = () => {
    if (spGauge < 100) return;
    spGauge = 0; SFX.win(); const dmg = atkPower * 3; lastDmg = "奥義 -" + dmg + "!";
    eHp = Math.max(0, eHp - dmg); time = Math.min(25, time + 3.0); spawnParticles(new Array("#38bdf8", "#facc15"), 30);
    if (eHp <= 0) finishBattleWin(); else draw();
  };

  function finishBattleWin() {
    clearInterval(activeInterval); activeInterval = null; battleHook = null; SFX.win(); checkTrophies();
    if (mode === "dungeon") {
      saveData.money += floor * 500; if (floor === saveData.dungeonFloor && saveData.dungeonFloor < 100) saveData.dungeonFloor++; persist(true);
      if (floor >= 100) { alert("表100層完全制覇！裏・深淵200層が解放！"); closeModal(); return; } startBattleMode("dungeon", floor + 1);
    } else if (mode === "abyss") {
      saveData.money += floor * 1500; if (floor === (saveData.abyssFloor || 1) && saveData.abyssFloor < 200) saveData.abyssFloor++; persist(true);
      if (floor >= 200) { alert("深淵200層制覇！真の伝説の寿司神です！"); closeModal(); return; } startBattleMode("abyss", floor + 1);
    } else if (mode === "boss") {
      const rewards = new Array(15000, 50000, 150000, 500000); saveData.bossCleared[param] = true; saveData.money += rewards[param]; persist(true);
      alert(title + "を撃破！報酬 " + rewards[param].toLocaleString() + "円 獲得！"); closeModal();
    }
  }

  function draw() {
    const d = eng.getDisplay(), arenaCls = mode === "abyss" ? "dg-arena abyss" : "dg-arena";
    const skillBtn = mode !== "ta" ? "<button class='w-btn w-gold' style='margin-top:10px;' " + (spGauge < 100 ? "disabled" : "") + " onclick='useSpecialSkillFn()'>必殺技『" + JOBS[saveData.job].skillName + "』 (" + spGauge + "%)</button>" : "";
    openModal(title, "<div class='" + arenaCls + "'><div style='font-size:1.1rem;font-weight:bold;'>残り時間: " + time.toFixed(1) + "秒 " + (mode === "ta" ? "| スコア: " + taScore.toLocaleString() + "円" : "| 敵HP: " + eHp + " / " + eMax) + " " + lastDmg + "</div><div style='font-size:0.85rem;margin-top:4px;'>攻撃力: " + atkPower + " | 職業: " + JOBS[saveData.job].name + "</div></div><div style='background:#1e1b18;border:3px solid #fff;border-radius:12px;padding:14px;text-align:center;color:#fff;'><div class='jp-target'>" + word.name + "</div><div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div><div style='text-align:center;'>" + skillBtn + "</div>");
    lastDmg = "";
  }
  draw();

  battleHook = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") {
        SFX.eat();
        if (mode === "ta") taScore += word.p * 2;
        else { eHp = Math.max(0, eHp - atkPower); lastDmg = "-" + atkPower + "!"; spGauge = Math.min(100, spGauge + 35); time = Math.min(25, time + 1.2); if (eHp <= 0) { finishBattleWin(); return; } }
        nextW();
      }
      draw();
    } else SFX.miss();
  };

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null; battleHook = null;
      if (mode === "ta") { if (taScore > saveData.taBest) saveData.taBest = taScore; saveData.money += taScore; persist(true); alert("タイムアップ！記録: " + taScore.toLocaleString() + "円 獲得！"); }
      else alert("時間切れ！強化して再挑戦しよう！");
      closeModal();
    } else draw();
  }, 100);
}
