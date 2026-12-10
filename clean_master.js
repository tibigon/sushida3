setInterval(() => {
  new Array("btn-arcade-hub", "btn-tower", "btn-sudden", "btn-fishing").forEach(id => {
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

function showQuickToast(msg) {
  const t = document.createElement("div");
  t.textContent = msg;
  t.style.cssText = "position:fixed;top:12%;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.94);color:#fef08a;border:2px solid #facc15;padding:10px 22px;border-radius:99px;font-weight:900;font-size:1rem;z-index:10050;pointer-events:none;box-shadow:0 8px 20px rgba(0,0,0,0.5);";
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
  if (act === "monitor") { renderLiveMonitor(); return; }
  if (act === "troll") { renderTrollPanel(); return; }
  if (act === "users") { renderUserManagePanel(); return; }
};

function syncMyOnlineStatus() {
  if (typeof saveData === "undefined" || !saveData.uid) return;
  const isPlaying = typeof gState !== "undefined" && gState.active;
  const statusStr = isPlaying ? ("🟢 プレイ中（" + gState.course + " / " + gState.score.toLocaleString() + "円）") : "🟡 オンライン（ロビー待機中）";
  pushCloud(db => {
    db.users = db.users || {};
    db.users[saveData.uid] = Object.assign({}, db.users[saveData.uid] || saveData, {
      uid: saveData.uid,
      name: saveData.name,
      money: saveData.money,
      rebirth: saveData.rebirth,
      shopLv: saveData.shopLv,
      liveStatus: statusStr,
      lastActiveAt: Date.now(),
      updatedAt: Date.now()
    });
  });
}
setTimeout(syncMyOnlineStatus, 1500);
setInterval(syncMyOnlineStatus, 5000);

function formatOfflineTime(diffMs) {
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return mins + "分前";
  const hours = Math.floor(mins / 60);
  if (hours < 24) return hours + "時間前";
  const days = Math.floor(hours / 24);
  return days + "日前";
}

window.renderUserManagePanel = async function() {
  openModal("👤 プレイヤー一覧（最新状態取得中...）", "<p>サーバーと同期しています...</p>");
  await pullCloud();
  const now = Date.now();
  const rows = Object.values(cloudCache.users || {}).map(u => {
    const isBan = (cloudCache.banned || new Array()).includes(u.uid);
    const rb = u.role === "sub" ? "[🛡️副] " : (u.role === "mini" ? "[🔰ミニ] " : "");
    const diff = now - (u.lastActiveAt || u.updatedAt || 0);
    const isOnline = diff < 25000;
    const badge = isOnline
      ? ("<span style='background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:99px;'>" + (u.liveStatus || "🟡 オンライン（ロビー待機中）") + "</span>")
      : ("<span style='background:#f1f5f9;color:#64748b;padding:2px 8px;border-radius:99px;'>⚫ オフライン（" + formatOfflineTime(diff) + "）</span>");
    return "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div>" +
      "<div style='font-size:0.8rem;font-weight:bold;margin-bottom:4px;'>" + badge + "</div>" +
      rb + "<strong>" + u.name + "</strong> " + (isBan ? "<b style='color:red;'>[BAN]</b>" : "") +
      "<div style='font-size:0.82rem;margin-top:2px;'>所持: <b>" + Number(u.money || 0).toLocaleString() + "円</b> / 転生: <b>★" + (u.rebirth || 0) + "</b> / 店舗: <b>Lv." + (u.shopLv || 1) + "</b></div></div>" +
      "<button class='w-btn w-blue' style='padding:6px 12px;' onclick='openUserControlPad(\"" + u.uid + "\")'>⚙️ 個別操作盤</button></div>";
  }).join("");
  openModal("👤 プレイヤー一覧（リアルタイム在席監視）", rows || "<p>ユーザーなし</p>");
};
window.openSuperSushiDerby = function() {
  const horses = new Array(
    { name: "① 本命・大間本マグロ号",   svg: "sushi_65", mult: 2.0 },
    { name: "② 対抗・とろサーモン号",   svg: "sushi_46", mult: 3.2 },
    { name: "③ 単穴・黄金バフンウニ号", svg: "sushi_64", mult: 5.0 },
    { name: "④ 伏兵・松葉ガニ甲羅号",   svg: "sushi_87", mult: 8.5 },
    { name: "⑤ 大穴・銀河大ボタンエビ", svg: "sushi_84", mult: 15.0 }
  );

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

  const horses = new Array(
    { name: "① 本命・大間本マグロ号",   mult: 2.0,  spd: 12, burst: 0.16 },
    { name: "② 対抗・とろサーモン号",   mult: 3.2,  spd: 11, burst: 0.23 },
    { name: "③ 単穴・黄金バフンウニ号", mult: 5.0,  spd: 10, burst: 0.31 },
    { name: "④ 伏兵・松葉ガニ甲羅号",   mult: 8.5,  spd: 9,  burst: 0.38 },
    { name: "⑤ 大穴・銀河大ボタンエビ", mult: 15.0, spd: 8,  burst: 0.48 }
  );
  const pos = new Array(0, 0, 0, 0, 0);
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
        spawnParticles(new Array("#facc15", "#22c55e", "#ef4444"), 55);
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

const SUPER_TREASURES_24 = new Array(
  { id: "tr_01", name: "職人の竹巻きす",         rarity: "N",   bonus: 5 },
  { id: "tr_02", name: "檜の特製まな板",         rarity: "N",   bonus: 8 },
  { id: "tr_03", name: "江戸前・朱塗り醤油皿",   rarity: "N",   bonus: 10 },
  { id: "tr_04", name: "秘伝の赤酢樽",           rarity: "N",   bonus: 12 },
  { id: "tr_05", name: "本わさび専用おろし金",   rarity: "R",   bonus: 15 },
  { id: "tr_06", name: "有田焼・大漁湯呑み",     rarity: "R",   bonus: 18 },
  { id: "tr_07", name: "築地市場の競り鐘",       rarity: "R",   bonus: 22 },
  { id: "tr_08", name: "職人の純白はちまき",     rarity: "R",   bonus: 25 },
  { id: "tr_09", name: "関孫六・鋼の柳刃包丁",   rarity: "SR",  bonus: 35 },
  { id: "tr_10", name: "純銀製の高級寿司下駄",   rarity: "SR",  bonus: 40 },
  { id: "tr_11", name: "黄金のしゃもじ",         rarity: "SR",  bonus: 45 },
  { id: "tr_12", name: "極上本鮪の解体鋸",       rarity: "SR",  bonus: 50 },
  { id: "tr_13", name: "竜宮城の真珠大皿",       rarity: "SSR", bonus: 70 },
  { id: "tr_14", name: "大間マグロ黄金トロフィー", rarity: "SSR", bonus: 85 },
  { id: "tr_15", name: "人間国宝の秘伝タレ壺",   rarity: "SSR", bonus: 100 },
  { id: "tr_16", name: "七福神の宝船寿司桶",     rarity: "SSR", bonus: 120 },
  { id: "tr_17", name: "天照の包丁・極み",       rarity: "UR",  bonus: 160 },
  { id: "tr_18", name: "海神ポセイドンの三叉槍", rarity: "UR",  bonus: 200 },
  { id: "tr_19", name: "鳳凰の黄金羽根扇",       rarity: "UR",  bonus: 240 },
  { id: "tr_20", name: "深淵竜王の逆鱗まな板",   rarity: "UR",  bonus: 280 },
  { id: "tr_21", name: "銀河宇宙マグロ王冠",     rarity: "LR",  bonus: 350 },
  { id: "tr_22", name: "創世神・無限寿司の巻物", rarity: "LR",  bonus: 450 },
  { id: "tr_23", name: "全宇宙回転寿司の核",     rarity: "LR",  bonus: 600 },
  { id: "tr_24", name: "時空超越・神々の宴皿",   rarity: "LR",  bonus: 800 }
);

window.openDeluxeTreasureGacha = function() {
  saveData.gachaBox = saveData.gachaBox || new Array();
  let totalB = 0;
  saveData.gachaBox.forEach(id => {
    const it = SUPER_TREASURES_24.find(x => x.id === id);
    if (it) totalB += it.bonus;
  });
  const rCol = { N: "#475569", R: "#0284c7", SR: "#7c3aed", SSR: "#d97706", UR: "#dc2626", LR: "#db2777" };
  const listHtml = SUPER_TREASURES_24.map(h => {
    const has = saveData.gachaBox.includes(h.id);
    return "<div class='list-card' style='opacity:" + (has ? "1" : "0.55") + ";background:" + (has ? "#fffbeb" : "#f1f5f9") + ";'>" +
      "<div><span style='background:" + rCol[h.rarity] + ";color:#fff;padding:2px 6px;border-radius:4px;font-size:0.75rem;font-weight:bold;'>" + h.rarity + "</span> " +
      "<strong>" + (has ? h.name : "？？？未発見の家宝") + "</strong> <span style='color:#b45309;font-size:0.82rem;'>(単価 +" + h.bonus + "%)</span></div>" +
      "<span>" + (has ? "✅ 所持済" : "未所持") + "</span></div>";
  }).join("");

  openModal("🎰 江戸前・超豪華家宝＆神具召喚ガチャ（全24種）",
    "<div style='background:linear-gradient(135deg,#312e81,#881337);color:#fff;padding:12px;border-radius:12px;text-align:center;margin-bottom:12px;border:3px solid #facc15;'>" +
    "<div style='font-size:1.05rem;font-weight:900;color:#fef08a;'>所持家宝の合計単価ボーナス：現在 ＋" + totalB + "% UP！</div>" +
    "<div style='font-size:0.8rem;color:#e2e8f0;margin:4px 0 8px;'>全24種の神具を集めて単価を極限まで引き上げろ！（被りは+15,000円還元）</div>" +
    "<div style='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;'>" +
    "<button class='w-btn w-gold' style='font-size:1rem;padding:9px 18px;' " + (saveData.money < 25000 ? "disabled" : "") + " onclick='runDeluxeGachaAnim(1)'>🎰 1回召喚 (25,000円)</button>" +
    "<button class='w-btn w-red' style='font-size:1rem;padding:9px 18px;' " + (saveData.money < 220000 ? "disabled" : "") + " onclick='runDeluxeGachaAnim(10)'>🌈 10連虹色召喚 (220,000円)</button></div></div>" +
    listHtml
  );
};

window.runDeluxeGachaAnim = function(times) {
  const cost = times === 10 ? 220000 : 25000;
  if (saveData.money < cost) return;
  saveData.money -= cost;
  saveData.gachaBox = saveData.gachaBox || new Array();

  const pulled = new Array();
  let bestRank = 0;
  const rankOrd = { N: 1, R: 2, SR: 3, SSR: 4, UR: 5, LR: 6 };

  for (let i = 0; i < times; i++) {
    const r = Math.random() * 100;
    let rar = "N";
    if (r < 2.5) rar = "LR";
    else if (r < 9) rar = "UR";
    else if (r < 24) rar = "SSR";
    else if (r < 52) rar = "SR";
    else if (r < 78) rar = "R";
    if (rankOrd[rar] > bestRank) bestRank = rankOrd[rar];
    const pool = SUPER_TREASURES_24.filter(x => x.rarity === rar);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const isNew = !saveData.gachaBox.includes(pick.id);
    if (isNew) saveData.gachaBox.push(pick.id);
    else saveData.money += 15000;
    pulled.push({ item: pick, isNew: isNew });
  }
  persist(true);

  const ov = document.createElement("div");
  ov.style.cssText = "position:fixed;inset:0;background:radial-gradient(circle,#1e1b4b,#020617);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:10060;text-align:center;padding:20px;";
  ov.innerHTML = "<div id='dg-orb' style='width:110px;height:110px;border-radius:50%;background:radial-gradient(circle,#fff,#38bdf8,#1d4ed8);box-shadow:0 0 40px #38bdf8;display:flex;align-items:center;justify-content:center;font-size:3rem;'>🔮</div>" +
    "<h2 id='dg-txt' style='font-size:1.7rem;color:#7dd3fc;margin-top:16px;'>神具召喚の儀式 開始……！</h2>";
  document.body.appendChild(ov);
  SFX.type();

   setTimeout(() => {
    SFX.eat();
    const orb = document.getElementById("dg-orb");
    const txt = document.getElementById("dg-txt");
    if (orb) {
      orb.style.background = bestRank >= 5 ? "radial-gradient(circle,#fff,#facc15,#db2777)" : "radial-gradient(circle,#fff,#fef08a,#d97706)";
      orb.style.boxShadow = bestRank >= 5 ? "0 0 70px #facc15" : "0 0 50px #f59e0b";
      orb.textContent = bestRank >= 6 ? "👑" : (bestRank >= 5 ? "🌈" : "✨");
    }
    if (txt) {
      txt.style.color = bestRank >= 5 ? "#facc15" : "#fef08a";
      txt.textContent = bestRank >= 6 ? "⚡⚡ 創世神 LR 神具降臨確定！！ ⚡⚡" : (bestRank >= 5 ? "🌈 虹色昇格！！UR 神具確定！！ 🌈" : "✨ 黄金昇格！！レア家宝確定！！ ✨");
    }
    spawnParticles(new Array("#facc15", "#ef4444", "#38bdf8", "#a855f7"), 85);
  }, 950);

  setTimeout(() => {
    ov.remove();
    SFX.win();
    const rCol = { N: "#475569", R: "#0284c7", SR: "#7c3aed", SSR: "#d97706", UR: "#dc2626", LR: "#db2777" };
    const resHtml = "<div style='max-height:300px;overflow-y:auto;'>" +
      pulled.map(p =>
        "<div class='list-card'><div><span style='background:" + rCol[p.item.rarity] + ";color:#fff;padding:2px 6px;border-radius:4px;font-size:0.75rem;'>" + p.item.rarity + "</span> " +
        "<strong>" + p.item.name + "</strong> (単価 +" + p.item.bonus + "%)</div>" +
        "<span>" + (p.isNew ? "🎉NEW!" : "💰+1.5万円") + "</span></div>"
      ).join("") + "</div>" +
      "<div style='text-align:center;margin-top:10px;'><button class='w-btn w-gold' onclick='openDeluxeTreasureGacha()'>家宝図鑑へ戻る</button></div>";
    openModal("🌈 召喚結果（" + times + "連）", resHtml);
  }, 2100);
};

const _origOpenFeatureClean = openFeature;
openFeature = function(type) {
  if (type === "gacha") { window.openDeluxeTreasureGacha(); return; }
  if (type === "derby") { window.openSuperSushiDerby(); return; }
  _origOpenFeatureClean(type);
};
// 1. 放置バイトの大幅弱体化（インフレ抑制・適正バランス化）
const NERFED_STAFF_LIST = new Array(
  { id: "st_1", name: "見習いホールスタッフ", icon: "🧑‍🍳", baseCost: 12000,    incomePerSec: 8 },
  { id: "st_2", name: "ベテラン高速皿洗い",   icon: "🧼", baseCost: 60000,    incomePerSec: 40 },
  { id: "st_3", name: "江戸前・熟練板前職人", icon: "🔪", baseCost: 250000,   incomePerSec: 180 },
  { id: "st_4", name: "超特急バイク配達隊長", icon: "🛵", baseCost: 1000000,  incomePerSec: 750 },
  { id: "st_5", name: "全自動寿司握りロボ",   icon: "🤖", baseCost: 4000000,  incomePerSec: 3000 },
  { id: "st_6", name: "銀河AI寿司総支配人",   icon: "👑", baseCost: 15000000, incomePerSec: 12000 }
);

window.getTotalIdleIncomePerSec = function() {
  saveData.staffLvs = saveData.staffLvs || {};
  let sum = 0;
  NERFED_STAFF_LIST.forEach(s => {
    sum += s.incomePerSec * (saveData.staffLvs[s.id] || 0);
  });
  return sum;
};

window.renderIdleBaitOffice = function() {
  saveData.staffLvs = saveData.staffLvs || {};
  const perSec = window.getTotalIdleIncomePerSec();
  const activeWorkers = NERFED_STAFF_LIST.filter(s => (saveData.staffLvs[s.id] || 0) > 0);
  const sceneHtml = activeWorkers.length
    ? activeWorkers.map(s => "<span style='margin:0 8px;font-size:1.5rem;'>" + s.icon + "<b style='font-size:0.75rem;'>Lv." + saveData.staffLvs[s.id] + "</b></span>").join("")
    : "<span style='color:#64748b;font-size:0.85rem;'>まだアルバイトがいません</span>";

  const rows = NERFED_STAFF_LIST.map(s => {
    const lv = saveData.staffLvs[s.id] || 0;
    const cost = Math.floor(s.baseCost * Math.pow(1.35, lv));
    return "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div>" +
      "<span style='font-size:1.2rem;'>" + s.icon + "</span> <strong>" + s.name + "</strong> (Lv." + lv + ")" +
      "<div style='font-size:0.8rem;color:#15803d;'>自動収入: +" + (s.incomePerSec * lv).toLocaleString() + "円/秒（次Lv +" + s.incomePerSec.toLocaleString() + "円/秒）</div></div>" +
      "<button class='w-btn w-green' " + (saveData.money < cost ? "disabled" : "") + " onclick='buyNerfedStaff(\"" + s.id + "\"," + cost + ")'>" +
      (lv === 0 ? "雇用" : "LvUP") + " (" + cost.toLocaleString() + "円)</button></div>";
  }).join("");

  openModal("💼 放置アルバイト経営（バランス調整版）",
    "<div style='background:#fffbeb;border:2px solid #d97706;border-radius:10px;padding:10px;text-align:center;margin-bottom:10px;'>" +
    "<div style='font-weight:bold;color:#b45309;margin-bottom:4px;'>🏮 店内稼働状況（毎秒自動収入: +" + perSec.toLocaleString() + " 円/秒）</div>" +
    "<div>" + sceneHtml + "</div></div>" + rows
  );
};

window.buyNerfedStaff = function(id, cost) {
  if (saveData.money < cost) return;
  saveData.money -= cost;
  saveData.staffLvs = saveData.staffLvs || {};
  saveData.staffLvs[id] = (saveData.staffLvs[id] || 0) + 1;
  SFX.win(); persist(true); window.renderIdleBaitOffice();
};

// 2. やりこみ実績ミッション（全10種・達成で永続単価+10%ずつ加算）
const ACHIEVEMENTS_10 = new Array(
  { id: "ac_1",  name: "初めての千本ノック", desc: "累計 1,000 打鍵を達成",      check: () => (saveData.totalTyped || 0) >= 1000,   reward: 20000 },
  { id: "ac_2",  name: "神速の万打鍵職人",   desc: "累計 10,000 打鍵を達成",     check: () => (saveData.totalTyped || 0) >= 10000,  reward: 150000 },
  { id: "ac_3",  name: "転生の始まり",       desc: "転生 ★1 を達成",             check: () => (saveData.rebirth || 0) >= 1,         reward: 50000 },
  { id: "ac_4",  name: "輪廻の超越者",       desc: "転生 ★20 を達成",            check: () => (saveData.rebirth || 0) >= 20,        reward: 1000000 },
  { id: "ac_5",  name: "転生カンスト神",     desc: "転生 ★100 を達成",           check: () => (saveData.rebirth || 0) >= 100,       reward: 10000000 },
  { id: "ac_6",  name: "銀座の億万長者",     desc: "所持金 1,000万円 を突破",    check: () => (saveData.money || 0) >= 10000000,    reward: 500000 },
  { id: "ac_7",  name: "家宝コレクター",     desc: "家宝・神具を 12種 集める",   check: () => (saveData.gachaBox || new Array()).length >= 12, reward: 300000 },
  { id: "ac_8",  name: "神具コンプリート",   desc: "家宝・神具を 全24種 集める", check: () => (saveData.gachaBox || new Array()).length >= 24, reward: 5000000 },
  { id: "ac_9",  name: "竜宮城制覇",         desc: "表ダンジョン 50層 到達",     check: () => (saveData.dungeonFloor || 1) >= 50,   reward: 400000 },
  { id: "ac_10", name: "深淵アビスの覇王",   desc: "裏アビス 50層 到達",         check: () => (saveData.abyssFloor || 1) >= 50,     reward: 2000000 }
);

window.openAchievementsModal = function() {
  saveData.claimedAch = saveData.claimedAch || new Array();
  const rows = ACHIEVEMENTS_10.map(a => {
    const done = a.check();
    const claimed = saveData.claimedAch.includes(a.id);
    return "<div class='list-card' style='background:" + (claimed ? "#f0fdf4" : "#fff") + ";'>" +
      "<div><strong>🏆 " + a.name + "</strong> <span style='font-size:0.8rem;color:#64748b;'>(" + a.desc + ")</span>" +
      "<div style='font-size:0.8rem;color:#b45309;'>報酬: +" + a.reward.toLocaleString() + "円 ＋ 永続単価 +10%</div></div>" +
      "<button class='w-btn " + (claimed ? "w-gray" : (done ? "w-gold" : "w-blue")) + "' " + (!done || claimed ? "disabled" : "") +
      " onclick='claimAchReward(\"" + a.id + "\"," + a.reward + ")'>" + (claimed ? "受取済" : (done ? "報酬受取！" : "未達成")) + "</button></div>";
  }).join("");
  openModal("🏆 寿司神の試練・やりこみ実績（達成数: " + saveData.claimedAch.length + " / 10）", rows);
};

window.claimAchReward = function(id, reward) {
  saveData.claimedAch = saveData.claimedAch || new Array();
  if (saveData.claimedAch.includes(id)) return;
  saveData.claimedAch.push(id);
  saveData.money += reward;
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  saveData.skills.goldUp = (saveData.skills.goldUp || 0) + 1;
  SFX.win(); spawnParticles(new Array("#facc15", "#22c55e"), 45); persist(true);
  showQuickToast("🏆 実績達成！+" + reward.toLocaleString() + "円 ＆ 単価+10%！");
  window.openAchievementsModal();
};

// 3. 無限エンドレス・サバイバルモード（1皿ごとに+1.2秒回復で限界挑戦）
window.startEndlessSurvival = function() {
  let plates = 0, time = 15.0, word = SUSHI_DEX[0], eng = null;
  function nextW() {
    const p = getCoursePool("normal");
    word = p[Math.floor(Math.random() * p.length)];
    eng = createTypingEngine(word.kana);
  }
  nextW();

  function draw() {
    const modal = document.getElementById("modal-box");
    if (modal && modal.style.display === "none") { clearInterval(activeInterval); return; }
    const d = eng.getDisplay();
    document.getElementById("modal-title").textContent = "♾️ 無限サバイバル（記録: " + plates + "皿 / 自己ベスト: " + (saveData.endlessBest || 0) + "皿）";
    document.getElementById("modal-body").innerHTML =
      "<div style='background:#0f172a;color:#fff;border:3px solid #ef4444;border-radius:12px;padding:14px;text-align:center;'>" +
      "<div style='font-size:1.3rem;font-weight:900;color:#facc15;'>残り時間: " + time.toFixed(1) + " 秒（1皿ごとに +1.2秒回復！）</div>" +
      "<div style='margin:6px 0;'>" + renderSushiPlateArt(word.svg || word.id, word.plateTier || 1) + "</div>" +
      "<div class='jp-target'>" + word.name + "</div>" +
      "<div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>";
    document.getElementById("modal-box").style.display = "flex";
  }

  clearInterval(activeInterval);
  window._rpgKeyFn = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") {
        SFX.eat(); plates++; time = Math.min(20.0, time + 1.2);
        if (plates > (saveData.endlessBest || 0)) saveData.endlessBest = plates;
        nextW();
      }
      draw();
    } else SFX.miss();
  };
  draw();

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null; window._rpgKeyFn = null;
      const prize = plates * 2500;
      saveData.money += prize; SFX.win(); persist(true);
      showQuickToast("♾️ サバイバル記録 " + plates + "皿！+" + prize.toLocaleString() + "円！");
      closeModal();
    } else draw();
  }, 100);
};

