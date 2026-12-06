async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function updateAdminButtonVisibility() {
  const isUrlOwner = new URLSearchParams(window.location.search).get("owner") === "1" || new URLSearchParams(window.location.search).get("setup") === "owner";
  if (isUrlOwner) localStorage.setItem(OWNER_KEY, "true");
  const isOwnerDevice = localStorage.getItem(OWNER_KEY) === "true";
  const box = document.getElementById("admin-corner");
  if (!box) return;
  if (adminRole !== "none" || isOwnerDevice || isUrlOwner) {
    box.style.display = "flex";
    box.innerHTML = "<button class='corner-btn cb-gold' onclick='openAdminHub()'>👑 最高権力者モード</button>";
  } else {
    box.style.display = "none";
  }
}

async function openAdminHub() {
  await pullCloud();
  const hasHash = cloudCache.adminHash || localStorage.getItem("sushida3_local_admin_hash");
  if (!hasHash) {
    openModal("最高権力者パスワードの初回設定",
      "<p style='margin-bottom:10px;'>あなた専用のパスワードを設定してください（SHA-256暗号化保存）。</p>" +
      "<div style='display:flex;gap:8px;'><input type='password' id='init-god-pass' class='name-input' placeholder='4文字以上'>" +
      "<button class='w-btn w-gold' onclick='setupInitialGodPass()'>登録</button></div>"
    );
    return;
  }
  if (adminRole === "none") {
    openModal("最高権力者認証",
      "<p style='margin-bottom:10px;'>パスワードを入力してください。</p>" +
      "<div style='display:flex;gap:8px;'><input type='password' id='adm-pass-in' class='name-input' placeholder='パスワード'>" +
      "<button class='w-btn w-gold' onclick='checkAdminPass()'>認証</button></div>"
    );
    return;
  }
  const btns = new Array(
    new Array("monitor", "👁️ ライブ画面監視", "w-blue"),
    new Array("troll", "😈 12種リアルタイム妨害", "w-purple"),
    new Array("voice", "📢 神の声テロップ", "w-gold"),
    new Array("event", "🎉 緊急FEVER発動", "w-red"),
    new Array("users", "👤 プレイヤー・合言葉管理", "w-green"),
    new Array("money1m", "💰 自分に+100万円", "w-amber"),
    new Array("money100m", "💎 自分に+1億円", "w-gold"),
    new Array("rb1", "⭐ 転生+1", "w-purple"),
    new Array("rbmax", "👑 転生MAX(★10)", "w-red"),
    new Array("shop8", "🏪 店舗Lv.8解放", "w-green"),
    new Array("ur", "🐉 URドラゴン召喚", "w-orange"),
    new Array("petmax", "🦖 ペット最終進化", "w-blue"),
    new Array("zukanmax", "🍣 全ネタ図鑑★10", "w-amber"),
    new Array("gift", "🎁 全員にお年玉配布", "w-green"),
    new Array("tax", "💸 全員所持金半減", "w-red"),
    new Array("banner", "📣 全画面バナー変更", "w-blue"),
    new Array("lock", "🔒 授業時間ロック設定", "w-gray"),
    new Array("pass", "🔑 管理者PASS変更", "w-gold")
  );
  const gridHtml = "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:10px;'>" +
    btns.map(b => "<button class='w-btn " + b[2] + "' style='padding:12px 10px;font-size:0.9rem;' onclick='execAdminAction(\"" + b[0] + "\")'>" + b[1] + "</button>").join("") +
    "</div>";
  openModal("👑 最高権力者コントロールダッシュボード", gridHtml);
}
async function execAdminAction(act) {
  if (act === "money1m") { saveData.money += 1000000; SFX.win(); persist(true); alert("+100万円 獲得しました！"); return; }
  if (act === "money100m") { saveData.money += 100000000; SFX.win(); persist(true); alert("+1億円 獲得しました！"); return; }
  if (act === "rb1") { saveData.rebirth = Math.min(10, saveData.rebirth + 1); SFX.win(); persist(true); alert("転生+1 しました！"); return; }
  if (act === "rbmax") { saveData.rebirth = 10; SFX.win(); persist(true); alert("転生MAX ★10達成！"); return; }
  if (act === "shop8") { saveData.shopLv = 8; SFX.win(); persist(true); alert("店舗Lv.8 を解放しました！"); return; }
  if (act === "ur") {
    saveData.fighters.push({ id: "f_dragon", name: "銀河宇宙寿司ドラゴン", rarity: "UR", atk: 750, lv: 10 });
    SFX.win(); persist(true); alert("UR『銀河宇宙寿司ドラゴン Lv.10』を召喚しました！"); return;
  }
  if (act === "petmax") { saveData.pet.lv = 20; SFX.win(); persist(true); alert("ペットが最終進化『銀河寿司ドラゴン Lv.20』になりました！"); return; }
  if (act === "zukanmax") {
    saveData.zukan = saveData.zukan || {};
    SUSHI_DEX.forEach(s => { saveData.zukan[s.id] = { count: 99, star: 10 }; });
    SFX.win(); persist(true); alert("全30種の寿司ネタ図鑑を★10 MAXにしました！"); return;
  }
  if (act === "gift") { adminGiftAll(); return; }
  if (act === "tax") { adminTaxAll(); return; }
  if (act === "banner") {
    openModal("全画面バナー変更",
      "<input id='adm-banner-txt' class='name-input' style='width:100%;margin-bottom:10px;' value='" + (cloudCache.banner || "") + "'>" +
      "<button class='w-btn w-blue' onclick='adminUpdateBanner()'>バナーを更新する</button>"
    );
    return;
  }
  if (act === "lock") {
    openModal("授業時間ロック設定（現在: " + (cloudCache.schoolLockMode || "auto") + "）",
      "<div style='display:flex;gap:8px;flex-wrap:wrap;'>" +
      "<button class='w-btn w-blue' onclick='adminSetLock(\"auto\")'>自動(平日1〜6限)</button>" +
      "<button class='w-btn w-red' onclick='adminSetLock(\"force_on\")'>全員強制ロック</button>" +
      "<button class='w-btn w-green' onclick='adminSetLock(\"force_off\")'>常時開放</button></div>"
    );
    return;
  }
  if (act === "pass") {
    openModal("最高権力者パスワード変更",
      "<div style='display:flex;gap:8px;'><input id='new-god-pass' type='password' class='name-input' placeholder='新しいパスワード(4文字以上)'>" +
      "<button class='w-btn w-gold' onclick='adminChangePass()'>保存</button></div>"
    );
    return;
  }
  if (act === "voice") {
    openModal("神の声（全員画面へ巨大割り込みテロップ）",
      "<p style='margin-bottom:8px;'>今遊んでいる全員の画面ど真ん中に黄金テロップ＋ファンファーレを強制割り込みさせます！</p>" +
      "<input id='god-voice-in' class='name-input' style='width:100%;margin-bottom:10px;' placeholder='例：今から3分間、大トロ祭り開催！！'>" +
      "<button class='w-btn w-gold' onclick='sendGodVoice()'>全員の画面に割り込み送信！</button>"
    );
    return;
  }
  if (act === "event") {
    openModal("緊急サーバーイベント発動",
      "<p style='margin-bottom:10px;'>全プレイヤーの画面に緊急イベントを発動します！</p>" +
      "<div style='display:flex;gap:8px;flex-wrap:wrap;'>" +
      "<button class='w-btn w-gold' onclick='triggerServerFever(60)'>黄金FEVER(60秒・単価3倍)</button>" +
      "<button class='w-btn w-red' onclick='triggerServerFever(180)'>超黄金FEVER(3分間・単価3倍)</button></div>"
    );
    return;
  }
  if (act === "monitor") { renderLiveMonitor(); return; }
  if (act === "troll") { renderTrollPanel(); return; }
  if (act === "users") { renderUserManagePanel(); return; }
}

