// 1. 余計なミニゲームボタン（アクション遊技場・寿司タワー・サドンデス・釣り・ボス戦）を完全消去
setInterval(() => {
  ["btn-arcade-hub", "btn-tower", "btn-sudden", "btn-fishing"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  document.querySelectorAll("button").forEach(b => {
    const t = b.textContent || "";
    if (t.includes("遊技場") || t.includes("寿司タワー") || t.includes("サドンデス") || t.includes("四天王ボス")) {
      b.remove();
    }
  });
}, 300);

// 2. 管理者ボタン押下後の邪魔な alert() ダイアログを廃止し、スマート通知に変更
function showQuickToast(msg) {
  const t = document.createElement("div");
  t.textContent = msg;
  t.style.cssText = "position:fixed;top:12%;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.92);color:#fef08a;border:2px solid #facc15;padding:10px 22px;border-radius:99px;font-weight:900;font-size:1rem;z-index:10050;pointer-events:none;box-shadow:0 8px 20px rgba(0,0,0,0.5);";
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1600);
}

window.execAdminAction = async function(act) {
  if (act === "money100k") { saveData.money += 100000; SFX.win(); persist(true); showQuickToast("💰 +10万円 追加！"); return; }
  if (act === "money1m")   { saveData.money += 1000000; SFX.win(); persist(true); showQuickToast("💰 +100万円 追加！"); return; }
  if (act === "money100m") { saveData.money += 100000000; SFX.win(); persist(true); showQuickToast("💎 +1億円 追加！"); return; }
  if (act === "rb1")       { saveData.rebirth = Math.min(100, (saveData.rebirth || 0) + 1); SFX.win(); persist(true); showQuickToast("⭐ 転生 ★" + saveData.rebirth + " 達成！"); return; }
  if (act === "rbmax")     { saveData.rebirth = 100; SFX.win(); persist(true); showQuickToast("👑 転生MAX ★100 達成！"); return; }
  if (act === "shop8")     { saveData.shopLv = 8; SFX.win(); persist(true); showQuickToast("🏪 店舗Lv.8 解放！"); return; }
  if (act === "ur")        { saveData.fighters.push({ id: "f_dragon", name: "銀河宇宙寿司ドラゴン", rarity: "UR", atk: 1500, lv: 10 }); SFX.win(); persist(true); showQuickToast("🐉 URドラゴン召喚！"); return; }
  if (act === "petmax")    { saveData.pet.lv = 99; SFX.win(); persist(true); showQuickToast("🦖 ペット最大Lv.99 達成！"); return; }
  if (act === "gift") {
    const v = prompt("全員配布金額:", "50000"); if (!v || isNaN(Number(v))) return;
    const add = Number(v);
    await pushCloud(db => { Object.values(db.users || {}).forEach(u => { u.money = Number(u.money || 0) + add; u.adminEditedAt = Date.now(); }); });
    saveData.money += add; persist(false); SFX.win(); showQuickToast("🧧 全員に " + add.toLocaleString() + "円 配布！"); return;
  }
  if (act === "tax") {
    await pushCloud(db => { Object.values(db.users || {}).forEach(u => { u.money = Math.floor(Number(u.money || 0) * 0.5); u.adminEditedAt = Date.now(); }); });
    SFX.win(); showQuickToast("💸 全員所持金50%徴収完了！"); return;
  }
  if (act === "banner") { const t = prompt("新しいバナー文字:", cloudCache.banner || ""); if (!t) return; await pushCloud(db => { db.banner = t; }); document.getElementById("top-banner").textContent = t; showQuickToast("📰 バナー変更完了！"); return; }
  if (act === "lock") { openModal("ロック設定", "<button class='w-btn w-blue' onclick='pushCloud(db=>{db.schoolLockMode=\"auto\"});closeModal();showQuickToast(\"自動ロック設定\")'>自動(平日1〜6限)</button> <button class='w-btn w-red' onclick='pushCloud(db=>{db.schoolLockMode=\"force_on\"});closeModal();showQuickToast(\"強制ロック発動\")'>強制ロック</button> <button class='w-btn w-green' onclick='pushCloud(db=>{db.schoolLockMode=\"force_off\"});closeModal();showQuickToast(\"常時開放設定\")'>常時開放</button>"); return; }
  if (act === "pass") { const p = prompt("新パスワード(4文字以上):"); if (!p || p.length < 4) return; const h = await sha256(p); localStorage.setItem("sushida3_local_admin_hash", h); await pushCloud(db => { db.adminHash = h; }); SFX.win(); showQuickToast("🔑 パスワード変更完了！"); return; }
  if (act === "voice") { const m = prompt("全員に読み上げる神の声:"); if (!m) return; await pushCloud(db => { db.godVoice = { id: "V_" + Date.now(), text: m, time: Date.now() }; }); SFX.win(); closeModal(); showQuickToast("📣 神の声を送信！"); return; }
  if (act === "event") { await pushCloud(db => { db.serverFeverUntil = Date.now() + 60000; }); SFX.win(); closeModal(); showQuickToast("🎉 60秒FEVER(単価3倍)発動！"); return; }
  if (act === "br") { await pushCloud(db => { db.battleRoyale = { id: "BR_" + Date.now(), endTime: Date.now() + 25000, scores: {} }; }); SFX.win(); closeModal(); showQuickToast("⚔️ 全員バトロワ開戦！"); return; }
  if (act === "drop") { await pushCloud(db => { db.treasureDrop = { id: "D_" + Date.now(), claimedBy: "", reward: 1000000, time: Date.now() }; }); SFX.win(); closeModal(); showQuickToast("🎁 黄金宝箱投下！"); return; }
  if (act === "daruma") { await pushCloud(db => { db.darumaFreeze = { id: "F_" + Date.now(), time: Date.now() }; }); SFX.win(); closeModal(); showQuickToast("🛑 だるまさんがころんだ発動！"); return; }
  if (act === "roulette") { if (typeof triggerServerRoulette === "function") triggerServerRoulette(); return; }
  if (act === "theme") { if (typeof openThemeJackMenu === "function") openThemeJackMenu(); return; }
  if (act === "monitor") { renderLiveMonitor(); return; }
  if (act === "troll") { renderTrollPanel(); return; }
  if (act === "users") { renderUserManagePanel(); return; }
};

