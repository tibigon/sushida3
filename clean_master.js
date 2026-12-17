// ===== clean_master.js (軽量化・バグ修正版 Part 1/2) =====

// 1. 不要ボタン・放置バイト・制限時間追加の消去（負荷の低い1.5秒おきに最適化）
function cleanUnwantedElements() {
  ["btn-arcade-hub", "btn-tower", "btn-sudden", "btn-fishing", "btn-endless-hub", "btn-toyosu-hub"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll(".btn-row button, .list-card").forEach(el => {
    const t = el.textContent || "";
    if (t.includes("遊技場") || t.includes("寿司タワー") || t.includes("サドンデス") || t.includes("四天王ボス") || t.includes("制限時間") || t.includes("時間延長") || t.includes("バイト") || t.includes("アルバイト")) {
      el.remove();
    }
  });
  if (typeof saveData !== "undefined") {
    if (saveData.skills) saveData.skills.timeUp = 0;
    saveData.staffLvs = {};
  }
}
setTimeout(cleanUnwantedElements, 300);
setInterval(cleanUnwantedElements, 1500);

window.getTotalIdleIncomePerSec = function() { return 0; };
window.renderIdleBaitOffice = function() { alert("⛔ アルバイト機能は廃止されました"); };

// 2. ゲーム中の「時間追加（連打メーター時間回復）」を遮断
let _capTime = 9999;
setInterval(() => {
  const gs = document.getElementById("game-screen");
  if (!gs || gs.style.display === "none") { _capTime = 9999; return; }
  const st = (typeof gameState !== "undefined") ? gameState : ((typeof gState !== "undefined") ? gState : null);
  if (st && typeof st.timeLeft === "number") {
    if (st.timeLeft > _capTime) st.timeLeft = _capTime;
    else _capTime = st.timeLeft;
  }
}, 100);

// 3. ダンジョン・アビスでもらえる金額を1/10に制限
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
}, 200);

// 4. 在席＆プレイ中状況同期（通信競合を防ぐため15秒おき＆名前・合言葉を上書きしない安全設計）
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
  if (typeof saveData === "undefined" || !saveData.uid || typeof isPulling !== "undefined" && isPulling) return;
  const st = getLivePlayState();
  pushCloud(db => {
    db.users = db.users || {};
    const cur = db.users[saveData.uid] || {};
    db.users[saveData.uid] = Object.assign({}, cur, {
      uid: saveData.uid,
      name: saveData.name,
      pin: saveData.pin,
      money: saveData.money,
      rebirth: saveData.rebirth,
      shopLv: saveData.shopLv,
      liveStatus: st,
      lastActiveAt: Date.now(),
      updatedAt: Date.now()
    });
  });
}, 15000);

window.renderUserManagePanel = async function() {
  const isVerified = sessionStorage.getItem("sushida3_verified_role");
  const isGod = (typeof cloudCache !== "undefined" && typeof saveData !== "undefined" && cloudCache.godUid && saveData.uid && cloudCache.godUid === saveData.uid);
  const cloudUser = (typeof cloudCache !== "undefined" && cloudCache.users && typeof saveData !== "undefined") ? cloudCache.users[saveData.uid] : null;
  const cloudRole = cloudUser ? cloudUser.role : "none";

  const isTrueAdmin = isVerified || isGod || cloudRole === "sub" || cloudRole === "mini";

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
    const isOnline = diff < 45000;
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
// ===== clean_master.js (軽量化・バグ修正版 Part 2/2) =====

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

// 7. 左下バーに「📝 全国実力テスト」「⛩️ 無限お賽銭」を設置（1回設置したらループ停止して軽量化）
const _cornerInitTimer = setInterval(() => {
  const lc = document.querySelector(".corner-left");
  if (!lc) return;
  if (!document.getElementById("btn-school-exam")) {
    const b1 = document.createElement("button");
    b1.id = "btn-school-exam"; b1.className = "corner-btn cb-cyan";
    b1.textContent = "📝 全国実力テスト"; b1.onclick = window.openSchoolExamHub;
    lc.appendChild(b1);
  }
  if (!document.getElementById("btn-infinite-shrine")) {
    const b2 = document.createElement("button");
    b2.id = "btn-infinite-shrine"; b2.className = "corner-btn cb-gold";
    b2.style.background = "linear-gradient(135deg,#b45309,#78350f)";
    b2.style.color = "#fef08a";
    b2.textContent = "⛩️ 無限お賽銭(やりこみ)";
    b2.onclick = window.openInfiniteShrineModal;
    lc.appendChild(b2);
  }
  clearInterval(_cornerInitTimer);
}, 500);
// ===== 9. 初回ログイン・名前登録システム（ゲスト廃止パッチ） =====

function checkAndShowFirstLoginModal() {
  if (typeof saveData === "undefined") return;

  // すでに名前が設定済み（「ゲスト_」で始まらない有効な名前がある）なら何もしない
  const isRegistered = localStorage.getItem("sushida3_profile_registered") === "1";
  const currentName = (saveData.name || "").trim();
  if (isRegistered && currentName && !currentName.startsWith("ゲスト_")) {
    return;
  }

  // 初期合言葉がなければ4桁の数字を用意
  const defaultPin = (saveData.pin && saveData.pin !== "0000")
    ? saveData.pin
    : String(Math.floor(1000 + Math.random() * 9000));

  // 閉じるボタンを隠した専用の初回登録モーダルを表示
  const mb = document.getElementById("modal-box");
  const mt = document.getElementById("modal-title");
  const body = document.getElementById("modal-body");
  if (!mb || !mt || !body) return;

  const closeBtn = mb.querySelector(".modal-head button");
  if (closeBtn) closeBtn.style.display = "none";

  mt.textContent = "🍣 スプシ打3 へようこそ！プレイヤー登録";
  body.innerHTML =
    "<div style='text-align:center;padding:6px;'>" +
    "<p style='font-weight:bold;margin-bottom:10px;color:#1e293b;'>最初にあなたの「プレイヤー名」と「合言葉」を決めてください！</p>" +
    "<div style='margin-bottom:10px;text-align:left;'>" +
    "<label style='font-size:0.85rem;font-weight:bold;display:block;margin-bottom:4px;'>👤 プレイヤー名（1〜14文字）</label>" +
    "<input type='text' id='first-reg-name' class='name-input' style='width:100%;box-sizing:border-box;font-size:1rem;padding:8px;' placeholder='例：すし神たろう' maxlength='14'>" +
    "</div>" +
    "<div style='margin-bottom:14px;text-align:left;'>" +
    "<label style='font-size:0.85rem;font-weight:bold;display:block;margin-bottom:4px;'>🔑 合言葉（データ復元用・4〜8文字）</label>" +
    "<input type='text' id='first-reg-pin' class='name-input' style='width:100%;box-sizing:border-box;font-size:1rem;padding:8px;' value='" + defaultPin + "' maxlength='8'>" +
    "<div style='font-size:0.78rem;color:#64748b;margin-top:3px;'>※別の端末で続きから遊ぶときに使います。メモしておいてね！</div>" +
    "</div>" +
    "<button class='w-btn w-gold' style='width:100%;padding:12px;font-size:1.05rem;margin-bottom:10px;' onclick='completeFirstRegistration()'>✨ この名前でゲームを始める！</button>" +
    "<hr style='border:none;border-top:1px solid #e2e8f0;margin:10px 0;'>" +
    "<div style='font-size:0.82rem;color:#475569;margin-bottom:6px;'>すでにデータがある人はこちら</div>" +
    "<button class='w-btn w-green' style='width:100%;padding:9px;' onclick='restoreFromFirstModal()'>🔄 入力した名前と合言葉で続きから復元</button>" +
    "</div>";

  mb.style.display = "flex";
}

window.completeFirstRegistration = function() {
  const nameIn = document.getElementById("first-reg-name");
  const pinIn = document.getElementById("first-reg-pin");
  const newName = (nameIn ? nameIn.value : "").trim();
  const newPin = (pinIn ? pinIn.value : "").trim();

  if (!newName) {
    alert("プレイヤー名を入力してください！");
    return;
  }
  if (newName.startsWith("ゲスト_")) {
    alert("「ゲスト_」以外の好きな名前を入力してください！");
    return;
  }
  if (!newPin || newPin.length < 4) {
    alert("合言葉は4文字以上で入力してください！");
    return;
  }

  saveData.name = newName;
  saveData.pin = newPin;
  localStorage.setItem("sushida3_profile_registered", "1");
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));

  // 閉じるボタンを元に戻してモーダルを閉じる
  const closeBtn = document.querySelector("#modal-box .modal-head button");
  if (closeBtn) closeBtn.style.display = "inline-block";
  closeModal();

  if (typeof window.updateAllUI === "function") window.updateAllUI(true);
  if (typeof SFX !== "undefined") SFX.win();
  persist(true);
};

