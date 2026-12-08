if (new URLSearchParams(window.location.search).get("reset") === "1") {
  localStorage.removeItem("sushida3_ultra_v3");
}

const CLOUD_URL = "https://api." + "npoint.io/" + "3fa894aac908ddb315fc";
let adminRole = "none";
let trollState = { speedMul: 1, lastTrollId: "", lastVoiceId: "" };
let isPulling = false;

let cloudCache = {
  users: {}, banned: new Array(),
  banner: "スプシ打3 ULTRA！リアルタイム同期・寿司ネタ100種・虹色家宝ガチャ＆王座アリーナ実装",
  ranking: new Array(), adminHash: "", schoolLockMode: "auto", trolls: {}, rooms: {},
  liveScreens: {}, godVoice: null, serverFeverUntil: 0, chatLogs: new Array()
};

function checkSchoolTimeLock() {
  const mode = cloudCache.schoolLockMode || "auto";
  const ov = document.getElementById("lock-overlay");
  if (!ov) return;
  const amIGodOnly = adminRole === "god" || (cloudCache.godUid && cloudCache.godUid === saveData.uid) || new URLSearchParams(window.location.search).get("owner") === "1";
  if (mode === "force_off" || amIGodOnly) { ov.style.display = "none"; return; }
  if (mode === "force_on") {
    document.getElementById("lock-title").textContent = "最高権力者により緊急ロック中です";
    document.getElementById("lock-desc").textContent = "現在、最高権力者の設定によりプレイが一時停止されています。";
    const btn = ov.querySelector("button");
    if (btn) { btn.textContent = "👑 最高権力者専用・ロック解除"; btn.onclick = unlockOnlyForGod; }
    ov.style.display = "flex"; return;
  }
  const jst = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
  const day = jst.getDay(), hm = jst.getHours() * 60 + jst.getMinutes();
  const periods = new Array(
    new Array(8 * 60 + 30, 9 * 60 + 20),
    new Array(9 * 60 + 30, 10 * 60 + 20),
    new Array(10 * 60 + 30, 11 * 60 + 20),
    new Array(11 * 60 + 30, 12 * 60 + 20),
    new Array(13 * 60 + 25, 14 * 60 + 15),
    new Array(14 * 60 + 25, 15 * 60 + 15)
  );
  let inClass = false;
  if (day >= 1 && day <= 5) {
    for (let i = 0; i < periods.length; i++) {
      if (hm >= periods[i][0] && hm < periods[i][1]) { inClass = true; break; }
    }
  }
  if (inClass) {
    document.getElementById("lock-title").textContent = "現在は授業時間中のためロックされています";
    document.getElementById("lock-desc").textContent = "平日の1〜6時間目は自動ロックされます（最高権力者のみ解除可能）。";
    const btn = ov.querySelector("button");
    if (btn) { btn.textContent = "👑 最高権力者専用・ロック解除"; btn.onclick = unlockOnlyForGod; }
    ov.style.display = "flex";
  } else { ov.style.display = "none"; }
}
setInterval(checkSchoolTimeLock, 1000);

async function unlockOnlyForGod() {
  await pullCloud();
  const pass = prompt("最高権力者パスワードを入力してください（副・ミニ管理者は解除不可）:");
  if (!pass) return;
  const h = await sha256(pass.trim());
  const lh = localStorage.getItem("sushida3_local_admin_hash");
  if ((cloudCache.adminHash && h === cloudCache.adminHash) || (lh && h === lh)) {
    adminRole = "god";
    cloudCache.godUid = saveData.uid;
    await pushCloud(db => { db.godUid = saveData.uid; });
    if (typeof updateAdminButtonVisibility === "function") updateAdminButtonVisibility();
    checkSchoolTimeLock();
    SFX.win();
    alert("👑 最高権力者認証完了！あなただけロックを解除しました！");
  } else {
    SFX.miss();
    alert("最高権力者パスワードが一致しません。解除できません！");
  }
}

