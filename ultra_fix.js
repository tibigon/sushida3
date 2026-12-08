// 1. リアルタイム在席ステータス（プレイ中 / ロビー待機中 / オフライン）定期送信
setInterval(() => {
  if (typeof saveData === "undefined" || !saveData.uid) return;
  const isPlaying = typeof gState !== "undefined" && gState.active;
  const statusTxt = isPlaying ? ("🟢 プレイ中 (" + gState.course + " / " + gState.score.toLocaleString() + "円)") : "🟡 ロビー待機中";
  if (typeof cloudCache !== "undefined" && cloudCache.users && cloudCache.users[saveData.uid]) {
    cloudCache.users[saveData.uid].liveStatus = statusTxt;
    cloudCache.users[saveData.uid].lastActiveAt = Date.now();
  }
}, 2000);

// プレイヤー管理画面のリアルタイムステータス表示対応
window.renderUserManagePanel = function() {
  const now = Date.now();
  const rows = Object.values(cloudCache.users || {}).map(u => {
    const isBan = (cloudCache.banned || new Array()).includes(u.uid);
    const rb = u.role === "sub" ? "[🛡️副] " : (u.role === "mini" ? "[🔰ミニ] " : "");
    const activeDiff = now - (u.lastActiveAt || u.updatedAt || 0);
    const liveBadge = activeDiff < 15000 ? (u.liveStatus || "🟡 ロビー待機中") : "⚫ オフライン";
    return "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div>" +
      "<div style='font-size:0.78rem;font-weight:bold;margin-bottom:2px;'>" + liveBadge + "</div>" +
      rb + "<strong>" + u.name + "</strong> " + (isBan ? "<b style='color:red;'>[BAN]</b>" : "") +
      "<div style='font-size:0.82rem;'>所持: <b>" + Number(u.money || 0).toLocaleString() + "円</b> / 転生: <b>★" + (u.rebirth || 0) + "</b> / 店舗: <b>Lv." + (u.shopLv || 1) + "</b></div></div>" +
      "<button class='w-btn w-blue' style='padding:6px 12px;' onclick='openUserControlPad(\"" + u.uid + "\")'>⚙️ 個別操作盤</button></div>";
  }).join("");
  openModal("👤 プレイヤー一覧（リアルタイム状態監視）", rows || "<p>ユーザーなし</p>");
};

// 2. お皿単価＆基本ステータス永続強化道場
window.openPriceUpgradeShop = function() {
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  const gLv = saveData.skills.goldUp || 0;
  const tLv = saveData.skills.timeUp || 0;
  const aLv = saveData.skills.atkUp || 0;
  const gCost = 15000 + gLv * 12000;
  const tCost = 20000 + tLv * 15000;
  const aCost = 15000 + aLv * 10000;

  openModal("📈 お皿単価＆職人スキル強化道場",
    "<div class='list-card'><div><strong>💰 お皿獲得単価UP（現在 Lv." + gLv + " / +" + (gLv * 10) + "%）</strong><div style='font-size:0.8rem;'>すべてのお寿司の獲得金額が永続で+10%ずつ上昇！</div></div>" +
    "<button class='w-btn w-gold' " + (saveData.money < gCost ? "disabled" : "") + " onclick='saveData.money-=" + gCost + ";saveData.skills.goldUp++;SFX.win();persist(true);openPriceUpgradeShop();'>" + gCost.toLocaleString() + "円</button></div>" +
    "<div class='list-card'><div><strong>⏱️ 制限時間延長（現在 Lv." + tLv + " / +" + (tLv * 5) + "秒）</strong><div style='font-size:0.8rem;'>全コースの初期制限時間が+5秒ずつ延長！</div></div>" +
    "<button class='w-btn w-blue' " + (saveData.money < tCost ? "disabled" : "") + " onclick='saveData.money-=" + tCost + ";saveData.skills.timeUp++;SFX.win();persist(true);openPriceUpgradeShop();'>" + tCost.toLocaleString() + "円</button></div>" +
    "<div class='list-card'><div><strong>⚔️ 包丁攻撃力UP（現在 Lv." + aLv + " / +" + (aLv * 25) + "%）</strong><div style='font-size:0.8rem;'>ダンジョン＆ボス戦のダメージが大幅UP！</div></div>" +
    "<button class='w-btn w-red' " + (saveData.money < aCost ? "disabled" : "") + " onclick='saveData.money-=" + aCost + ";saveData.skills.atkUp++;SFX.win();persist(true);openPriceUpgradeShop();'>" + aCost.toLocaleString() + "円</button></div>"
  );
};

