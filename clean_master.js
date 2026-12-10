// ===== clean_master.js (Part 1/2) =====

// 1. 不要ボタン・放置バイト・制限時間追加の完全消去
setInterval(() => {
  ["btn-arcade-hub", "btn-tower", "btn-sudden", "btn-fishing", "btn-endless-hub", "btn-toyosu-hub"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll("button").forEach(b => {
    const t = b.textContent || "";
    if (t.includes("遊技場") || t.includes("寿司タワー") || t.includes("サドンデス") || t.includes("四天王ボス") || t.includes("制限時間") || t.includes("時間延長") || t.includes("バイト") || t.includes("アルバイト")) {
      b.remove();
    }
  });
  document.querySelectorAll(".list-card").forEach(card => {
    const t = card.textContent || "";
    if (t.includes("制限時間") || t.includes("時間延長") || t.includes("バイト")) card.remove();
  });
  if (typeof saveData !== "undefined") {
    if (saveData.skills) saveData.skills.timeUp = 0;
    saveData.staffLvs = {};
  }
}, 200);

window.getTotalIdleIncomePerSec = function() { return 0; };
window.renderIdleBaitOffice = function() { alert("⛔ アルバイト機能は廃止されました"); };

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

// 3. ダンジョン・アビスでもらえる金額を全体的に大幅減額（獲得増加分の90%をカット＝元の1/10に制限）
let _prevMoneySnap = null;
setInterval(() => {
  if (typeof saveData === "undefined" || typeof saveData.money !== "number") return;
  if (_prevMoneySnap === null) { _prevMoneySnap = saveData.money; return; }
  const mb = document.getElementById("modal-box");
  const mt = document.getElementById("modal-title");
  const inDungeon = mb && mb.style.display !== "none" && mt && ((mt.textContent || "").includes("ダンジョン") || (mt.textContent || "").includes("アビス"));
  if (inDungeon && saveData.money > _prevMoneySnap) {
    const gained = saveData.money - _prevMoneySnap;
    saveData.money = _prevMoneySnap + Math.max(100, Math.floor(gained * 0.1));
  }
  _prevMoneySnap = saveData.money;
}, 50);

// 4. 在席＆プレイ中状況同期 ＋ 管理者専用プレイヤー一覧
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
// ===== clean_master.js (Part 2/2) =====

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

// 6. 無限にお金を減らせるやりこみ：「⛩️ 黄金の寿司神殿・無限お賽銭（上限なし）」
function formatJpInfiniteMoney(num) {
  if (num >= 1e20) return (num / 1e20).toFixed(2) + "垓円";
  if (num >= 1e16) return (num / 1e16).toFixed(2) + "京円";
  if (num >= 1e12) return (num / 1e12).toFixed(2) + "兆円";
  if (num >= 1e8)  return (num / 1e8).toFixed(2) + "億円";
  return Math.floor(num).toLocaleString() + "円";
}

function getShrineRankName(donated) {
  if (donated >= 1e20) return "🌌 垓円超越・寿司宇宙創造神";
  if (donated >= 1e16) return "👑 京円奉納・黄金神殿の最高神";
  if (donated >= 1e12) return "💎 兆円大富豪・伝説の大神主";
  if (donated >= 1e8)  return "🏯 億円寄進・江戸前筆頭宮司";
  if (donated >= 1e6)  return "⛩️ 百万長者・特待奉納者";
  return "🙏 駆け出し参拝者";
}

window.openInfiniteShrineModal = function() {
  const donated = Number(saveData.shrineDonated || 0);
  const shrineLv = Math.floor(Math.log10(Math.max(10, donated)) * 10);
  const bonusPct = shrineLv * 25;
  const curMoney = Math.floor(Number(saveData.money || 0));

  openModal("⛩️ 黄金の寿司神殿・無限お賽銭（上限なし）",
    "<div style='background:linear-gradient(135deg,#78350f,#b45309);color:#fff;padding:14px;border-radius:12px;text-align:center;border:3px solid #facc15;margin-bottom:12px;'>" +
    "<div style='font-size:0.85rem;color:#fde68a;'>現在の神殿ランク</div>" +
    "<div style='font-size:1.25rem;font-weight:900;color:#fff;margin:4px 0;'>" + getShrineRankName(donated) + "（神殿Lv." + shrineLv + "）</div>" +
    "<div style='font-size:0.95rem;color:#fef08a;font-weight:bold;'>累計奉納総額: " + formatJpInfiniteMoney(donated) + "</div>" +
    "<div style='font-size:0.85rem;color:#86efac;margin-top:4px;'>永続単価ボーナス: ＋" + bonusPct.toLocaleString() + "% UP！</div></div>" +
    "<div style='text-align:center;font-weight:bold;margin-bottom:8px;'>現在の所持金: <span style='color:#dc2626;'>" + formatJpInfiniteMoney(curMoney) + "</span></div>" +
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px;'>" +
    "<button class='w-btn w-gold' style='padding:10px;' " + (curMoney < 100 ? "disabled" : "") + " onclick='donateInfiniteShrine(0.1)'>💰 所持金の 10% を奉納</button>" +
    "<button class='w-btn w-gold' style='padding:10px;' " + (curMoney < 100 ? "disabled" : "") + " onclick='donateInfiniteShrine(0.5)'>💎 所持金の 50% を奉納</button>" +
    "<button class='w-btn w-red' style='padding:10px;' " + (curMoney < 100 ? "disabled" : "") + " onclick='donateInfiniteShrine(0.9)'>🔥 所持金の 90% を奉納</button>" +
    "<button class='w-btn w-red' style='padding:10px;' " + (curMoney < 100 ? "disabled" : "") + " onclick='donateInfiniteShrine(1.0)'>⚡ 全財産（100%）を奉納</button>" +
    "</div>" +
    "<div style='text-align:center;margin-top:10px;'>" +
    "<button class='w-btn w-blue' style='width:100%;padding:9px;' onclick='donateCustomShrine()'>✍️ 好きな金額を入力して無限奉納する</button></div>"
  );
};

window.donateInfiniteShrine = function(ratio) {
  const cur = Math.floor(Number(saveData.money || 0));
  if (cur < 100) return;
  const amount = ratio >= 1.0 ? cur : Math.max(1, Math.floor(cur * ratio));
  saveData.money -= amount;
  saveData.shrineDonated = Number(saveData.shrineDonated || 0) + amount;
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  saveData.skills.goldUp = Math.floor(Math.log10(Math.max(10, saveData.shrineDonated)) * 25);
  if (typeof SFX !== "undefined") SFX.win();
  if (typeof spawnParticles !== "undefined") spawnParticles(["#facc15", "#ef4444", "#ffffff"], 60);
  persist(true);
  window.openInfiniteShrineModal();
};

window.donateCustomShrine = function() {
  const v = prompt("奉納する金額を数字で入力してください（上限なし）:", String(Math.floor(saveData.money || 0)));
  if (!v) return;
  const amount = Math.floor(Number(v));
  if (isNaN(amount) || amount <= 0 || amount > saveData.money) {
    alert("正しい金額を入力してください（所持金以内）");
    return;
  }
  saveData.money -= amount;
  saveData.shrineDonated = Number(saveData.shrineDonated || 0) + amount;
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  saveData.skills.goldUp = Math.floor(Math.log10(Math.max(10, saveData.shrineDonated)) * 25);
  if (typeof SFX !== "undefined") SFX.win();
  persist(true);
  window.openInfiniteShrineModal();
};

// 7. 左下バーに「📝 全国実力テスト」「⛩️ 無限お賽銭」を設置
setInterval(() => {
  const lc = document.querySelector(".corner-left");
  if (lc && !document.getElementById("btn-school-exam")) {
    const b1 = document.createElement("button");
    b1.id = "btn-school-exam"; b1.className = "corner-btn cb-cyan";
    b1.textContent = "📝 全国実力テスト"; b1.onclick = window.openSchoolExamHub;
    lc.appendChild(b1);
  }
  if (lc && !document.getElementById("btn-infinite-shrine")) {
    const b2 = document.createElement("button");
    b2.id = "btn-infinite-shrine"; b2.className = "corner-btn cb-gold";
    b2.style.background = "linear-gradient(135deg,#b45309,#78350f)";
    b2.style.color = "#fef08a";
    b2.textContent = "⛩️ 無限お賽銭(やりこみ)";
    b2.onclick = window.openInfiniteShrineModal;
    lc.appendChild(b2);
  }
}, 1000);