// 3. プレイヤー管理の「オンライン / プレイ中 / ロビー待機中 / オフライン」をサーバーへ確実同期
setInterval(() => {
  if (typeof saveData === "undefined" || !saveData.uid) return;
  const isPlaying = typeof gState !== "undefined" && gState.active;
  const statusStr = isPlaying ? ("🟢 プレイ中（" + gState.course + " / " + gState.score.toLocaleString() + "円）") : "🟡 ロビー待機中";
  pushCloud(db => {
    db.users = db.users || {};
    if (db.users[saveData.uid]) {
      db.users[saveData.uid].liveStatus = statusStr;
      db.users[saveData.uid].lastActiveAt = Date.now();
    }
  });
}, 6000);

window.renderUserManagePanel = async function() {
  openModal("👤 プレイヤー一覧（リアルタイム状態同期中...）", "<p>最新状態を取得しています...</p>");
  await pullCloud();
  const now = Date.now();
  const rows = Object.values(cloudCache.users || {}).map(u => {
    const isBan = (cloudCache.banned || []).includes(u.uid);
    const rb = u.role === "sub" ? "[🛡️副] " : (u.role === "mini" ? "[🔰ミニ] " : "");
    const diff = now - (u.lastActiveAt || u.updatedAt || 0);
    const badge = diff < 25000 ? (u.liveStatus || "🟡 ロビー待機中") : "⚫ オフライン（" + Math.floor(diff / 60000) + "分前）";
    return "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div>" +
      "<div style='font-size:0.8rem;font-weight:bold;color:#0369a1;margin-bottom:2px;'>" + badge + "</div>" +
      rb + "<strong>" + u.name + "</strong> " + (isBan ? "<b style='color:red;'>[BAN]</b>" : "") +
      "<div style='font-size:0.82rem;'>所持: <b>" + Number(u.money || 0).toLocaleString() + "円</b> / 転生: <b>★" + (u.rebirth || 0) + "</b> / 店舗: <b>Lv." + (u.shopLv || 1) + "</b></div></div>" +
      "<button class='w-btn w-blue' style='padding:6px 12px;' onclick='openUserControlPad(\"" + u.uid + "\")'>⚙️ 個別操作盤</button></div>";
  }).join("");
  openModal("👤 プレイヤー一覧（リアルタイム状態監視）", rows || "<p>ユーザーなし</p>");
};
// 4. 超進化・本格5頭立て江戸前寿司ダービー（オッズ倍率・大逆転実況）
window.openSuperSushiDerby = function() {
  const horses = [
    { name: "① 本命・大間本マグロ号",   svg: "sushi_65", mult: 2.0 },
    { name: "② 対抗・とろサーモン号",   svg: "sushi_46", mult: 3.2 },
    { name: "③ 単穴・黄金バフンウニ号", svg: "sushi_64", mult: 5.0 },
    { name: "④ 伏兵・松葉ガニ甲羅号",   svg: "sushi_87", mult: 8.5 },
    { name: "⑤ 大穴・銀河大ボタンエビ", svg: "sushi_84", mult: 15.0 }
  ];

  const lanesHtml = horses.map((h, i) =>
    "<div style='background:linear-gradient(90deg,#14532d,#166534);border:2px solid #86efac;border-radius:8px;padding:4px 8px;margin-bottom:5px;position:relative;overflow:hidden;'>" +
    "<div style='display:flex;justify-content:space-between;font-size:0.78rem;color:#fef08a;font-weight:bold;'><span>" + h.name + "</span><span style='background:#b91c1c;color:#fff;padding:0 6px;border-radius:4px;'>単勝 " + h.mult.toFixed(1) + "倍</span></div>" +
    "<div style='height:46px;position:relative;border-bottom:2px dashed rgba(255,255,255,0.45);'>" +
    "<div id='sderby-r-" + i + "' style='position:absolute;left:0px;top:-18px;transform:scale(0.55);transform-origin:left center;transition:left 0.1s linear;'>" + renderSushiPlateArt(h.svg, i) + "</div>" +
    "<div style='position:absolute;right:6px;top:12px;color:#facc15;font-weight:900;font-size:0.8rem;'>🏁GOAL</div></div></div>"
  ).join("");

  const betBtns = horses.map((h, i) =>
    "<button class='w-btn w-green' style='padding:6px 9px;font-size:0.78rem;' onclick='runSuperSushiDerby(" + i + ",10000)'>" + h.name.slice(0, 6) + " (1万)</button>"
  ).join("");
  const betHighBtns = horses.map((h, i) =>
    "<button class='w-btn w-gold' style='padding:6px 9px;font-size:0.78rem;' onclick='runSuperSushiDerby(" + i + ",100000)'>" + h.name.slice(0, 6) + " (10万)</button>"
  ).join("");

  openModal("🏇 江戸前G1・極上寿司ダービー（5頭立て・大逆転実況）",
    "<div style='background:#0f172a;color:#38bdf8;padding:6px 10px;border-radius:8px;font-weight:bold;font-size:0.86rem;margin-bottom:8px;text-align:center;' id='sderby-live-msg'>🎺 ゲートイン完了！単勝馬券を選んで発走しよう！</div>" +
    lanesHtml +
    "<div style='margin-top:8px;font-size:0.8rem;font-weight:bold;text-align:center;'>▼ 10,000円ベット</div>" +
    "<div style='display:flex;gap:4px;flex-wrap:wrap;justify-content:center;margin-bottom:6px;'>" + betBtns + "</div>" +
    "<div style='font-size:0.8rem;font-weight:bold;text-align:center;'>▼ ハイレート 100,000円ベット</div>" +
    "<div style='display:flex;gap:4px;flex-wrap:wrap;justify-content:center;'>" + betHighBtns + "</div>"
  );
};