// 3. ペット育成（Lv.50まで開放＆単価ボーナス連動）
window.renderPetMenu = function() {
  const p = saveData.pet || { name: "シャリわんこ", lv: 1, exp: 0 };
  const stageName = p.lv >= 30 ? "👑 創世銀河寿司神龍" : (p.lv >= 15 ? "🐉 銀河寿司ドラゴン" : (p.lv >= 6 ? "🦊 黄金イクラ狐" : "🐶 シャリわんこ"));
  openModal("🐾 ペット育成＆単価ボーナス（Lv." + p.lv + " / 50）",
    "<div style='text-align:center;'>" + renderPetArt(p.lv) +
    "<div style='font-size:1.15rem;font-weight:900;color:#b45309;margin:6px 0;'>" + stageName + " (Lv." + p.lv + ")</div>" +
    "<div style='background:#fef3c7;padding:8px;border-radius:8px;margin-bottom:10px;font-size:0.9rem;'>現在効果：全お皿の獲得単価 <strong>+" + p.lv + "% UP！</strong>（最大+50%）</div>" +
    "<div style='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;'>" +
    "<button class='w-btn w-green' " + (saveData.money < 15000 || p.lv >= 50 ? "disabled" : "") + " onclick='feedPet(15000, 150)'>🍖 特上エサ (1.5万円 / +1.5Lv)</button>" +
    "<button class='w-btn w-gold' " + (saveData.money < 100000 || p.lv >= 50 ? "disabled" : "") + " onclick='feedPet(100000, 1200)'>👑 黄金大トロ盛り (10万円 / +12Lv)</button></div></div>"
  );
};

window.feedPet = function(cost, expAdd) {
  if (saveData.money < cost) return;
  saveData.money -= cost;
  saveData.pet = saveData.pet || { name: "シャリわんこ", lv: 1, exp: 0 };
  saveData.pet.exp = (saveData.pet.exp || 0) + expAdd;
  saveData.pet.lv = Math.min(50, Math.floor(saveData.pet.exp / 100) + 1);
  SFX.win(); spawnParticles(new Array("#22c55e", "#facc15"), 35); persist(true); renderPetMenu();
};
// 4. キャラ図鑑マスターデータ（固有スキル付き・被ると限界突破＋上限LvUP）
const FIGHTER_DEX = new Array(
  { id: "f_init", name: "見習い寿司ファイター", rarity: "N", atk: 60, skill: "お皿単価 +5%", bonusGold: 5 },
  { id: "f_tamago", name: "黄金厚焼き玉子ナイト", rarity: "R", atk: 110, skill: "お皿単価 +12%", bonusGold: 12 },
  { id: "f_salmon", name: "炙りサーモン侍", rarity: "SR", atk: 200, skill: "お皿単価 +22%", bonusGold: 22 },
  { id: "f_ikura", name: "北海道イクラ軍艦将軍", rarity: "SR", atk: 240, skill: "お皿単価 +28%", bonusGold: 28 },
  { id: "f_otoro", name: "大トロ剣豪・極", rarity: "SSR", atk: 420, skill: "お皿単価 +45%", bonusGold: 45 },
  { id: "f_uni", name: "バフンウニ黄金魔導師", rarity: "SSR", atk: 480, skill: "お皿単価 +55%", bonusGold: 55 },
  { id: "f_dragon", name: "銀河宇宙寿司ドラゴン", rarity: "UR", atk: 900, skill: "お皿単価 +100%（2倍！）", bonusGold: 100 }
);