async function renderLiveMonitor() {
  openModal("👁️ リアルタイム画面ライブ監視モニター", "<p>全プレイヤーのプレイ画面をライブ受信中...</p>");
  async function refreshMonitor() {
    await pullCloud();
    const lives = cloudCache.liveScreens || {};
    const now = Date.now();
    const activeList = Object.values(lives).filter(v => now - (v.time || 0) < 12000);
    if (!activeList.length) {
      const b = document.getElementById("modal-body");
      if (b) b.innerHTML = "<p style='color:#666;'>現在タイピングプレイ中のプレイヤーはいません（2秒ごとに自動更新中...）。</p>";
      return;
    }
    const html = activeList.map(v =>
      "<div style='background:#1e1b18;color:#fff;border:3px solid #facc15;border-radius:12px;padding:12px;margin-bottom:10px;'>" +
      "<div style='display:flex;justify-content:space-between;font-size:0.85rem;color:#fef08a;margin-bottom:6px;'>" +
      "<strong>👤 " + v.name + " (" + (v.course || "normal") + ")</strong>" +
      "<span>残り " + Number(v.remain || 0).toFixed(1) + "秒 | " + Number(v.score || 0).toLocaleString() + "円 | " + (v.combo || 0) + "コンボ</span></div>" +
      "<div style='display:flex;align-items:center;gap:12px;background:#292524;padding:8px;border-radius:8px;'>" +
      "<div>" + renderSushiPlateArt(v.svg || "maguro", v.plateTier || 1) + "</div>" +
      "<div style='flex:1;'><div style='font-size:1.1rem;font-weight:bold;'>" + (v.jp || "") + "</div>" +
      "<div style='font-family:monospace;font-size:1.15rem;letter-spacing:1px;'><span style='color:#4ade80;'>" + (v.done || "") + "</span><span style='color:#fff;'>" + (v.left || "") + "</span></div></div></div>" +
      "<div style='display:flex;gap:4px;flex-wrap:wrap;margin-top:8px;'>" +
      "<button class='w-btn w-gray' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + v.uid + "\",\"ink\")'>墨汁</button>" +
      "<button class='w-btn w-purple' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + v.uid + "\",\"speed\")'>超加速</button>" +
      "<button class='w-btn w-orange' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + v.uid + "\",\"mirror\")'>左右反転</button>" +
      "<button class='w-btn w-red' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + v.uid + "\",\"upside\")'>上下逆</button>" +
      "<button class='w-btn w-blue' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + v.uid + "\",\"blackout\")'>停電</button>" +
      "<button class='w-btn w-green' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + v.uid + "\",\"fakeend\")'>偽会計</button></div></div>"
    ).join("");
    const body = document.getElementById("modal-body");
    if (body) body.innerHTML = html;
  }
  refreshMonitor();
  activeInterval = setInterval(refreshMonitor, 2000);
}

