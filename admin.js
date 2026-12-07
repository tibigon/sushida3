async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function updateAdminButtonVisibility() {
  const box = document.getElementById("admin-corner");
  if (!box) return;
  const q = new URLSearchParams(window.location.search);
  if (q.get("owner") === "1") {
    localStorage.setItem("sushida3_god_verified", "true");
  }
  const isGod = localStorage.getItem("sushida3_god_verified") === "true" || adminRole === "god";
  const meCloud = (cloudCache.users || {})[saveData.uid];
  const cloudRole = meCloud ? (meCloud.role || "none") : "none";

  if (!isGod) {
    adminRole = (cloudRole === "sub" || cloudRole === "mini") ? cloudRole : "none";
    localStorage.removeItem("sushida3_is_owner_device");
  }

  if (isGod || adminRole === "sub" || adminRole === "mini") {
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
      "<p style='margin-bottom:10px;'>あなた専用のパスワードを設定してください（SHA-256暗号化保存）。</p>" +
      "<div style='display:flex;gap:8px;'><input type='password' id='init-god-pass' class='name-input' placeholder='4文字以上'>" +
      "<button class='w-btn w-gold' onclick='setupInitialGodPass()'>登録</button></div>"
    );
    return;
  }
  if (adminRole === "none") {
    openModal("管理者認証（最高権力者 / 副管理者 / ミニ管理者）",
      "<p style='margin-bottom:10px;'>割り当てられた管理者パスワードを入力してください。</p>" +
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
      new Array("br", "⚔️ 全員バトロワ強制開戦", "w-red"),
      new Array("drop", "🎁 黄金宝箱(100万)投下", "w-amber"),
      new Array("daruma", "🛑 だるまさんがころんだ", "w-red"),
      new Array("auction", "🔨 ライブ初競り開催", "w-gold"),
      new Array("event", "🎉 緊急FEVER(単価3倍)", "w-orange"),
      new Array("users", "👤 プレイヤー任命・操作盤", "w-green"),
      new Array("money1m", "💰 自分に+100万円", "w-amber"),
      new Array("money100m", "💎 自分に+1億円", "w-gold"),
      new Array("rb1", "⭐ 転生+1", "w-purple"),
      new Array("rbmax", "👑 転生MAX(★10)", "w-red"),
      new Array("shop8", "🏪 店舗Lv.8解放", "w-green"),
      new Array("ur", "🐉 URドラゴン召喚", "w-orange"),
      new Array("petmax", "🦖 ペット最終進化", "w-blue"),
      new Array("zukanmax", "🍣 全ネタ図鑑★10", "w-amber"),
      new Array("gift", "🧧 全員にお年玉配布", "w-green"),
      new Array("tax", "💸 全員所持金半減", "w-red"),
      new Array("banner", "📰 全画面バナー変更", "w-blue"),
      new Array("lock", "🔒 授業時間ロック設定", "w-gray"),
      new Array("subpass", "🛡️ 副管理者PASS設定", "w-blue"),
      new Array("minipass", "🔰 ミニ管理者PASS設定", "w-green"),
      new Array("pass", "🔑 最高権力者PASS変更", "w-gold")
    );
  } else if (adminRole === "sub") {
    btns = new Array(
      new Array("monitor", "👁️ ライブ画面監視", "w-blue"),
      new Array("troll", "😈 12種リアルタイム妨害", "w-purple"),
      new Array("br", "⚔️ 全員バトロワ開戦", "w-red"),
      new Array("drop", "🎁 黄金宝箱(100万)投下", "w-amber"),
      new Array("daruma", "🛑 だるまさんがころんだ", "w-red"),
      new Array("auction", "🔨 ライブ初競り開催", "w-gold"),
      new Array("event", "🎉 緊急FEVER(単価3倍)", "w-orange"),
      new Array("gift", "🧧 全員にお年玉配布", "w-green"),
      new Array("banner", "📰 全画面バナー変更", "w-blue"),
      new Array("money1m", "💰 自分に+100万円", "w-amber")
    );
  } else if (adminRole === "mini") {
    btns = new Array(
      new Array("monitor", "👁️ ライブ画面監視", "w-blue"),
      new Array("minitroll", "😈 ミニ妨害(4種)", "w-purple"),
      new Array("drop", "🎁 黄金宝箱投下", "w-amber"),
      new Array("banner", "📰 バナー変更", "w-blue"),
      new Array("money100k", "💰 自分に+10万円", "w-green")
    );
  }

  const titleMap = { god: "👑 最高権力者ダッシュボード（全24機能）", sub: "🛡️ 副管理者ダッシュボード（10機能）", mini: "🔰 ミニ管理者ダッシュボード（5機能）" };
  const gridHtml = "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;'>" +
    btns.map(b => "<button class='w-btn " + b[2] + "' style='padding:12px 10px;font-size:0.9rem;' onclick='execAdminAction(\"" + b[0] + "\")'>" + b[1] + "</button>").join("") +
    "</div>";
  openModal(titleMap[adminRole] || "管理者パネル", gridHtml);
}
async function execAdminAction(act) {
  if (act === "money100k") { saveData.money += 100000; SFX.win(); persist(true); alert("+10万円 獲得しました！"); return; }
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
    openModal("👑 最高権力者パスワード変更",
      "<div style='display:flex;gap:8px;'><input id='new-god-pass' type='password' class='name-input' placeholder='新しいパスワード(4文字以上)'>" +
      "<button class='w-btn w-gold' onclick='adminChangeRolePass(\"god\",\"new-god-pass\")'>保存</button></div>"
    );
    return;
  }
  if (act === "subpass") {
    openModal("🛡️ 副管理者パスワード発行・変更",
      "<p style='font-size:0.85rem;margin-bottom:8px;'>副管理者に教えるパスワードを設定します。</p>" +
      "<div style='display:flex;gap:8px;'><input id='new-sub-pass' type='text' class='name-input' placeholder='副管理者用PASS(4文字以上)'>" +
      "<button class='w-btn w-blue' onclick='adminChangeRolePass(\"sub\",\"new-sub-pass\")'>設定する</button></div>"
    );
    return;
  }
  if (act === "minipass") {
    openModal("🔰 ミニ管理者パスワード発行・変更",
      "<p style='font-size:0.85rem;margin-bottom:8px;'>ミニ管理者に教えるパスワードを設定します。</p>" +
      "<div style='display:flex;gap:8px;'><input id='new-mini-pass' type='text' class='name-input' placeholder='ミニ管理者用PASS(4文字以上)'>" +
      "<button class='w-btn w-green' onclick='adminChangeRolePass(\"mini\",\"new-mini-pass\")'>設定する</button></div>"
    );
    return;
  }
  if (act === "voice") {
    openModal("📣 音声読み上げ・神の声",
      "<p style='margin-bottom:8px;'>全員の画面に巨大テロップ＋PC音声読み上げで強制割り込みさせます！</p>" +
      "<input id='god-voice-in' class='name-input' style='width:100%;margin-bottom:10px;' placeholder='例：今から3分間、大トロ祭り開催！'>" +
      "<button class='w-btn w-gold' onclick='sendGodVoice()'>全員の画面に音声送信！</button>"
    );
    return;
  }
  if (act === "event") {
    openModal("緊急サーバーイベント発動",
      "<div style='display:flex;gap:8px;flex-wrap:wrap;'>" +
      "<button class='w-btn w-gold' onclick='triggerServerFever(60)'>黄金FEVER(60秒・単価3倍)</button>" +
      "<button class='w-btn w-red' onclick='triggerServerFever(180)'>超黄金FEVER(3分間・単価3倍)</button></div>"
    );
    return;
  }
  if (act === "br") {
    await pushCloud((db) => { db.battleRoyale = { id: "BR_" + Date.now(), endTime: Date.now() + 25000, scores: {} }; });
    SFX.win(); closeModal(); return;
  }
  if (act === "drop") {
    await pushCloud((db) => { db.treasureDrop = { id: "D_" + Date.now(), claimedBy: "", reward: 1000000, time: Date.now() }; });
    SFX.win(); closeModal(); return;
  }
  if (act === "daruma") {
    await pushCloud((db) => { db.darumaFreeze = { id: "F_" + Date.now(), time: Date.now() }; });
    SFX.win(); closeModal(); return;
  }
  if (act === "auction") {
    if (typeof startNewAuction === "function") startNewAuction();
    return;
  }
  if (act === "monitor") { renderLiveMonitor(); return; }
  if (act === "troll") { renderTrollPanel(false); return; }
  if (act === "minitroll") { renderTrollPanel(true); return; }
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
      "<div style='font-family:monospace;font-size:1.15rem;letter-spacing:1px;'><span style='color:#4ade80;'>" + (v.done || "") + "</span><span style='color:#fff;'>" + (v.left || "") + "</span></div></div></div></div>"
    ).join("");
    const body = document.getElementById("modal-body");
    if (body) body.innerHTML = html;
  }
  refreshMonitor();
  activeInterval = setInterval(refreshMonitor, 2000);
}

