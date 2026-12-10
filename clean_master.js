// ===== clean_master.js (Part 1/3) =====

// 1. 不要ボタン＆「制限時間延長」の完全消去
setInterval(() => {
  ["btn-arcade-hub", "btn-tower", "btn-sudden", "btn-fishing", "btn-endless-hub", "btn-toyosu-hub"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll("button").forEach(b => {
    const t = b.textContent || "";
    if (t.includes("遊技場") || t.includes("寿司タワー") || t.includes("サドンデス") || t.includes("四天王ボス") || t.includes("制限時間") || t.includes("時間延長")) {
      b.remove();
    }
  });
  document.querySelectorAll(".list-card").forEach(card => {
    const t = card.textContent || "";
    if (t.includes("制限時間") || t.includes("時間延長")) card.remove();
  });
  if (typeof saveData !== "undefined" && saveData.skills) saveData.skills.timeUp = 0;
}, 250);

// 2. ゲーム中の「時間追加（連打メーター時間回復）」を強制遮断
let _capTime = 9999;
setInterval(() => {
  const gs = document.getElementById("game-screen");
  if (!gs || gs.style.display === "none") { _capTime = 9999; return; }
  const st = (typeof gameState !== "undefined") ? gameState : ((typeof gState !== "undefined") ? gState : null);
  if (st && typeof st.timeLeft === "number") {
    if (st.timeLeft > _capTime) st.timeLeft = _capTime;
    else _capTime = st.timeLeft;
  }
}, 20);

// 3. 在席＆プレイ中状況同期 ＋ 管理者専用プレイヤー一覧（60分以上は〇時間前/〇日前）
function formatOfflineTime(diffMs) {
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return mins + "分前";
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours + "時間前";
  return Math.floor(hours / 24) + "日前";
}

function getLivePlayState() {
  const gs = document.getElementById("game-screen");
  if (gs && gs.style.display !== "none") {
    const sc = document.getElementById("hud-score") ? document.getElementById("hud-score").textContent : "0";
    return "🟢 プレイ中（回転寿司 / " + sc + "円）";
  }
  const mb = document.getElementById("modal-box");
  const mt = document.getElementById("modal-title");
  if (mb && mb.style.display !== "none" && mt) {
    const t = mt.textContent || "";
    if (t.includes("アビス") || t.includes("ダンジョン")) return "🟢 プレイ中（ダンジョンRPG）";
    if (t.includes("実力テスト")) return "🟢 プレイ中（実力テスト中）";
    if (t.includes("ダービー")) return "🟢 プレイ中（寿司ダービー）";
  }
  return "🟡 オンライン（ロビー待機中）";
}

setInterval(() => {
  if (typeof saveData === "undefined" || !saveData.uid) return;
  const st = getLivePlayState();
  pushCloud(db => {
    db.users = db.users || {};
    const cur = db.users[saveData.uid] || {};
    db.users[saveData.uid] = Object.assign({}, cur, {
      uid: saveData.uid, name: saveData.name, money: saveData.money,
      rebirth: saveData.rebirth, shopLv: saveData.shopLv,
      liveStatus: st, lastActiveAt: Date.now(), updatedAt: Date.now()
    });
  });
}, 4000);
// ===== clean_master.js (Part 2/3) =====

window.renderUserManagePanel = async function() {
  const localHash = localStorage.getItem("sushida3_local_admin_hash");
  const cloudHash = (typeof cloudCache !== "undefined" && cloudCache.adminHash) ? cloudCache.adminHash : null;
  const myRole = (typeof saveData !== "undefined" && saveData.role) ? saveData.role : "none";
  const cloudUser = (typeof cloudCache !== "undefined" && cloudCache.users && typeof saveData !== "undefined") ? cloudCache.users[saveData.uid] : null;
  const cloudRole = cloudUser ? cloudUser.role : "none";

  const isTrueAdmin =
    (localHash && (!cloudHash || localHash === cloudHash)) ||
    myRole === "admin" || myRole === "sub" || myRole === "mini" ||
    cloudRole === "admin" || cloudRole === "sub" || cloudRole === "mini" ||
    (typeof isAdminMode !== "undefined" && isAdminMode);

  if (!isTrueAdmin) {
    if (typeof SFX !== "undefined") SFX.miss();
    alert("⛔ 管理者権限がありません");
    return;
  }

  openModal("👤 プレイヤー一覧（同期中...）", "<p>読み込み中...</p>");
  await pullCloud();
  const now = Date.now();
  const rows = Object.values(cloudCache.users || {}).map(u => {
    const isMe = (typeof saveData !== "undefined" && u.uid === saveData.uid);
    const diff = isMe ? 0 : (now - (u.lastActiveAt || u.updatedAt || 0));
    const isOnline = diff < 30000;
    const statusText = isMe ? getLivePlayState() : (u.liveStatus || "🟡 オンライン（ロビー待機中）");
    const badge = isOnline
      ? ("<span style='background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:99px;'>" + statusText + "</span>")
      : ("<span style='background:#f1f5f9;color:#64748b;padding:2px 8px;border-radius:99px;'>⚫ オフライン（" + formatOfflineTime(diff) + "）</span>");
    return "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div>" +
      "<div style='font-size:0.8rem;font-weight:bold;margin-bottom:4px;'>" + badge + "</div>" +
      "<strong>" + u.name + "</strong><div style='font-size:0.8rem;'>所持: " + Number(u.money || 0).toLocaleString() + "円 / 転生: ★" + (u.rebirth || 0) + "</div></div>" +
      "<button class='w-btn w-blue' style='padding:6px 12px;' onclick='openUserControlPad(\"" + u.uid + "\")'>⚙️ 操作</button></div>";
  }).join("");
  openModal("👤 プレイヤー一覧（管理者専用リアルタイム監視）", rows || "<p>ユーザーなし</p>");
};

// 4. 放置バイト弱体化（インフレ防止）
const NERFED_STAFF = [
  { id: "st_1", name: "見習いスタッフ", icon: "🧑‍🍳", cost: 12000, inc: 8 },
  { id: "st_2", name: "高速皿洗い",     icon: "🧼", cost: 60000, inc: 40 },
  { id: "st_3", name: "熟練板前職人",   icon: "🔪", cost: 250000, inc: 180 },
  { id: "st_4", name: "バイク配達隊長", icon: "🛵", cost: 1000000, inc: 750 },
  { id: "st_5", name: "寿司握りロボ",   icon: "🤖", cost: 4000000, inc: 3000 },
  { id: "st_6", name: "銀河AI支配人",   icon: "👑", cost: 15000000, inc: 12000 }
];
window.getTotalIdleIncomePerSec = function() {
  saveData.staffLvs = saveData.staffLvs || {};
  return NERFED_STAFF.reduce((a, s) => a + s.inc * (saveData.staffLvs[s.id] || 0), 0);
};
window.renderIdleBaitOffice = function() {
  saveData.staffLvs = saveData.staffLvs || {};
  const rows = NERFED_STAFF.map(s => {
    const lv = saveData.staffLvs[s.id] || 0;
    const c = Math.floor(s.cost * Math.pow(1.35, lv));
    return "<div class='list-card'><div>" + s.icon + " <strong>" + s.name + "</strong> (Lv." + lv + ")<div style='font-size:0.8rem;color:#15803d;'>+" + (s.inc * lv).toLocaleString() + "円/秒</div></div>" +
      "<button class='w-btn w-green' " + (saveData.money < c ? "disabled" : "") + " onclick='buyStaffClean(\"" + s.id + "\"," + c + ")'>強化 (" + c.toLocaleString() + "円)</button></div>";
  }).join("");
  openModal("💼 放置アルバイト（毎秒 +" + window.getTotalIdleIncomePerSec().toLocaleString() + "円）", rows);
};
window.buyStaffClean = function(id, c) {
  if (saveData.money < c) return;
  saveData.money -= c; saveData.staffLvs[id] = (saveData.staffLvs[id] || 0) + 1;
  SFX.win(); persist(true); window.renderIdleBaitOffice();
};
// ===== clean_master.js (Part 3/3) =====

// 5. 勉強機能：「📝 全国実力テスト（10問・採点＆偏差値）」
const EXAM_POOL = [
  { subj: "🇬🇧英語", q: "「図書館」を英語で (l______)", ans: "library", eng: true },
  { subj: "🇬🇧英語", q: "「環境」を英語で (e__________)", ans: "environment", eng: true },
  { subj: "🇬🇧英語", q: "「経験」を英語で (e_________)", ans: "experience", eng: true },
  { subj: "🇬🇧英語", q: "「科学」を英語で (s______)", ans: "science", eng: true },
  { subj: "🏯社会", q: "1603年に江戸幕府を開いた人物は？", ans: "とくがわいえやす", eng: false },
  { subj: "🏯社会", q: "日本で一番面積が大きい都道府県は？", ans: "ほっかいどう", eng: false },
  { subj: "🧪理科", q: "植物が光を受けてデンプンを作る働きは？", ans: "こうごうせい", eng: false },
  { subj: "🧪理科", q: "水が100℃で沸騰して気体になったものは？", ans: "すいじょうき", eng: false },
  { subj: "📖国語", q: "「一期一会」の読み方は？", ans: "いちごいちえ", eng: false },
  { subj: "📖国語", q: "「温故知新」の読み方は？", ans: "おんこちしん", eng: false }
];

window.openSchoolExamHub = function() {
  const qs = EXAM_POOL.slice().sort(() => Math.random() - 0.5);
  let idx = 0, score = 0, time = 60.0, pos = 0, eng = null;
  const setup = () => { pos = 0; eng = qs[idx].eng ? null : createTypingEngine(qs[idx].ans); };
  setup();
  const draw = () => {
    const mb = document.getElementById("modal-box");
    if (mb && mb.style.display === "none") { clearInterval(activeInterval); return; }
    const cur = qs[idx];
    const d = cur.eng ? { done: cur.ans.slice(0, pos), left: cur.ans.slice(pos) } : eng.getDisplay();
    document.getElementById("modal-title").textContent = "📝 全国実力テスト（第" + (idx + 1) + "/10問 | 残り" + time.toFixed(1) + "秒）";
    document.getElementById("modal-body").innerHTML =
      "<div style='background:#0f172a;color:#fff;padding:14px;border-radius:10px;text-align:center;'>" +
      "<div style='color:#7dd3fc;font-size:0.85rem;'>" + cur.subj + " | 得点: " + score + "点</div>" +
      "<div style='font-size:1.2rem;font-weight:bold;color:#fef08a;margin:8px 0;'>" + cur.q + "</div>" +
      "<div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>";
    mb.style.display = "flex";
  };
  const finish = () => {
    clearInterval(activeInterval); activeInterval = null; window._rpgKeyFn = null;
    const dev = Math.floor(35 + (score / 100) * 45);
    const prize = score * 1000; saveData.money += prize; SFX.win(); persist(true);
    openModal("🎓 実力テスト結果発表", "<div style='text-align:center;'><h2>" + score + " 点 / 100点（偏差値 " + dev + "）</h2><p>報酬: +" + prize.toLocaleString() + "円 獲得！</p></div>");
  };
  clearInterval(activeInterval);
  window._rpgKeyFn = (k) => {
    const cur = qs[idx];
    if (cur.eng) {
      if (k.toLowerCase() === cur.ans[pos]) { SFX.type(); pos++; if (pos >= cur.ans.length) { SFX.eat(); score += 10; idx++; if (idx >= 10) return finish(); setup(); } draw(); }
      else SFX.miss();
    } else {
      const r = eng.input(k);
      if (r === "ok" || r === "done") { SFX.type(); if (r === "done") { SFX.eat(); score += 10; idx++; if (idx >= 10) return finish(); setup(); } draw(); }
      else SFX.miss();
    }
  };
  draw();
  activeInterval = setInterval(() => { time -= 0.1; if (time <= 0) finish(); else draw(); }, 100);
};

// 6. 超高額資金消費エンドコンテンツ：「🌌 宇宙創世・銀河寿司帝国（最大1京円消費）」
const COSMIC_PROJECTS = [
  { lv: 1,  name: "🛰️ 無重力回転寿司ステーション",     cost: 10000000000,       bonus: 100 },
  { lv: 2,  name: "🌕 月面・静かの海 寿司リゾート",     cost: 100000000000,      bonus: 300 },
  { lv: 3,  name: "🔴 火星テラフォーミング寿司農園",   cost: 1000000000000,     bonus: 800 },
  { lv: 4,  name: "🪐 土星の輪っか超巨大回転レーン",   cost: 10000000000000,    bonus: 2000 },
  { lv: 5,  name: "☀️ 太陽エネルギー無限炙り炉",       cost: 100000000000000,   bonus: 5000 },
  { lv: 6,  name: "🌌 天の川銀河・全星系フランチャイズ",cost: 500000000000000,   bonus: 15000 },
  { lv: 7,  name: "🕳️ ブラックホール無限シャリ圧縮機", cost: 2000000000000000,  bonus: 40000 },
  { lv: 8,  name: "⏳ 次元超越・タイムトラベル本店",   cost: 5000000000000000,  bonus: 100000 },
  { lv: 9,  name: "✨ 全平行世界マルチバース寿司連合", cost: 8000000000000000,  bonus: 250000 },
  { lv: 10, name: "👑 ビッグバン・創世寿司ユニバース", cost: 10000000000000000, bonus: 1000000 }
];

function formatJpBigMoney(num) {
  if (num >= 10000000000000000) return (num / 10000000000000000) + "京円";
  if (num >= 1000000000000) return (num / 1000000000000) + "兆円";
  if (num >= 100000000) return (num / 100000000) + "億円";
  return Number(num).toLocaleString() + "円";
}

window.openCosmicEmpireModal = function() {
  const curLv = saveData.cosmicLv || 0;
  let totalSpent = 0, totalBonus = 0;
  COSMIC_PROJECTS.forEach(p => { if (curLv >= p.lv) { totalSpent += p.cost; totalBonus += p.bonus; } });
  const rows = COSMIC_PROJECTS.map(p => {
    const built = curLv >= p.lv, isNext = curLv + 1 === p.lv, canBuy = isNext && saveData.money >= p.cost;
    return "<div class='list-card' style='background:" + (built ? "#faf5ff" : "#fff") + ";flex-wrap:wrap;gap:6px;'>" +
      "<div><strong>Lv." + p.lv + " " + p.name + "</strong>" +
      "<div style='font-size:0.8rem;color:#7e22ce;font-weight:bold;'>建設費: " + formatJpBigMoney(p.cost) + " / 単価 +" + p.bonus.toLocaleString() + "% UP</div></div>" +
      "<button class='w-btn " + (built ? "w-gray" : (canBuy ? "w-gold" : "w-blue")) + "' " + (!canBuy ? "disabled" : "") +
      " onclick='buildCosmicProject(" + p.lv + "," + p.cost + "," + p.bonus + ")'>" +
      (built ? "✅ 建設済" : (isNext ? ("🚀 建設する (" + formatJpBigMoney(p.cost) + ")") : "🔒 前段階が必要")) + "</button></div>";
  }).join("");
  openModal("🌌 宇宙創世・銀河寿司帝国（投資総額: " + formatJpBigMoney(totalSpent) + "）",
    "<div style='background:linear-gradient(135deg,#1e1b4b,#4c1d95);color:#fff;padding:12px;border-radius:10px;margin-bottom:10px;text-align:center;'>" +
    "<div style='font-weight:900;color:#fef08a;'>現在の銀河帝国単価ボーナス：＋" + totalBonus.toLocaleString() + "% UP！</div></div>" +
    "<div style='max-height:330px;overflow-y:auto;'>" + rows + "</div>"
  );
};

window.buildCosmicProject = function(lv, cost, bonus) {
  if ((saveData.cosmicLv || 0) + 1 !== lv || saveData.money < cost) return;
  saveData.money -= cost; saveData.cosmicLv = lv;
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  saveData.skills.goldUp = (saveData.skills.goldUp || 0) + (bonus / 10);
  if (lv === 10) {
    saveData.titles = saveData.titles || ["駆け出し板前"];
    if (!saveData.titles.includes("🌌 1京円投資・宇宙創世神")) saveData.titles.push("🌌 1京円投資・宇宙創世神");
    alert("🎉 祝・1京円投資達成！特別称号『🌌 1京円投資・宇宙創世神』を獲得しました！");
  }
  if (typeof SFX !== "undefined") SFX.win();
  persist(true); window.openCosmicEmpireModal();
};

// 7. 左下バーに「📝 全国実力テスト」「🌌 銀河帝国(1京円)」を設置
setInterval(() => {
  const lc = document.querySelector(".corner-left");
  if (lc && !document.getElementById("btn-school-exam")) {
    const b1 = document.createElement("button");
    b1.id = "btn-school-exam"; b1.className = "corner-btn cb-cyan";
    b1.textContent = "📝 全国実力テスト"; b1.onclick = window.openSchoolExamHub;
    lc.appendChild(b1);
  }
  if (lc && !document.getElementById("btn-cosmic-empire")) {
    const b2 = document.createElement("button");
    b2.id = "btn-cosmic-empire"; b2.className = "corner-btn cb-purple";
    b2.style.background = "linear-gradient(135deg,#581c87,#312e81)";
    b2.style.color = "#fef08a";
    b2.textContent = "🌌 銀河帝国(1京円)";
    b2.onclick = window.openCosmicEmpireModal;
    lc.appendChild(b2);
  }
}, 1000);