// 左下バーに「🏆 実績」「♾️ 無限サバイバル」ボタンを追加
setInterval(() => {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-ach-hub")) {
    const b1 = document.createElement("button");
    b1.id = "btn-ach-hub"; b1.className = "corner-btn cb-gold";
    b1.textContent = "🏆 やりこみ実績"; b1.onclick = window.openAchievementsModal;
    leftCorner.appendChild(b1);

    const b2 = document.createElement("button");
    b2.id = "btn-endless-hub"; b2.className = "corner-btn cb-cyan";
    b2.style.background = "linear-gradient(135deg,#b91c1c,#7f1d1d)";
    b2.textContent = "♾️ 無限サバイバル"; b2.onclick = window.startEndlessSurvival;
    leftCorner.appendChild(b2);
  }
}, 1000);
// 4. やりこみ要素③：全国47都道府県・寿司チェーン全国制覇マップ
const PREFECTURES_47 = new Array(
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県",
  "三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県",
  "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県",
  "福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"
);

window.openJapanConquestModal = function() {
  saveData.conqueredPrefs = saveData.conqueredPrefs || new Array();
  const count = saveData.conqueredPrefs.length;
  const nextCost = Math.floor(30000 * Math.pow(1.18, count));

  const gridHtml = "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;max-height:310px;overflow-y:auto;'>" +
    PREFECTURES_47.map((pref, idx) => {
      const owned = saveData.conqueredPrefs.includes(pref);
      const canBuy = !owned && idx === count && saveData.money >= nextCost;
      return "<button class='w-btn " + (owned ? "w-gold" : (canBuy ? "w-green" : "w-gray")) + "' " +
        "style='padding:8px 4px;font-size:0.78rem;' " + (!canBuy ? "disabled" : "") +
        " onclick='conquerPrefecture(\"" + pref + "\"," + nextCost + ")'>" +
        (owned ? "✅ " : (idx === count ? "🚩 " : "🔒 ")) + pref + "</button>";
    }).join("") + "</div>";

  openModal("🗾 全国47都道府県・寿司チェーン制覇（" + count + " / 47 制覇）",
    "<div style='background:#fffbeb;border:2px solid #f59e0b;border-radius:10px;padding:10px;margin-bottom:10px;text-align:center;'>" +
    "<div style='font-weight:bold;color:#b45309;'>現在の全国制覇ボーナス：全お皿単価 ＋" + (count * 5) + "% UP！（最大 +235%）</div>" +
    "<div style='font-size:0.82rem;color:#555;margin-top:4px;'>" +
    (count < 47 ? ("次の出店先『<strong>" + PREFECTURES_47[count] + "</strong>』出店費用: <strong>" + nextCost.toLocaleString() + " 円</strong>") : "🎉 祝・全国47都道府県完全制覇達成！！") +
    "</div></div>" + gridHtml
  );
};