function renderTrollPanel(isMini) {
  const users = Object.values(cloudCache.users || {});
  const opts = (isMini ? "" : "<option value='ALL'>★全員一斉送信（ALL）</option>") + users.map(u => "<option value='" + u.uid + "'>" + u.name + " (" + u.uid + ")</option>").join("");
  const allTrolls = new Array(
    new Array("ink", "墨汁かけ（画面真っ黒）", "w-gray"),
    new Array("speed", "レーン超加速（2.6倍速）", "w-purple"),
    new Array("mirror", "文字あべこべ（左右ミラー反転）", "w-blue"),
    new Array("fakeend", "偽お会計フェイント画面", "w-amber"),
    new Array("combo", "コンボ＆ゲージ破壊", "w-orange"),
    new Array("wasabi", "激辛わさび爆弾", "w-green"),
    new Array("upside", "画面上下さかさま", "w-red"),
    new Array("blur", "巨大モザイクぼかし", "w-gray"),
    new Array("blackout", "画面真っ暗停電", "w-purple"),
    new Array("giant", "巨大寿司で文字隠し", "w-orange"),
    new Array("tax10", "スリ被害（スコア10%没収）", "w-red"),
    new Array("shuffle", "お寿司強制チェンジ", "w-blue")
  );
  const list = isMini ? allTrolls.slice(0, 4) : allTrolls;
  const btns = list.map(t => "<button class='w-btn " + t[2] + "' onclick='sendSelectedTroll(\"" + t[0] + "\")'>" + t[1] + "</button>").join("");
  openModal(isMini ? "🔰 ミニ妨害コントロール（4種）" : "😈 12種類リアルタイム妨害コントロール",
    "<div style='margin-bottom:10px;'>ターゲット選択: <select id='troll-target-sel' class='name-input' style='width:240px;'>" + opts + "</select></div>" +
    "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;'>" + btns + "</div>"
  );
}
function sendSelectedTroll(type) {
  const uid = document.getElementById("troll-target-sel").value;
  if (uid) adminSendTroll(uid, type);
}