function renderTrollPanel() {
  const users = Object.values(cloudCache.users || {});
  const opts = "<option value='ALL'>★全員一斉送信（ALL）</option>" + users.map(u => "<option value='" + u.uid + "'>" + u.name + " (" + u.uid + ")</option>").join("");
  const trolls = new Array(
    new Array("ink", "墨汁かけ（画面真っ黒）", "w-gray"),
    new Array("speed", "レーン超加速（2.6倍速）", "w-purple"),
    new Array("combo", "コンボ＆ゲージ破壊", "w-orange"),
    new Array("wasabi", "激辛わさび爆弾（緑点滅＆揺れ）", "w-green"),
    new Array("mirror", "文字あべこべ（左右ミラー反転）", "w-blue"),
    new Array("upside", "画面上下さかさま（180度回転）", "w-red"),
    new Array("fakeend", "偽お会計フェイント画面", "w-amber"),
    new Array("blur", "巨大モザイクぼかし", "w-gray"),
    new Array("blackout", "画面真っ暗停電（4秒間）", "w-purple"),
    new Array("giant", "巨大寿司で文字隠し", "w-orange"),
    new Array("tax10", "スリ被害（スコア10%没収）", "w-red"),
    new Array("shuffle", "お寿司強制チェンジ", "w-blue")
  );
  const btns = trolls.map(t => "<button class='w-btn " + t[2] + "' onclick='sendSelectedTroll(\"" + t[0] + "\")'>" + t[1] + "</button>").join("");
  openModal("😈 12種類リアルタイム妨害コントロール",
    "<div style='margin-bottom:10px;'>ターゲット選択: <select id='troll-target-sel' class='name-input' style='width:240px;'>" + opts + "</select></div>" +
    "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;'>" + btns + "</div>"
  );
}
function sendSelectedTroll(type) {
  const uid = document.getElementById("troll-target-sel").value;
  adminSendTroll(uid, type);
}
function renderUserManagePanel() {
  const userEntries = Object.values(cloudCache.users || {});
  const userRows = userEntries.length ? userEntries.map(u => {
    const isBan = (cloudCache.banned || new Array()).includes(u.uid);
    return "<div class='list-card' style='flex-direction:column;align-items:stretch;'>" +
      "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;'>" +
      "<div><strong>" + u.name + "</strong> <span style='font-size:0.75rem;color:#666;'>(" + u.uid + ")</span> " +
      (isBan ? "<span style='color:#dc2626;font-weight:bold;'>[BAN中]</span>" : "") +
      "<div style='font-size:0.84rem;margin-top:2px;'>所持金: <strong>" + Number(u.money || 0).toLocaleString() + "円</strong> / 転生: <strong>★" + (u.rebirth || 0) + "</strong> / 店舗: <strong>Lv." + (u.shopLv || 1) + "</strong> / <b style='color:#0369a1;'>合言葉: [" + (u.pin || "未設定") + "]</b></div></div></div>" +
      "<div style='display:flex;gap:4px;flex-wrap:wrap;margin-top:8px;padding-top:6px;border-top:1px dashed #cbd5e1;'>" +
      "<button class='w-btn w-green' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"money_add\",100000)'>💰+10万</button>" +
      "<button class='w-btn w-gold' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"money_add\",1000000)'>💎+100万</button>" +
      "<button class='w-btn w-gray' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"money_zero\",0)'>💸所持金0</button>" +
      "<button class='w-btn w-blue' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"money_set\",0)'>✏️金額指定</button>" +
      "<button class='w-btn w-purple' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"rb_add\",1)'>⭐転生+1</button>" +
      "<button class='w-btn w-purple' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"rb_max\",10)'>👑転生MAX</button>" +
      "<button class='w-btn w-gray' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"rb_zero\",0)'>🔄転生0</button>" +
      "<button class='w-btn w-orange' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"shop_add\",1)'>🏪店舗Lv+1</button>" +
      "<button class='w-btn w-orange' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"shop_max\",8)'>🏯店舗Lv8</button>" +
      "<button class='w-btn w-blue' style='padding:4px 7px;font-size:0.73rem;' onclick='adminQuickMod(\"" + u.uid + "\",\"pin_set\",0)'>🔑合言葉変更</button>" +
      "<button class='w-btn w-amber' style='padding:4px 7px;font-size:0.73rem;' onclick='adminToggleBan(\"" + u.uid + "\")'>" + (isBan ? "BAN解除" : "🚫BAN") + "</button>" +
      "<button class='w-btn w-red' style='padding:4px 7px;font-size:0.73rem;' onclick='adminDeleteUser(\"" + u.uid + "\")'>🗑️削除</button>" +
      "</div></div>";
  }).join("") : "<p>登録ユーザーなし</p>";
  openModal("👤 プレイヤー・合言葉・ステータス個別操作", userRows);
}