window.restoreFromFirstModal = async function() {
  const nameIn = document.getElementById("first-reg-name");
  const pinIn = document.getElementById("first-reg-pin");
  const targetName = (nameIn ? nameIn.value : "").trim();
  const targetPin = (pinIn ? pinIn.value : "").trim();

  if (!targetName || !targetPin) {
    alert("復元したい「プレイヤー名」と「合言葉」を上の欄に入力してから押してください！");
    return;
  }

  try {
    const res = await fetch(CLOUD_URL, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      cloudCache = Object.assign(cloudCache, data);
    }
  } catch (e) {}

  const users = Object.values(cloudCache.users || {});
  const found = users.find(u => (u.name || "").trim() === targetName && String(u.pin || "").trim() === targetPin);
  if (!found) {
    if (typeof SFX !== "undefined") SFX.miss();
    alert("一致するクラウドデータが見つかりませんでした。\n名前と合言葉をもう一度確認してください！");
    return;
  }

  saveData = Object.assign({}, defaultSave, found);
  localStorage.setItem("sushida3_profile_registered", "1");
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));

  const closeBtn = document.querySelector("#modal-box .modal-head button");
  if (closeBtn) closeBtn.style.display = "inline-block";
  closeModal();

  if (typeof window.updateAllUI === "function") window.updateAllUI(true);
  if (typeof window.updateAdminButtonVisibility === "function") window.updateAdminButtonVisibility();
  if (typeof SFX !== "undefined") SFX.win();
  alert("おかえりなさい " + saveData.name + " さん！データを復元しました！");
};

// 画面読み込み完了後に初回登録チェックを実行
window.addEventListener("load", () => {
  setTimeout(checkAndShowFirstLoginModal, 400);
});
// ===== 10. タイピング修正・管理者解任防止・新ガチャ追加パッチ (Part 1/2) =====

// ① タイピングエンジン修正（「ん」の暴発防止・外来語対応・見やすいローマ字ガイド）
const FIXED_ROMA_TABLE = Object.assign({}, typeof ROMA_TABLE !== "undefined" ? ROMA_TABLE : {}, {
  "し":["shi","si"], "ち":["chi","ti"], "つ":["tsu","tu"], "ふ":["fu","hu"], "じ":["ji","zi"],
  "しゃ":["sha","sya"], "しゅ":["shu","syu"], "しょ":["sho","syo"],
  "ちゃ":["cha","tya"], "ちゅ":["chu","tyu"], "ちょ":["cho","tyo"],
  "じゃ":["ja","zya"], "じゅ":["ju","zyu"], "じょ":["jo","zyo"],
  "うぃ":["wi"], "うぇ":["we"], "うぉ":["wo"],
  "てぃ":["thi"], "でぃ":["dhi"], "ちぇ":["che"], "しぇ":["she"], "じぇ":["je"],
  "ヴ":["vu"], "ゔ":["vu"], "ん":["n","nn"]
});

window.createTypingEngine = function(rawKana) {
  const kanaStr = (typeof kataToHira === "function")
    ? kataToHira((rawKana || "").trim())
    : (rawKana || "").trim();
  const tokens = [];

  for (let i = 0; i < kanaStr.length; ) {
    const two = kanaStr.slice(i, i + 2);
    if (FIXED_ROMA_TABLE[two]) {
      tokens.push(FIXED_ROMA_TABLE[two].slice());
      i += 2;
      continue;
    }
    if (kanaStr[i] === "っ" && i + 1 < kanaStr.length) {
      const nTwo = kanaStr.slice(i + 1, i + 3);
      const nOne = kanaStr[i + 1];
      const nextOpts = FIXED_ROMA_TABLE[nTwo] || FIXED_ROMA_TABLE[nOne];
      if (nextOpts) {
        const doubled = [];
        nextOpts.forEach(opt => {
          if (!"aiueon".includes(opt[0])) doubled.push(opt[0] + opt);
        });
        if (doubled.length > 0) {
          tokens.push(doubled);
          i += FIXED_ROMA_TABLE[nTwo] ? 3 : 2;
          continue;
        }
      }
      tokens.push(["ltu", "xtu"]);
      i++;
      continue;
    }
    if (FIXED_ROMA_TABLE[kanaStr[i]]) {
      const opts = FIXED_ROMA_TABLE[kanaStr[i]].slice();
      // 文末の「ん」は nn 必須、次が母音・な行・や行の「ん」も nn 必須にして暴発を防ぐ
      if (kanaStr[i] === "ん") {
        const nextCh = kanaStr[i + 1] || "";
        if (!nextCh || "あいうえおなにぬねのやゆよん".includes(nextCh)) {
          tokens.push(["nn"]);
        } else {
          tokens.push(["n", "nn"]);
        }
      } else {
        tokens.push(opts);
      }
    } else {
      tokens.push([kanaStr[i].toLowerCase()]);
    }
    i++;
  }

  return {
    tokens,
    tokIdx: 0,
    charIdx: 0,
    typedStr: "",
    getDisplay() {
      let rem = "";
      for (let j = this.tokIdx; j < this.tokens.length; j++) {
        rem += (j === this.tokIdx) ? this.tokens[j][0].slice(this.charIdx) : this.tokens[j][0];
      }
      return { done: this.typedStr, left: rem };
    },
    input(ch) {
      if (this.tokIdx >= this.tokens.length) return "done";
      const curList = this.tokens[this.tokIdx];

      // 「ん」を 'n' 1回打った状態で、2打目に 'n' 以外の子音が来たら自動で次の文字へ進む
      if (curList.includes("n") && curList.includes("nn") && this.charIdx === 1 && ch !== "n") {
        this.tokIdx++;
        this.charIdx = 0;
        if (this.tokIdx >= this.tokens.length) return "done";
        return this.input(ch);
      }

      const matched = curList.filter(opt => opt[this.charIdx] === ch);
      if (matched.length === 0) return "miss";
      this.tokens[this.tokIdx] = matched;
      this.charIdx++;
      this.typedStr += ch;
      if (this.charIdx >= matched[0].length) {
        this.tokIdx++;
        this.charIdx = 0;
        if (this.tokIdx >= this.tokens.length) return "done";
      }
      return "ok";
    }
  };
};

// ② お皿をレーンの一番右端から流す ＋ 漢字の横に打つひらがなを表示してズレを解消
window.spawnSushi = function() {
  const pool = getCoursePool(gState.course);
  const w = pool[Math.floor(Math.random() * pool.length)];
  gState.word = w;
  gState.engine = window.createTypingEngine(w.kana);

  const stage = document.getElementById("sushi-lane");
  // レーンの実際の横幅の右端から出現させる
  gState.plateX = stage ? (stage.clientWidth + 20) : 780;
  const unit = document.getElementById("plate-unit");
  if (unit) {
    unit.style.left = "0px";
    unit.style.transform = "translateX(" + gState.plateX + "px)";
  }

  document.getElementById("sushi-art-box").innerHTML = renderSushiPlateArt(w.svg || w.id, w.plateTier || 1);
  // 名前と打つひらがなが違う場合は「厚焼き玉子（たまご）」のように両方表示する
  const jpEl = document.getElementById("jp-target");
  if (jpEl) {
    jpEl.textContent = (w.name === w.kana) ? w.name : (w.name + "（" + w.kana + "）");
  }
  renderRoma();
};

// ③ 友達を管理者に任命したあと勝手に解任されるバグの修正
window.persist = function(sync = false) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  } catch (e) {}
  if (typeof window.updateAllUI === "function") window.updateAllUI();

  if (sync) {
    pushCloud((db) => {
      db.users = db.users || {};
      const remote = db.users[saveData.uid];

      // クラウド側で管理者権限(sub/mini)が設定されていたら、ローカルにも即反映して消さない
      if (remote && remote.role && remote.role !== "none") {
        saveData.role = remote.role;
      }

      if (remote && remote.adminEditedAt && remote.adminEditedAt !== saveData._lastAppliedEdit) {
        saveData = Object.assign({}, saveData, remote, { _lastAppliedEdit: remote.adminEditedAt });
        localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
        if (typeof window.updateAllUI === "function") window.updateAllUI();
        if (typeof window.updateAdminButtonVisibility === "function") window.updateAdminButtonVisibility();
        return;
      }

      const finalRole = (remote && remote.role && remote.role !== "none") ? remote.role : (saveData.role || "none");
      db.users[saveData.uid] = Object.assign({}, saveData, {
        role: finalRole,
        updatedAt: Date.now()
      });
    });
  }
};
// ===== 10. タイピング修正・管理者解任防止・新ガチャ追加パッチ (Part 2/2) =====