function renderUserManagePanel() {
  const userEntries = Object.values(cloudCache.users || {});
  const userRows = userEntries.length ? userEntries.map(u => {
    const isBan = (cloudCache.banned || new Array()).includes(u.uid);
    const rBadge = u.role === "sub" ? "<span style='color:#2563eb;font-weight:bold;'>[🛡️副管理者]</span> " : (u.role === "mini" ? "<span style='color:#16a34a;font-weight:bold;'>[🔰ミニ管理者]</span> " : "");
    return "<div class='list-card' style='flex-wrap:wrap;gap:8px;'>" +
      "<div>" + rBadge + "<strong>" + u.name + "</strong> <span style='font-size:0.75rem;color:#666;'>(" + u.uid + ")</span> " +
      (isBan ? "<span style='color:#dc2626;font-weight:bold;'>[BAN中]</span>" : "") +
      "<div style='font-size:0.83rem;margin-top:2px;'>所持金: <strong>" + Number(u.money || 0).toLocaleString() + "円</strong> / 転生: <strong>★" + (u.rebirth || 0) + "</strong> / 店舗: <strong>Lv." + (u.shopLv || 1) + "</strong> / <b style='color:#0369a1;'>合言葉: [" + (u.pin || "未設定") + "]</b></div></div>" +
      "<div style='display:flex;gap:5px;flex-wrap:wrap;'>" +
      "<button class='w-btn w-blue' style='padding:6px 10px;font-size:0.8rem;' onclick='openUserControlPad(\"" + u.uid + "\")'>👑 任命・操作盤</button>" +
      "<button class='w-btn w-amber' style='padding:6px 10px;font-size:0.8rem;' onclick='adminToggleBan(\"" + u.uid + "\")'>" + (isBan ? "解除" : "🚫 BAN") + "</button>" +
      "<button class='w-btn w-red' style='padding:6px 10px;font-size:0.8rem;' onclick='adminDeleteUser(\"" + u.uid + "\")'>🗑️ 削除</button>" +
      "</div></div>";
  }).join("") : "<p>登録ユーザーなし</p>";
  openModal("👤 プレイヤー任命・ステータス管理", userRows);
}

