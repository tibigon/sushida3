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