window.runSuperSushiDerby = function(pickIdx, bet) {
  if (saveData.money < bet) { SFX.miss(); showQuickToast("所持金が足りません！"); return; }
  if (activeInterval) return;
  saveData.money -= bet;
  persist(false);

  const horses = [
    { name: "① 本命・大間本マグロ号",   mult: 2.0,  spd: 12, burst: 0.16 },
    { name: "② 対抗・とろサーモン号",   mult: 3.2,  spd: 11, burst: 0.23 },
    { name: "③ 単穴・黄金バフンウニ号", mult: 5.0,  spd: 10, burst: 0.31 },
    { name: "④ 伏兵・松葉ガニ甲羅号",   mult: 8.5,  spd: 9,  burst: 0.38 },
    { name: "⑤ 大穴・銀河大ボタンエビ", mult: 15.0, spd: 8,  burst: 0.48 }
  ];
  const pos =;
  const msgEl = document.getElementById("sderby-live-msg");
  if (msgEl) msgEl.textContent = "🎺 ファンファーレ！全5頭一斉にスタートしました！！";
  SFX.win();

  activeInterval = setInterval(() => {
    let leader = 0, winner = -1;
    for (let i = 0; i < 5; i++) {
      const isSpurt = pos[i] > 180 && Math.random() < horses[i].burst;
      const step = horses[i].spd + Math.random() * 14 + (isSpurt ? 18 : 0);
      pos[i] += step;
      if (pos[i] > pos[leader]) leader = i;
      const el = document.getElementById("sderby-r-" + i);
      if (el) el.style.left = Math.min(340, pos[i]) + "px";
      if (pos[i] >= 340 && winner === -1) winner = i;
    }
    if (msgEl && winner === -1) {
      msgEl.textContent = pos[leader] > 210
        ? ("🔥 最後の直線！『" + horses[leader].name + "』が猛烈な末脚で先頭だーっ！！")
        : ("🏇 第3コーナー通過！現在先頭は『" + horses[leader].name + "』！");
    }
    if (winner !== -1) {
      clearInterval(activeInterval);
      activeInterval = null;
      if (winner === pickIdx) {
        const reward = Math.floor(bet * horses[winner].mult);
        saveData.money += reward; SFX.win();
        spawnParticles(["#facc15", "#22c55e", "#ef4444"], 55);
        if (msgEl) {
          msgEl.style.color = "#4ade80";
          msgEl.textContent = "🎉 1着『" + horses[winner].name + "』的中！！配当 +" + reward.toLocaleString() + "円 獲得！！";
        }
      } else {
        SFX.miss();
        if (msgEl) {
          msgEl.style.color = "#f87171";
          msgEl.textContent = "😢 1着は『" + horses[winner].name + "』でした！次は当てよう！";
        }
      }
      persist(true);
    }
  }, 100);
};