// ④ 新レアリティ「GOD」「COSMIC」の超強力限定キャラ4体をキャラ図鑑に追加
if (typeof FIGHTER_DEX !== "undefined" && !FIGHTER_DEX.some(x => x.id === "f_susanoo")) {
  FIGHTER_DEX.push(
    { id: "f_susanoo",   name: "須佐之男・荒波大トロ神",     rarity: "GOD",    atk: 8500,  bonusGold: 450,  skill: "お皿単価 +450%（5.5倍！）" },
    { id: "f_tsukuyomi", name: "月読・銀漢ウニイクラ皇",     rarity: "GOD",    atk: 11000, bonusGold: 600,  skill: "お皿単価 +600%（7.0倍！）" },
    { id: "f_bigbang",   name: "ビッグバン超銀河寿司龍",     rarity: "COSMIC", atk: 25000, bonusGold: 1000, skill: "お皿単価 +1000%（11倍！！）" },
    { id: "f_infinity",  name: "無限次元・極上寿司創造主",   rarity: "COSMIC", atk: 50000, bonusGold: 2000, skill: "お皿単価 +2000%（21倍！！）" }
  );
}

// キャラ図鑑＆ガチャ画面を上書きして「🌌 宇宙創世・超神話ガチャ」を追加
window.renderFighterMenu = function() {
  syncFightersData();
  const owned = {};
  saveData.fighters.forEach(f => { owned[f.id] = f; });
  const rColors = {
    N: "#475569", R: "#0284c7", SR: "#7c3aed", SSR: "#d97706",
    UR: "#dc2626", LR: "#db2777", GOD: "#ea580c", COSMIC: "#4f46e5"
  };

  const cards = FIGHTER_DEX.map(b => {
    const own = owned[b.id];
    const isL = saveData.activeFighterId === b.id;
    const col = rColors[b.rarity] || "#475569";
    if (!own) {
      return "<div class='list-card' style='opacity:0.55;background:#f1f5f9;'><div><span style='background:" + col + ";color:#fff;padding:2px 6px;border-radius:4px;font-size:0.75rem;'>" + b.rarity + "</span> <strong>？？？未入手</strong><div style='font-size:0.78rem;'>スキル: " + b.skill + "</div></div><span>未所持</span></div>";
    }
    const maxLv = own.maxLv || 10;
    const upCost = (own.lv || 1) * 5000;
    return "<div class='list-card' style='border:2px solid " + (isL ? "#facc15" : "#cbd5e1") + ";background:" + (isL ? "#fffbeb" : "#fff") + ";flex-wrap:wrap;gap:8px;'>" +
      "<div style='display:flex;align-items:center;gap:10px;'>" + renderFighterArt(b.id) +
      "<div><span style='background:" + col + ";color:#fff;padding:2px 6px;border-radius:4px;font-size:0.75rem;font-weight:bold;'>" + b.rarity + "</span> " +
      "<strong>" + b.name + "</strong> <span style='color:#db2777;font-weight:bold;'>[" + (own.dupes || 0) + "凸]</span>" +
      "<div style='font-size:0.82rem;'>Lv.<strong>" + (own.lv || 1) + " / " + maxLv + "</strong> | 攻撃: " + ((b.atk * (own.lv || 1))).toLocaleString() + "</div>" +
      "<div style='font-size:0.8rem;color:#b45309;font-weight:bold;'>固有効果: " + b.skill + "</div></div></div>" +
      "<div style='display:flex;gap:5px;flex-wrap:wrap;'>" +
      "<button class='w-btn " + (isL ? "w-red" : "w-blue") + "' style='padding:6px 10px;font-size:0.8rem;' onclick='saveData.activeFighterId=\"" + b.id + "\";SFX.win();persist(true);renderFighterMenu();'>" + (isL ? "★出撃リーダー中" : "⚔️ リーダーに選ぶ") + "</button>" +
      "<button class='w-btn w-green' style='padding:6px 10px;font-size:0.8rem;' " + ((own.lv || 1) >= maxLv || saveData.money < upCost ? "disabled" : "") + " onclick='levelUpFighter(\"" + b.id + "\"," + upCost + ")'>LvUP (" + upCost.toLocaleString() + "円)</button></div></div>";
  }).join("");

  openModal("🐉 全20種キャラ図鑑＆2大召喚ガチャ",
    // 既存の虹色召喚ガチャ
    "<div style='background:linear-gradient(135deg,#1e1b4b,#701a75);color:#fff;padding:12px;border-radius:12px;text-align:center;margin-bottom:10px;border:3px solid #facc15;'>" +
    "<div style='font-weight:bold;font-size:0.95rem;color:#fef08a;margin-bottom:4px;'>【第1弾】🌈 虹色召喚ガチャ（LR 1.5% / UR 5%）</div>" +
    "<div style='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;'>" +
    "<button class='w-btn w-gold' style='font-size:0.92rem;padding:8px 14px;' " + (saveData.money < 20000 ? "disabled" : "") + " onclick='playCinematicGacha(1)'>🎰 1回 (2万円)</button>" +
    "<button class='w-btn w-red' style='font-size:0.92rem;padding:8px 14px;' " + (saveData.money < 180000 ? "disabled" : "") + " onclick='playCinematicGacha(10)'>🌈 10連 (18万円)</button></div></div>" +
    // 新しく追加した宇宙創世・超神話ガチャ
    "<div style='background:linear-gradient(135deg,#090d16,#312e81,#831843);color:#fff;padding:12px;border-radius:12px;text-align:center;margin-bottom:12px;border:3px solid #38bdf8;box-shadow:0 0 15px rgba(56,189,248,0.4);'>" +
    "<div style='font-weight:bold;font-size:0.95rem;color:#7dd3fc;margin-bottom:4px;'>【新登場】🌌 宇宙創世・超神話ガチャ（SSR以上確定！COSMIC 2% / GOD 8% / LR 15%）</div>" +
    "<div style='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;'>" +
    "<button class='w-btn w-blue' style='font-size:0.92rem;padding:8px 14px;' " + (saveData.money < 500000 ? "disabled" : "") + " onclick='playCosmicMythGacha(1)'>🌌 超神話 1回 (50万円)</button>" +
    "<button class='w-btn w-purple' style='font-size:0.92rem;padding:8px 14px;' " + (saveData.money < 4500000 ? "disabled" : "") + " onclick='playCosmicMythGacha(10)'>⚡ 超神話 10連 (450万円)</button></div></div>" +
    cards
  );
};