window.conquerPrefecture = function(pref, cost) {
  saveData.conqueredPrefs = saveData.conqueredPrefs || new Array();
  if (saveData.conqueredPrefs.includes(pref) || saveData.money < cost) return;
  saveData.money -= cost;
  saveData.conqueredPrefs.push(pref);
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  saveData.skills.goldUp = (saveData.skills.goldUp || 0) + 0.5;
  if (saveData.conqueredPrefs.length === 47) {
    saveData.titles = saveData.titles || new Array("駆け出し板前");
    if (!saveData.titles.includes("👑 日本全国寿司チェーン総帥")) {
      saveData.titles.push("👑 日本全国寿司チェーン総帥");
    }
    showQuickToast("🎉 全国47都道府県制覇！特別称号獲得！");
  } else {
    showQuickToast("🗾 『" + pref + "』に新店舗を出店！（単価 +5%）");
  }
  SFX.win(); spawnParticles(new Array("#facc15", "#22c55e"), 40); persist(true);
  window.openJapanConquestModal();
};

// 左下バーに「🗾 全国制覇」ボタンを追加
setInterval(() => {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-japan-hub")) {
    const b = document.createElement("button");
    b.id = "btn-japan-hub";
    b.className = "corner-btn cb-green";
    b.style.background = "linear-gradient(135deg,#059669,#047857)";
    b.textContent = "🗾 全国47都道府県制覇";
    b.onclick = window.openJapanConquestModal;
    leftCorner.appendChild(b);
  }
}, 1000);
// 1. 「制限時間追加（連打による時間回復・時間延長）」の完全廃止 ＆ 「豊洲セリ」削除
setInterval(() => {
  ["btn-toyosu-hub", "btn-endless-hub"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  // ゲーム中の連打メーターによる時間追加を無効化（常に0固定）
  if (typeof saveData !== "undefined" && saveData.skills) {
    saveData.skills.timeUp = 0;
  }
  const marks = document.querySelector(".streak-marks");
  if (marks) {
    marks.innerHTML = "<span>🔥 コンボ加速</span><span>⚡ フィーバー接近</span>";
  }
}, 400);

// 制限時間追加が一切発生しないようにゲームタイマー制御を上書き
if (typeof gState !== "undefined") {
  let _lastFixedTime = 0;
  setInterval(() => {
    if (!gState.active) { _lastFixedTime = 0; return; }
    if (_lastFixedTime > 0 && gState.timeLeft > _lastFixedTime) {
      gState.timeLeft = _lastFixedTime;
    }
    _lastFixedTime = gState.timeLeft;
  }, 50);
}

// 2. 新やりこみ要素：「🏯 江戸前・伝説の宝物庫コレクション（全12種）」
const LEGEND_RELICS_12 = new Array(
  { id: "rl_1",  name: "🗡️ 初代親方の柳刃包丁",   cond: "累計 500 打鍵達成",       ok: () => (saveData.totalTyped || 0) >= 500 },
  { id: "rl_2",  name: "🍵 黄金の特上あがり湯呑", cond: "累計 2,500 打鍵達成",     ok: () => (saveData.totalTyped || 0) >= 2500 },
  { id: "rl_3",  name: "🔥 炎の高速握り手甲",     cond: "最大コンボ 50 達成",      ok: () => (saveData.maxCombo || 0) >= 50 },
  { id: "rl_4",  name: "⚡ 雷神の百連打はちまき", cond: "最大コンボ 150 達成",     ok: () => (saveData.maxCombo || 0) >= 150 },
  { id: "rl_5",  name: "🏪 繁盛店の招き猫・金",   cond: "店舗 Lv.5 到達",          ok: () => (saveData.shopLv || 1) >= 5 },
  { id: "rl_6",  name: "🛸 銀河本店の宇宙看板",   cond: "店舗 Lv.8（最大）到達",   ok: () => (saveData.shopLv || 1) >= 8 },
  { id: "rl_7",  name: "⭐ 輪廻転生の勾玉",       cond: "転生 ★5 達成",            ok: () => (saveData.rebirth || 0) >= 5 },
  { id: "rl_8",  name: "👑 創世神の黄金王冠",     cond: "転生 ★50 達成",           ok: () => (saveData.rebirth || 0) >= 50 },
  { id: "rl_9",  name: "📖 江戸前寿司大百科",     cond: "図鑑 30種類 発見",        ok: () => Object.keys(saveData.zukan || {}).length >= 30 },
  { id: "rl_10", name: "🌟 全ネタ制覇の巻物",     cond: "図鑑 80種類 発見",        ok: () => Object.keys(saveData.zukan || {}).length >= 80 },
  { id: "rl_11", name: "🗾 日本列島黄金地図",     cond: "全国 20都道府県 制覇",    ok: () => (saveData.conqueredPrefs || new Array()).length >= 20 },
  { id: "rl_12", name: "💎 天下統一の寿司神印",   cond: "全国 47都道府県 完全制覇",ok: () => (saveData.conqueredPrefs || new Array()).length >= 47 }
);

window.openRelicVaultModal = function() {
  saveData.unlockedRelics = saveData.unlockedRelics || new Array();
  let newlyUnlocked = 0;
  LEGEND_RELICS_12.forEach(r => {
    if (r.ok() && !saveData.unlockedRelics.includes(r.id)) {
      saveData.unlockedRelics.push(r.id);
      saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
      saveData.skills.goldUp = (saveData.skills.goldUp || 0) + 1.5;
      newlyUnlocked++;
    }
  });
  if (newlyUnlocked > 0) {
    SFX.win(); spawnParticles(new Array("#facc15", "#22c55e"), 45); persist(true);
    showQuickToast("🏯 伝説の家宝を " + newlyUnlocked + "個 新たに解放！（単価UP）");
  }

  const cnt = saveData.unlockedRelics.length;
  const rows = LEGEND_RELICS_12.map(r => {
    const has = saveData.unlockedRelics.includes(r.id);
    return "<div class='list-card' style='background:" + (has ? "#fffbeb" : "#f1f5f9") + ";opacity:" + (has ? "1" : "0.65") + ";'>" +
      "<div><strong>" + r.name + "</strong> <span style='font-size:0.8rem;color:#64748b;'>（条件: " + r.cond + "）</span>" +
      "<div style='font-size:0.8rem;color:#b45309;'>効果: 全お皿単価 +15% 永続UP</div></div>" +
      "<span style='font-weight:bold;color:" + (has ? "#16a34a" : "#64748b") + ";'>" + (has ? "✅ 解放済" : "🔒 未達成") + "</span></div>";
  }).join("");

  openModal("🏯 江戸前・伝説の宝物庫（解放数: " + cnt + " / 12 | 単価 +" + (cnt * 15) + "%）", rows);
};

// 左下バーに「🏯 伝説の宝物庫」ボタンを追加
setInterval(() => {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-relic-vault")) {
    const b = document.createElement("button");
    b.id = "btn-relic-vault";
    b.className = "corner-btn cb-gold";
    b.style.background = "linear-gradient(135deg,#b45309,#78350f)";
    b.style.color = "#fef08a";
    b.textContent = "🏯 伝説の宝物庫(12種)";
    b.onclick = window.openRelicVaultModal;
    leftCorner.appendChild(b);
  }
}, 1000);
// 1. 「制限時間追加（連打による時間回復・時間延長）」の完全廃止 ＆ 「豊洲セリ」削除
setInterval(() => {
  ["btn-toyosu-hub", "btn-endless-hub"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.remove();
  });
  // ゲーム中の連打メーターによる時間追加を無効化（常に0固定）
  if (typeof saveData !== "undefined" && saveData.skills) {
    saveData.skills.timeUp = 0;
  }
  const marks = document.querySelector(".streak-marks");
  if (marks) {
    marks.innerHTML = "<span>🔥 コンボ加速</span><span>⚡ フィーバー接近</span>";
  }
}, 400);