// 5. ガチャ種類を4部門に大幅増量
window.openMultiGachaHub = function() {
  openModal("🎰 江戸前・4大召喚ガチャセンター",
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:10px;'>" +
    "<button class='w-btn w-gold' style='padding:14px;' onclick='if(typeof renderHeirloomGachaHub===\"function\")renderHeirloomGachaHub();else renderGachaFeature();'>🏺 ① 伝説の家宝＆神具ガチャ<br><span style='font-size:0.78rem;'>(全15種・単価永続UP)</span></button>" +
    "<button class='w-btn w-red' style='padding:14px;' onclick='renderFighterMenu()'>🐉 ② 戦闘ファイター限界突破ガチャ<br><span style='font-size:0.78rem;'>(全16種・凸で上限Lv99)</span></button>" +
    "<button class='w-btn w-blue' style='padding:14px;' onclick='openSushiNetGacha()'>🍣 ③ 幻の高級寿司ネタ直出しガチャ<br><span style='font-size:0.78rem;'>(図鑑未所持ネタ＆熟練度★UP)</span></button>" +
    "<button class='w-btn w-purple' style='padding:14px;' onclick='openTitleAuraGacha()'>👑 ④ 伝説の称号＆二つ名ガチャ<br><span style='font-size:0.78rem;'>(全12種の激レア称号コレクション)</span></button></div>"
  );
};

window.openSushiNetGacha = function() {
  openModal("🍣 幻の高級寿司ネタ直出しガチャ（1回 15,000円）",
    "<div style='text-align:center;padding:10px;'>" +
    "<p style='margin-bottom:10px;font-size:0.88rem;'>全100種の寿司ネタからランダムで1貫ゲット！図鑑の食べた数＆★ランクが一気に上がります！</p>" +
    "<button class='w-btn w-blue' style='font-size:1.05rem;padding:10px 22px;' " + (saveData.money < 15000 ? "disabled" : "") + " onclick='pullSushiNetBox(1)'>🍣 寿司ネタガチャ 1回 (15,000円)</button> " +
    "<button class='w-btn w-gold' style='font-size:1.05rem;padding:10px 22px;' " + (saveData.money < 120000 ? "disabled" : "") + " onclick='pullSushiNetBox(10)'>✨ 10連寿司ガチャ (120,000円)</button></div>"
  );
};