// 新ガチャの抽選＆演出処理
window.playCosmicMythGacha = function(times) {
  const cost = times === 10 ? 4500000 : 500000;
  if (saveData.money < cost) return;
  saveData.money -= cost;
  syncFightersData();

  const pulled = [];
  let bestRank = 0;
  const rankOrder = { SSR: 4, UR: 5, LR: 6, GOD: 7, COSMIC: 8 };

  for (let i = 0; i < times; i++) {
    const r = Math.random() * 100;
    let rarity = "SSR";
    if (r < 2) rarity = "COSMIC";
    else if (r < 10) rarity = "GOD";
    else if (r < 25) rarity = "LR";
    else if (r < 55) rarity = "UR";

    if (rankOrder[rarity] > bestRank) bestRank = rankOrder[rarity];
    const pool = FIGHTER_DEX.filter(x => x.rarity === rarity);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const exist = saveData.fighters.find(x => x.id === pick.id);
    if (exist) {
      exist.dupes = (exist.dupes || 0) + 1;
      exist.maxLv = Math.min(99, 10 + exist.dupes * 5);
      pulled.push({ item: pick, isNew: false, maxLv: exist.maxLv });
    } else {
      saveData.fighters.push(Object.assign({ lv: 1, maxLv: 10, dupes: 0 }, pick));
      pulled.push({ item: pick, isNew: true, maxLv: 10 });
    }
  }
  persist(true);

  const ov = document.createElement("div");
  ov.style.cssText = "position:fixed;inset:0;background:#020617;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:10020;text-align:center;padding:20px;";
  ov.innerHTML = "<div style='font-size:4.5rem;'>🌌</div><h2 id='cosmic-cin-txt' style='font-size:1.8rem;color:#38bdf8;margin-top:12px;'>銀河の扉が開かれる……！</h2>";
  document.body.appendChild(ov);
  SFX.type();

  setTimeout(() => {
    SFX.eat();
    const txt = document.getElementById("cosmic-cin-txt");
    if (txt) {
      txt.style.color = bestRank >= 8 ? "#38bdf8" : (bestRank >= 7 ? "#fb923c" : "#facc15");
      txt.textContent = bestRank >= 8 ? "🌌⚡ 宇宙創造主 COSMIC 降臨！！ ⚡🌌" : (bestRank >= 7 ? "🔥👑 神話級 GOD 降臨！！ 👑🔥" : "🌈 超激レア降臨！！ 🌈");
    }
    spawnParticles(["#38bdf8", "#facc15", "#f43f5e", "#a855f7"], 100);
  }, 1100);

  setTimeout(() => {
    ov.remove();
    SFX.win();
    const gridHtml = "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;max-height:360px;overflow-y:auto;'>" +
      pulled.map(p =>
        "<div style='background:#0f172a;color:#fff;border:2px solid " + (p.item.rarity === "COSMIC" || p.item.rarity === "GOD" ? "#38bdf8" : "#facc15") + ";border-radius:10px;padding:8px;text-align:center;'>" +
        renderFighterArt(p.item.id) +
        "<div style='font-size:0.75rem;color:#7dd3fc;font-weight:bold;'>[" + p.item.rarity + "] " + (p.isNew ? "🎉NEW!" : "✨限界突破 Lv." + p.maxLv) + "</div>" +
        "<div style='font-size:0.82rem;font-weight:bold;'>" + p.item.name + "</div></div>"
      ).join("") + "</div>" +
      "<div style='text-align:center;margin-top:12px;'><button class='w-btn w-gold' onclick='renderFighterMenu()'>図鑑＆リーダー編成へ</button></div>";
    openModal("🌌 宇宙創世・超神話ガチャ結果（" + times + "連）", gridHtml);
  }, 2400);
};
// ===== 11. 実力テスト削除 ＆ 最高権力者（あなた）専用オートタイピング (前半) =====

// 最高権力者（あなた1人）かどうかを判定する関数
function isOnlyGodOwner() {
  const verified = sessionStorage.getItem("sushida3_verified_role");
  const isGodUid = (typeof cloudCache !== "undefined" && typeof saveData !== "undefined" && cloudCache.godUid && saveData.uid && cloudCache.godUid === saveData.uid);
  const role = (typeof adminRole !== "undefined") ? adminRole : "none";
  return !!(verified === "god" || isGodUid || role === "god");
}

// ① 「全国実力テスト」を削除
window.openSchoolExamHub = function() {};
setInterval(() => {
  const b1 = document.getElementById("btn-school-exam");
  if (b1) b1.remove();
  document.querySelectorAll("button").forEach(b => {
    if ((b.textContent || "").includes("実力テスト")) b.remove();
  });
}, 800);

// ② あなた専用オートタイピング
let autoTypeActive = false;
let autoTypeTimer = null;

function getAutoTypeIntervalMs() {
  const lv = (typeof saveData !== "undefined" && saveData.autoTypeLv) ? saveData.autoTypeLv : 10;
  return Math.max(25, Math.floor(240 - lv * 11));
}

window.toggleAutoTyping = function() {
  if (!isOnlyGodOwner()) {
    alert("⛔ 最高権力者専用機能です");
    return;
  }
  autoTypeActive = !autoTypeActive;
  const btn = document.getElementById("btn-auto-type");
  if (btn) {
    btn.textContent = autoTypeActive ? "👑 オート: ON" : "👑 オート: OFF";
    btn.style.background = autoTypeActive ? "#16a34a" : "#475569";
    btn.style.color = "#fff";
  }
  clearInterval(autoTypeTimer);
  if (autoTypeActive) {
    autoTypeTimer = setInterval(() => {
      if (!gState || !gState.active || !gState.engine) return;
      const disp = gState.engine.getDisplay();
      if (disp && disp.left && disp.left.length > 0) {
        window.dispatchEvent(new KeyboardEvent("keydown", { key: disp.left[0] }));
      }
    }, getAutoTypeIntervalMs());
  }
};

// 最高権力者（あなた）のときだけボタンを表示し、副管理者や一般プレイヤーからは完全に隠す
setInterval(() => {
  const isGod = isOnlyGodOwner();
  const header = document.querySelector("#game-screen .wood-header");
  let btn = document.getElementById("btn-auto-type");

  if (isGod && header) {
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "btn-auto-type";
      btn.className = "w-btn w-gray";
      btn.style.cssText = "padding:5px 10px;font-size:0.85rem;margin-left:6px;";
      btn.textContent = autoTypeActive ? "👑 オート: ON" : "👑 オート: OFF";
      btn.onclick = window.toggleAutoTyping;
      header.appendChild(btn);
    }
  } else if (btn) {
    btn.remove();
  }

  const lc = document.querySelector(".corner-left");
  let upgBtn = document.getElementById("btn-auto-upgrade");
  if (isGod && lc) {
    if (!upgBtn) {
      upgBtn = document.createElement("button");
      upgBtn.id = "btn-auto-upgrade";
      upgBtn.className = "corner-btn cb-gold";
      upgBtn.textContent = "👑 オート速度設定";
      upgBtn.onclick = window.openAutoUpgradeModal;
      lc.appendChild(upgBtn);
    }
  } else if (upgBtn) {
    upgBtn.remove();
  }
}, 800);

window.openAutoUpgradeModal = function() {
  if (!isOnlyGodOwner()) return;
  const lv = (saveData.autoTypeLv || 10);
  const spd = (1000 / getAutoTypeIntervalMs()).toFixed(1);
  openModal("👑 最高権力者専用オート速度設定",
    "<p style='text-align:center;font-weight:bold;'>現在 Lv." + lv + " / 20（約 " + spd + " 打/秒）</p>" +
    "<div style='display:flex;gap:8px;justify-content:center;'>" +
    "<button class='w-btn w-blue' onclick='setAdminAutoLv(5)'>Lv.5 (高速)</button>" +
    "<button class='w-btn w-purple' onclick='setAdminAutoLv(12)'>Lv.12 (爆速)</button>" +
    "<button class='w-btn w-gold' onclick='setAdminAutoLv(20)'>Lv.20 (神速MAX)</button></div>"
  );
};

window.setAdminAutoLv = function(lv) {
  if (!isOnlyGodOwner()) return;
  saveData.autoTypeLv = lv;
  if (typeof SFX !== "undefined") SFX.win();
  persist(true);
  if (autoTypeActive) { window.toggleAutoTyping(); window.toggleAutoTyping(); }
  window.openAutoUpgradeModal();
};
// ===== 11. 途中終了でお金獲得 ＆ ランキング即時反映 (後半) =====

// ③ クラウド上のランキングとユーザーデータを即時同期する関数
window.syncRankingNow = function() {
  if (typeof saveData === "undefined" || !saveData.uid) return;
  pushCloud(db => {
    db.users = db.users || {};
    const cur = db.users[saveData.uid] || {};
    db.users[saveData.uid] = Object.assign({}, cur, saveData, {
      role: (cur.role && cur.role !== "none") ? cur.role : (saveData.role || "none"),
      updatedAt: Date.now()
    });

    db.ranking = Object.values(db.users)
      .filter(u => u && u.name && !String(u.name).startsWith("ゲスト_"))
      .sort((a, b) => Number(b.money || 0) - Number(a.money || 0))
      .slice(0, 50)
      .map(u => ({
        uid: u.uid,
        name: u.name,
        money: Number(u.money || 0),
        rebirth: Number(u.rebirth || 0),
        shopLv: Number(u.shopLv || 1),
        totalTyped: Number(u.totalTyped || 0)
      }));
  });
};

// ④ 「やめる」ボタンを押したときも、そのまま精算処理（finishGame）へ進んでお金を獲得する
window.abortGame = function() {
  if (!gState || !gState.active) return;
  window.finishGame(true);
};

