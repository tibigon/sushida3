if (new URLSearchParams(window.location.search).get("reset") === "1") {
  localStorage.removeItem("sushida3_ultra_v3");
}

const CLOUD_URL = "https://api." + "npoint.io/" + "3fa894aac908ddb315fc";
let adminRole = "none";
let trollState = { speedMul: 1, lastTrollId: "", lastVoiceId: "" };
let isPulling = false;

let cloudCache = {
  users: {}, banned: new Array(),
  banner: "スプシ打3 ULTRA！リアルタイム同期・寿司ネタ30種・虹色家宝ガチャ＆王座アリーナ実装",
  ranking: new Array(), adminHash: "", schoolLockMode: "auto", trolls: {}, rooms: {},
  liveScreens: {}, godVoice: null, serverFeverUntil: 0, chatLogs: new Array()
};

function checkSchoolTimeLock() {
  const mode = cloudCache.schoolLockMode || "auto";
  const ov = document.getElementById("lock-overlay");
  if (!ov) return;
  const isOwner = adminRole !== "none" || (cloudCache.godUid && cloudCache.godUid === saveData.uid) || new URLSearchParams(window.location.search).get("owner") === "1";
  if (mode === "force_off" || isOwner) { ov.style.display = "none"; return; }
  if (mode === "force_on") {
    document.getElementById("lock-title").textContent = "最高権力者により緊急ロック中です";
    document.getElementById("lock-desc").textContent = "現在、管理者設定によりプレイが一時停止されています。";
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
    document.getElementById("lock-desc").textContent = "平日の1〜6時間目の授業中は自動ロックされます（休み時間・放課後になると自動で即解除されます）。";
    ov.style.display = "flex";
  } else { ov.style.display = "none"; }
}
setInterval(checkSchoolTimeLock, 1000);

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
    } else if (troll.type === "combo") {
      if (typeof gState !== "undefined" && gState.active) { gState.combo = 0; gState.streakGauge = 0; refreshHud(); }
      notifyLane("衝撃波妨害！コンボ破壊！");
    } else if (troll.type === "wasabi") {
      const div = document.createElement("div"); div.className = "wasabi-flash";
      document.body.appendChild(div); setTimeout(() => div.remove(), 6000); notifyLane("激辛わさび爆弾！");
    } else if (troll.type === "mirror") {
      stage.style.transform = "scaleX(-1)"; notifyLane("左右ミラー反転妨害！"); setTimeout(() => { stage.style.transform = ""; }, 7000);
    } else if (troll.type === "upside") {
      stage.style.transform = "rotate(180deg)"; notifyLane("画面上下さかさま妨害！"); setTimeout(() => { stage.style.transform = ""; }, 7000);
    } else if (troll.type === "blur") {
      stage.style.filter = "blur(6px)"; notifyLane("モザイクぼかし妨害！"); setTimeout(() => { stage.style.filter = ""; }, 6000);
    } else if (troll.type === "blackout") {
      const bk = document.createElement("div"); bk.style.cssText = "position:fixed;inset:0;background:#000;z-index:9998;pointer-events:none;";
      document.body.appendChild(bk); setTimeout(() => bk.remove(), 4000); notifyLane("停電妨害！");
    } else if (troll.type === "fakeend") {
      openModal("お会計（フェイント！）", "<p style='font-size:1.3rem;color:#dc2626;font-weight:bold;'>なんちゃって！まだプレイ中だよ！</p>");
      setTimeout(() => closeModal(), 2200);
    } else if (troll.type === "giant") {
      const art = document.getElementById("sushi-art-box");
      if (art) { art.style.transform = "scale(3.4)"; setTimeout(() => { art.style.transform = ""; }, 6000); }
      notifyLane("巨大寿司隠し妨害！");
    } else if (troll.type === "tax10") {
      if (typeof gState !== "undefined" && gState.active) { gState.score = Math.floor(gState.score * 0.9); refreshHud(); }
      notifyLane("スリ被害！スコア10%没収！");
    } else if (troll.type === "shuffle") {
      if (typeof gState !== "undefined" && gState.active && typeof spawnSushi === "function") spawnSushi();
      notifyLane("お寿司強制チェンジ！");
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
        banOv.innerHTML = "<div style='font-size:3rem;'>🚫</div><h1 style='color:#ef4444;margin:10px 0;'>アクセス制限中（BAN）</h1><p>最高権力者により一時的にプレイが制限されています。解除されるまでお待ちください。</p>";
        document.body.appendChild(banOv);
      }
      isPulling = false;
      return;
    } else if (banOv) {
      banOv.remove();
    }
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
    if (cloudCache.ranking && cloudCache.ranking.length > 20) cloudCache.ranking = cloudCache.ranking.slice(0, 20);
    await fetch(CLOUD_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cloudCache)
    });
    applyIncomingCloudEffects();
    updateAllUI();
    checkSchoolTimeLock();
  } catch (e) {}
}
setInterval(pullCloud, 3000);
let soundOn = true, bgmOn = false, bgmTimer = null, bgmStep = 0;
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(freq, type, dur, vol = 0.07) {
  if (!soundOn) return;
  try {
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}
const SFX = {
  type: () => playTone(680, "sine", 0.05, 0.06),
  miss: () => playTone(140, "sawtooth", 0.14, 0.09),
  eat:  () => { playTone(523, "triangle", 0.08); setTimeout(() => playTone(784, "triangle", 0.12), 60); },
  win:  () => { playTone(880, "sine", 0.1); setTimeout(() => playTone(1318, "sine", 0.2), 80); }
};
function toggleSound() { soundOn = !soundOn; document.getElementById("btn-sound").textContent = soundOn ? "SE: ON" : "SE: OFF"; }
function toggleBgm() {
  bgmOn = !bgmOn; document.getElementById("btn-bgm").textContent = bgmOn ? "BGM: ON" : "BGM: OFF";
  if (bgmOn) {
    const scale = new Array(293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 523.25, 440.00);
    bgmTimer = setInterval(() => {
      if (!bgmOn) return;
      try {
        if (audioCtx.state === "suspended") audioCtx.resume();
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = "triangle"; osc.frequency.setValueAtTime(scale[bgmStep % scale.length], audioCtx.currentTime);
        gain.gain.setValueAtTime(0.03, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.0005, audioCtx.currentTime + 0.35);
        osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + 0.35); bgmStep++;
      } catch (e) {}
    }, 360);
  } else { clearInterval(bgmTimer); }
}