// 制限時間追加が一切発生しないようにゲームタイマー制御を上書き
if (typeof gState !== "undefined") {
  let _lastFixedTime = 0;
  setInterval(() => {
    if (!gState.active) { _lastFixedTime = 0; return; }
    if (_lastFixedTime > 0 && gState.timeLeft > _lastFixedTime) {
      gState.timeLeft = _lastFixedTime;
    }
    _lastFixedTime = gState.timeLeft;
  }, 50);
}

// 2. 新やりこみ要素：「🏯 江戸前・伝説の宝物庫コレクション（全12種）」
const LEGEND_RELICS_12 = new Array(
  { id: "rl_1",  name: "🗡️ 初代親方の柳刃包丁",   cond: "累計 500 打鍵達成",       ok: () => (saveData.totalTyped || 0) >= 500 },
  { id: "rl_2",  name: "🍵 黄金の特上あがり湯呑", cond: "累計 2,500 打鍵達成",     ok: () => (saveData.totalTyped || 0) >= 2500 },
  { id: "rl_3",  name: "🔥 炎の高速握り手甲",     cond: "最大コンボ 50 達成",      ok: () => (saveData.maxCombo || 0) >= 50 },
  { id: "rl_4",  name: "⚡ 雷神の百連打はちまき", cond: "最大コンボ 150 達成",     ok: () => (saveData.maxCombo || 0) >= 150 },
  { id: "rl_5",  name: "🏪 繁盛店の招き猫・金",   cond: "店舗 Lv.5 到達",          ok: () => (saveData.shopLv || 1) >= 5 },
  { id: "rl_6",  name: "🛸 銀河本店の宇宙看板",   cond: "店舗 Lv.8（最大）到達",   ok: () => (saveData.shopLv || 1) >= 8 },
  { id: "rl_7",  name: "⭐ 輪廻転生の勾玉",       cond: "転生 ★5 達成",            ok: () => (saveData.rebirth || 0) >= 5 },
  { id: "rl_8",  name: "👑 創世神の黄金王冠",     cond: "転生 ★50 達成",           ok: () => (saveData.rebirth || 0) >= 50 },
  { id: "rl_9",  name: "📖 江戸前寿司大百科",     cond: "図鑑 30種類 発見",        ok: () => Object.keys(saveData.zukan || {}).length >= 30 },
  { id: "rl_10", name: "🌟 全ネタ制覇の巻物",     cond: "図鑑 80種類 発見",        ok: () => Object.keys(saveData.zukan || {}).length >= 80 },
  { id: "rl_11", name: "🗾 日本列島黄金地図",     cond: "全国 20都道府県 制覇",    ok: () => (saveData.conqueredPrefs || new Array()).length >= 20 },
  { id: "rl_12", name: "💎 天下統一の寿司神印",   cond: "全国 47都道府県 完全制覇",ok: () => (saveData.conqueredPrefs || new Array()).length >= 47 }
);

