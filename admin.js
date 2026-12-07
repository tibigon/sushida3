async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function updateAdminButtonVisibility() {
  const box = document.getElementById("admin-corner");
  if (!box) return;
  localStorage.removeItem("sushida3_is_owner_device");
  localStorage.removeItem("sushida3_god_verified");

  const q = new URLSearchParams(window.location.search);
  const isUrlOwner = q.get("owner") === "1";
  const isCloudGod = cloudCache.godUid && cloudCache.godUid === saveData.uid;
  const meCloud = (cloudCache.users || {})[saveData.uid];
  const cloudRole = meCloud ? (meCloud.role || "none") : "none";

  if (isCloudGod || adminRole === "god") {
    adminRole = "god";
  } else if (cloudRole === "sub" || cloudRole === "mini") {
    adminRole = cloudRole;
  } else {
    adminRole = "none";
  }

  if (isUrlOwner || adminRole === "god" || adminRole === "sub" || adminRole === "mini") {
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
      new Array("monitor", "👁️ ライブ画面監視", "w-blue"),
      new Array("troll", "😈 12種リアルタイム妨害", "w-purple"),
      new Array("voice", "📣 音声読み上げ神の声", "w-gold"),
      new Array("br", "⚔️ 全員バトロワ開戦", "w-red"),
      new Array("drop", "🎁 黄金宝箱投下", "w-amber"),
      new Array("daruma", "🛑 だるまさんがころんだ", "w-red"),
      new Array("auction", "🔨 ライブ初競り開催", "w-gold"),
      new Array("event", "🎉 緊急FEVER(単価3倍)", "w-orange"),
      new Array("users", "👤 プレイヤー任命・操作盤", "w-green"),
      new Array("money1m", "💰 自分に+100万円", "w-amber"),
      new Array("money100m", "💎 自分に+1億円", "w-gold"),
      new Array("rbmax", "👑 転生MAX(★10)", "w-red"),
      new Array("shop8", "🏪 店舗Lv.8解放", "w-green"),
      new Array("ur", "🐉 URドラゴン召喚", "w-orange"),
      new Array("gift", "🧧 全員にお年玉配布", "w-green"),
      new Array("banner", "📰 全画面バナー変更", "w-blue"),
      new Array("lock", "🔒 授業時間ロック設定", "w-gray"),
      new Array("pass", "🔑 パスワード変更", "w-gold")
    );
  } else if (adminRole === "sub") {
    btns = new Array(
      new Array("monitor", "👁️ ライブ画面監視", "w-blue"),
      new Array("troll", "😈 12種リアルタイム妨害", "w-purple"),
      new Array("event", "🎉 緊急FEVER(単価3倍)", "w-orange"),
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
  const gridHtml = "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(185px,1fr));gap:10px;'>" +
    btns.map(b => "<button class='w-btn " + b[2] + "' style='padding:12px 10px;font-size:0.9rem;' onclick='execAdminAction(\"" + b[0] + "\")'>" + b[1] + "</button>").join("") +
    "</div>";
  openModal("👑 管理者ダッシュボード", gridHtml);
}
async function execAdminAction(act) {
  if (act === "money100k") { saveData.money += 100000; SFX.win(); persist(true); alert("+10万円！"); return; }
  if (act === "money1m") { saveData.money += 1000000; SFX.win(); persist(true); alert("+100万円！"); return; }
  if (act === "money100m") { saveData.money += 100000000; SFX.win(); persist(true); alert("+1億円！"); return; }
  if (act === "rbmax") { saveData.rebirth = 10; SFX.win(); persist(true); alert("転生MAX！"); return; }
  if (act === "shop8") { saveData.shopLv = 8; SFX.win(); persist(true); alert("店舗Lv.8！"); return; }
  if (act === "ur") { saveData.fighters.push({ id: "f_dragon", name: "銀河宇宙寿司ドラゴン", rarity: "UR", atk: 750, lv: 10 }); SFX.win(); persist(true); alert("UR召喚！"); return; }
  if (act === "gift") { const v = prompt("全員配布額:", "50000"); if (!v || isNaN(Number(v))) return; const add = Number(v); await pushCloud(db => { Object.values(db.users || {}).forEach(u => { u.money = Number(u.money || 0) + add; u.adminEditedAt = Date.now(); }); }); saveData.money += add; persist(false); alert("配布完了！"); return; }
  if (act === "banner") { const t = prompt("新バナー文字:", cloudCache.banner || ""); if (!t) return; await pushCloud(db => { db.banner = t; }); document.getElementById("top-banner").textContent = t; return; }
  if (act === "lock") { openModal("ロック設定", "<button class='w-btn w-blue' onclick='pushCloud(db=>{db.schoolLockMode=\"auto\"});closeModal()'>自動</button> <button class='w-btn w-red' onclick='pushCloud(db=>{db.schoolLockMode=\"force_on\"});closeModal()'>強制ロック</button> <button class='w-btn w-green' onclick='pushCloud(db=>{db.schoolLockMode=\"force_off\"});closeModal()'>常時開放</button>"); return; }
  if (act === "pass") { const p = prompt("新パスワード(4文字以上):"); if (!p || p.length < 4) return; const h = await sha256(p); localStorage.setItem("sushida3_local_admin_hash", h); await pushCloud(db => { db.adminHash = h; }); alert("変更完了！"); return; }
  if (act === "voice") { const m = prompt("全員に読み上げる神の声:"); if (!m) return; await pushCloud(db => { db.godVoice = { id: "V_" + Date.now(), text: m, time: Date.now() }; }); closeModal(); return; }
  if (act === "event") { await pushCloud(db => { db.serverFeverUntil = Date.now() + 60000; }); alert("60秒FEVER発動！"); closeModal(); return; }
  if (act === "br") { await pushCloud(db => { db.battleRoyale = { id: "BR_" + Date.now(), endTime: Date.now() + 25000, scores: {} }; }); closeModal(); return; }
  if (act === "drop") { await pushCloud(db => { db.treasureDrop = { id: "D_" + Date.now(), claimedBy: "", reward: 1000000, time: Date.now() }; }); closeModal(); return; }
  if (act === "daruma") { await pushCloud(db => { db.darumaFreeze = { id: "F_" + Date.now(), time: Date.now() }; }); closeModal(); return; }
  if (act === "auction") { if (typeof startNewAuction === "function") startNewAuction(); return; }
  if (act === "monitor") { renderLiveMonitor(); return; }
  if (act === "troll") { renderTrollPanel(); return; }
  if (act === "users") { renderUserManagePanel(); return; }
}

async function renderLiveMonitor() {
  openModal("👁️ ライブ画面監視", "<p>受信中...</p>");
  async function ref() {
    await pullCloud();
    const list = Object.values(cloudCache.liveScreens || {}).filter(v => Date.now() - (v.time || 0) < 12000);
    const b = document.getElementById("modal-body");
    if (!b) return;
    b.innerHTML = list.length ? list.map(v => "<div class='list-card'><strong>" + v.name + "</strong>: " + (v.jp || "") + " (" + Number(v.score || 0).toLocaleString() + "円)</div>").join("") : "<p>プレイ中の人なし</p>";
  }
  ref(); activeInterval = setInterval(ref, 2000);
}

function renderTrollPanel() {
  const users = Object.values(cloudCache.users || {});
  const opts = "<option value='ALL'>★全員(ALL)</option>" + users.map(u => "<option value='" + u.uid + "'>" + u.name + "</option>").join("");
  const ts = new Array(new Array("ink", "墨汁"), new Array("speed", "超加速"), new Array("mirror", "左右反転"), new Array("upside", "上下逆"), new Array("blackout", "停電"), new Array("fakeend", "偽会計"));
  openModal("😈 妨害送信", "<select id='troll-target-sel' class='name-input'>" + opts + "</select><div style='margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;'>" + ts.map(t => "<button class='w-btn w-purple' onclick='adminSendTroll(document.getElementById(\"troll-target-sel\").value,\"" + t[0] + "\")'>" + t[1] + "</button>").join("") + "</div>");
}
async function adminSendTroll(uid, type) { await pushCloud(db => { db.trolls = db.trolls || {}; db.trolls[uid] = { id: "T_" + Date.now(), type: type, time: Date.now() }; }); SFX.win(); }

function renderUserManagePanel() {
  const rows = Object.values(cloudCache.users || {}).map(u =>
    "<div class='list-card'><div><strong>" + u.name + "</strong> [" + (u.role || "一般") + "] (" + Number(u.money || 0).toLocaleString() + "円 / ★" + (u.rebirth || 0) + ")</div>" +
    "<div style='display:flex;gap:4px;'>" +
    "<button class='w-btn w-blue' style='padding:4px 8px;' onclick='adminModUser(\"" + u.uid + "\",\"role\",\"sub\")'>副任命</button>" +
    "<button class='w-btn w-green' style='padding:4px 8px;' onclick='adminModUser(\"" + u.uid + "\",\"role\",\"mini\")'>ミニ任命</button>" +
    "<button class='w-btn w-gray' style='padding:4px 8px;' onclick='adminModUser(\"" + u.uid + "\",\"role\",\"none\")'>解任</button>" +
    "<button class='w-btn w-gold' style='padding:4px 8px;' onclick='adminModUser(\"" + u.uid + "\",\"money\",1000000)'>+100万</button>" +
    "<button class='w-btn w-red' style='padding:4px 8px;' onclick='adminModUser(\"" + u.uid + "\",\"rb\",10)'>★10</button></div></div>"
  ).join("");
  openModal("👤 プレイヤー任命・操作", rows || "<p>ユーザーなし</p>");
}

async function adminModUser(uid, act, val) {
  await pushCloud(db => {
    const t = (db.users || {})[uid]; if (!t) return;
    if (act === "role") t.role = val;
    if (act === "money") t.money = Number(t.money || 0) + val;
    if (act === "rb") t.rebirth = val;
    t.adminEditedAt = Date.now();
  });
  SFX.win(); renderUserManagePanel();
}

async function setupInitialGodPass() {
  const np = document.getElementById("init-god-pass").value.trim(); if (np.length < 4) return;
  const h = await sha256(np); localStorage.setItem("sushida3_local_admin_hash", h);
  adminRole = "god"; cloudCache.godUid = saveData.uid; updateAdminButtonVisibility();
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
  updateAdminButtonVisibility(); SFX.win(); openAdminHub();
}