const fxCanvas = document.getElementById("fx-canvas"), fxCtx = fxCanvas ? fxCanvas.getContext("2d") : null;
let particles = new Array();
function resizeFx() { if (!fxCanvas) return; fxCanvas.width = window.innerWidth; fxCanvas.height = window.innerHeight; }
window.addEventListener("resize", resizeFx); resizeFx();
function spawnParticles(colorList, count = 24) {
  if (!fxCanvas) return;
  const cx = fxCanvas.width / 2, cy = fxCanvas.height * 0.42;
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2, spd = 2 + Math.random() * 6;
    particles.push({ x: cx, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2, life: 32, col: colorList[i % colorList.length], size: 4 + Math.random() * 5 });
  }
}
function loopFx() {
  if (fxCtx && fxCanvas) {
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.life--; fxCtx.fillStyle = p.col; fxCtx.fillRect(p.x, p.y, p.size, p.size); });
  }
  requestAnimationFrame(loopFx);
}
loopFx();

const SAVE_KEY = "sushida3_ultra_v3";
const defaultSave = {
  uid: "U_" + Math.random().toString(36).slice(2, 9).toUpperCase(),
  name: "ゲスト_" + Math.floor(1000 + Math.random() * 9000),
  pin: String(Math.floor(1000 + Math.random() * 9000)),
  role: "none",
  money: 10000, shopLv: 1, job: "apprentice",
  jobExp: { apprentice: 0, fugu: 0, speed: 0, dragon: 0 },
  skills: { atkUp: 0, timeUp: 0, goldUp: 0 },
  rebirth: 0, totalTyped: 0, maxCombo: 0, dungeonFloor: 1, abyssFloor: 1,
  bossCleared: new Array(false, false, false, false), taBest: 0,
  fighters: new Array({ id: "f_init", name: "見習い寿司ファイター", rarity: "N", atk: 50, lv: 1 }),
  baitCount: 0, customMenus: new Array(), interior: "標準の白木カウンター",
  gachaBox: new Array(), titles: new Array("駆け出し板前"), activeTitle: "駆け出し板前",
  dailyDone: false, pet: { name: "シャリわんこ", lv: 1, exp: 0 },
  arenaRating: 1000, zukan: {}, unlockedTrophies: new Array()
};
let saveData = Object.assign({}, defaultSave, JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"));

function persist(sync = false) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  updateAllUI();
  if (sync) {
    pushCloud((db) => {
      db.users = db.users || {};
      const remote = db.users[saveData.uid];
      if (remote && remote.adminEditedAt && remote.adminEditedAt !== saveData._lastAppliedEdit) {
        saveData = Object.assign({}, saveData, remote, { _lastAppliedEdit: remote.adminEditedAt });
        localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
        updateAllUI();
        return;
      }
      db.users[saveData.uid] = Object.assign({}, saveData, { role: (remote && remote.role) ? remote.role : (saveData.role || "none"), updatedAt: Date.now() });
    });
  }
}
function saveName() { saveData.name = document.getElementById("player-name").value.trim() || ("ゲスト_" + Math.floor(1000 + Math.random() * 9000)); persist(true); }
function savePin() { saveData.pin = document.getElementById("player-pin").value.trim() || "0000"; persist(true); }