function normalizeFighters() {
  saveData.fighters = saveData.fighters || new Array();
  const map = {};
  saveData.fighters.forEach(f => {
    if (!map[f.id]) {
      map[f.id] = Object.assign({ lv: 1, maxLv: 10, dupes: 0 }, f);
    } else {
      map[f.id].dupes = (map[f.id].dupes || 0) + 1;
      map[f.id].maxLv = Math.min(99, 10 + map[f.id].dupes * 5);
    }
  });
  saveData.fighters = Object.values(map);
  if (!saveData.activeFighterId && saveData.fighters.length) {
    saveData.activeFighterId = saveData.fighters[0].id;
  }
}

window.renderFighterMenu = function() {
  normalizeFighters();
  const ownedMap = {};
  saveData.fighters.forEach(f => { ownedMap[f.id] = f; });

  const cards = FIGHTER_DEX.map(base => {
    const own = ownedMap[base.id];
    const isLeader = saveData.activeFighterId === base.id;
    const rCol = base.rarity === "UR" ? "#dc2626" : (base.rarity === "SSR" ? "#d97706" : (base.rarity === "SR" ? "#7c3aed" : "#475569"));
    if (!own) {
      return "<div class='list-card' style='opacity:0.55;background:#f1f5f9;'><div><span style='background:" + rCol + ";color:#fff;padding:2px 6px;border-radius:4px;font-size:0.75rem;'>" + base.rarity + "</span> <strong>？？？未入手</strong><div style='font-size:0.78rem;'>スキル: " + base.skill + "</div></div><span>未所持</span></div>";
    }
    const maxLv = own.maxLv || 10;
    const upCost = (own.lv || 1) * 5000;
    return "<div class='list-card' style='border:2px solid " + (isLeader ? "#facc15" : "#cbd5e1") + ";background:" + (isLeader ? "#fffbeb" : "#fff") + ";flex-wrap:wrap;gap:8px;'>" +
      "<div style='display:flex;align-items:center;gap:10px;'>" + renderFighterArt(base.id) +
      "<div><span style='background:" + rCol + ";color:#fff;padding:2px 6px;border-radius:4px;font-size:0.75rem;'>" + base.rarity + "</span> " +
      "<strong>" + base.name + "</strong> <span style='color:#db2777;font-weight:bold;'>[" + (own.dupes || 0) + "凸]</span>" +
      "<div style='font-size:0.82rem;'>Lv.<strong>" + (own.lv || 1) + " / " + maxLv + "</strong> | 攻撃: " + ((base.atk * (own.lv || 1))).toLocaleString() + "</div>" +
      "<div style='font-size:0.8rem;color:#b45309;font-weight:bold;'>固有効果: " + base.skill + "</div></div></div>" +
      "<div style='display:flex;gap:5px;flex-wrap:wrap;'>" +
      "<button class='w-btn " + (isLeader ? "w-red" : "w-blue") + "' style='padding:6px 10px;font-size:0.8rem;' onclick='selectLeaderFighter(\"" + base.id + "\")'>" + (isLeader ? "★出撃リーダー中" : "⚔️ リーダーに選ぶ") + "</button>" +
      "<button class='w-btn w-green' style='padding:6px 10px;font-size:0.8rem;' " + ((own.lv || 1) >= maxLv || saveData.money < upCost ? "disabled" : "") + " onclick='levelUpFighter(\"" + base.id + "\"," + upCost + ")'>LvUP (" + upCost.toLocaleString() + "円)</button></div></div>";
  }).join("");

  openModal("🐉 キャラ図鑑＆限界突破・出撃編成",
    "<div style='background:linear-gradient(135deg,#312e81,#701a75);color:#fff;padding:12px;border-radius:12px;text-align:center;margin-bottom:12px;border:2px solid #facc15;'>" +
    "<div style='font-size:0.85rem;color:#fef08a;margin-bottom:8px;'>同じキャラが被ると自動で<strong>限界突破（凸）</strong>して最大レベル上限が+5ずつ解放（最大Lv.99）！</div>" +
    "<div style='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;'>" +
    "<button class='w-btn w-gold' style='font-size:1rem;padding:9px 18px;' " + (saveData.money < 20000 ? "disabled" : "") + " onclick='pullSuperGacha(1)'>🎰 虹色召喚 1回 (20,000円)</button>" +
    "<button class='w-btn w-red' style='font-size:1rem;padding:9px 18px;' " + (saveData.money < 180000 ? "disabled" : "") + " onclick='pullSuperGacha(10)'>🌈 10連虹色召喚 (180,000円)</button></div></div>" +
    cards
  );
};