window.openRelicVaultModal = function() {
  saveData.unlockedRelics = saveData.unlockedRelics || new Array();
  let newlyUnlocked = 0;
  LEGEND_RELICS_12.forEach(r => {
    if (r.ok() && !saveData.unlockedRelics.includes(r.id)) {
      saveData.unlockedRelics.push(r.id);
      saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
      saveData.skills.goldUp = (saveData.skills.goldUp || 0) + 1.5;
      newlyUnlocked++;
    }
  });
  if (newlyUnlocked > 0) {
    SFX.win(); spawnParticles(new Array("#facc15", "#22c55e"), 45); persist(true);
    showQuickToast("🏯 伝説の家宝を " + newlyUnlocked + "個 新たに解放！（単価UP）");
  }

  const cnt = saveData.unlockedRelics.length;
  const rows = LEGEND_RELICS_12.map(r => {
    const has = saveData.unlockedRelics.includes(r.id);
    return "<div class='list-card' style='background:" + (has ? "#fffbeb" : "#f1f5f9") + ";opacity:" + (has ? "1" : "0.65") + ";'>" +
      "<div><strong>" + r.name + "</strong> <span style='font-size:0.8rem;color:#64748b;'>（条件: " + r.cond + "）</span>" +
      "<div style='font-size:0.8rem;color:#b45309;'>効果: 全お皿単価 +15% 永続UP</div></div>" +
      "<span style='font-weight:bold;color:" + (has ? "#16a34a" : "#64748b") + ";'>" + (has ? "✅ 解放済" : "🔒 未達成") + "</span></div>";
  }).join("");

  openModal("🏯 江戸前・伝説の宝物庫（解放数: " + cnt + " / 12 | 単価 +" + (cnt * 15) + "%）", rows);
};