function applyIncomingCloudEffects() {
  const cloudUser = (cloudCache.users || {})[saveData.uid];
  if (cloudUser) {
    const newRole = cloudUser.role || "none";
    const amIGod = adminRole === "god" || (cloudCache.godUid && cloudCache.godUid === saveData.uid) || new URLSearchParams(window.location.search).get("owner") === "1";
    if (!amIGod && newRole !== adminRole) {
      const prevRole = adminRole;
      adminRole = newRole;
      if (newRole === "none" && (prevRole === "sub" || prevRole === "mini")) {
        if (typeof closeModal === "function") closeModal();
        alert("⚠️ 最高権力者により管理者権限が解任されました。");
      } else if (newRole === "sub" || newRole === "mini") {
        SFX.win();
        const rName = newRole === "sub" ? "🛡️ 副管理者" : "🔰 ミニ管理者";
        alert("🎉 最高権力者により『" + rName + "』に任命されました！右下のボタンからパネルを開けます！");
      }
      if (typeof updateAdminButtonVisibility === "function") updateAdminButtonVisibility();
    }
    if (cloudUser.adminEditedAt && cloudUser.adminEditedAt !== saveData._lastAppliedEdit) {
      saveData = Object.assign({}, saveData, cloudUser, { _lastAppliedEdit: cloudUser.adminEditedAt });
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
      updateAllUI();
      SFX.win();
      if (typeof spawnParticles === "function") spawnParticles(new Array("#facc15", "#a855f7", "#38bdf8"), 45);
      const notice = document.createElement("div");
      notice.style.cssText = "position:fixed;top:14%;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,#4f46e5,#9333ea);color:#fff;border:4px solid #facc15;padding:16px 26px;border-radius:16px;font-weight:900;font-size:1.15rem;z-index:10005;box-shadow:0 12px 30px rgba(0,0,0,0.75);text-align:center;";
      notice.innerHTML = "⚡ 最高権力者の神の介入！<br>所持金: " + Number(saveData.money).toLocaleString() + "円 / 転生★" + saveData.rebirth + " / 店舗Lv." + saveData.shopLv;
      document.body.appendChild(notice);
      setTimeout(() => notice.remove(), 5000);
    }
  }
  const gv = cloudCache.godVoice;
  if (gv && gv.id && gv.id !== trollState.lastVoiceId && (Date.now() - gv.time < 12000)) {
    trollState.lastVoiceId = gv.id; SFX.win();
    const banner = document.createElement("div");
    banner.style.cssText = "position:fixed;top:18%;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,#facc15,#b45309);color:#1c1917;border:4px solid #fff;padding:16px 28px;border-radius:16px;font-size:1.35rem;font-weight:900;z-index:10000;box-shadow:0 12px 35px rgba(0,0,0,0.7);text-align:center;";
    banner.innerHTML = "📢【最高権力者・神の声】<br>" + gv.text;
    document.body.appendChild(banner); setTimeout(() => banner.remove(), 6000);
  }
  const troll = (cloudCache.trolls || {})[saveData.uid] || (cloudCache.trolls || {})["ALL"];
  if (troll && troll.id && troll.id !== trollState.lastTrollId && (Date.now() - troll.time < 15000)) {
    trollState.lastTrollId = troll.id; SFX.miss();
    const stage = document.getElementById("sushi-lane") || document.body;
    if (troll.type === "ink") {
      const div = document.createElement("div"); div.className = "ink-splat";
      document.body.appendChild(div); setTimeout(() => div.remove(), 5500); notifyLane("墨汁妨害を受けた！");
    } else if (troll.type === "speed") {
      trollState.speedMul = 2.6; notifyLane("高速レーン妨害！"); setTimeout(() => { trollState.speedMul = 1; }, 8000);
    } else if (troll.type === "mirror") {
      stage.style.transform = "scaleX(-1)"; notifyLane("左右ミラー反転妨害！"); setTimeout(() => { stage.style.transform = ""; }, 7000);
    } else if (troll.type === "upside") {
      stage.style.transform = "rotate(180deg)"; notifyLane("画面上下さかさま妨害！"); setTimeout(() => { stage.style.transform = ""; }, 7000);
    } else if (troll.type === "blackout") {
      const bk = document.createElement("div"); bk.style.cssText = "position:fixed;inset:0;background:#000;z-index:9998;pointer-events:none;";
      document.body.appendChild(bk); setTimeout(() => bk.remove(), 4000); notifyLane("停電妨害！");
    } else if (troll.type === "fakeend") {
      openModal("お会計（フェイント！）", "<p style='font-size:1.3rem;color:#dc2626;font-weight:bold;'>なんちゃって！まだプレイ中だよ！</p>");
      setTimeout(() => closeModal(), 2200);
    }
  }
}

async function pullCloud() {
  if (isPulling) return;
  isPulling = true;
  try {
    const res = await fetch(CLOUD_URL, { cache: "no-store" });
    if (!res.ok) { isPulling = false; return; }
    const data = await res.json();
    cloudCache = Object.assign(cloudCache, data);
    if (cloudCache.banner) document.getElementById("top-banner").textContent = cloudCache.banner;
    const st = document.getElementById("cloud-status");
    if (st) {
      const nowStr = new Date().toLocaleTimeString("ja-JP", { hour12: false });
      st.textContent = "同期完了 (" + nowStr + ")";
      st.style.color = "#16a34a";
    }
    let banOv = document.getElementById("ban-overlay");
    if ((cloudCache.banned || new Array()).includes(saveData.uid)) {
      if (!banOv) {
        banOv = document.createElement("div");
        banOv.id = "ban-overlay";
        banOv.style.cssText = "position:fixed;inset:0;background:#1e1b18;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:99999;text-align:center;padding:24px;";
        banOv.innerHTML = "<div style='font-size:3rem;'>🚫</div><h1 style='color:#ef4444;margin:10px 0;'>アクセス制限中（BAN）</h1><p>最高権力者により一時的にプレイが制限されています。</p>";
        document.body.appendChild(banOv);
      }
      isPulling = false; return;
    } else if (banOv) { banOv.remove(); }
    applyIncomingCloudEffects();
    if (typeof updateAdminButtonVisibility === "function") updateAdminButtonVisibility();
    checkSchoolTimeLock();
  } catch (e) {}
  isPulling = false;
}

async function pushCloud(fn) {
  try {
    const res = await fetch(CLOUD_URL, { cache: "no-store" });
    const latest = res.ok ? await res.json() : cloudCache;
    cloudCache = Object.assign(cloudCache, latest);
    fn(cloudCache);
    if (cloudCache.chatLogs && cloudCache.chatLogs.length > 15) cloudCache.chatLogs = cloudCache.chatLogs.slice(-15);
    await fetch(CLOUD_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cloudCache) });
    applyIncomingCloudEffects();
    updateAllUI();
    checkSchoolTimeLock();
  } catch (e) {}
}
setInterval(pullCloud, 3000);
  <script src="bait.js"></script>
  <script src="dungeon.js"></script>
  <script src="fishing.js"></script>
</body>
</html>