window.selectLeaderFighter = function(id) {
  saveData.activeFighterId = id;
  SFX.win(); persist(true); renderFighterMenu();
};

window.levelUpFighter = function(id, cost) {
  if (saveData.money < cost) return;
  const f = saveData.fighters.find(x => x.id === id);
  if (!f || f.lv >= (f.maxLv || 10)) return;
  saveData.money -= cost;
  f.lv++;
  SFX.win(); persist(true); renderFighterMenu();
};

window.pullSuperGacha = function(times) {
  const cost = times === 10 ? 180000 : 20000;
  if (saveData.money < cost) return;
  saveData.money -= cost;
  normalizeFighters();
  const results = new Array();
  for (let i = 0; i < times; i++) {
    const r = Math.random() * 100;
    let pool = FIGHTER_DEX.filter(x => x.rarity === "N" || x.rarity === "R");
    if (r < 4) pool = FIGHTER_DEX.filter(x => x.rarity === "UR");
    else if (r < 18) pool = FIGHTER_DEX.filter(x => x.rarity === "SSR");
    else if (r < 48) pool = FIGHTER_DEX.filter(x => x.rarity === "SR");
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const exist = saveData.fighters.find(x => x.id === pick.id);
    if (exist) {
      exist.dupes = (exist.dupes || 0) + 1;
      exist.maxLv = Math.min(99, 10 + exist.dupes * 5);
      results.push("[" + pick.rarity + "] " + pick.name + "（✨限界突破！上限Lv." + exist.maxLv + "）");
    } else {
      saveData.fighters.push(Object.assign({ lv: 1, maxLv: 10, dupes: 0 }, pick));
      results.push("[" + pick.rarity + "] " + pick.name + "（🎉NEW!）");
    }
  }
  SFX.win();
  spawnParticles(new Array("#facc15", "#a855f7", "#ef4444", "#38bdf8"), 65);
  persist(true);
  openModal("🌈 虹色召喚ガチャ結果！！",
    "<div style='background:#1e1b4b;color:#fff;padding:14px;border-radius:12px;border:3px solid #facc15;'>" +
    results.map(line => "<div style='padding:5px 0;border-bottom:1px dashed rgba(255,255,255,0.2);font-weight:bold;'>" + line + "</div>").join("") +
    "<div style='text-align:center;margin-top:12px;'><button class='w-btn w-gold' onclick='renderFighterMenu()'>図鑑＆編成へ戻る</button></div></div>"
  );
};
// 5. お皿獲得単価の総合ボーナス計算（単価道場 + ペットLv + 出撃リーダー固有スキル）
function getExtraPriceMultiplier() {
  const goldLv = (saveData.skills && saveData.skills.goldUp) ? saveData.skills.goldUp : 0;
  const petLv = (saveData.pet && saveData.pet.lv) ? saveData.pet.lv : 1;
  const leader = (typeof FIGHTER_DEX !== "undefined" ? FIGHTER_DEX : new Array()).find(x => x.id === saveData.activeFighterId);
  const leaderBonus = leader ? (leader.bonusGold || 0) : 0;
  return 1 + (goldLv * 0.10) + (petLv * 0.01) + (leaderBonus / 100);
}