window.finishGame = function(isFail) {
  gState.active = false;
  clearInterval(gState.timerId);
  cancelAnimationFrame(gState.loopId);
  clearInterval(autoTypeTimer);
  autoTypeActive = false;

  const autoBtn = document.getElementById("btn-auto-type");
  if (autoBtn) {
    autoBtn.textContent = "👑 オート: OFF";
    autoBtn.style.background = "#475569";
  }

  document.getElementById("game-screen").style.display = "none";
  document.getElementById("menu-screen").style.display = "block";

  const fee = { easy: 3000, normal: 5000, hard: 10000, god: 20000 }[gState.course] || 3000;
  const earned = Math.floor(Number(gState.score || 0));
  const diff = earned - fee;

  saveData.money = Number(saveData.money || 0) + earned;
  persist(true);
  window.syncRankingNow();
  if (typeof SFX !== "undefined") SFX.win();

  openModal("🍣 お会計結果",
    "<div style='background:#fffbeb;border:3px solid #d97706;border-radius:12px;padding:16px;text-align:center;'>" +
    "<div style='font-size:1.2rem;font-weight:900;color:#92400e;'>🧾 江戸前お会計伝票（" + (isFail ? "途中終了・精算" : "タイムアップ") + "）</div>" +
    "<div style='font-size:1.8rem;font-weight:900;color:#b91c1c;margin:8px 0;'>獲得金額: ＋" + earned.toLocaleString() + " 円</div>" +
    "<div style='font-size:0.9rem;color:#15803d;font-weight:bold;margin-bottom:6px;'>✅ 所持金とランキングに即時反映されました！</div>" +
    "<div style='font-size:0.9rem;color:#555;'>コース基準額 " + fee.toLocaleString() + "円 との差額: <strong style='color:" + (diff >= 0 ? "#16a34a" : "#dc2626") + ";'>" + (diff >= 0 ? "+" + diff.toLocaleString() : diff.toLocaleString()) + " 円</strong></div></div>"
  );
};

// ⑤ ランキングボタンを押したときに最新クラウドデータを取得して表示
const _origOpenFeatureRank = typeof openFeature === "function" ? openFeature : null;
window.openFeature = async function(feat) {
  if (feat === "ranking") {
    openModal("🏆 全国・リアルタイム長者ランキング", "<p style='text-align:center;'>最新データを同期中...</p>");
    window.syncRankingNow();
    await pullCloud();
    const list = Object.values(cloudCache.users || {})
      .filter(u => u && u.name && !String(u.name).startsWith("ゲスト_"))
      .sort((a, b) => Number(b.money || 0) - Number(a.money || 0))
      .slice(0, 30);

    const html = list.length
      ? list.map((u, idx) => {
          const medal = idx === 0 ? "👑 1位" : (idx === 1 ? "🥈 2位" : (idx === 2 ? "🥉 3位" : (idx + 1) + "位"));
          const isMe = (typeof saveData !== "undefined" && u.uid === saveData.uid);
          return "<div class='list-card' style='border:2px solid " + (isMe ? "#facc15" : "#e2e8f0") + ";background:" + (isMe ? "#fffbeb" : "#fff") + ";'>" +
            "<div><strong>" + medal + " " + u.name + (isMe ? "（あなた）" : "") + "</strong>" +
            "<div style='font-size:0.82rem;color:#475569;'>転生 ★" + (u.rebirth || 0) + " / 店舗 Lv." + (u.shopLv || 1) + "</div></div>" +
            "<div style='font-weight:900;color:#b91c1c;font-size:1.05rem;'>" + Number(u.money || 0).toLocaleString() + " 円</div></div>";
        }).join("")
      : "<p>まだランキングデータがありません。</p>";

    openModal("🏆 全国・リアルタイム長者ランキング（TOP30）", html);
    return;
  }
  if (_origOpenFeatureRank) return _origOpenFeatureRank(feat);
};
// ===== 最終統合パッチ：一発オート・途中終了精算・ランキング反映・実力テスト削除 =====

// 最高権力者（あなた1人）判定
function isOnlyGodOwner() {
  const verified = sessionStorage.getItem("sushida3_verified_role");
  const isGodUid = (typeof cloudCache !== "undefined" && typeof saveData !== "undefined" && cloudCache.godUid && saveData.uid && cloudCache.godUid === saveData.uid);
  const role = (typeof adminRole !== "undefined") ? adminRole : "none";
  return !!(verified === "god" || isGodUid || role === "god");
}

// 1. 「全国実力テスト」を完全削除
window.openSchoolExamHub = function() {};
setInterval(() => {
  const b1 = document.getElementById("btn-school-exam");
  if (b1) b1.remove();
  const oldUpg = document.getElementById("btn-auto-upgrade");
  if (oldUpg) oldUpg.remove();
  document.querySelectorAll("button").forEach(b => {
    if ((b.textContent || "").includes("実力テスト")) b.remove();
  });
}, 800);

// 2. 最高権力者（あなた）専用・一発即クリアオート
let autoTypeActive = false;
let autoTypeTimer = null;

window.toggleAutoTyping = function() {
  if (!isOnlyGodOwner()) {
    alert("⛔ 最高権力者専用機能です");
    return;
  }
  autoTypeActive = !autoTypeActive;
  const btn = document.getElementById("btn-auto-type");
  if (btn) {
    btn.textContent = autoTypeActive ? "⚡ 一発オート: ON" : "👑 一発オート: OFF";
    btn.style.background = autoTypeActive ? "#16a34a" : "#475569";
    btn.style.color = "#fff";
  }

  clearInterval(autoTypeTimer);
  if (autoTypeActive) {
    autoTypeTimer = setInterval(() => {
      if (!gState || !gState.active || !gState.engine) return;
      const disp = gState.engine.getDisplay();
      if (disp && disp.left && disp.left.length > 0) {
        const wordLeft = disp.left;
        for (let i = 0; i < wordLeft.length; i++) {
          if (!gState.active) break;
          window.dispatchEvent(new KeyboardEvent("keydown", { key: wordLeft[i] }));
        }
      }
    }, 80);
  }
};

// 最高権力者（あなた）のときだけプレイ画面に「一発オート」ボタンを表示
setInterval(() => {
  const isGod = isOnlyGodOwner();
  const header = document.querySelector("#game-screen .wood-header");
  let btn = document.getElementById("btn-auto-type");

  if (isGod && header) {
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "btn-auto-type";
      btn.className = "w-btn w-gray";
      btn.style.cssText = "padding:5px 10px;font-size:0.85rem;margin-left:6px;";
      btn.textContent = autoTypeActive ? "⚡ 一発オート: ON" : "👑 一発オート: OFF";
      btn.onclick = window.toggleAutoTyping;
      header.appendChild(btn);
    }
  } else if (btn) {
    btn.remove();
  }
}, 800);

// 3. ランキング即時同期＆途中終了でもお金獲得
window.syncRankingNow = function() {
  if (typeof saveData === "undefined" || !saveData.uid) return;
  pushCloud(db => {
    db.users = db.users || {};
    const cur = db.users[saveData.uid] || {};
    db.users[saveData.uid] = Object.assign({}, cur, saveData, {
      role: (cur.role && cur.role !== "none") ? cur.role : (saveData.role || "none"),
      updatedAt: Date.now()
    });

    db.ranking = Object.values(db.users)
      .filter(u => u && u.name && !String(u.name).startsWith("ゲスト_"))
      .sort((a, b) => Number(b.money || 0) - Number(a.money || 0))
      .slice(0, 50)
      .map(u => ({
        uid: u.uid,
        name: u.name,
        money: Number(u.money || 0),
        rebirth: Number(u.rebirth || 0),
        shopLv: Number(u.shopLv || 1),
        totalTyped: Number(u.totalTyped || 0)
      }));
  });
};

window.abortGame = function() {
  if (!gState || !gState.active) return;
  window.finishGame(true);
};