async function loadFromCloudByPin() {
  const targetName = (document.getElementById("player-name").value || "").trim();
  const targetPin = (document.getElementById("player-pin").value || "").trim();
  if (!targetName || !targetPin) { alert("復元したい「プレイヤー名」と「合言葉」を入力してから押してください！"); return; }
  await pullCloud();
  const users = Object.values(cloudCache.users || {});
  const found = users.find(u => u.name === targetName && String(u.pin || "") === targetPin);
  if (!found) { SFX.miss(); alert("一致するクラウドデータが見つかりませんでした。名前と合言葉を確認してください。"); return; }
  saveData = Object.assign({}, defaultSave, found);
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  updateAllUI(); SFX.win();
  alert("おかえりなさい " + saveData.name + " さん！クラウドからセーブデータを復元しました！");
}

const SHOPS = new Array(
  { lv: 1, name: "屋台の寿司処", bonus: 0, cost: 0 }, { lv: 2, name: "商店街の回転寿司", bonus: 5, cost: 15000 },
  { lv: 3, name: "駅前の人気寿司店", bonus: 10, cost: 40000 }, { lv: 4, name: "築地場外の老舗", bonus: 15, cost: 100000 },
  { lv: 5, name: "銀座の高級カウンター", bonus: 20, cost: 250000 }, { lv: 6, name: "天空タワー展望寿司", bonus: 25, cost: 600000 },
  { lv: 7, name: "海底竜宮城本店", bonus: 30, cost: 1500000 }, { lv: 8, name: "銀河宇宙ステーション本店", bonus: 35, cost: 3500000 }
);
const JOBS = {
  apprentice: { name: "見習い板前", desc: "バランス型（売上+5%）", mul: 1.05, atk: 1.05, skillName: "一閃・三枚おろし" },
  fugu:       { name: "精密のふぐ調理師", desc: "単価+25%", mul: 1.25, atk: 1.25, skillName: "猛毒テトロド斬り" },
  speed:      { name: "神速の早握り職人", desc: "売上＆攻撃+40%", mul: 1.40, atk: 1.40, skillName: "音速百貫連打" },
  dragon:     { name: "伝説の竜宮料理神", desc: "転生★1で解放（全能力+80%）", mul: 1.80, atk: 1.80, skillName: "竜宮海神の極み", reqRebirth: 1 }
};

function getDanRank() {
  const t = saveData.totalTyped;
  if (t >= 10000) return "★人間国宝・寿司神";
  if (t >= 5000) return "名誉親方";
  if (t >= 2000) return "特級職人";
  if (t >= 500) return "一人前板前";
  return "見習い";
}
function updateAllUI() {
  const shop = SHOPS[saveData.shopLv - 1] || SHOPS[0], job = JOBS[saveData.job] || JOBS.apprentice;
  const jLv = Math.floor((saveData.jobExp[saveData.job] || 0) / 100) + 1;
  document.getElementById("player-name").value = saveData.name;
  const pinEl = document.getElementById("player-pin");
  if (pinEl) pinEl.value = saveData.pin || "";
  document.getElementById("hdr-shop").textContent = "店舗Lv." + shop.lv + "『" + shop.name + "』（お皿単価 +" + shop.bonus + "%）";
  document.getElementById("hdr-money").textContent = "所持金: " + saveData.money.toLocaleString() + " 円";
  document.getElementById("hdr-rank").textContent = "段位: " + getDanRank();
  document.getElementById("hdr-job").textContent = job.name + " Lv." + jLv;
  document.getElementById("hdr-rebirth").textContent = "転生 ★" + saveData.rebirth + " (" + (1 + saveData.rebirth * 0.5).toFixed(1) + "倍)";
}