// 6. 寿司タワー・勉強・バイト・オンライン対戦で100%キーボードが効く専用タイピング制御
let activeModalKeyHandler = null;
function bindModalTyping(fn) {
  if (activeModalKeyHandler) {
    window.removeEventListener("keydown", activeModalKeyHandler, true);
  }
  activeModalKeyHandler = function(e) {
    const modal = document.getElementById("modal-box");
    if (!modal || modal.style.display === "none") {
      window.removeEventListener("keydown", activeModalKeyHandler, true);
      activeModalKeyHandler = null;
      return;
    }
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    fn(e.key);
  };
  window.addEventListener("keydown", activeModalKeyHandler, true);
}

// 寿司タワー積み上げ（完全動作版）
window.openSushiTowerMode = function() {
  let plates = 0, word = SUSHI_DEX[0], eng = null, time = 20.0;
  function nextW() {
    const pool = getCoursePool("normal");
    word = pool[Math.floor(Math.random() * pool.length)];
    eng = createTypingEngine(word.kana);
  }
  nextW();

  function draw() {
    const d = eng.getDisplay();
    const stackColors = new Array("#e2e8f0", "#4ade80", "#f87171", "#cbd5e1", "#facc15");
    const stackHtml = Array.from({ length: Math.min(25, plates) }).map((_, i) =>
      "<div style='height:7px;width:" + (110 - i * 1.5) + "px;background:" + stackColors[i % 5] + ";border:1px solid #334155;border-radius:4px;margin:1px auto;'></div>"
    ).reverse().join("");
    openModal("🗼 回転寿司タワー積み上げ（高さ: " + plates + "皿 / " + (plates * 12) + "cm）",
      "<div style='display:flex;gap:14px;align-items:center;'>" +
      "<div style='width:140px;height:210px;background:#0f172a;border:3px solid #facc15;border-radius:10px;display:flex;flex-direction:column;justify-content:flex-end;padding:8px;'>" +
      (stackHtml || "<div style='color:#94a3b8;font-size:0.75rem;text-align:center;'>キーボードで打って積もう！</div>") + "</div>" +
      "<div style='flex:1;background:#1e1b18;color:#fff;border:3px solid #22c55e;border-radius:12px;padding:14px;text-align:center;'>" +
      "<div style='font-size:1.3rem;font-weight:900;color:#fef08a;'>残り時間: " + time.toFixed(1) + " 秒</div>" +
      "<div style='margin:6px 0;'>" + renderSushiPlateArt(word.svg || word.id, word.plateTier || 1) + "</div>" +
      "<div class='jp-target'>" + word.name + "</div>" +
      "<div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div></div>"
    );
    bindModalTyping(onKey);
  }

  function onKey(k) {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") { SFX.eat(); plates++; nextW(); }
      draw();
    } else SFX.miss();
  }
  draw();

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null;
      const reward = Math.floor((plates * 3500 + (plates >= 15 ? 30000 : 0)) * getExtraPriceMultiplier());
      saveData.money += reward; SFX.win(); persist(true);
      alert("🗼 寿司タワー記録: " + plates + "皿（高さ " + (plates * 12) + "cm）！\n獲得賞金: +" + reward.toLocaleString() + "円！");
      closeModal();
    } else draw();
  }, 100);
};