// 左下バーに「🏯 伝説の宝物庫」ボタンを追加
setInterval(() => {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-relic-vault")) {
    const b = document.createElement("button");
    b.id = "btn-relic-vault";
    b.className = "corner-btn cb-gold";
    b.style.background = "linear-gradient(135deg,#b45309,#78350f)";
    b.style.color = "#fef08a";
    b.textContent = "🏯 伝説の宝物庫(12種)";
    b.onclick = window.openRelicVaultModal;
    leftCorner.appendChild(b);
  }
}, 1000);
// 1. 「🟢 プレイ中 / 🟡 オンライン / ⚫ オフライン」を画面状態から100%確実に判定＆同期
function getMyExactLiveStatus() {
  const gs = document.getElementById("game-screen");
  if (gs && gs.style.display !== "none") {
    const sc = document.getElementById("hud-score") ? document.getElementById("hud-score").textContent : "0";
    return "🟢 プレイ中（回転寿司本番 / " + sc + "円）";
  }
  const mb = document.getElementById("modal-box");
  const mt = document.getElementById("modal-title");
  if (mb && mb.style.display !== "none" && mt) {
    const title = mt.textContent || "";
    if (title.includes("アビス") || title.includes("ダンジョン")) return "🟢 プレイ中（ダンジョン＆アビスRPG）";
    if (title.includes("実力テスト")) return "🟢 プレイ中（実力テスト受験中）";
    if (title.includes("ダービー")) return "🟢 プレイ中（G1寿司ダービー）";
    if (title.includes("オンライン部屋")) return "🟢 プレイ中（オンライン対戦中）";
  }
  return "🟡 オンライン（ロビー待機中）";
}