window.pullSushiNetBox = function(times) {
  const cost = times === 10 ? 120000 : 15000;
  if (saveData.money < cost) return;
  saveData.money -= cost;
  saveData.zukan = saveData.zukan || {};
  const got = [];
  for (let i = 0; i < times; i++) {
    const s = SUSHI_DEX[Math.floor(Math.random() * SUSHI_DEX.length)];
    const z = saveData.zukan[s.id] || { count: 0, star: 0 };
    z.count += 3;
    z.star = Math.min(10, Math.floor(z.count / 3) + 1);
    saveData.zukan[s.id] = z;
    got.push("🍣 " + s.name + "（図鑑 ★" + z.star + "）");
  }
  SFX.win(); spawnParticles(["#38bdf8", "#facc15"], 45); persist(true);
  showQuickToast("🍣 寿司ネタ " + times + "連獲得！図鑑ランクUP！");
  openModal("🍣 寿司ネタガチャ獲得結果",
    "<div style='max-height:280px;overflow-y:auto;'>" + got.map(g => "<div class='list-card'><strong>" + g + "</strong></div>").join("") + "</div>" +
    "<div style='text-align:center;margin-top:10px;'><button class='w-btn w-blue' onclick='openSushiNetGacha()'>続けて引く</button></div>"
  );
};

window.openTitleAuraGacha = function() {
  const titlePool = [
    "🌟 銀河一の大トロ覇王", "🔥 音速の百貫マスター", "👑 黄金シャリの創世神",
    "💎 億万長者・銀座の帝王", "⚡ 雷神わさびスナイパー", "🐉 竜宮城の伝説板前",
    "🌈 虹色ガリ伝道師", "🛸 宇宙回転寿司総司令官", "⚔️ 無双の柳刃剣聖",
    "🏆 江戸前タイピング人間国宝", "🦊 黄金イクラの化身", "🌌 深淵アビス征服者"
  ];
  saveData.titles = saveData.titles || ["駆け出し板前"];
  const list = titlePool.map(t => {
    const has = saveData.titles.includes(t);
    return "<div class='list-card'><strong>" + (has ? t : "？？？未解放のレア称号") + "</strong><span>" + (has ? "✅ 獲得済" : "未獲得") + "</span></div>";
  }).join("");
  openModal("👑 伝説の称号＆二つ名ガチャ（1回 20,000円）",
    "<div style='text-align:center;margin-bottom:10px;'>" +
    "<button class='w-btn w-purple' style='font-size:1.05rem;padding:10px 24px;' " + (saveData.money < 20000 ? "disabled" : "") + " onclick='pullTitleBox()'>👑 称号ガチャを引く (20,000円)</button></div>" + list
  );
};

window.pullTitleBox = function() {
  if (saveData.money < 20000) return;
  saveData.money -= 20000;
  const titlePool = [
    "🌟 銀河一の大トロ覇王", "🔥 音速の百貫マスター", "👑 黄金シャリの創世神",
    "💎 億万長者・銀座の帝王", "⚡ 雷神わさびスナイパー", "🐉 竜宮城の伝説板前",
    "🌈 虹色ガリ伝道師", "🛸 宇宙回転寿司総司令官", "⚔️ 無双の柳刃剣聖",
    "🏆 江戸前タイピング人間国宝", "🦊 黄金イクラの化身", "🌌 深淵アビス征服者"
  ];
  const pick = titlePool[Math.floor(Math.random() * titlePool.length)];
  saveData.titles = saveData.titles || ["駆け出し板前"];
  if (!saveData.titles.includes(pick)) {
    saveData.titles.push(pick);
    showQuickToast("👑 新称号『" + pick + "』獲得！");
  } else {
    saveData.money += 10000;
    showQuickToast("💰 被り還元 +10,000円（" + pick + "）");
  }
  SFX.win(); persist(true); window.openTitleAuraGacha();
};

const _origOpenFeatureClean = openFeature;
openFeature = function(type) {
  if (type === "gacha") { window.openMultiGachaHub(); return; }
  if (type === "derby") { window.openSuperSushiDerby(); return; }
  _origOpenFeatureClean(type);
};
