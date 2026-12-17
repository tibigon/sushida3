// ===== clean_master.js 完成版（全機能統合・重複ゼロ） =====

// 1. 管理者ボタン制御（権限保持者のみ右下に表示）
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

  if (hasGodHash || isCloudGod) adminRole = "god";
  else if (cloudRole === "sub") adminRole = "sub";
  else if (cloudRole === "mini") adminRole = "mini";
  else adminRole = "none";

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

// 2. 初回プレイヤー登録（「ゲスト_」廃止・最初に名前と合言葉を入力）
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

// 3. 名前・合言葉の入力保護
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

// 5. 最高権力者専用・一発オート ＆ 途中終了精算（オンラインボタンは一切消さない）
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

  // ピンポイントで「アビス専用ボタン」だけ消す（オンライン等は絶対に消さない）
  const abyssBtn = document.getElementById("btn-abyss");
  if (abyssBtn) abyssBtn.remove();
}, 1000);

// 6. 同期ズレ解消（直列キュー＋管理者権限保護＋ランキング即時反映）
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
// ===== ユーザーデータ自動登録 ＆ 「ユーザーなし」バグ即効修正パッチ =====

// 1. 自分のデータをクラウド(db.users)へ確実に登録・同期する関数
window.ensureMyUserRegistered = async function() {
  if (typeof saveData === "undefined" || !saveData.uid) return;
  await window.pushCloud((db) => {
    db.users = db.users || {};
    const cur = db.users[saveData.uid] || {};
    db.users[saveData.uid] = Object.assign({}, cur, {
      uid: saveData.uid,
      name: saveData.name || "プレイヤー",
      pin: saveData.pin || "1234",
      money: Number(saveData.money || 0),
      rebirth: Number(saveData.rebirth || 0),
      shopLv: Number(saveData.shopLv || 1),
      totalTyped: Number(saveData.totalTyped || 0),
      role: (cur.role && cur.role !== "none") ? cur.role : (saveData.role || "none"),
      lastActiveAt: Date.now(),
      updatedAt: Date.now()
    });
  });
};

// 2. プレイヤー一覧画面（renderUserManagePanel）を上書きして「ユーザーなし」を防ぐ
window.renderUserManagePanel = async function() {
  openModal("👤 プレイヤー一覧（同期中...）", "<p style='text-align:center;'>最新データを取得・登録中...</p>");

  // まず自分自身を確実にクラウドへ登録してから最新一覧を取得
  await window.ensureMyUserRegistered();
  if (typeof window.pullCloud === "function") {
    await window.pullCloud();
  }

  // クラウドにデータがない場合でも最低限自分のデータは表示する
  const usersMap = Object.assign({}, cloudCache.users || {});
  if (typeof saveData !== "undefined" && saveData.uid && !usersMap[saveData.uid]) {
    usersMap[saveData.uid] = saveData;
  }

  const userList = Object.values(usersMap).filter(u => u && u.uid);
  const now = Date.now();

  const rows = userList.map(u => {
    const isMe = (typeof saveData !== "undefined" && u.uid === saveData.uid);
    const diff = isMe ? 0 : (now - (u.lastActiveAt || u.updatedAt || 0));
    const isOnline = diff < 60000;
    const badge = isOnline
      ? "<span style='background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:99px;'>🟢 オンライン</span>"
      : "<span style='background:#f1f5f9;color:#64748b;padding:2px 8px;border-radius:99px;'>⚫ オフライン</span>";

    const roleTag = u.role === "sub" ? "【🛡️副管理者】" : (u.role === "mini" ? "【🔰ミニ管理者】" : "");

    return "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div>" +
      "<div style='font-size:0.8rem;font-weight:bold;margin-bottom:4px;'>" + badge + " " + roleTag + "</div>" +
      "<strong>" + (u.name || "名無し") + (isMe ? "（あなた）" : "") + "</strong>" +
      "<div style='font-size:0.8rem;'>所持: " + Number(u.money || 0).toLocaleString() + "円 / 転生: ★" + (u.rebirth || 0) + "</div></div>" +
      "<button class='w-btn w-blue' style='padding:6px 12px;' onclick='openUserControlPad(\"" + u.uid + "\")'>⚙️ 操作</button></div>";
  }).join("");

  openModal("👤 プレイヤー一覧（全" + userList.length + "人）", rows || "<p>ユーザーなし</p>");
};

// 3. 起動時と15秒ごとに自分の生存・データをクラウドへ同期
setTimeout(window.ensureMyUserRegistered, 1200);
setInterval(window.ensureMyUserRegistered, 15000);