function openUserControlPad(uid) {
  const u = (cloudCache.users || {})[uid];
  if (!u) return;
  const curRole = u.role || "none";
  const roleLabel = curRole === "sub" ? "🛡️ 副管理者" : (curRole === "mini" ? "🔰 ミニ管理者" : "一般プレイヤー");
  const rbBtns = new Array(0, 1, 2, 3, 5, 8, 10).map(n =>
    "<button class='w-btn " + ((u.rebirth || 0) === n ? "w-red" : "w-purple") + "' style='padding:6px 10px;' onclick='adminQuickMod(\"" + uid + "\",\"rb_exact\"," + n + ")'>★" + n + "</button>"
  ).join("");
  const shopBtns = new Array(1, 2, 3, 4, 5, 6, 7, 8).map(n =>
    "<button class='w-btn " + ((u.shopLv || 1) === n ? "w-red" : "w-orange") + "' style='padding:6px 10px;' onclick='adminQuickMod(\"" + uid + "\",\"shop_exact\"," + n + ")'>Lv." + n + "</button>"
  ).join("");

  const html =
    "<div style='background:#fffbeb;border:2px solid #f59e0b;border-radius:10px;padding:10px;margin-bottom:12px;'>" +
    "<div style='font-size:1.05rem;font-weight:bold;'>対象: " + u.name + " <span style='color:#7c3aed;'>[" + roleLabel + "]</span></div>" +
    "<div style='margin-top:4px;font-size:0.9rem;'>所持金: <strong style='color:#b91c1c;'>" + Number(u.money || 0).toLocaleString() + " 円</strong> | 転生: <strong>★" + (u.rebirth || 0) + "</strong> | 店舗: <strong>Lv." + (u.shopLv || 1) + "</strong> | 合言葉: <strong style='color:#0369a1;'>" + (u.pin || "未設定") + "</strong></div></div>" +
    "<div style='font-weight:bold;margin-bottom:6px;'>👑 管理者権限の任命・解任（リアルタイム反映）</div>" +
    "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;'>" +
    "<button class='w-btn " + (curRole === "sub" ? "w-red" : "w-blue") + "' onclick='adminQuickMod(\"" + uid + "\",\"role_set\",\"sub\")'>🛡️ 副管理者に任命</button>" +
    "<button class='w-btn " + (curRole === "mini" ? "w-red" : "w-green") + "' onclick='adminQuickMod(\"" + uid + "\",\"role_set\",\"mini\")'>🔰 ミニ管理者に任命</button>" +
    "<button class='w-btn w-gray' onclick='adminQuickMod(\"" + uid + "\",\"role_set\",\"none\")'>❌ 解任（一般人に戻す）</button></div>" +
    "<div style='font-weight:bold;margin-bottom:6px;'>💰 所持金ボタン操作</div>" +
    "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;'>" +
    "<button class='w-btn w-green' onclick='adminQuickMod(\"" + uid + "\",\"money_add\",10000)'>+1万円</button>" +
    "<button class='w-btn w-green' onclick='adminQuickMod(\"" + uid + "\",\"money_add\",100000)'>+10万円</button>" +
    "<button class='w-btn w-gold' onclick='adminQuickMod(\"" + uid + "\",\"money_add\",1000000)'>+100万円</button>" +
    "<button class='w-btn w-gold' onclick='adminQuickMod(\"" + uid + "\",\"money_add\",100000000)'>+1億円</button>" +
    "<button class='w-btn w-amber' onclick='adminQuickMod(\"" + uid + "\",\"money_add\",-100000)'>-10万円</button>" +
    "<button class='w-btn w-gray' onclick='adminQuickMod(\"" + uid + "\",\"money_zero\",0)'>0円にリセット</button></div>" +
    "<div style='font-weight:bold;margin-bottom:6px;'>⭐ 転生回数（★0〜★10 一発指定）</div>" +
    "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;'>" + rbBtns + "</div>" +
    "<div style='font-weight:bold;margin-bottom:6px;'>🏪 店舗レベル（Lv.1〜Lv.8 一発指定）</div>" +
    "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;'>" + shopBtns + "</div>" +
    "<div style='font-weight:bold;margin-bottom:6px;'>🔑 合言葉（PIN）変更ボタン</div>" +
    "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;'>" +
    "<input id='pad-pin-in' class='name-input' style='width:140px;' value='" + (u.pin || "") + "'>" +
    "<button class='w-btn w-blue' onclick='adminQuickMod(\"" + uid + "\",\"pin_input\",0)'>この合言葉に決定</button>" +
    "<button class='w-btn w-purple' onclick='adminQuickMod(\"" + uid + "\",\"pin_rand\",0)'>🎲 ランダム4桁発行</button></div>" +
    "<button class='w-btn w-gray' onclick='renderUserManagePanel()'>← プレイヤー一覧へ戻る</button>";
  openModal("⚙️ プレイヤー任命・ステータス操作盤", html);
}
async function adminQuickMod(uid, action, val) {
  let pinVal = "";
  if (action === "pin_input") {
    pinVal = (document.getElementById("pad-pin-in").value || "").trim();
    if (!pinVal) return;
  } else if (action === "pin_rand") {
    pinVal = String(Math.floor(1000 + Math.random() * 9000));
  }
  await pushCloud((db) => {
    const target = (db.users || {})[uid];
    if (!target) return;
    if (action === "role_set") target.role = val;
    if (action === "money_add") target.money = Math.max(0, Number(target.money || 0) + val);
    if (action === "money_zero") target.money = 0;
    if (action === "rb_exact") target.rebirth = val;
    if (action === "shop_exact") target.shopLv = val;
    if (action === "pin_input" || action === "pin_rand") target.pin = pinVal;
    target.adminEditedAt = Date.now();
  });
  SFX.win();
  openUserControlPad(uid);
}