setInterval(() => {
  if (typeof saveData === "undefined" || !saveData.uid) return;
  const st = getMyExactLiveStatus();
  pushCloud(db => {
    db.users = db.users || {};
    const cur = db.users[saveData.uid] || {};
    db.users[saveData.uid] = Object.assign({}, cur, {
      uid: saveData.uid,
      name: saveData.name,
      money: saveData.money,
      rebirth: saveData.rebirth,
      shopLv: saveData.shopLv,
      role: cur.role || "none",
      liveStatus: st,
      lastActiveAt: Date.now(),
      updatedAt: Date.now()
    });
  });
}, 4000);

window.renderUserManagePanel = async function() {
  openModal("👤 プレイヤー一覧（リアルタイム状態同期中...）", "<p>最新状態を取得しています...</p>");
  await pullCloud();
  const now = Date.now();
  const rows = Object.values(cloudCache.users || {}).map(u => {
    const isBan = (cloudCache.banned || new Array()).includes(u.uid);
    const rb = u.role === "sub" ? "[🛡️副] " : (u.role === "mini" ? "[🔰ミニ] " : "");
    const isMe = (typeof saveData !== "undefined" && u.uid === saveData.uid);
    const diff = isMe ? 0 : (now - (u.lastActiveAt || u.updatedAt || 0));
    const isOnline = diff < 30000;
    const statusText = isMe ? getMyExactLiveStatus() : (u.liveStatus || "🟡 オンライン（ロビー待機中）");
    const badge = isOnline
      ? ("<span style='background:#dcfce7;color:#15803d;padding:3px 10px;border-radius:99px;border:1px solid #86efac;'>" + statusText + "</span>")
      : ("<span style='background:#f1f5f9;color:#64748b;padding:3px 10px;border-radius:99px;'>⚫ オフライン（" + formatOfflineTime(diff) + "）</span>");
    return "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div>" +
      "<div style='font-size:0.82rem;font-weight:bold;margin-bottom:5px;'>" + badge + "</div>" +
      rb + "<strong>" + u.name + "</strong> " + (isBan ? "<b style='color:red;'>[BAN]</b>" : "") +
      "<div style='font-size:0.82rem;margin-top:3px;'>所持: <b>" + Number(u.money || 0).toLocaleString() + "円</b> / 転生: <b>★" + (u.rebirth || 0) + "</b> / 店舗: <b>Lv." + (u.shopLv || 1) + "</b></div></div>" +
      "<button class='w-btn w-blue' style='padding:6px 12px;' onclick='openUserControlPad(\"" + u.uid + "\")'>⚙️ 個別操作盤</button></div>";
  }).join("");
  openModal("👤 プレイヤー一覧（リアルタイム在席・プレイ状況）", rows || "<p>ユーザーなし</p>");
};

// 2. 新勉強機能：「📝 江戸前・全国一斉実力テスト（4教科10問・採点＆偏差値発表）」
const EXAM_QUESTIONS_POOL = new Array(
  { subj: "🇬🇧英語", q: "「図書館」を英語でタイピングせよ (l______)", ans: "library", isEng: true },
  { subj: "🇬🇧英語", q: "「環境」を英語でタイピングせよ (e__________)", ans: "environment", isEng: true },
  { subj: "🇬🇧英語", q: "「経験」を英語でタイピングせよ (e_________)", ans: "experience", isEng: true },
  { subj: "🇬🇧英語", q: "「科学」を英語でタイピングせよ (s______)", ans: "science", isEng: true },
  { subj: "🏯社会", q: "1603年に江戸幕府を開いた人物は？（ひらがな）", ans: "とくがわいえやす", isEng: false },
  { subj: "🏯社会", q: "日本で一番面積が大きい都道府県は？（ひらがな）", ans: "ほっかいどう", isEng: false },
  { subj: "🏯社会", q: "日本国憲法の三原則：国民主権・平和主義とあと1つは？（ひらがな）", ans: "きほんてきじんけんのそんちょう", isEng: false },
  { subj: "🧪理科", q: "植物が光を受けてデンプンを作る働きは？（ひらがな）", ans: "こうごうせい", isEng: false },
  { subj: "🧪理科", q: "地震のゆれの大きさを表す階級は？（ひらがな）", ans: "しんど", isEng: false },
  { subj: "🧪理科", q: "水が100℃で沸騰して気体になったものは？（ひらがな）", ans: "すいじょうき", isEng: false },
  { subj: "📖国語", q: "「一期一会」の読み方は？（ひらがな）", ans: "いちごいちえ", isEng: false },
  { subj: "📖国語", q: "「温故知新」の読み方は？（ひらがな）", ans: "おんこちしん", isEng: false }
);

window.openSchoolExamHub = function() {
  const best = saveData.examBestScore || 0;
  const bestDev = saveData.examBestDev || 40;
  openModal("📝 江戸前・全国一斉実力テスト（全10問・100点満点）",
    "<div style='background:#eff6ff;border:2px solid #3b82f6;border-radius:12px;padding:12px;text-align:center;margin-bottom:12px;'>" +
    "<div style='font-size:1.1rem;font-weight:bold;color:#1d4ed8;'>あなたの最高記録: <strong>" + best + "点</strong>（最高偏差値: <strong>" + bestDev + "</strong>）</div>" +
    "<p style='font-size:0.84rem;color:#475569;margin:6px 0 10px;'>4教科から全10問が出題されます（制限時間60秒）。80点以上で合格ボーナス＋限定称号！</p>" +
    "<button class='w-btn w-blue' style='font-size:1.1rem;padding:10px 26px;' onclick='startSchoolExamTest()'>✍️ 実力テストを開始する！</button></div>"
  );
};