// 勉強タイピング道場（完全動作版）
window.startStudyMode = function(subject) {
  const pool = (typeof STUDY_BANK !== "undefined" && STUDY_BANK[subject]) ? STUDY_BANK[subject] : new Array({ q: "図書館", ans: "library", hint: "本を借りる場所" });
  const isEng = subject === "english";
  let cur = null, eng = null, pos = 0, streak = 0, earned = 0;

  function nextQ() {
    cur = pool[Math.floor(Math.random() * pool.length)];
    pos = 0;
    eng = isEng ? null : createTypingEngine(cur.ans);
  }
  nextQ();

  function draw() {
    let doneStr = "", leftStr = "";
    if (isEng) { doneStr = cur.ans.slice(0, pos); leftStr = cur.ans.slice(pos); }
    else { const d = eng.getDisplay(); doneStr = d.done; leftStr = d.left; }
    openModal("📚 勉強タイピング道場（連続正解: " + streak + "問 / 獲得: " + earned.toLocaleString() + "円）",
      "<div style='background:#0f172a;color:#fff;border:3px solid #38bdf8;border-radius:12px;padding:16px;text-align:center;'>" +
      "<div style='font-size:0.85rem;color:#7dd3fc;margin-bottom:4px;'>ヒント: " + cur.hint + "</div>" +
      "<div style='font-size:1.35rem;font-weight:900;color:#fef08a;margin-bottom:10px;'>" + cur.q + "</div>" +
      "<div class='ro-target' style='font-size:1.45rem;'><span class='ro-done'>" + doneStr + "</span><span class='ro-left'>" + leftStr + "</span></div></div>" +
      "<div style='text-align:center;margin-top:10px;'><button class='w-btn w-gray' onclick='openStudyMenu()'>← 教科選択へ戻る</button></div>"
    );
    bindModalTyping(onKey);
  }

  function onKey(k) {
    if (isEng) {
      if (k.toLowerCase() === cur.ans[pos].toLowerCase()) {
        SFX.type(); pos++; saveData.totalTyped++;
        if (pos >= cur.ans.length) {
          SFX.eat(); streak++;
          const bonus = Math.floor((streak % 10 === 0 ? 12000 : 1200) * getExtraPriceMultiplier());
          earned += bonus; saveData.money += bonus; persist(false);
          nextQ();
        }
        draw();
      } else { SFX.miss(); streak = 0; draw(); }
    } else {
      const res = eng.input(k);
      if (res === "ok" || res === "done") {
        SFX.type(); saveData.totalTyped++;
        if (res === "done") {
          SFX.eat(); streak++;
          const bonus = Math.floor((streak % 10 === 0 ? 12000 : 1000) * getExtraPriceMultiplier());
          earned += bonus; saveData.money += bonus; persist(false);
          nextQ();
        }
        draw();
      } else { SFX.miss(); streak = 0; draw(); }
    }
  }
  draw();
};

// バイトシフト（完全動作版）
window.startBaitShift = function(type) {
  const pool = (typeof BAIT_WORDS !== "undefined" && BAIT_WORDS[type]) ? BAIT_WORDS[type] : new Array({ name: "いらっしゃいませ！", kana: "いらっしゃいませ" });
  const rank = typeof getBaitRankInfo === "function" ? getBaitRankInfo() : { bonus: 1.0 };
  let time = type === "delivery" ? 20.0 : 15.0, doneCnt = 0, missCnt = 0, word = null, eng = null;

  function nextW() { word = pool[Math.floor(Math.random() * pool.length)]; eng = createTypingEngine(word.kana); }
  nextW();

  function draw() {
    const d = eng.getDisplay();
    openModal((type === "delivery" ? "🛵 超特急出前デリバリー！" : "🧽 ホール＆皿洗いシフト！") + "（残り " + time.toFixed(1) + "秒 / 完了: " + doneCnt + "件）",
      "<div style='background:#0f172a;color:#fff;border:3px solid #38bdf8;border-radius:12px;padding:16px;text-align:center;'>" +
      "<div style='font-size:1.4rem;font-weight:900;color:#fef08a;margin-bottom:10px;'>" + word.name + "</div>" +
      "<div class='ro-target' style='font-size:1.35rem;'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>"
    );
    bindModalTyping(onKey);
  }

  function onKey(k) {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") { SFX.eat(); doneCnt++; nextW(); }
      draw();
    } else { SFX.miss(); missCnt++; }
  }
  draw();

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null;
      const basePay = type === "delivery" ? 15000 : 8000;
      const tip = (missCnt === 0 && doneCnt >= 3) ? 10000 : 0;
      const totalPay = Math.floor((basePay + doneCnt * 3000) * rank.bonus * getExtraPriceMultiplier()) + tip;
      saveData.money += totalPay; saveData.baitCount = (saveData.baitCount || 0) + 1;
      SFX.win(); persist(true);
      alert("💼 バイト完了！件数: " + doneCnt + "件 / 給料: +" + totalPay.toLocaleString() + "円 支給！");
      if (typeof renderBaitAndMenuHub === "function") renderBaitAndMenuHub(); else closeModal();
    } else draw();
  }, 100);
};