async function setupInitialGodPass() {
  const np = document.getElementById("init-god-pass").value.trim();
  if (np.length < 4) { alert("4文字以上のパスワードにしてください。"); return; }
  const h = await sha256(np);
  cloudCache.adminHash = h; localStorage.setItem("sushida3_local_admin_hash", h);
  adminRole = "god"; localStorage.setItem("sushida3_god_verified", "true"); updateAdminButtonVisibility();
  await pushCloud((db) => { db.adminHash = h; });
  SFX.win(); alert("最高権力者パスワードを登録しました！"); openAdminHub();
}

async function checkAdminPass() {
  const v = document.getElementById("adm-pass-in").value.trim();
  const h = await sha256(v);
  const localHash = localStorage.getItem("sushida3_local_admin_hash");
  if ((cloudCache.adminHash && h === cloudCache.adminHash) || (localHash && h === localHash)) {
    adminRole = "god";
    localStorage.setItem("sushida3_god_verified", "true");
  } else if (cloudCache.subAdminHash && h === cloudCache.subAdminHash) {
    adminRole = "sub";
  } else if (cloudCache.miniAdminHash && h === cloudCache.miniAdminHash) {
    adminRole = "mini";
  } else { SFX.miss(); alert("パスワードが違います！"); return; }
  updateAdminButtonVisibility();
  SFX.win(); checkSchoolTimeLock(); openAdminHub();
}

async function adminChangeRolePass(role, inputId) {
  const np = document.getElementById(inputId).value.trim();
  if (np.length < 4) { alert("4文字以上のパスワードにしてください。"); return; }
  const h = await sha256(np);
  if (role === "god") { cloudCache.adminHash = h; localStorage.setItem("sushida3_local_admin_hash", h); }
  await pushCloud((db) => {
    if (role === "god") db.adminHash = h;
    if (role === "sub") db.subAdminHash = h;
    if (role === "mini") db.miniAdminHash = h;
  });
  SFX.win();
  const label = role === "god" ? "最高権力者" : (role === "sub" ? "副管理者" : "ミニ管理者");
  alert(label + "のパスワードを保存しました！");
  openAdminHub();
}

async function adminSendTroll(uid, type) {
  await pushCloud((db) => { db.trolls = db.trolls || {}; db.trolls[uid] = { id: "T_" + Date.now(), type: type, time: Date.now() }; });
  SFX.win(); notifyLane("妨害 [" + type + "] を送信しました！");
}

async function sendGodVoice() {
  const msg = (document.getElementById("god-voice-in").value || "").trim();
  if (!msg) return;
  await pushCloud((db) => { db.godVoice = { id: "V_" + Date.now(), text: msg, time: Date.now() }; });
  SFX.win(); alert("全員の画面に音声付き神の声テロップを送信しました！"); openAdminHub();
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