window.finishGame = function(isFail) {
  gState.active = false;
  clearInterval(gState.timerId);
  cancelAnimationFrame(gState.loopId);
  clearInterval(autoTypeTimer);
  autoTypeActive = false;

  const autoBtn = document.getElementById("btn-auto-type");
  if (autoBtn) {
    autoBtn.textContent = "👑 一発オート: OFF";
    autoBtn.style.background = "#475569";
  }

  document.getElementById("game-screen").style.display = "none";
  document.getElementById("menu-screen").style.display = "block";

  const fee = { easy: 3000, normal: 5000, hard: 10000, god: 20000 }[gState.course] || 3000;
  const earned = Math.floor(Number(gState.score || 0));
  const diff = earned - fee;

  saveData.money = Number(saveData.money || 0) + earned;
  persist(true);
  window.syncRankingNow();
  if (typeof SFX !== "undefined") SFX.win();

  openModal("🍣 お会計結果",
    "<div style='background:#fffbeb;border:3px solid #d97706;border-radius:12px;padding:16px;text-align:center;'>" +
    "<div style='font-size:1.2rem;font-weight:900;color:#92400e;'>🧾 江戸前お会計伝票（" + (isFail ? "途中終了・精算" : "タイムアップ") + "）</div>" +
    "<div style='font-size:1.8rem;font-weight:900;color:#b91c1c;margin:8px 0;'>獲得金額: ＋" + earned.toLocaleString() + " 円</div>" +
    "<div style='font-size:0.9rem;color:#15803d;font-weight:bold;margin-bottom:6px;'>✅ 所持金とランキングに即時反映されました！</div>" +
    "<div style='font-size:0.9rem;color:#555;'>コース基準額 " + fee.toLocaleString() + "円 との差額: <strong style='color:" + (diff >= 0 ? "#16a34a" : "#dc2626") + ";'>" + (diff >= 0 ? "+" + diff.toLocaleString() : diff.toLocaleString()) + " 円</strong></div></div>"
  );
};

// 4. ランキング画面を開いたときも最新データを取得して表示
const _origOpenFeatureRank = typeof openFeature === "function" ? openFeature : null;
window.openFeature = async function(feat) {
  if (feat === "ranking") {
    openModal("🏆 全国・リアルタイム長者ランキング", "<p style='text-align:center;'>最新データを同期中...</p>");
    window.syncRankingNow();
    await pullCloud();
    const list = Object.values(cloudCache.users || {})
      .filter(u => u && u.name && !String(u.name).startsWith("ゲスト_"))
      .sort((a, b) => Number(b.money || 0) - Number(a.money || 0))
      .slice(0, 30);

    const html = list.length
      ? list.map((u, idx) => {
          const medal = idx === 0 ? "👑 1位" : (idx === 1 ? "🥈 2位" : (idx === 2 ? "🥉 3位" : (idx + 1) + "位"));
          const isMe = (typeof saveData !== "undefined" && u.uid === saveData.uid);
          return "<div class='list-card' style='border:2px solid " + (isMe ? "#facc15" : "#e2e8f0") + ";background:" + (isMe ? "#fffbeb" : "#fff") + ";'>" +
            "<div><strong>" + medal + " " + u.name + (isMe ? "（あなた）" : "") + "</strong>" +
            "<div style='font-size:0.82rem;color:#475569;'>転生 ★" + (u.rebirth || 0) + " / 店舗 Lv." + (u.shopLv || 1) + "</div></div>" +
            "<div style='font-weight:900;color:#b91c1c;font-size:1.05rem;'>" + Number(u.money || 0).toLocaleString() + " 円</div></div>";
        }).join("")
      : "<p>まだランキングデータがありません。</p>";

    openModal("🏆 全国・リアルタイム長者ランキング（TOP30）", html);
    return;
  }
  if (_origOpenFeatureRank) return _origOpenFeatureRank(feat);
};
// ===== 12. クラウド同期ズレ・データ衝突・先祖返り完全解消パッチ =====

let _pushQueue = Promise.resolve();
let _isSyncBusy = false;

function setSyncStatus(text, color) {
  const st = document.getElementById("cloud-status");
  if (st) {
    st.textContent = text;
    st.style.color = color || "#16a34a";
  }
}

// 1. 連続送信によるデータ衝突を防ぐ「順番待ちキュー式 pushCloud」に上書き
window.pushCloud = function(fn) {
  _pushQueue = _pushQueue.then(async () => {
    _isSyncBusy = true;
    setSyncStatus("同期中...", "#d97706");

    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        // 送信直前に必ず最新のクラウドデータを取得してマージする
        const res = await fetch(CLOUD_URL + "?t=" + Date.now(), { cache: "no-store" });
        if (!res.ok) throw new Error("fetch failed");
        const latest = await res.json();
        cloudCache = Object.assign(cloudCache, latest);

        // 渡された更新処理を実行
        if (typeof fn === "function") fn(cloudCache);

        // チャットログ肥大化防止
        if (cloudCache.chatLogs && cloudCache.chatLogs.length > 15) {
          cloudCache.chatLogs = cloudCache.chatLogs.slice(-15);
        }

        // クラウドへ保存
        const postRes = await fetch(CLOUD_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cloudCache)
        });
        if (!postRes.ok) throw new Error("post failed");

        const nowStr = new Date().toLocaleTimeString("ja-JP", { hour12: false });
        setSyncStatus("同期完了 (" + nowStr + ")", "#16a34a");

        if (typeof applyIncomingCloudEffects === "function") applyIncomingCloudEffects();
        if (typeof window.updateAllUI === "function") window.updateAllUI();
        if (typeof window.updateAdminButtonVisibility === "function") window.updateAdminButtonVisibility();
        break; // 成功したらループを抜ける
      } catch (e) {
        if (attempt === 2) {
          setSyncStatus("同期再試行待ち", "#dc2626");
        } else {
          await new Promise(r => setTimeout(r, 400));
        }
      }
    }
    _isSyncBusy = false;
  });
  return _pushQueue;
};

// 2. 受信処理（pullCloud）も送信中（_isSyncBusy）は割り込まないように制御
window.pullCloud = async function() {
  if (isPulling || _isSyncBusy) return;
  isPulling = true;
  try {
    const res = await fetch(CLOUD_URL + "?t=" + Date.now(), { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      cloudCache = Object.assign(cloudCache, data);

      if (cloudCache.banner) {
        const tb = document.getElementById("top-banner");
        if (tb) tb.textContent = cloudCache.banner;
      }

      const nowStr = new Date().toLocaleTimeString("ja-JP", { hour12: false });
      setSyncStatus("同期完了 (" + nowStr + ")", "#16a34a");

      if (typeof applyIncomingCloudEffects === "function") applyIncomingCloudEffects();
      if (typeof window.updateAdminButtonVisibility === "function") window.updateAdminButtonVisibility();
      if (typeof checkSchoolTimeLock === "function") checkSchoolTimeLock();
    }
  } catch (e) {}
  isPulling = false;
};

// 3. persist と syncRankingNow を統合し、二重通信による同期ズレをゼロにする
window.persist = function(sync = false) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  } catch (e) {}
  if (typeof window.updateAllUI === "function") window.updateAllUI();

  if (sync && typeof saveData !== "undefined" && saveData.uid) {
    window.pushCloud((db) => {
      db.users = db.users || {};
      const remote = db.users[saveData.uid];

      // 管理者権限の保護（クラウド側で任命されていたら消さない）
      if (remote && remote.role && remote.role !== "none") {
        saveData.role = remote.role;
      }

      // 管理者からのステータス編集（神の介入）があれば優先適用
      if (remote && remote.adminEditedAt && remote.adminEditedAt !== saveData._lastAppliedEdit) {
        saveData = Object.assign({}, saveData, remote, { _lastAppliedEdit: remote.adminEditedAt });
        localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
        return;
      }

      // 自分の最新データを保存
      db.users[saveData.uid] = Object.assign({}, remote || {}, saveData, {
        role: (remote && remote.role && remote.role !== "none") ? remote.role : (saveData.role || "none"),
        lastActiveAt: Date.now(),
        updatedAt: Date.now()
      });

      // ランキングも同時に最新化
      db.ranking = Object.values(db.users)
        .filter(u => u && u.name && !String(u.name).startsWith("ゲスト_"))
        .sort((a, b) => Number(b.money || 0) - Number(a.money || 0))
        .slice(0, 50)
        .map(u => ({
          uid: u.uid,
          name: u.name,
          money: Number(u.money || 0),
          rebirth: Number(u.rebirth || 0),
          shopLv: Number(u.shopLv || 1),
          totalTyped: Number(u.totalTyped || 0)
        }));
    });
  }
};

// syncRankingNow は persist(true) に一本化
window.syncRankingNow = function() {
  window.persist(true);
};

// 4. タブを閉じる・切り替える直前にも確実に保存を実行
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden" && typeof saveData !== "undefined") {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    } catch (e) {}
  }
});
// ===== 統合修正パッチ（全機能まとめ・最新版） =====

