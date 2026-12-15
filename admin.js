async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

window.adminRole = "none";

function updateAdminButtonVisibility() {
  const box = document.getElementById("admin-corner");
  if (!box) return;
  localStorage.removeItem("sushida3_is_owner_device");

  const myUid = (typeof saveData !== "undefined" && saveData.uid) ? String(saveData.uid) : "";
  const godUid = (typeof cloudCache !== "undefined" && cloudCache.godUid) ? String(cloudCache.godUid) : "";
  const isCloudGod = (myUid.length > 5 && godUid.length > 5 && myUid === godUid);

  const meCloud = (typeof cloudCache !== "undefined" && cloudCache.users && myUid) ? cloudCache.users[myUid] : null;
  const cloudRole = meCloud ? (meCloud.role || "none") : "none";
  const isVerifiedLocally = sessionStorage.getItem("sushida3_verified_role");

  if (isCloudGod || isVerifiedLocally === "god") {
    adminRole = "god";
  } else if (cloudRole === "sub" || isVerifiedLocally === "sub") {
    adminRole = "sub";
  } else if (cloudRole === "mini" || isVerifiedLocally === "mini") {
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
}
updateAdminButtonVisibility();

async function openAdminHub() {
  await pullCloud();
  const hasHash = cloudCache.adminHash || localStorage.getItem("sushida3_local_admin_hash");
  if (!hasHash) {
    openModal("最高権力者パスワードの初回設定",
      "<p style='margin-bottom:10px;'>パスワードを設定してください。</p>" +
      "<div style='display:flex;gap:8px;'><input type='password' id='init-god-pass' class='name-input' placeholder='4文字以上'>" +
      "<button class='w-btn w-gold' onclick='setupInitialGodPass()'>登録</button></div>"
    );
    return;
  }
  if (adminRole === "none") {
    openModal("管理者認証",
      "<p style='margin-bottom:10px;'>パスワードを入力してください。</p>" +
      "<div style='display:flex;gap:8px;'><input type='password' id='adm-pass-in' class='name-input' placeholder='パスワード' onkeydown='if(event.key===\"Enter\")checkAdminPass()'>" +
      "<button class='w-btn w-gold' onclick='checkAdminPass()'>認証</button></div>"
    );
    return;
  }
  let btns = new Array();
  if (adminRole === "god") {
    btns = new Array(
      new Array("users", "👤 プレイヤー個別操作盤", "w-green"),
      new Array("monitor", "👁️ ライブ画面監視", "w-blue"),
      new Array("troll", "😈 12種リアルタイム妨害", "w-purple"),
      new Array("voice", "📣 音声読み上げ神の声", "w-gold"),
      new Array("br", "⚔️ 全員バトロワ強制開戦", "w-red"),
      new Array("drop", "🎁 黄金宝箱(100万)投下", "w-amber"),
      new Array("daruma", "🛑 だるまさんがころんだ", "w-red"),
      new Array("auction", "🔨 ライブ初競り開催", "w-gold"),
      new Array("event", "🎉 緊急FEVER(単価3倍)", "w-orange"),
      new Array("roulette", "🎡 全員大回転ルーレット", "w-gold"),
      new Array("theme", "🎨 全画面テーマジャック", "w-purple"),
      new Array("quiz", "❓ 全員早押し寿司クイズ", "w-blue"),
      new Array("rain", "🍣 全員画面にお寿司の雨", "w-amber"),
      new Array("bomb", "💣 時限爆弾ババ抜き投下", "w-red"),
      new Array("star", "🌟 流れ星連打イベント", "w-gold"),
      new Array("money1m", "💰 自分に+100万円", "w-amber"),
      new Array("money100m", "💎 自分に+1億円", "w-gold"),
      new Array("rb1", "⭐ 自分に転生+1", "w-purple"),
      new Array("rbmax", "👑 自分に転生MAX(★10)", "w-red"),
      new Array("shop8", "🏪 自分店舗Lv.8解放", "w-green"),
      new Array("ur", "🐉 URドラゴン召喚", "w-orange"),
      new Array("petmax", "🦖 自分ペット最終進化", "w-blue"),
      new Array("gift", "🧧 全員にお年玉配布", "w-green"),
      new Array("tax", "💸 全員所持金50%徴収", "w-red"),
      new Array("banner", "📰 全画面バナー変更", "w-blue"),
      new Array("lock", "🔒 授業時間ロック設定", "w-gray"),
      new Array("pass", "🔑 管理者PASS変更", "w-gold")
    );
  } else if (adminRole === "sub") {
    btns = new Array(
      new Array("monitor", "👁️ ライブ画面監視", "w-blue"),
      new Array("troll", "😈 12種リアルタイム妨害", "w-purple"),
      new Array("event", "🎉 緊急FEVER(単価3倍)", "w-orange"),
      new Array("drop", "🎁 黄金宝箱投下", "w-amber"),
      new Array("daruma", "🛑 だるまさんがころんだ", "w-red"),
      new Array("gift", "🧧 全員にお年玉配布", "w-green"),
      new Array("money1m", "💰 自分に+100万円", "w-amber")
    );
  } else if (adminRole === "mini") {
    btns = new Array(
      new Array("monitor", "👁️ ライブ画面監視", "w-blue"),
      new Array("banner", "📰 バナー変更", "w-blue"),
      new Array("money100k", "💰 自分に+10万円", "w-green")
    );
  }
  const gridHtml = "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:8px;'>" +
    btns.map(b => "<button class='w-btn " + b[2] + "' style='padding:11px 8px;font-size:0.88rem;' onclick='execAdminAction(\"" + b[0] + "\")'>" + b[1] + "</button>").join("") +
    "</div>";
  openModal("👑 最高権力者ダッシュボード（全27機能）", gridHtml);
}

async function execAdminAction(act) {
  if (act === "money100k") { saveData.money += 100000; SFX.win(); persist(true); alert("+10万円！"); return; }
  if (act === "money1m") { saveData.money += 1000000; SFX.win(); persist(true); alert("+100万円！"); return; }
  if (act === "money100m") { saveData.money += 100000000; SFX.win(); persist(true); alert("+1億円！"); return; }
  if (act === "rb1") { saveData.rebirth = Math.min(100, saveData.rebirth + 1); SFX.win(); persist(true); alert("転生 ★" + saveData.rebirth + " 達成！"); return; }
  if (act === "rbmax") { saveData.rebirth = 100; SFX.win(); persist(true); alert("転生MAX ★100（単価51.0倍）達成！"); return; }
  if (act === "shop8") { saveData.shopLv = 8; SFX.win(); persist(true); alert("店舗Lv.8 解放！"); return; }
  if (act === "ur") { saveData.fighters.push({ id: "f_dragon", name: "銀河宇宙寿司ドラゴン", rarity: "UR", atk: 750, lv: 10 }); SFX.win(); persist(true); alert("URドラゴン召喚！"); return; }
  if (act === "petmax") { saveData.pet.lv = 20; SFX.win(); persist(true); alert("ペット最終進化 Lv.20 達成！"); return; }
  if (act === "gift") {
    const v = prompt("全員配布金額:", "50000"); if (!v || isNaN(Number(v))) return;
    const add = Number(v);
    await pushCloud(db => { Object.values(db.users || {}).forEach(u => { u.money = Number(u.money || 0) + add; u.adminEditedAt = Date.now(); }); });
    saveData.money += add; persist(false); SFX.win(); alert("全員に配布しました！"); return;
  }
  if (act === "tax") {
    if (!confirm("全員の所持金を50%徴収しますか？")) return;
    await pushCloud(db => { Object.values(db.users || {}).forEach(u => { u.money = Math.floor(Number(u.money || 0) * 0.5); u.adminEditedAt = Date.now(); }); });
    SFX.win(); alert("徴収完了！"); return;
  }
  if (act === "banner") { const t = prompt("新しいバナー文字:", cloudCache.banner || ""); if (!t) return; await pushCloud(db => { db.banner = t; }); document.getElementById("top-banner").textContent = t; return; }
  if (act === "lock") { openModal("ロック設定", "<button class='w-btn w-blue' onclick='pushCloud(db=>{db.schoolLockMode=\"auto\"});closeModal()'>自動(平日1〜6限)</button> <button class='w-btn w-red' onclick='pushCloud(db=>{db.schoolLockMode=\"force_on\"});closeModal()'>強制ロック</button> <button class='w-btn w-green' onclick='pushCloud(db=>{db.schoolLockMode=\"force_off\"});closeModal()'>常時開放</button>"); return; }
  if (act === "pass") { const p = prompt("新パスワード(4文字以上):"); if (!p || p.length < 4) return; const h = await sha256(p); localStorage.setItem("sushida3_local_admin_hash", h); await pushCloud(db => { db.adminHash = h; }); SFX.win(); alert("変更完了！"); return; }
  if (act === "voice") { const m = prompt("全員に読み上げる神の声:"); if (!m) return; await pushCloud(db => { db.godVoice = { id: "V_" + Date.now(), text: m, time: Date.now() }; }); SFX.win(); closeModal(); return; }
  if (act === "event") { await pushCloud(db => { db.serverFeverUntil = Date.now() + 60000; }); SFX.win(); alert("60秒FEVER発動！"); closeModal(); return; }
  if (act === "br") { await pushCloud(db => { db.battleRoyale = { id: "BR_" + Date.now(), endTime: Date.now() + 25000, scores: {} }; }); SFX.win(); closeModal(); return; }
  if (act === "drop") { await pushCloud(db => { db.treasureDrop = { id: "D_" + Date.now(), claimedBy: "", reward: 1000000, time: Date.now() }; }); SFX.win(); closeModal(); return; }
  if (act === "daruma") { await pushCloud(db => { db.darumaFreeze = { id: "F_" + Date.now(), time: Date.now() }; }); SFX.win(); closeModal(); return; }
  if (act === "auction") { if (typeof startNewAuction === "function") startNewAuction(); return; }
  if (act === "roulette") { if (typeof triggerServerRoulette === "function") triggerServerRoulette(); return; }
  if (act === "theme") { if (typeof openThemeJackMenu === "function") openThemeJackMenu(); return; }
  if (act === "quiz") { if (typeof triggerSpeedQuiz === "function") triggerSpeedQuiz(); return; }
  if (act === "rain") { if (typeof triggerSushiRain === "function") triggerSushiRain(); return; }
  if (act === "bomb") { if (typeof triggerTimeBomb === "function") triggerTimeBomb(); return; }
  if (act === "star") { if (typeof triggerShootingStar === "function") triggerShootingStar(); return; }
  if (act === "monitor") { renderLiveMonitor(); return; }
  if (act === "troll") { renderTrollPanel(); return; }
  if (act === "users") { renderUserManagePanel(); return; }
}
async function renderLiveMonitor() {
  openModal("👁️ ライブ画面監視モニター", "<p>受信中...</p>");
  async function ref() {
    await pullCloud();
    const list = Object.values(cloudCache.liveScreens || {}).filter(v => Date.now() - (v.time || 0) < 12000);
    const b = document.getElementById("modal-body");
    if (!b) return;
    b.innerHTML = list.length ? list.map(v => "<div class='list-card'><div><strong>👤 " + v.name + "</strong><div style='font-size:0.85rem;color:#b91c1c;'>お題: " + (v.jp || "") + " / " + Number(v.score || 0).toLocaleString() + "円</div></div><button class='w-btn w-purple' style='padding:5px 10px;' onclick='adminSendTroll(\"" + v.uid + "\",\"ink\")'>墨汁</button></div>").join("") : "<p>現在プレイ中のプレイヤーはいません。</p>";
  }
  ref(); activeInterval = setInterval(ref, 2000);
}

function renderTrollPanel() {
  const users = Object.values(cloudCache.users || {});
  const opts = "<option value='ALL'>★全員(ALL)</option>" + users.map(u => "<option value='" + u.uid + "'>" + u.name + "</option>").join("");
  const ts = new Array(new Array("ink", "墨汁"), new Array("speed", "超加速"), new Array("mirror", "左右反転"), new Array("upside", "上下逆"), new Array("blackout", "停電"), new Array("fakeend", "偽会計"), new Array("wasabi", "わさび"), new Array("blur", "モザイク"), new Array("giant", "巨大寿司"));
  openModal("😈 リアルタイム妨害", "<select id='troll-target-sel' class='name-input'>" + opts + "</select><div style='margin-top:8px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;'>" + ts.map(t => "<button class='w-btn w-purple' onclick='adminSendTroll(document.getElementById(\"troll-target-sel\").value,\"" + t[0] + "\")'>" + t[1] + "</button>").join("") + "</div>");
}
async function adminSendTroll(uid, type) { await pushCloud(db => { db.trolls = db.trolls || {}; db.trolls[uid] = { id: "T_" + Date.now(), type: type, time: Date.now() }; }); SFX.win(); }

function renderUserManagePanel() {
  const rows = Object.values(cloudCache.users || {}).map(u => {
    const isBan = (cloudCache.banned || new Array()).includes(u.uid);
    const rb = u.role === "sub" ? "[🛡️副] " : (u.role === "mini" ? "[🔰ミニ] " : "");
    return "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div>" + rb + "<strong>" + u.name + "</strong> " + (isBan ? "<b style='color:red;'>[BAN]</b>" : "") +
      "<div style='font-size:0.82rem;'>所持: <b>" + Number(u.money || 0).toLocaleString() + "円</b> / 転生: <b>★" + (u.rebirth || 0) + "</b> / 店舗: <b>Lv." + (u.shopLv || 1) + "</b> / 合言葉: <b>" + (u.pin || "-") + "</b></div></div>" +
      "<button class='w-btn w-blue' style='padding:6px 12px;' onclick='openUserControlPad(\"" + u.uid + "\")'>⚙️ 個別操作盤</button></div>";
  }).join("");
  openModal("👤 プレイヤー一覧（個別操作盤）", rows || "<p>ユーザーなし</p>");
}

function openUserControlPad(uid) {
  const u = (cloudCache.users || {})[uid]; if (!u) return;
  const curRole = u.role || "none", isBan = (cloudCache.banned || new Array()).includes(uid);
  const mBtns = new Array(
    new Array("+1,000円", 1000, "w-green"), new Array("+1万円", 10000, "w-green"), new Array("+10万円", 100000, "w-green"),
    new Array("+100万円", 1000000, "w-gold"), new Array("+1,000万円", 10000000, "w-gold"), new Array("+1億円", 100000000, "w-gold"),
    new Array("-1,000円", -1000, "w-amber"), new Array("-1万円", -10000, "w-amber"), new Array("-10万円", -100000, "w-amber"), new Array("-100万円", -1000000, "w-amber")
  ).map(m => "<button class='w-btn " + m[2] + "' style='padding:5px 8px;font-size:0.78rem;' onclick='adminQuickMod(\"" + uid + "\",\"money_add\"," + m[1] + ")'>" + m[0] + "</button>").join("");
  const rbBtns = new Array(new Array("+1", 1), new Array("+5", 5), new Array("+10", 10), new Array("-1", -1), new Array("-5", -5)).map(r => "<button class='w-btn w-purple' style='padding:5px 9px;font-size:0.8rem;' onclick='adminQuickMod(\"" + uid + "\",\"rb_add\"," + r[1] + ")'>転生" + r[0] + "</button>").join("");
  const shopBtns = new Array(1, 2, 3, 4, 5, 6, 7, 8).map(n => "<button class='w-btn " + ((u.shopLv || 1) === n ? "w-red" : "w-orange") + "' style='padding:5px 8px;font-size:0.8rem;' onclick='adminQuickMod(\"" + uid + "\",\"shop_exact\"," + n + ")'>Lv." + n + "</button>").join("");
  const html =
    "<div style='background:#fffbeb;border:2px solid #f59e0b;border-radius:10px;padding:8px;margin-bottom:10px;font-size:0.88rem;'>" +
    "<strong>" + u.name + "</strong> | 所持: <b style='color:#b91c1c;'>" + Number(u.money || 0).toLocaleString() + "円</b> | 転生: <b>★" + (u.rebirth || 0) + "/100</b> | 店舗: <b>Lv." + (u.shopLv || 1) + "</b> | 合言葉: <b>" + (u.pin || "-") + "</b></div>" +
    "<div style='font-weight:bold;font-size:0.85rem;margin-bottom:4px;'>👑 権限任命・解任</div>" +
    "<div style='display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px;'>" +
    "<button class='w-btn " + (curRole === "sub" ? "w-red" : "w-blue") + "' style='padding:5px 9px;font-size:0.8rem;' onclick='adminQuickMod(\"" + uid + "\",\"role_set\",\"sub\")'>🛡️ 副管理者任命</button>" +
    "<button class='w-btn " + (curRole === "mini" ? "w-red" : "w-green") + "' style='padding:5px 9px;font-size:0.8rem;' onclick='adminQuickMod(\"" + uid + "\",\"role_set\",\"mini\")'>🔰 ミニ管理者任命</button>" +
    "<button class='w-btn w-gray' style='padding:5px 9px;font-size:0.8rem;' onclick='adminQuickMod(\"" + uid + "\",\"role_set\",\"none\")'>❌ 解任</button></div>" +
    "<div style='font-weight:bold;font-size:0.85rem;margin-bottom:4px;'>💰 所持金・細かい増減＆直接指定</div>" +
    "<div style='display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px;'>" + mBtns + "<button class='w-btn w-gray' style='padding:5px 8px;font-size:0.78rem;' onclick='adminQuickMod(\"" + uid + "\",\"money_zero\",0)'>0円リセット</button></div>" +
    "<div style='display:flex;gap:5px;margin-bottom:10px;'><input id='pad-money-exact' type='number' class='name-input' style='width:140px;' value='" + (u.money || 0) + "'><button class='w-btn w-blue' style='padding:5px 10px;' onclick='adminQuickMod(\"" + uid + "\",\"money_exact\",0)'>この金額にする</button></div>" +
    "<div style='font-weight:bold;font-size:0.85rem;margin-bottom:4px;'>⭐ 転生回数（★0〜★100 増減＆一発指定）</div>" +
    "<div style='display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px;'>" + rbBtns +
    "<button class='w-btn w-gray' style='padding:5px 8px;font-size:0.78rem;' onclick='adminQuickMod(\"" + uid + "\",\"rb_exact\",0)'>★0</button>" +
    "<button class='w-btn w-amber' style='padding:5px 8px;font-size:0.78rem;' onclick='adminQuickMod(\"" + uid + "\",\"rb_exact\",50)'>★50</button>" +
    "<button class='w-btn w-red' style='padding:5px 8px;font-size:0.78rem;' onclick='adminQuickMod(\"" + uid + "\",\"rb_exact\",100)'>★100MAX</button></div>" +
    "<div style='font-weight:bold;font-size:0.85rem;margin-bottom:4px;'>🏪 店舗レベル（Lv.1〜Lv.8）</div>" +
    "<div style='display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px;'>" + shopBtns + "</div>" +
    "<div style='display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px;'>" +
    "<button class='w-btn w-purple' style='padding:5px 9px;font-size:0.8rem;' onclick='adminQuickMod(\"" + uid + "\",\"pin_rand\",0)'>🎲 合言葉再発行</button>" +
    "<button class='w-btn w-amber' style='padding:5px 9px;font-size:0.8rem;' onclick='adminToggleBan(\"" + uid + "\")'>" + (isBan ? "✅ BAN解除" : "🚫 BANする") + "</button>" +
    "<button class='w-btn w-red' style='padding:5px 9px;font-size:0.8rem;' onclick='adminDeleteUser(\"" + uid + "\")'>🗑️ 削除</button></div>" +
    "<button class='w-btn w-gray' onclick='renderUserManagePanel()'>← 一覧へ戻る</button>";
  openModal("⚙️ 個別ステータス操作盤", html);
}

async function adminQuickMod(uid, action, val) {
  let exactMoney = 0;
  if (action === "money_exact") { exactMoney = Math.max(0, Number(document.getElementById("pad-money-exact").value || 0)); }
  await pushCloud(db => {
    const t = (db.users || {})[uid]; if (!t) return;
    if (action === "role_set") t.role = val;
    if (action === "money_add") t.money = Math.max(0, Number(t.money || 0) + val);
    if (action === "money_exact") t.money = exactMoney;
    if (action === "money_zero") t.money = 0;
    if (action === "rb_add") t.rebirth = Math.max(0, Math.min(100, Number(t.rebirth || 0) + val));
    if (action === "rb_exact") t.rebirth = Math.max(0, Math.min(100, val));
    if (action === "shop_exact") t.shopLv = val;
    if (action === "pin_rand") t.pin = String(Math.floor(1000 + Math.random() * 9000));
    t.adminEditedAt = Date.now();
  });
  SFX.win(); openUserControlPad(uid);
}

async function adminDeleteUser(uid) {
  if (!confirm("完全削除しますか？")) return;
  await pushCloud(db => { delete db.users[uid]; });
  SFX.miss(); renderUserManagePanel();
}

async function adminToggleBan(uid) {
  await pushCloud(db => {
    db.banned = db.banned || new Array();
    if (db.banned.includes(uid)) db.banned = db.banned.filter(x => x !== uid);
    else db.banned.push(uid);
  });
  openUserControlPad(uid);
}

async function setupInitialGodPass() {
  const np = document.getElementById("init-god-pass").value.trim(); if (np.length < 4) return;
  const h = await sha256(np); localStorage.setItem("sushida3_local_admin_hash", h);
  adminRole = "god"; cloudCache.godUid = saveData.uid;
  sessionStorage.setItem("sushida3_verified_role", "god");
  updateAdminButtonVisibility();
  await pushCloud(db => { db.adminHash = h; db.godUid = saveData.uid; });
  SFX.win(); openAdminHub();
}

async function checkAdminPass() {
  const h = await sha256(document.getElementById("adm-pass-in").value.trim());
  const lh = localStorage.getItem("sushida3_local_admin_hash");
  if ((cloudCache.adminHash && h === cloudCache.adminHash) || (lh && h === lh)) {
    adminRole = "god"; cloudCache.godUid = saveData.uid;
    await pushCloud(db => { db.godUid = saveData.uid; });
  } else if (cloudCache.subAdminHash && h === cloudCache.subAdminHash) adminRole = "sub";
  else if (cloudCache.miniAdminHash && h === cloudCache.miniAdminHash) adminRole = "mini";
  else { SFX.miss(); alert("パスワードが違います"); return; }

  sessionStorage.setItem("sushida3_verified_role", adminRole);
  updateAdminButtonVisibility(); SFX.win(); openAdminHub();
}