async function adminQuickMod(uid, action, val) {
  const u = (cloudCache.users || {})[uid];
  if (!u) return;
  let customVal = null;
  if (action === "money_set") {
    customVal = prompt(u.name + " の新しい所持金（円）を入力:", u.money);
    if (customVal === null || isNaN(Number(customVal))) return;
  } else if (action === "pin_set") {
    customVal = prompt(u.name + " の新しい合言葉（PIN）を入力:", u.pin || "");
    if (customVal === null || !customVal.trim()) return;
  }
  await pushCloud((db) => {
    const target = (db.users || {})[uid];
    if (!target) return;
    if (action === "money_add") target.money = Number(target.money || 0) + val;
    if (action === "money_zero") target.money = 0;
    if (action === "money_set") target.money = Number(customVal);
    if (action === "rb_add") target.rebirth = Math.min(10, Number(target.rebirth || 0) + 1);
    if (action === "rb_max") target.rebirth = 10;
    if (action === "rb_zero") target.rebirth = 0;
    if (action === "shop_add") target.shopLv = Math.min(8, Number(target.shopLv || 1) + 1);
    if (action === "shop_max") target.shopLv = 8;
    if (action === "pin_set") target.pin = customVal.trim();
    target.adminEditedAt = Date.now();
  });
  SFX.win();
  renderUserManagePanel();
}