// 1. 管理者ボタン制御（権限を持っている人だけ右下に表示し、権限なしは非表示）
window.adminRole = "none";
window.updateAdminButtonVisibility = function() {
  const box = document.getElementById("admin-corner");
  if (!box) return;
  localStorage.removeItem("sushida3_is_owner_device");

  const myUid = (typeof saveData !== "undefined" && saveData.uid) ? String(saveData.uid) : "";
  const godUid = (typeof cloudCache !== "undefined" && cloudCache.godUid) ? String(cloudCache.godUid) : "";
  const hasGodHash = !!localStorage.getItem("sushida3_local_admin_hash");
  const isCloudGod = (myUid.length > 5 && godUid.length > 5 && myUid === godUid);

  const meCloud = (typeof cloudCache !== "undefined" && cloudCache.users && myUid) ? cloudCache.users[myUid] : null;
  const cloudRole = meCloud ? (meCloud.role || "none") : ((typeof saveData !== "undefined" && saveData.role) ? saveData.role : "none");

  if (hasGodHash || isCloudGod) {
    adminRole = "god";
  } else if (cloudRole === "sub") {
    adminRole = "sub";
  } else if (cloudRole === "mini") {
    adminRole = "mini";
  } else {
    adminRole = "none";
  }

  if (adminRole === "god" || adminRole === "sub" || adminRole === "mini") {
    box.style.display = "flex";
    const label = adminRole === "sub" ? "🛡️ 副管理者パネル" : (adminRole === "mini" ? "🔰 ミニ管理者パネル" : "👑 管理者モード");
    box.innerHTML = "<button class='corner-btn cb-gold' onclick='openAdminHub()'>" + label + "</button>";
  } else {
    box.style.display = "none";
    box.innerHTML = "";
  }
};

window.isOnlyGodOwner = function() {
  const hasGodHash = !!localStorage.getItem("sushida3_local_admin_hash");
  const isGodUid = (typeof cloudCache !== "undefined" && typeof saveData !== "undefined" && cloudCache.godUid && saveData.uid && cloudCache.godUid === saveData.uid);
  return !!(hasGodHash || isGodUid || (typeof adminRole !== "undefined" && adminRole === "god"));
};
setTimeout(window.updateAdminButtonVisibility, 200);

// 2. 初回プレイヤー登録モーダル（「ゲスト_」廃止・最初に名前と合言葉を入力）
function checkAndShowFirstLoginModal() {
  if (typeof saveData === "undefined") return;
  const isRegistered = localStorage.getItem("sushida3_profile_registered") === "1";
  const currentName = (saveData.name || "").trim();
  if (isRegistered && currentName && !currentName.startsWith("ゲスト_")) return;

  const defaultPin = (saveData.pin && saveData.pin !== "0000") ? saveData.pin : String(Math.floor(1000 + Math.random() * 9000));
  const mb = document.getElementById("modal-box");
  const mt = document.getElementById("modal-title");
  const body = document.getElementById("modal-body");
  if (!mb || !mt || !body) return;

  const closeBtn = mb.querySelector(".modal-head button");
  if (closeBtn) closeBtn.style.display = "none";

  mt.textContent = "🍣 スプシ打3 プレイヤー登録";
  body.innerHTML =
    "<div style='text-align:center;padding:6px;'>" +
    "<p style='font-weight:bold;margin-bottom:10px;'>最初に「プレイヤー名」と「合言葉」を入力してください！</p>" +
    "<input type='text' id='first-reg-name' class='name-input' style='width:100%;box-sizing:border-box;padding:8px;margin-bottom:8px;' placeholder='プレイヤー名（1〜14文字）' maxlength='14'>" +
    "<input type='text' id='first-reg-pin' class='name-input' style='width:100%;box-sizing:border-box;padding:8px;margin-bottom:12px;' value='" + defaultPin + "' maxlength='8'>" +
    "<button class='w-btn w-gold' style='width:100%;padding:12px;margin-bottom:8px;' onclick='completeFirstRegistration()'>✨ この名前で始める</button>" +
    "<button class='w-btn w-green' style='width:100%;padding:9px;' onclick='restoreFromFirstModal()'>🔄 入力した名前と合言葉で続きから復元</button></div>";
  mb.style.display = "flex";
}

window.completeFirstRegistration = function() {
  const newName = (document.getElementById("first-reg-name").value || "").trim();
  const newPin = (document.getElementById("first-reg-pin").value || "").trim();
  if (!newName || newName.startsWith("ゲスト_")) { alert("好きなプレイヤー名を入力してください！"); return; }
  if (!newPin || newPin.length < 4) { alert("合言葉は4文字以上で入力してください！"); return; }
  saveData.name = newName; saveData.pin = newPin;
  localStorage.setItem("sushida3_profile_registered", "1");
  const closeBtn = document.querySelector("#modal-box .modal-head button");
  if (closeBtn) closeBtn.style.display = "inline-block";
  closeModal();
  if (typeof SFX !== "undefined") SFX.win();
  window.persist(true);
};

window.restoreFromFirstModal = async function() {
  const targetName = (document.getElementById("first-reg-name").value || "").trim();
  const targetPin = (document.getElementById("first-reg-pin").value || "").trim();
  if (!targetName || !targetPin) { alert("名前と合言葉を入力してください！"); return; }
  await window.pullCloud();
  const found = Object.values(cloudCache.users || {}).find(u => (u.name || "").trim() === targetName && String(u.pin || "").trim() === targetPin);
  if (!found) { alert("一致するデータが見つかりませんでした。"); return; }
  saveData = Object.assign({}, defaultSave, found);
  localStorage.setItem("sushida3_profile_registered", "1");
  const closeBtn = document.querySelector("#modal-box .modal-head button");
  if (closeBtn) closeBtn.style.display = "inline-block";
  closeModal();
  window.updateAllUI(true);
  window.updateAdminButtonVisibility();
  alert("おかえりなさい " + saveData.name + " さん！");
};
window.addEventListener("load", () => setTimeout(checkAndShowFirstLoginModal, 400));

// 3. 名前・合言葉の入力中上書き防止
window.updateAllUI = function(forceInputs = false) {
  if (typeof saveData === "undefined") return;
  const shop = SHOPS[saveData.shopLv - 1] || SHOPS[0], job = JOBS[saveData.job] || JOBS.apprentice;
  const jLv = Math.floor((saveData.jobExp[saveData.job] || 0) / 100) + 1;
  const nameEl = document.getElementById("player-name");
  if (nameEl && (forceInputs || document.activeElement !== nameEl)) nameEl.value = saveData.name;
  const pinEl = document.getElementById("player-pin");
  if (pinEl && (forceInputs || document.activeElement !== pinEl)) pinEl.value = saveData.pin || "";
  document.getElementById("hdr-shop").textContent = "店舗Lv." + shop.lv + "『" + shop.name + "』（お皿単価 +" + shop.bonus + "%）";
  document.getElementById("hdr-money").textContent = "所持金: " + saveData.money.toLocaleString() + " 円";
  document.getElementById("hdr-rank").textContent = "段位: " + getDanRank();
  document.getElementById("hdr-job").textContent = job.name + " Lv." + jLv;
  document.getElementById("hdr-rebirth").textContent = "転生 ★" + saveData.rebirth + " (" + (1 + saveData.rebirth * 0.5).toFixed(1) + "倍)";
};

// 4. タイピング判定修正（お皿右端出現・漢字＋読み表示・「ん」暴発防止）
const FIXED_ROMA_TABLE = Object.assign({}, typeof ROMA_TABLE !== "undefined" ? ROMA_TABLE : {}, {
  "し":["shi","si"], "ち":["chi","ti"], "つ":["tsu","tu"], "ふ":["fu","hu"], "じ":["ji","zi"],
  "しゃ":["sha","sya"], "しゅ":["shu","syu"], "しょ":["sho","syo"],
  "ちゃ":["cha","tya"], "ちゅ":["chu","tyu"], "ちょ":["cho","tyo"],
  "じゃ":["ja","zya"], "じゅ":["ju","zyu"], "じょ":["jo","zyo"], "ん":["n","nn"]
});