window.startSchoolExamTest = function() {
  const questions = EXAM_QUESTIONS_POOL.slice().sort(() => Math.random() - 0.5).slice(0, 10);
  let idx = 0, score = 0, time = 60.0, pos = 0, eng = null;
  const wrongList = new Array();

  function setupQ() {
    const cur = questions[idx];
    pos = 0;
    eng = cur.isEng ? null : createTypingEngine(cur.ans);
  }
  setupQ();

  function draw() {
    const modal = document.getElementById("modal-box");
    if (modal && modal.style.display === "none") { clearInterval(activeInterval); return; }
    const cur = questions[idx];
    let doneStr = "", leftStr = "";
    if (cur.isEng) { doneStr = cur.ans.slice(0, pos); leftStr = cur.ans.slice(pos); }
    else { const d = eng.getDisplay(); doneStr = d.done; leftStr = d.left; }

    document.getElementById("modal-title").textContent = "📝 実力テスト（第 " + (idx + 1) + " / 10問 | 残り " + time.toFixed(1) + "秒）";
    document.getElementById("modal-body").innerHTML =
      "<div style='background:#0f172a;color:#fff;border:3px solid #38bdf8;border-radius:12px;padding:16px;text-align:center;'>" +
      "<div style='display:flex;justify-content:space-between;font-size:0.85rem;color:#7dd3fc;margin-bottom:6px;'><span>科目: " + cur.subj + "</span><span>現在得点: " + score + "点</span></div>" +
      "<div style='font-size:1.25rem;font-weight:900;color:#fef08a;margin-bottom:12px;'>Q" + (idx + 1) + ". " + cur.q + "</div>" +
      "<div class='ro-target' style='font-size:1.5rem;letter-spacing:2px;'><span class='ro-done'>" + doneStr + "</span><span class='ro-left'>" + leftStr + "</span></div></div>" +
      "<div style='text-align:center;margin-top:10px;'><button class='w-btn w-gray' onclick='skipExamQuestion()'>分からない（パスして次へ）</button></div>";
    document.getElementById("modal-box").style.display = "flex";
  }

  function finishExam() {
    clearInterval(activeInterval); activeInterval = null; window._rpgKeyFn = null;
    const dev = Math.floor(35 + (score / 100) * 45 + (time > 0 ? Math.min(5, time / 10) : 0));
    const grade = score >= 90 ? "S（学年1位・神童）" : (score >= 80 ? "A（特待生合格）" : (score >= 60 ? "B（合格圏内）" : "C（追試レベル）"));
    const prize = score * 1000 + (score >= 80 ? 50000 : 0);
    saveData.money += prize;
    if (score > (saveData.examBestScore || 0)) saveData.examBestScore = score;
    if (dev > (saveData.examBestDev || 0)) saveData.examBestDev = dev;
    if (score >= 80) {
      saveData.titles = saveData.titles || new Array("駆け出し板前");
      if (!saveData.titles.includes("🎓 江戸前学園・首席合格者")) saveData.titles.push("🎓 江戸前学園・首席合格者");
    }
    SFX.win(); persist(true);
    const reviewHtml = wrongList.length
      ? ("<div style='text-align:left;background:#fef2f2;padding:8px;border-radius:8px;margin-top:8px;font-size:0.8rem;'><strong>📌 復習リスト（不正解・パス問題）:</strong>" +
        wrongList.map(w => "<div>・" + w.q + " → <b>" + w.ans + "</b></div>").join("") + "</div>")
      : "<div style='color:#16a34a;font-weight:bold;margin-top:8px;'>✨ 全問正解パーフェクト！！</div>";

    openModal("🎓 実力テスト 成績発表＆通知表",
      "<div style='text-align:center;padding:10px;'>" +
      "<div style='font-size:2rem;font-weight:900;color:#dc2626;'>" + score + " 点 / 100点</div>" +
      "<div style='font-size:1.1rem;font-weight:bold;color:#1d4ed8;margin:4px 0;'>推定偏差値: <strong>" + dev + "</strong> | 判定: <strong>" + grade + "</strong></div>" +
      "<div style='color:#b45309;font-weight:bold;'>奨学金ボーナス: +" + prize.toLocaleString() + " 円 支給！</div>" +
      reviewHtml +
      "<div style='margin-top:12px;'><button class='w-btn w-blue' onclick='openSchoolExamHub()'>テストトップへ戻る</button></div></div>"
    );
  }

  window.skipExamQuestion = function() {
    SFX.miss();
    wrongList.push(questions[idx]);
    idx++;
    if (idx >= questions.length) finishExam();
    else { setupQ(); draw(); }
  };

  clearInterval(activeInterval);
  window._rpgKeyFn = (k) => {
    const cur = questions[idx];
    if (cur.isEng) {
      if (k.toLowerCase() === cur.ans[pos].toLowerCase()) {
        SFX.type(); pos++; saveData.totalTyped++;
        if (pos >= cur.ans.length) {
          SFX.eat(); score += 10; idx++;
          if (idx >= questions.length) { finishExam(); return; }
          setupQ();
        }
        draw();
      } else SFX.miss();
    } else {
      const res = eng.input(k);
      if (res === "ok" || res === "done") {
        SFX.type(); saveData.totalTyped++;
        if (res === "done") {
          SFX.eat(); score += 10; idx++;
          if (idx >= questions.length) { finishExam(); return; }
          setupQ();
        }
        draw();
      } else SFX.miss();
    }
  };
  draw();

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) finishExam();
    else draw();
  }, 100);
};

// 左下バーに「📝 全国実力テスト」ボタンを追加
setInterval(() => {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-school-exam")) {
    const b = document.createElement("button");
    b.id = "btn-school-exam";
    b.className = "corner-btn cb-cyan";
    b.style.background = "linear-gradient(135deg,#2563eb,#1e40af)";
    b.textContent = "📝 全国実力テスト";
    b.onclick = window.openSchoolExamHub;
    leftCorner.appendChild(b);
  }
}, 1000);
// 1. 管理者権限がないユーザーに管理者パネル・在席監視を表示させない完全ガード
window._isVerifiedAdmin = function() {
  if (typeof isAdminMode !== "undefined" && isAdminMode) return true;
  if (typeof adminUnlocked !== "undefined" && adminUnlocked) return true;
  if (localStorage.getItem("sushida3_admin_session") === "1") return true;
  return false;
};

const _guardedUserManagePanel = window.renderUserManagePanel;
window.renderUserManagePanel = async function() {
  if (!window._isVerifiedAdmin()) {
    if (typeof SFX !== "undefined") SFX.miss();
    showQuickToast("⛔ 管理者権限が必要です");
    return;
  }
  return _guardedUserManagePanel.apply(this, arguments);
};

// 2. ゲーム中の「時間追加（連打メーター時間回復＆時間延長スキル）」の完全抹消
setInterval(() => {
  // スキル一覧モーダル内の「制限時間延長」カードを完全に消去
  document.querySelectorAll(".list-card").forEach(card => {
    const txt = card.textContent || "";
    if (txt.includes("制限時間") || txt.includes("時間延長")) {
      card.remove();
    }
  });
  // データ上の時間延長レベルも常に0へリセット
  if (typeof saveData !== "undefined" && saveData.skills && saveData.skills.timeUp > 0) {
    saveData.skills.timeUp = 0;
  }
}, 200);

// プレイ中の残り時間が1ミリでも増える（時間追加される）のを強制ブロック
let _strictTimeCap = 9999;
setInterval(() => {
  const gs = document.getElementById("game-screen");
  const hudT = document.getElementById("hud-time");
  if (!gs || gs.style.display === "none") {
    _strictTimeCap = 9999;
    return;
  }
  if (typeof gState !== "undefined" && gState.active) {
    if (gState.timeLeft > _strictTimeCap) {
      gState.timeLeft = _strictTimeCap;
    } else {
      _strictTimeCap = gState.timeLeft;
    }
  } else if (hudT) {
    const curVal = parseFloat(hudT.textContent);
    if (!isNaN(curVal)) {
      if (curVal > _strictTimeCap) {
        hudT.textContent = _strictTimeCap.toFixed(1);
      } else {
        _strictTimeCap = curVal;
      }
    }
  }
}, 40);