async function setupInitialGodPass() {
  const np = document.getElementById("init-god-pass").value.trim();
  if (np.length < 4) { alert("4文字以上のパスワードにしてください。"); return; }
  const h = await sha256(np);
  cloudCache.adminHash = h; localStorage.setItem("sushida3_local_admin_hash", h);
  adminRole = "god"; localStorage.setItem(OWNER_KEY, "true"); updateAdminButtonVisibility();
  await pushCloud((db) => { db.adminHash = h; });
  SFX.win(); alert("最高権力者パスワードを登録しました！"); openAdminHub();
}

async function checkAdminPass() {
  const v = document.getElementById("adm-pass-in").value.trim();
  const h = await sha256(v);
  const localHash = localStorage.getItem("sushida3_local_admin_hash");
  if ((cloudCache.adminHash && h === cloudCache.adminHash) || (localHash && h === localHash)) {
    adminRole = "god";
  } else { SFX.miss(); alert("パスワードが違います！"); return; }
  localStorage.setItem(OWNER_KEY, "true"); updateAdminButtonVisibility();
  SFX.win(); checkSchoolTimeLock(); openAdminHub();
}

async function adminChangePass() {
  const np = document.getElementById("new-god-pass").value.trim();
  if (np.length < 4) { alert("4文字以上のパスワードにしてください。"); return; }
  const h = await sha256(np);
  cloudCache.adminHash = h; localStorage.setItem("sushida3_local_admin_hash", h);
  await pushCloud((db) => { db.adminHash = h; });
  SFX.win(); alert("新しいパスワードを保存しました！"); openAdminHub();
}

async function adminSendTroll(uid, type) {
  await pushCloud((db) => { db.trolls = db.trolls || {}; db.trolls[uid] = { id: "T_" + Date.now(), type: type, time: Date.now() }; });
  SFX.win(); notifyLane("妨害 [" + type + "] を送信しました！");
}

async function sendGodVoice() {
  const msg = (document.getElementById("god-voice-in").value || "").trim();
  if (!msg) return;
  await pushCloud((db) => { db.godVoice = { id: "V_" + Date.now(), text: msg, time: Date.now() }; });
  SFX.win(); alert("全員の画面に神の声テロップを送信しました！"); openAdminHub();
}

async function triggerServerFever(sec) {
  await pushCloud((db) => { db.serverFeverUntil = Date.now() + sec * 1000; });
  SFX.win(); alert(sec + "秒間の『全サーバー単価3倍FEVER』を発動しました！"); openAdminHub();
}

async function adminSetLock(mode) { await pushCloud((db) => { db.schoolLockMode = mode; }); SFX.win(); openAdminHub(); }
async function adminUpdateBanner() { const txt = document.getElementById("adm-banner-txt").value; await pushCloud((db) => { db.banner = txt; }); document.getElementById("top-banner").textContent = txt; alert("バナーを更新しました！"); openAdminHub(); }
async function adminGiftAll() { const val = prompt("全員配布金額:", "50000"); if (val === null || isNaN(Number(val))) return; const add = Number(val); await pushCloud((db) => { Object.values(db.users || {}).forEach(u => { u.money = Number(u.money || 0) + add; u.adminEditedAt = Date.now(); }); }); saveData.money += add; persist(false); SFX.win(); alert("全員に配布しました！"); }
async function adminTaxAll() { if (!confirm("全プレイヤーの所持金を半分（税金徴収）にしますか？")) return; await pushCloud((db) => { Object.values(db.users || {}).forEach(u => { u.money = Math.floor(Number(u.money || 0) * 0.5); u.adminEditedAt = Date.now(); }); }); SFX.win(); alert("全員の所持金を50%徴収しました！"); }
async function adminDeleteUser(uid) { if (!confirm("完全削除しますか？")) return; await pushCloud((db) => { delete db.users[uid]; db.ranking = (db.ranking || new Array()).filter(r => r.uid !== uid); }); SFX.miss(); renderUserManagePanel(); }
async function adminToggleBan(uid) { await pushCloud((db) => { db.banned = db.banned || new Array(); if (db.banned.includes(uid)) db.banned = db.banned.filter(x => x !== uid); else db.banned.push(uid); }); renderUserManagePanel(); }