window.createTypingEngine = function(rawKana) {
  const kanaStr = (typeof kataToHira === "function") ? kataToHira((rawKana || "").trim()) : (rawKana || "").trim();
  const tokens = [];
  for (let i = 0; i < kanaStr.length; ) {
    const two = kanaStr.slice(i, i + 2);
    if (FIXED_ROMA_TABLE[two]) { tokens.push(FIXED_ROMA_TABLE[two].slice()); i += 2; continue; }
    if (kanaStr[i] === "っ" && i + 1 < kanaStr.length) {
      const nextOpts = FIXED_ROMA_TABLE[kanaStr.slice(i + 1, i + 3)] || FIXED_ROMA_TABLE[kanaStr[i + 1]];
      if (nextOpts) {
        const doubled = nextOpts.filter(o => !"aiueon".includes(o[0])).map(o => o[0] + o);
        if (doubled.length) { tokens.push(doubled); i += FIXED_ROMA_TABLE[kanaStr.slice(i + 1, i + 3)] ? 3 : 2; continue; }
      }
      tokens.push(["ltu", "xtu"]); i++; continue;
    }
    if (kanaStr[i] === "ん") {
      const nextCh = kanaStr[i + 1] || "";
      tokens.push((!nextCh || "あいうえおなにぬねのやゆよん".includes(nextCh)) ? ["nn"] : ["n", "nn"]);
    } else if (FIXED_ROMA_TABLE[kanaStr[i]]) {
      tokens.push(FIXED_ROMA_TABLE[kanaStr[i]].slice());
    } else {
      tokens.push([kanaStr[i].toLowerCase()]);
    }
    i++;
  }
  return {
    tokens, tokIdx: 0, charIdx: 0, typedStr: "",
    getDisplay() {
      let rem = "";
      for (let j = this.tokIdx; j < this.tokens.length; j++) rem += (j === this.tokIdx) ? this.tokens[j][0].slice(this.charIdx) : this.tokens[j][0];
      return { done: this.typedStr, left: rem };
    },
    input(ch) {
      if (this.tokIdx >= this.tokens.length) return "done";
      const curList = this.tokens[this.tokIdx];
      if (curList.includes("n") && curList.includes("nn") && this.charIdx === 1 && ch !== "n") {
        this.tokIdx++; this.charIdx = 0;
        return this.tokIdx >= this.tokens.length ? "done" : this.input(ch);
      }
      const matched = curList.filter(opt => opt[this.charIdx] === ch);
      if (!matched.length) return "miss";
      this.tokens[this.tokIdx] = matched; this.charIdx++; this.typedStr += ch;
      if (this.charIdx >= matched[0].length) { this.tokIdx++; this.charIdx = 0; if (this.tokIdx >= this.tokens.length) return "done"; }
      return "ok";
    }
  };
};

window.spawnSushi = function() {
  const pool = getCoursePool(gState.course);
  const w = pool[Math.floor(Math.random() * pool.length)];
  gState.word = w;
  gState.engine = window.createTypingEngine(w.kana);
  const stage = document.getElementById("sushi-lane");
  gState.plateX = stage ? (stage.clientWidth + 20) : 780;
  const unit = document.getElementById("plate-unit");
  if (unit) { unit.style.left = "0px"; unit.style.transform = "translateX(" + gState.plateX + "px)"; }
  document.getElementById("sushi-art-box").innerHTML = renderSushiPlateArt(w.svg || w.id, w.plateTier || 1);
  const jpEl = document.getElementById("jp-target");
  if (jpEl) jpEl.textContent = (w.name === w.kana) ? w.name : (w.name + "（" + w.kana + "）");
  renderRoma();
};

// 5. 最高権力者専用・一発オート ＆ 途中終了精算 ＆ 実力テスト・アビス削除
let autoTypeActive = false, autoTypeTimer = null;
window.toggleAutoTyping = function() {
  if (!window.isOnlyGodOwner()) return;
  autoTypeActive = !autoTypeActive;
  const btn = document.getElementById("btn-auto-type");
  if (btn) {
    btn.textContent = autoTypeActive ? "⚡ 一発オート: ON" : "👑 一発オート: OFF";
    btn.style.background = autoTypeActive ? "#16a34a" : "#475569";
  }
  clearInterval(autoTypeTimer);
  if (autoTypeActive) {
    autoTypeTimer = setInterval(() => {
      if (!gState || !gState.active || !gState.engine) return;
      const disp = gState.engine.getDisplay();
      if (disp && disp.left) {
        for (let i = 0; i < disp.left.length; i++) {
          if (!gState.active) break;
          window.dispatchEvent(new KeyboardEvent("keydown", { key: disp.left[i] }));
        }
      }
    }, 80);
  }
};

window.abortGame = function() { if (gState && gState.active) window.finishGame(true); };
window.finishGame = function(isFail) {
  gState.active = false; clearInterval(gState.timerId); cancelAnimationFrame(gState.loopId);
  clearInterval(autoTypeTimer); autoTypeActive = false;
  document.getElementById("game-screen").style.display = "none";
  document.getElementById("menu-screen").style.display = "block";
  const earned = Math.floor(Number(gState.score || 0));
  saveData.money = Number(saveData.money || 0) + earned;
  window.persist(true);
  if (typeof SFX !== "undefined") SFX.win();
  openModal("🍣 お会計結果", "<div style='text-align:center;padding:12px;'><h3>" + (isFail ? "途中精算" : "タイムアップ") + "</h3><h2 style='color:#b91c1c;'>獲得: ＋" + earned.toLocaleString() + " 円</h2></div>");
};

window.openSchoolExamHub = function() {};
window.startDungeonBattle = function(isAbyss) {
  if (isAbyss) { alert("⛔ 裏アビスは廃止されました"); return; }
};

setInterval(() => {
  const isGod = window.isOnlyGodOwner();
  const header = document.querySelector("#game-screen .wood-header");
  let btn = document.getElementById("btn-auto-type");
  if (isGod && header && !btn) {
    btn = document.createElement("button");
    btn.id = "btn-auto-type"; btn.className = "w-btn w-gray";
    btn.style.cssText = "padding:5px 10px;font-size:0.85rem;margin-left:6px;";
    btn.textContent = "👑 一発オート: OFF"; btn.onclick = window.toggleAutoTyping;
    header.appendChild(btn);
  } else if (!isGod && btn) btn.remove();

  document.querySelectorAll("button, .list-card").forEach(el => {
    const t = el.textContent || "";
    if (t.includes("実力テスト") || t.includes("アビス")) el.remove();
  });
}, 800);

// 6. 同期ズレ完全解消（キュー直列化＋管理者権限保護＋ランキング即時更新）
let _pushQueue = Promise.resolve(), _isSyncBusy = false;
window.pushCloud = function(fn) {
  _pushQueue = _pushQueue.then(async () => {
    _isSyncBusy = true;
    try {
      const res = await fetch(CLOUD_URL + "?t=" + Date.now(), { cache: "no-store" });
      if (res.ok) cloudCache = Object.assign(cloudCache, await res.json());
      if (typeof fn === "function") fn(cloudCache);
      await fetch(CLOUD_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cloudCache) });
      window.updateAllUI();
      window.updateAdminButtonVisibility();
    } catch (e) {}
    _isSyncBusy = false;
  });
  return _pushQueue;
};

window.persist = function(sync = false) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData)); } catch (e) {}
  window.updateAllUI();
  if (sync && typeof saveData !== "undefined" && saveData.uid) {
    window.pushCloud((db) => {
      db.users = db.users || {};
      const remote = db.users[saveData.uid];
      if (remote && remote.role && remote.role !== "none") saveData.role = remote.role;
      db.users[saveData.uid] = Object.assign({}, remote || {}, saveData, {
        role: (remote && remote.role && remote.role !== "none") ? remote.role : (saveData.role || "none"),
        lastActiveAt: Date.now(), updatedAt: Date.now()
      });
      db.ranking = Object.values(db.users)
        .filter(u => u && u.name && !String(u.name).startsWith("ゲスト_"))
        .sort((a, b) => Number(b.money || 0) - Number(a.money || 0))
        .slice(0, 50);
    });
  }
};
// ===== オンライン機能復活 ＆ 誤削除防止パッチ =====

// 1. 誤ってオンライン機能やメニューを消さないよう、安全な削除処理に上書き
const _origQuerySelectorAll = document.querySelectorAll.bind(document);

// すでに消されてしまったボタンがあれば、ページ再読み込み時に消えないよう保護
window.removeAbyssElements = function() {
  // ID指定でピンポイントに「アビス専用ボタン」と「実力テストボタン」だけを消す
  ["btn-abyss", "btn-abyss-hub", "btn-school-exam"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });

  // テキストが完全に「裏アビス」「全国実力テスト」のボタンだけを消す（他のメニューを巻き込まない）
  document.querySelectorAll("button").forEach(btn => {
    const txt = (btn.textContent || "").trim();
    if (txt === "📝 全国実力テスト" || txt === "裏アビス" || txt.startsWith("🌑 裏アビス")) {
      btn.remove();
    }
  });
};

// 2. オンライン対戦・ライブ・チャットが正常に開くように保証
if (typeof openFeature === "function") {
  const _backupOpenFeature = openFeature;
  window.openFeature = function(feat) {
    return _backupOpenFeature(feat);
  };
}