const SUSHI_DEX = new Array(
  { id: "tamago", name: "厚焼き玉子", kana: "たまご", svg: "tamago", p: 100, plateTier: 0, tier: "easy" },
  { id: "ika", name: "やりいか", kana: "いか", svg: "ika", p: 100, plateTier: 0, tier: "easy" },
  { id: "kappa", name: "かっぱ巻き", kana: "かっぱまき", svg: "kappa", p: 100, plateTier: 0, tier: "easy" },
  { id: "natto", name: "納豆巻き", kana: "なっとうまき", svg: "natto", p: 100, plateTier: 0, tier: "easy" },
  { id: "corn", name: "コーンマヨ軍艦", kana: "こーんまよ", svg: "corn", p: 100, plateTier: 0, tier: "easy" },
  { id: "maguro", name: "本まぐろ", kana: "まぐろ", svg: "maguro", p: 180, plateTier: 1, tier: "easy" },
  { id: "salmon", name: "とろサーモン", kana: "さーもん", svg: "salmon", p: 180, plateTier: 1, tier: "easy" },
  { id: "ebi", name: "蒸しえび", kana: "えび", svg: "ebi", p: 180, plateTier: 1, tier: "easy" },
  { id: "hamachi", name: "活〆はまち", kana: "はまち", svg: "hamachi", p: 180, plateTier: 1, tier: "normal" },
  { id: "engawa", name: "ひらめえんがわ", kana: "えんがわ", svg: "engawa", p: 180, plateTier: 1, tier: "normal" },
  { id: "tekka", name: "江戸前鉄火巻き", kana: "てっかまき", svg: "tekka", p: 180, plateTier: 1, tier: "normal" },
  { id: "katsuo", name: "初鰹たたき", kana: "かつおのたたき", svg: "katsuo", p: 240, plateTier: 2, tier: "normal" },
  { id: "salmon_avo", name: "サーモンアボカド", kana: "さーもんあぼかど", svg: "salmon_avo", p: 240, plateTier: 2, tier: "normal" },
  { id: "kalbi", name: "炙り牛カルビ", kana: "あぶりぎゅうかるび", svg: "kalbi", p: 240, plateTier: 2, tier: "normal" },
  { id: "ikura", name: "北海道いくら", kana: "いくら", svg: "ikura", p: 240, plateTier: 2, tier: "normal" },
  { id: "tyuutoro", name: "中トロ握り", kana: "ちゅうとろ", svg: "tyuutoro", p: 240, plateTier: 2, tier: "normal" },
  { id: "aburi", name: "炙りサーモン", kana: "あぶりさーもん", svg: "aburi", p: 240, plateTier: 2, tier: "normal" },
  { id: "tai", name: "明石の真鯛", kana: "あかしのまだい", svg: "tai", p: 240, plateTier: 2, tier: "hard" },
  { id: "hotate", name: "オホーツク大帆立", kana: "おほーつくおおほたて", svg: "hotate", p: 240, plateTier: 2, tier: "hard" },
  { id: "menegi", name: "職人仕立て芽ねぎ", kana: "しょくにんじたてめねぎ", svg: "menegi", p: 240, plateTier: 2, tier: "hard" },
  { id: "kanimiso", name: "濃厚かにみそ軍艦", kana: "のうこうかにみそぐんかん", svg: "kanimiso", p: 380, plateTier: 3, tier: "hard" },
  { id: "yukke", name: "特選まぐろユッケ", kana: "とくせんまぐろゆっけ", svg: "yukke", p: 380, plateTier: 3, tier: "hard" },
  { id: "kani", name: "本ズワイガニ棒肉", kana: "ほんずわいがにぼうにく", svg: "kani", p: 380, plateTier: 3, tier: "hard" },
  { id: "uni", name: "極上バフンうに", kana: "うに", svg: "uni", p: 380, plateTier: 3, tier: "hard" },
  { id: "ootoro", name: "特上大トロ握り", kana: "とくじょうおおとろにぎり", svg: "ootoro", p: 380, plateTier: 3, tier: "hard" },
  { id: "anago", name: "秘伝の煮穴子一本", kana: "ひでんのにあなごいっぽん", svg: "anago", p: 380, plateTier: 3, tier: "hard" },
  { id: "unagi", name: "国産特上うなぎ蒲焼", kana: "こくさんとくじょううなぎかばやき", svg: "unagi", p: 500, plateTier: 4, tier: "god" },
  { id: "nodoguro", name: "日本海の白身のトロのどぐろ", kana: "しろみのとろのどぐろ", svg: "nodoguro", p: 500, plateTier: 4, tier: "god" },
  { id: "negitoro", name: "黄金ネギトロ軍艦", kana: "おうごんねぎとろぐんかん", svg: "negitoro", p: 500, plateTier: 4, tier: "god" },
  { id: "amaebi", name: "銀河宇宙大ボタンエビ神盛り", kana: "ぎんがうちゅうだいぼたんえびかみもり", svg: "amaebi", p: 500, plateTier: 4, tier: "god" }
);