// オンライン部屋対戦（合言葉マッチング・完全動作版）
window.openOnlineRoomMatch = function() {
  openModal("⚔️ オンライン部屋対戦（リアルタイム対決）",
    "<p style='margin-bottom:10px;font-size:0.88rem;'>友達と同じ<strong>4桁の部屋番号</strong>を入力して入室すると、リアルタイムで30秒間の早打ち対決ができます！</p>" +
    "<div style='display:flex;gap:8px;justify-content:center;margin-bottom:12px;'>" +
    "<input id='room-code-in' class='name-input' style='width:140px;text-align:center;font-size:1.1rem;' maxlength='6' placeholder='例: 1234'>" +
    "<button class='w-btn w-red' onclick='joinOnlineRoomBattle()'>⚔️ 部屋に入って対戦開始！</button></div>"
  );
};

window.joinOnlineRoomBattle = async function() {
  const code = (document.getElementById("room-code-in").value || "").trim() || "1111";
  let myScore = 0, time = 30.0, word = SUSHI_DEX[0], eng = null;
  function nextW() { const p = getCoursePool("normal"); word = p[Math.floor(Math.random() * p.length)]; eng = createTypingEngine(word.kana); }
  nextW();

  function draw() {
    const d = eng.getDisplay();
    const room = (cloudCache.rooms || {})[code] || {};
    const members = Object.values(room).filter(m => Date.now() - (m.time || 0) < 15000).sort((a, b) => b.score - a.score);
    const boardHtml = members.map((m, i) => "<span style='margin-right:10px;'>#" + (i + 1) + " <b>" + m.name + "</b>: " + Number(m.score).toLocaleString() + "円</span>").join("");
    openModal("⚔️ オンライン部屋 [" + code + "] リアルタイム対戦中！",
      "<div style='background:#7f1d1d;color:#fff;padding:8px;border-radius:8px;margin-bottom:8px;font-size:0.85rem;'>" + (boardHtml || "対戦相手を待機中…") + "</div>" +
      "<div style='background:#1e1b18;border:3px solid #facc15;border-radius:12px;padding:12px;text-align:center;color:#fff;'>" +
      "<div style='font-weight:bold;margin-bottom:6px;'>残り " + time.toFixed(1) + "秒 | あなたのスコア: " + myScore.toLocaleString() + "円</div>" +
      "<div class='jp-target'>" + word.name + "</div>" +
      "<div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>"
    );
    bindModalTyping(onKey);
  }

  function onKey(k) {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") { SFX.eat(); myScore += Math.floor(word.p * getExtraPriceMultiplier()); nextW(); }
      draw();
    } else SFX.miss();
  }
  draw();

  let tick = 0;
  activeInterval = setInterval(async () => {
    time -= 0.1; tick++;
    if (tick % 20 === 0) {
      await pushCloud(db => {
        db.rooms = db.rooms || {}; db.rooms[code] = db.rooms[code] || {};
        db.rooms[code][saveData.uid] = { name: saveData.name, score: myScore, time: Date.now() };
      });
    }
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null;
      const prize = myScore * 3 + 20000;
      saveData.money += prize; SFX.win(); persist(true);
      alert("⚔️ 部屋 [" + code + "] 対戦終了！\nあなたのスコア: " + myScore.toLocaleString() + "円\n賞金 +" + prize.toLocaleString() + "円 獲得！");
      closeModal();
    } else draw();
  }, 100);
};

setInterval(() => {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-price-up")) {
    const b = document.createElement("button");
    b.id = "btn-price-up";
    b.className = "corner-btn cb-gold";
    b.style.background = "linear-gradient(135deg,#d97706,#b45309)";
    b.style.color = "#fff";
    b.textContent = "📈 単価＆能力UP";
    b.onclick = openPriceUpgradeShop;
    leftCorner.appendChild(b);
  }
}, 1000);

const _origOpenFeatureUltra = openFeature;
openFeature = function(type) {
  if (type === "match") { openOnlineRoomMatch(); return; }
  _origOpenFeatureUltra(type);
};
