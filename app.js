const CLOUD_URL = "https://npoint.io";
let adminRole = "none";
let trollState = { speedMul: 1, lastTrollId: "" };

let cloudCache = {
  users: {}, banned: new Array(),
  banner: "スプシ打3 ULTRA！合言葉クラウド保存・寿司ネタ30種・リアルタイム妨害・完全同期実装",
  ranking: new Array(), adminHash: "", subHash: "", modHash: "", staffHash: "",
  schoolLockMode: "auto", trolls: {}, rooms: {}
};

function checkSchoolTimeLock() {
  const mode = cloudCache.schoolLockMode || "auto";
  const ov = document.getElementById("lock-overlay");
  if (!ov) return;
  if (mode === "force_off") { ov.style.display = "none"; return; }
  if (mode === "force_on" && adminRole === "none") {
    document.getElementById("lock-title").textContent = "最高権力者により緊急ロック中です";
    document.getElementById("lock-desc").textContent = "現在、管理者設定によりプレイが一時停止されています。";
    ov.style.display = "flex"; return;
  }
  const now = new Date(), day = now.getDay(), hm = now.getHours() * 60 + now.getMinutes();
  const periods = new Array(
    new Array(8 * 60 + 45, 9 * 60 + 35), new Array(9 * 60 + 45, 10 * 60 + 35),
    new Array(10 * 60 + 45, 11 * 60 + 35), new Array(11 * 60 + 45, 12 * 60 + 35),
    new Array(13 * 60 + 25, 14 * 60 + 15), new Array(14 * 60 + 25, 15 * 60 + 15)
  );
  let inClass = false;
  if (day >= 1 && day <= 5) {
    for (let i = 0; i < periods.length; i++) {
      if (hm >= periods[i][0] && hm < periods[i][1]) { inClass = true; break; }
    }
  }
  if (inClass && adminRole === "none") {
    document.getElementById("lock-title").textContent = "現在は授業時間中のためロックされています";
    document.getElementById("lock-desc").textContent = "平日の1〜6時間目の授業中は自動ロックされます（休み時間・放課後は自動解除されます）。";
    ov.style.display = "flex";
  } else { ov.style.display = "none"; }
}

function applyIncomingCloudEffects() {
  const cloudUser = (cloudCache.users || {})[saveData.uid];
  if (cloudUser && cloudUser.adminEditedAt && cloudUser.adminEditedAt !== saveData._lastAppliedEdit) {
    saveData = Object.assign({}, saveData, cloudUser, { _lastAppliedEdit: cloudUser.adminEditedAt });
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
    updateAllUI();
  }
  const troll = (cloudCache.trolls || {})[saveData.uid] || (cloudCache.trolls || {})["ALL"];
  if (troll && troll.id && troll.id !== trollState.lastTrollId && (Date.now() - troll.time < 15000)) {
    trollState.lastTrollId = troll.id;
    SFX.miss();
    if (troll.type === "ink") {
      const div = document.createElement("div"); div.className = "ink-splat";
      document.body.appendChild(div); setTimeout(() => div.remove(), 5500);
      notifyLane("墨汁妨害を受けた！！前が見えない！");
    } else if (troll.type === "speed") {
      trollState.speedMul = 2.6;
      notifyLane("高速レーン妨害！お寿司が爆速化！");
      setTimeout(() => { trollState.speedMul = 1; }, 8000);
    } else if (troll.type === "combo") {
      if (gState.active) { gState.combo = 0; gState.streakGauge = 0; refreshHud(); }
      notifyLane("衝撃波妨害！コンボが吹き飛んだ！");
    } else if (troll.type === "wasabi") {
      const div = document.createElement("div"); div.className = "wasabi-flash";
      document.body.appendChild(div); setTimeout(() => div.remove(), 6000);
      notifyLane("激辛わさび爆弾！画面大揺れ！");
    }
  }
}

async function pullCloud() {
  try {
    const res = await fetch(CLOUD_URL);
    if (!res.ok) return;
    const data = await res.json();
    cloudCache = Object.assign(cloudCache, data);
    if (cloudCache.banner) document.getElementById("top-banner").textContent = cloudCache.banner;
    const st = document.getElementById("cloud-status");
    if (st) { st.textContent = "クラウド同期済"; st.style.color = "#16a34a"; }
    if ((cloudCache.banned || new Array()).includes(saveData.uid)) {
      document.body.innerHTML = "<div style='padding:40px;text-align:center;'><h1>アクセス制限</h1><p>管理者により利用停止されています。</p></div>";
      return;
    }
    applyIncomingCloudEffects();
    updateAdminButtonVisibility();
    checkSchoolTimeLock();
  } catch (e) {}
}

async function pushCloud(fn) {
  try {
    const res = await fetch(CLOUD_URL);
    const latest = res.ok ? await res.json() : cloudCache;
    cloudCache = Object.assign(cloudCache, latest);
    fn(cloudCache);
    await fetch(CLOUD_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cloudCache) });
    updateAllUI(); checkSchoolTimeLock();
  } catch (e) {}
}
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
  money: 10000, shopLv: 1, job: "apprentice",
  jobExp: { apprentice: 0, fugu: 0, speed: 0, dragon: 0 },
  skills: { atkUp: 0, timeUp: 0, goldUp: 0 },
  rebirth: 0, totalTyped: 0, maxCombo: 0, dungeonFloor: 1, abyssFloor: 1,
  bossCleared: new Array(false, false, false, false), taBest: 0,
  fighters: new Array({ id: "f_init", name: "見習い寿司ファイター", rarity: "N", atk: 50, lv: 1 }),
  baitCount: 0, customMenus: new Array(), interior: "標準の白木カウンター",
  gachaBox: new Array(), titles: new Array("駆け出し板前"), activeTitle: "駆け出し板前",
  dailyDone: false, pet: { name: "シャリわんこ", lv: 1, exp: 0 },
  stockShares: 0, stockPrice: 1000, zukan: {}, unlockedTrophies: new Array()
};
let saveData = Object.assign({}, defaultSave, JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"));

function persist(sync = false) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  updateAllUI();
  if (sync) {
    pushCloud((db) => {
      db.users = db.users || {};
      db.users[saveData.uid] = Object.assign({}, saveData, { updatedAt: Date.now() });
    });
  }
}
function saveName() { saveData.name = document.getElementById("player-name").value.trim() || ("ゲスト_" + Math.floor(1000 + Math.random() * 9000)); persist(true); }
function savePin() { saveData.pin = document.getElementById("player-pin").value.trim() || "0000"; persist(true); }

async function loadFromCloudByPin() {
  const targetName = (document.getElementById("player-name").value || "").trim();
  const targetPin = (document.getElementById("player-pin").value || "").trim();
  if (!targetName || !targetPin) {
    alert("復元したい「プレイヤー名」と「合言葉」を入力してから押してください！");
    return;
  }
  await pullCloud();
  const users = Object.values(cloudCache.users || {});
  const found = users.find(u => u.name === targetName && String(u.pin || "") === targetPin);
  if (!found) {
    SFX.miss();
    alert("一致するクラウドデータが見つかりませんでした。\n名前と合言葉を確認してください（忘れた場合は管理者に確認できます）。");
    return;
  }
  saveData = Object.assign({}, defaultSave, found);
  localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
  updateAllUI();
  SFX.win();
  alert("おかえりなさい " + saveData.name + " さん！\nクラウドからセーブデータを完全復元しました！");
}

const SHOPS = new Array(
  { lv: 1, name: "屋台の寿司処", bonus: 0, cost: 0 }, { lv: 2, name: "商店街の回転寿司", bonus: 5, cost: 15000 },
  { lv: 3, name: "駅前の人気寿司店", bonus: 10, cost: 40000 }, { lv: 4, name: "築地場外の老舗", bonus: 15, cost: 100000 },
  { lv: 5, name: "銀座の高級カウンター", bonus: 20, cost: 250000 }, { lv: 6, name: "天空タワー展望寿司", bonus: 25, cost: 600000 },
  { lv: 7, name: "海底竜宮城本店", bonus: 30, cost: 1500000 }, { lv: 8, name: "銀河宇宙ステーション本店", bonus: 35, cost: 3500000 }
);
const JOBS = {
  apprentice: { name: "見習い板前", icon: "[刀]", desc: "バランス型（売上+5%）", mul: 1.05, atk: 1.05, skillName: "一閃・三枚おろし" },
  fugu:       { name: "精密のふぐ調理師", icon: "[河豚]", desc: "単価+25%", mul: 1.25, atk: 1.25, skillName: "猛毒テトロド斬り" },
  speed:      { name: "神速の早握り職人", icon: "[雷]", desc: "売上＆攻撃+40%", mul: 1.40, atk: 1.40, skillName: "音速百貫連打" },
  dragon:     { name: "伝説の竜宮料理神", icon: "[竜]", desc: "転生★1で解放（全能力+80%）", mul: 1.80, atk: 1.80, skillName: "竜宮海神の極み", reqRebirth: 1 }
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

function getCoursePool(course) {
  if (course === "easy") return SUSHI_DEX.filter(s => s.tier === "easy");
  if (course === "normal") return SUSHI_DEX.filter(s => s.tier === "easy" || s.tier === "normal");
  if (course === "hard") return SUSHI_DEX.filter(s => s.tier === "normal" || s.tier === "hard");
  return SUSHI_DEX.filter(s => s.tier === "hard" || s.tier === "god");
}

let playMode = "normal";
function setPlayMode(m) {
  playMode = m;
  new Array("normal", "perfect", "speed").forEach(id => document.getElementById("mode-" + id).classList.toggle("active", id === m));
}
let gState = { active: false, timerId: null, syncId: null };
function startGame(course, onlineRoom = null) {
  const times = { easy: 60, normal: 90, hard: 120, god: 150 }, fees = { easy: 3000, normal: 5000, hard: 10000, god: 20000 };
  const totalSec = times[course] + (saveData.skills.timeUp || 0) * 3;
  gState = {
    active: true, course, fee: fees[course], time: totalSec, maxTime: totalSec,
    score: 0, combo: 0, maxCombo: 0, miss: 0, streakGauge: 0, streakStage: 0,
    plateCounts: new Array(0, 0, 0, 0, 0),
    word: null, engine: null, x: 240, timerId: null, syncId: null, room: onlineRoom, rivalScore: 0
  };
  document.getElementById("menu-screen").style.display = "none";
  document.getElementById("game-screen").style.display = "block";
  renderCounterProps();
  const gBox = document.getElementById("ghost-box");
  if (onlineRoom) {
    gBox.style.display = "block";
    document.getElementById("ghost-label").textContent = "部屋[" + onlineRoom.code + "] 相手【" + onlineRoom.rivalName + "】とリアルタイム対戦中";
    gState.syncId = setInterval(async () => {
      if (!gState.active || !gState.room) return;
      await pushCloud((db) => {
        db.rooms = db.rooms || {};
        const rm = db.rooms[gState.room.code];
        if (rm && rm.players) {
          rm.players[saveData.uid] = { name: saveData.name, score: gState.score };
          const other = Object.entries(rm.players).find(e => e[0] !== saveData.uid);
          if (other) { gState.room.rivalName = other[1].name; gState.rivalScore = Number(other[1].score || 0); }
        }
      });
    }, 2200);
  } else { gBox.style.display = "none"; }

  spawnSushi();
  gState.timerId = setInterval(() => {
    if (!gState.active) return;
    gState.time -= 0.1;
    gState.x -= (playMode === "speed" ? 4.8 : 3.2) * (trollState.speedMul || 1);
    document.getElementById("plate-unit").style.transform = "translateX(" + gState.x + "px)";
    if (gState.x < -360) {
      gState.combo = 0; gState.streakGauge = 0; gState.streakStage = 0;
      spawnSushi();
    }
    if (gState.time <= 0) { gState.time = 0; endGame(); }
    refreshHud();
  }, 100);
}

function spawnSushi() {
  const customs = (saveData.customMenus || new Array()).map((c, i) => ({ id: "custom_" + i, name: c.jp, kana: c.kana, svg: "ootoro", p: 380, plateTier: 3 }));
  const pool = getCoursePool(gState.course).concat(customs);
  gState.word = pool[Math.floor(Math.random() * pool.length)];
  gState.engine = createTypingEngine(gState.word.kana);
  gState.x = 240;
  document.getElementById("plate-unit").style.transform = "translateX(" + gState.x + "px)";
  document.getElementById("sushi-art-box").innerHTML = renderSushiPlateArt(gState.word.svg, gState.word.plateTier || 0);
  drawTypingWord();
}

function showCutin(msg) {
  const lane = document.getElementById("sushi-lane");
  if (!lane) return;
  const el = document.createElement("div");
  el.className = "cutin-banner";
  el.textContent = msg;
  lane.appendChild(el);
  setTimeout(() => el.remove(), 650);
}

function drawTypingWord() {
  const disp = gState.engine.getDisplay();
  document.getElementById("jp-target").textContent = gState.word.name;
  document.getElementById("ro-done").textContent = disp.done;
  document.getElementById("ro-left").textContent = disp.left;
}

function notifyLane(txt) {
  const el = document.getElementById("float-notice"); el.textContent = txt;
  setTimeout(() => { if (el.textContent === txt) el.textContent = ""; }, 1200);
}

function refreshHud() {
  const secStr = String(Math.ceil(gState.time)).padStart(3, "0");
  document.getElementById("hud-time").textContent = secStr;
  document.getElementById("hud-score").textContent = gState.score.toLocaleString();
  document.getElementById("streak-fill").style.width = Math.min(100, gState.streakGauge) + "%";
  for (let i = 0; i < 5; i++) {
    document.getElementById("cnt-" + i).textContent = String(gState.plateCounts[i]).padStart(2, "0");
  }
  const od = document.getElementById("hud-od");
  const lane = document.getElementById("sushi-lane");
  if (gState.combo >= 100) {
    od.textContent = "OVERDRIVE 2倍"; od.classList.add("od-on");
    if (lane) lane.classList.add("fever-aura");
  } else {
    od.textContent = gState.combo + "連打"; od.classList.remove("od-on");
    if (lane) lane.classList.remove("fever-aura");
  }
  if (gState.room) {
    const topRef = Math.max(5000, gState.score, gState.rivalScore);
    document.getElementById("ghost-label").textContent = "部屋[" + gState.room.code + "] あなた:" + gState.score.toLocaleString() + "円 vs " + gState.room.rivalName + ":" + gState.rivalScore.toLocaleString() + "円";
    document.getElementById("ghost-me").style.width = Math.min(100, (gState.score / topRef) * 100) + "%";
    document.getElementById("ghost-ai").style.width = Math.min(100, (gState.rivalScore / topRef) * 100) + "%";
  }
}

function abortGame() {
  clearInterval(gState.timerId); clearInterval(gState.syncId); gState.active = false;
  document.getElementById("game-screen").style.display = "none"; document.getElementById("menu-screen").style.display = "block";
}
const TROPHIES = new Array(
  { id: "t1", name: "初握り", desc: "累計10打達成", check: s => s.totalTyped >= 10, reward: 2000 },
  { id: "t2", name: "見習い卒業", desc: "累計300打達成", check: s => s.totalTyped >= 300, reward: 10000 },
  { id: "t3", name: "千本ノック", desc: "累計1,000打達成", check: s => s.totalTyped >= 1000, reward: 30000 },
  { id: "t4", name: "人間国宝", desc: "累計5,000打達成", check: s => s.totalTyped >= 5000, reward: 150000 },
  { id: "t5", name: "50コンボ達成", desc: "最大50コンボ記録", check: s => s.maxCombo >= 50, reward: 15000 },
  { id: "t6", name: "OVERDRIVE覚醒", desc: "最大100コンボ記録", check: s => s.maxCombo >= 100, reward: 50000 },
  { id: "t7", name: "商店街の星", desc: "店舗Lv.2到達", check: s => s.shopLv >= 2, reward: 10000 },
  { id: "t8", name: "銀座のオーナー", desc: "店舗Lv.5到達", check: s => s.shopLv >= 5, reward: 100000 },
  { id: "t9", name: "銀河の支配者", desc: "店舗Lv.8到達", check: s => s.shopLv >= 8, reward: 1000000 },
  { id: "t10", name: "竜宮踏破", desc: "表ダンジョン50層到達", check: s => s.dungeonFloor >= 50, reward: 80000 },
  { id: "t11", name: "竜宮完全制覇", desc: "表ダンジョン100層到達", check: s => s.dungeonFloor >= 100, reward: 300000 },
  { id: "t12", name: "深淵の探求者", desc: "裏ダンジョン50層到達", check: s => (s.abyssFloor || 1) >= 50, reward: 500000 },
  { id: "t13", name: "輪廻の始まり", desc: "転生★1達成", check: s => s.rebirth >= 1, reward: 50000 },
  { id: "t14", name: "転生マスター", desc: "転生★5達成", check: s => s.rebirth >= 5, reward: 500000 },
  { id: "t15", name: "ガチャ好き", desc: "ガチャ10回以上", check: s => s.gachaBox.length >= 10, reward: 20000 }
);

function checkTrophies() {
  saveData.unlockedTrophies = saveData.unlockedTrophies || new Array();
  let newly = 0;
  TROPHIES.forEach(t => { if (!saveData.unlockedTrophies.includes(t.id) && t.check(saveData)) { saveData.unlockedTrophies.push(t.id); saveData.money += t.reward; newly++; } });
  if (newly > 0) { SFX.win(); spawnParticles(new Array("#facc15", "#f97316", "#38bdf8"), 40); }
}

function endGame(failedPerfect = false) {
  clearInterval(gState.timerId); clearInterval(gState.syncId); gState.active = false;
  document.getElementById("game-screen").style.display = "none"; document.getElementById("menu-screen").style.display = "block";
  const perfectBonus = (!failedPerfect && gState.miss === 0) ? 2000 : 0, finalScore = gState.score + perfectBonus, diff = finalScore - gState.fee;
  let roomBonus = 0, roomMsg = "";
  if (gState.room) {
    if (finalScore >= gState.rivalScore) { roomBonus = 25000; roomMsg = "<p style='color:#16a34a;font-weight:bold;'>オンライン対戦勝利！賞金 +25,000円！</p>"; }
    else roomMsg = "<p style='color:#dc2626;'>オンライン対戦惜敗…相手(" + gState.rivalScore.toLocaleString() + "円)に一歩及ばず！</p>";
  }
  saveData.money += finalScore + roomBonus;
  saveData.jobExp[saveData.job] = (saveData.jobExp[saveData.job] || 0) + Math.floor(finalScore / 200);
  saveData.pet.exp += 20;
  if (saveData.pet.exp >= saveData.pet.lv * 100) { saveData.pet.exp = 0; saveData.pet.lv++; }
  if (gState.maxCombo > saveData.maxCombo) saveData.maxCombo = gState.maxCombo;
  checkTrophies(); persist(true);
  if (finalScore > 0) {
    spawnParticles(new Array("#facc15", "#ef4444", "#22c55e"), 35);
    pushCloud((db) => {
      db.ranking = (db.ranking || new Array()).filter(r => r.uid !== saveData.uid);
      db.ranking.push({ uid: saveData.uid, name: saveData.name, score: finalScore, combo: gState.maxCombo, title: saveData.activeTitle });
      db.ranking.sort((a, b) => b.score - a.score); db.ranking = db.ranking.slice(0, 30);
    });
  }
  openModal("お会計・リザルト", (failedPerfect ? "<p style='color:#dc2626;font-weight:bold;'>正確モード失敗！（1ミスで終了）</p>" : "") + roomMsg + "<p>コース料金: <strong>" + gState.fee.toLocaleString() + " 円</strong></p><p>食べたお寿司合計: <strong>" + gState.score.toLocaleString() + " 円</strong></p><p>ノーミスPERFECTボーナス: <strong style='color:#d97706;'>+" + perfectBonus.toLocaleString() + " 円</strong></p><hr style='margin:10px 0;'><p style='font-size:1.25rem;'>獲得金額: <strong style='color:#d62828;'>+" + (finalScore + roomBonus).toLocaleString() + " 円</strong> (" + (diff >= 0 ? "+" + diff.toLocaleString() + "円 お得！" : diff.toLocaleString() + "円") + ")</p>");
}

let battleHook = null;
window.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;
  const k = e.key.toLowerCase(); if (k.length !== 1) return;
  if (typeof battleHook === "function") { battleHook(k); return; }
  if (!gState.active || !gState.engine) return;
  const res = gState.engine.input(k);
  if (res === "ok" || res === "done") {
    SFX.type(); saveData.totalTyped++;
    gState.streakGauge += 6;
    if (gState.streakStage === 0 && gState.streakGauge >= 25) { gState.streakStage = 1; gState.time += 1; notifyLane("連打ボーナス +1秒！"); }
    else if (gState.streakStage === 1 && gState.streakGauge >= 50) { gState.streakStage = 2; gState.time += 1; notifyLane("連打ボーナス +1秒！"); }
    else if (gState.streakStage === 2 && gState.streakGauge >= 75) { gState.streakStage = 3; gState.time += 2; notifyLane("連打ボーナス +2秒！"); }
    else if (gState.streakStage === 3 && gState.streakGauge >= 100) { gState.streakStage = 0; gState.streakGauge = 0; gState.time += 3; SFX.win(); notifyLane("MAX連打ボーナス +3秒！"); }

    if (res === "done") {
      SFX.eat(); gState.combo++; if (gState.combo > gState.maxCombo) gState.maxCombo = gState.combo;
      const tierIdx = Math.min(4, Math.max(0, gState.word.plateTier || 0));
      gState.plateCounts[tierIdx]++;
      saveData.zukan = saveData.zukan || {};
      const zInfo = saveData.zukan[gState.word.id] || { count: 0, star: 1 }; zInfo.count++; saveData.zukan[gState.word.id] = zInfo;
      const gain = Math.floor(gState.word.p * (1 + (zInfo.star - 1) * 0.15) * (1 + SHOPS[saveData.shopLv - 1].bonus / 100) * JOBS[saveData.job].mul * (1 + saveData.rebirth * 0.5) * (1 + (saveData.skills.goldUp || 0) * 0.1) * (playMode === "speed" ? 1.2 : (playMode === "perfect" ? 1.5 : 1.0)) * (gState.combo >= 100 ? 2.0 : 1.0) * (1 + (saveData.pet.lv - 1) * 0.03));
      gState.score += gain;
      const calls = new Array("へいお待ち！", "極上の一貫！", "特上上がり！", "見事な手さばき！");
      showCutin(calls[Math.floor(Math.random() * calls.length)] + " +" + gain + "円");
      spawnParticles(new Array("#facc15", "#ef4444", "#22c55e"), 14);
      spawnSushi();
    } else drawTypingWord();
    refreshHud();
  } else {
    SFX.miss(); gState.miss++; gState.combo = 0; gState.streakGauge = 0; gState.streakStage = 0;
    const p = document.getElementById("type-panel"); p.classList.remove("shake"); void p.offsetWidth; p.classList.add("shake");
    if (playMode === "perfect") { endGame(true); return; }
    refreshHud();
  }
});

let activeInterval = null;
function openModal(title, html) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = html;
  document.getElementById("modal-box").style.display = "flex";
}
function closeModal() {
  if (activeInterval) { clearInterval(activeInterval); activeInterval = null; }
  battleHook = null;
  document.getElementById("modal-box").style.display = "none";
}

function openFeature(type) {
  const map = {
    ranking: renderRanking, zukan: renderZukan, dungeon: renderDungeonLobby,
    job: renderJobs, boss: renderBossAndTA, match: renderMatching,
    fighter: renderFighters, shopUpgrade: renderShopUpgrade, bait: renderBaitAndMenu,
    interior: renderInterior, gacha: renderGacha, slot: renderSlot,
    derby: renderDerby, titles: renderTitles, quest: renderQuestAndRebirth,
    pet: renderPet, stock: renderStock, admin: renderAdmin
  };
  if (map[type]) map[type]();
}
async function renderRanking() {
  openModal("全国寿司職人ランキング", "<p>クラウドから最新ランキングを取得中...</p>");
  await pullCloud();
  const list = cloudCache.ranking || new Array();
  const rows = list.length ? list.map((r, i) => "<div class='list-card'><div><strong>#" + (i + 1) + " " + r.name + "</strong> <span style='font-size:0.8rem;color:#b8860b;'>[" + (r.title || "板前") + "]</span></div><strong>" + Number(r.score).toLocaleString() + "円 (" + r.combo + "コンボ)</strong></div>").join("") : "<p>まだランキング記録がありません。</p>";
  openModal("全国寿司職人ランキング", rows);
}

function renderZukan() {
  saveData.zukan = saveData.zukan || {};
  const cards = SUSHI_DEX.map(s => {
    const info = saveData.zukan[s.id] || { count: 0, star: 1 }, cost = info.star * 4000;
    return "<div class='zukan-card'>" + renderSushiPlateArt(s.svg, s.plateTier || 0) + "<div style='font-weight:bold;font-size:0.9rem;'>" + s.name + "</div><div style='color:#d97706;font-size:0.82rem;'>★" + info.star + " (握り数:" + info.count + ")</div><button class='w-btn w-orange' style='padding:4px 8px;font-size:0.78rem;margin-top:4px;' " + (saveData.money < cost || info.star >= 10 ? "disabled" : "") + " onclick='upgradeDex(\"" + s.id + "\")'>" + (info.star >= 10 ? "MAX" : "★強化 " + cost.toLocaleString() + "円") + "</button></div>";
  }).join("");
  openModal("寿司ネタ図鑑（全30種・★強化で単価+15%）", "<div class='zukan-grid'>" + cards + "</div>");
}
function upgradeDex(id) {
  saveData.zukan = saveData.zukan || {};
  const info = saveData.zukan[id] || { count: 0, star: 1 }, cost = info.star * 4000;
  if (saveData.money < cost || info.star >= 10) return;
  saveData.money -= cost; info.star++; saveData.zukan[id] = info; SFX.win(); persist(); renderZukan();
}

function renderDungeonLobby() {
  const abUnlocked = saveData.dungeonFloor >= 100 || saveData.rebirth >= 1;
  openModal("竜宮寿司ダンジョン（表100層 / 裏・深淵200層）",
    "<div class='list-card'><div><strong>表・竜宮ダンジョン (現在 第" + saveData.dungeonFloor + "層 / 100層)</strong></div>" +
    "<button class='w-btn w-purple' onclick='startBattleMode(\"dungeon\", saveData.dungeonFloor)'>挑戦する</button></div>" +
    "<div class='list-card'><div><strong>裏・深淵200層ダンジョン (現在 第" + (saveData.abyssFloor || 1) + "層 / 200層)</strong>" +
    "<div style='font-size:0.8rem;color:#666;'>※表100層制覇 または 転生★1以上で解放</div></div>" +
    "<button class='w-btn w-red' " + (abUnlocked ? "" : "disabled") + " onclick='startBattleMode(\"abyss\", saveData.abyssFloor || 1)'>深淵へ挑む</button></div>"
  );
}

function renderBossAndTA() {
  const bosses = new Array(
    { name: "第1の刺客：暴走マグロロボ", hp: 700, reward: 15000 },
    { name: "第2の刺客：深海クラーケン大将", hp: 2000, reward: 50000 },
    { name: "第3の刺客：黄金竜宮帝王", hp: 5000, reward: 150000 },
    { name: "第4の刺客：銀河宇宙寿司神・Ω", hp: 14000, reward: 500000 }
  );
  let html = "<div class='list-card'><div><strong>30秒タイムアタック (ベスト: " + saveData.taBest.toLocaleString() + "円)</strong></div><button class='w-btn w-orange' onclick='startBattleMode(\"ta\", 0)'>TA開始</button></div><hr style='margin:10px 0;'>";
  bosses.forEach((b, idx) => {
    html += "<div class='list-card'><div><strong>" + b.name + "</strong> " + (saveData.bossCleared[idx] ? "[討伐済]" : "") +
      "<div style='font-size:0.82rem;color:#666;'>HP: " + b.hp + " / 報酬: " + b.reward.toLocaleString() + "円</div></div>" +
      "<button class='w-btn w-purple' onclick='startBattleMode(\"boss\", " + idx + ")'>挑戦</button></div>";
  });
  openModal("ボス4体＆タイムアタック", html);
}

let useSpecialSkillFn = null;
function startBattleMode(mode, param) {
  let floor = param, eHp = 100, eMax = 100, time = 15.0, taScore = 0, word = SUSHI_DEX[0], eng = null, spGauge = 0, title = "", lastDmg = "";
  const fAtk = saveData.fighters.reduce((s, f) => s + f.atk * f.lv, 0);
  const atkPower = Math.floor((48 + fAtk * 0.45) * JOBS[saveData.job].atk * (1 + saveData.rebirth * 0.5) * (1 + saveData.skills.atkUp * 0.2));

  if (mode === "dungeon" || mode === "abyss") {
    const isAbyss = mode === "abyss", isBoss = floor % 10 === 0;
    eMax = Math.floor((isAbyss ? 1200 : 100) + floor * (isAbyss ? 140 : 40) * (isBoss ? 2.2 : 1));
    eHp = eMax; time = isBoss ? 14 : 10;
    title = (isAbyss ? "深淵 第" : "竜宮 第") + floor + "層" + (isBoss ? "【大ボス】" : "");
  } else if (mode === "boss") {
    const bList = new Array({ n: "暴走マグロロボ", h: 700 }, { n: "深海クラーケン大将", h: 2000 }, { n: "黄金竜宮帝王", h: 5000 }, { n: "銀河宇宙寿司神・Ω", h: 14000 });
    eMax = bList[param].h; eHp = eMax; time = 25.0; title = bList[param].n;
  } else if (mode === "ta") {
    time = 30.0; title = "30秒タイムアタック";
  }

  function nextW() {
    const pool = mode === "ta" ? getCoursePool("normal") : (mode === "abyss" || floor >= 25 ? getCoursePool("hard") : getCoursePool("normal"));
    word = pool[Math.floor(Math.random() * pool.length)];
    eng = createTypingEngine(word.kana);
  }
  nextW();

  useSpecialSkillFn = () => {
    if (spGauge < 100) return;
    spGauge = 0; SFX.win();
    const dmg = atkPower * 3; lastDmg = "奥義 -" + dmg + "!";
    eHp = Math.max(0, eHp - dmg); time = Math.min(25, time + 3.0);
    spawnParticles(new Array("#38bdf8", "#facc15"), 30);
    if (eHp <= 0) finishBattleWin(); else draw();
  };

  function finishBattleWin() {
    clearInterval(activeInterval); activeInterval = null; battleHook = null; SFX.win(); checkTrophies();
    if (mode === "dungeon") {
      saveData.money += floor * 500;
      if (floor === saveData.dungeonFloor && saveData.dungeonFloor < 100) saveData.dungeonFloor++;
      persist(true);
      if (floor >= 100) { alert("表100層完全制覇！裏・深淵200層が解放！"); closeModal(); return; }
      startBattleMode("dungeon", floor + 1);
    } else if (mode === "abyss") {
      saveData.money += floor * 1500;
      if (floor === (saveData.abyssFloor || 1) && saveData.abyssFloor < 200) saveData.abyssFloor++;
      persist(true);
      if (floor >= 200) { alert("深淵200層制覇！真の伝説の寿司神です！"); closeModal(); return; }
      startBattleMode("abyss", floor + 1);
    } else if (mode === "boss") {
      const rewards = new Array(15000, 50000, 150000, 500000);
      saveData.bossCleared[param] = true; saveData.money += rewards[param];
      persist(true); alert(title + "を撃破！報酬 " + rewards[param].toLocaleString() + "円 獲得！"); closeModal();
    }
  }

  function draw() {
    const d = eng.getDisplay();
    const arenaCls = mode === "abyss" ? "dg-arena abyss" : "dg-arena";
    const skillBtn = mode !== "ta"
      ? "<button class='w-btn w-gold' style='margin-top:10px;' " + (spGauge < 100 ? "disabled" : "") + " onclick='useSpecialSkillFn()'>必殺技『" + JOBS[saveData.job].skillName + "』 (" + spGauge + "%)</button>"
      : "";
    openModal(title,
      "<div class='" + arenaCls + "'>" +
      "<div style='font-size:1.1rem;font-weight:bold;'>残り時間: " + time.toFixed(1) + "秒 " +
      (mode === "ta" ? "| スコア: " + taScore.toLocaleString() + "円" : "| 敵HP: " + eHp + " / " + eMax) + " " + lastDmg + "</div>" +
      "<div style='font-size:0.85rem;margin-top:4px;'>攻撃力: " + atkPower + " | 職業: " + JOBS[saveData.job].name + "</div></div>" +
      "<div style='background:#1e1b18;border:3px solid #fff;border-radius:12px;padding:14px;text-align:center;color:#fff;'><div class='jp-target'>" + word.name + "</div><div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>" +
      "<div style='text-align:center;'>" + skillBtn + "</div>"
    );
    lastDmg = "";
  }
  draw();

  battleHook = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") {
        SFX.eat();
        if (mode === "ta") { taScore += word.p * 2; }
        else {
          eHp = Math.max(0, eHp - atkPower); lastDmg = "-" + atkPower + "!";
          spGauge = Math.min(100, spGauge + 35); time = Math.min(25, time + 1.2);
          if (eHp <= 0) { finishBattleWin(); return; }
        }
        nextW();
      }
      draw();
    } else { SFX.miss(); }
  };

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null; battleHook = null;
      if (mode === "ta") {
        if (taScore > saveData.taBest) saveData.taBest = taScore;
        saveData.money += taScore; persist(true);
        alert("タイムアップ！記録: " + taScore.toLocaleString() + "円 獲得！");
      } else { alert("時間切れ！強化して再挑戦しよう！"); }
      closeModal();
    } else draw();
  }, 100);
}

function renderMatching() {
  openModal("オンライン部屋番号マッチング対戦",
    "<p style='margin-bottom:10px;'>友達と同じ<strong>4桁の部屋番号</strong>を入力して入室！2人揃うと自動で90秒リアルタイム売上バトルが始まります（勝利賞金 <strong>+25,000円</strong>）。</p>" +
    "<div style='display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;'>" +
    "<input id='room-code-in' class='name-input' value='7777' maxlength='6' style='width:140px;'>" +
    "<button class='w-btn w-red' onclick='joinOnlineRoom()'>部屋に入る / 作成する</button></div>" +
    "<div id='room-wait-box' style='font-weight:bold;color:#1d4ed8;'></div>"
  );
}

async function joinOnlineRoom() {
  const code = (document.getElementById("room-code-in").value || "").trim();
  if (!code) return;
  const box = document.getElementById("room-wait-box");
  box.textContent = "部屋 [" + code + "] に接続中...";
  await pushCloud((db) => {
    db.rooms = db.rooms || {};
    if (!db.rooms[code] || Object.keys(db.rooms[code].players || {}).length >= 2) {
      db.rooms[code] = { created: Date.now(), players: {} };
    }
    db.rooms[code].players[saveData.uid] = { name: saveData.name, score: 0 };
  });
  box.textContent = "部屋 [" + code + "] で対戦相手の入室を待機中...（友達にも同じ番号を入力してもらってください）";

  activeInterval = setInterval(async () => {
    await pullCloud();
    const rm = (cloudCache.rooms || {})[code];
    if (!rm || !rm.players) return;
    const entries = Object.entries(rm.players);
    if (entries.length >= 2) {
      clearInterval(activeInterval); activeInterval = null;
      const rival = entries.find(e => e[0] !== saveData.uid);
      const rName = rival ? rival[1].name : "ライバル職人";
      SFX.win(); closeModal();
      startGame("normal", { code, rivalName: rName });
    }
  }, 2000);
}

function renderJobs() {
  let html = "<h3 style='margin-bottom:8px;'>職業チェンジ</h3>";
  for (const [k, j] of Object.entries(JOBS)) {
    const exp = saveData.jobExp[k] || 0, lv = Math.floor(exp / 100) + 1;
    const locked = j.reqRebirth && saveData.rebirth < j.reqRebirth;
    html += "<div class='list-card'><div><strong>" + j.name + " (Lv." + lv + ")</strong> " +
      (saveData.job === k ? "<span style='color:#d62828;'>[装備中]</span>" : "") +
      "<div style='font-size:0.82rem;color:#666;'>" + j.desc + " / 奥義: " + j.skillName + "</div></div>" +
      "<button class='w-btn w-blue' " + (locked || saveData.job === k ? "disabled" : "") +
      " onclick='saveData.job=\"" + k + "\";persist();renderJobs();'>" + (locked ? "要転生★1" : (saveData.job === k ? "装備中" : "転職")) + "</button></div>";
  }
  const pts = Math.max(0, saveData.rebirth * 3 - (saveData.skills.atkUp + saveData.skills.timeUp + saveData.skills.goldUp));
  html += "<h3 style='margin:14px 0 8px;'>転生スキルツリー (残りPt: <span style='color:#d62828;'>" + pts + "</span>)</h3>" +
    "<div class='list-card'><div><strong>剛力包丁術 (Lv." + saveData.skills.atkUp + ")</strong><div style='font-size:0.8rem;'>ダンジョン＆ボス攻撃+20%</div></div>" +
    "<button class='w-btn w-purple' " + (pts <= 0 ? "disabled" : "") + " onclick='saveData.skills.atkUp++;persist();renderJobs();'>習得</button></div>" +
    "<div class='list-card'><div><strong>精神と時のまな板 (Lv." + saveData.skills.timeUp + ")</strong><div style='font-size:0.8rem;'>全コース時間+3秒</div></div>" +
    "<button class='w-btn w-purple' " + (pts <= 0 ? "disabled" : "") + " onclick='saveData.skills.timeUp++;persist();renderJobs();'>習得</button></div>" +
    "<div class='list-card'><div><strong>黄金の目利き (Lv." + saveData.skills.goldUp + ")</strong><div style='font-size:0.8rem;'>全コース売上+10%</div></div>" +
    "<button class='w-btn w-purple' " + (pts <= 0 ? "disabled" : "") + " onclick='saveData.skills.goldUp++;persist();renderJobs();'>習得</button></div>";
  openModal("職業チェンジ＆スキルツリー", html);
}

function renderFighters() {
  const list = saveData.fighters.map((f, i) => {
    const isUR = f.rarity === "UR" || f.rarity === "SSR";
    return "<div class='fighter-card " + (isUR ? "ur" : "") + "'>" +
      "<div style='display:flex;align-items:center;gap:12px;'>" +
      renderFighterArt(f.id || "f_init") +
      "<div><span style='background:#b91c1c;color:#fff;font-size:0.75rem;padding:2px 7px;border-radius:6px;font-weight:bold;'>" + (f.rarity || "N") + "</span> " +
      "<strong style='font-size:1.05rem;'>" + f.name + " (Lv." + f.lv + ")</strong>" +
      "<div style='font-size:0.85rem;color:#78350f;margin-top:3px;'>攻撃力: <strong>" + (f.atk * f.lv) + "</strong></div></div></div>" +
      "<button class='w-btn w-orange' " + (saveData.money < f.lv * 1000 ? "disabled" : "") +
      " onclick='saveData.money-=" + (f.lv * 1000) + ";saveData.fighters[" + i + "].lv++;SFX.win();persist();renderFighters();'>強化(" + (f.lv * 1000).toLocaleString() + "円)</button></div>";
  }).join("");
  openModal("ファイターガチャ＆育成",
    "<div style='margin-bottom:12px;'><button class='w-btn w-red' " + (saveData.money < 5000 ? "disabled" : "") + " onclick='pullFighter()'>ファイター召喚ガチャ (5,000円)</button></div>" + list
  );
}

function pullFighter() {
  if (saveData.money < 5000) return;
  saveData.money -= 5000;
  const r = Math.random();
  const pick = r < 0.12
    ? { id: "f_dragon", name: "銀河宇宙寿司ドラゴン", rarity: "UR", atk: 750, lv: 1 }
    : (r < 0.42
      ? { id: "f_otoro", name: "雷神大トロ侍", rarity: "SSR", atk: 320, lv: 1 }
      : { id: "f_salmon", name: "炎の炙りサーモン戦士", rarity: "SR", atk: 140, lv: 1 });
  saveData.fighters.push(pick);
  SFX.win(); spawnParticles(new Array("#facc15", "#a855f7", "#ef4444"), 32);
  persist(); renderFighters();
}

function renderShopUpgrade() {
  const cur = SHOPS[saveData.shopLv - 1], next = SHOPS[saveData.shopLv];
  openModal("お店の拡張",
    "<p style='margin-bottom:10px;'>現在: <strong>Lv." + saveData.shopLv + "『" + cur.name + "』</strong> (+" + cur.bonus + "%)</p>" +
    (next ? "<div class='list-card'><div><strong>次: Lv." + next.lv + "『" + next.name + "』</strong> (+" + next.bonus + "%)</div>" +
    "<button class='w-btn w-green' " + (saveData.money < next.cost ? "disabled" : "") + " onclick='saveData.money-=" + next.cost + ";saveData.shopLv++;checkTrophies();SFX.win();persist(true);renderShopUpgrade();'>拡張(" + next.cost.toLocaleString() + "円)</button></div>"
    : "<p style='color:#16a34a;font-weight:bold;'>最高ランク『銀河宇宙ステーション本店』達成！</p>")
  );
}

function renderBaitAndMenu() {
  const menus = (saveData.customMenus || new Array()).map((m, i) =>
    "<div class='list-card'><div><strong>" + m.jp + "</strong> (" + m.kana + ")</div>" +
    "<button class='w-btn w-red' style='padding:5px 10px;font-size:0.8rem;' onclick='deleteCustomMenu(" + i + ")'>削除</button></div>"
  ).join("");
  openModal("バイト＆新メニュー",
    "<div class='list-card'><div><strong>アルバイト (現在 " + saveData.baitCount + " 人)</strong><div style='font-size:0.8rem;'>1人あたり2,000円回収</div></div>" +
    "<div style='display:flex;gap:6px;'><button class='w-btn w-blue' " + (saveData.money < 8000 ? "disabled" : "") + " onclick='saveData.money-=8000;saveData.baitCount++;persist();renderBaitAndMenu();'>雇用(8,000円)</button>" +
    "<button class='w-btn w-green' " + (saveData.baitCount === 0 ? "disabled" : "") + " onclick='const g=saveData.baitCount*2000;saveData.money+=g;SFX.win();persist();alert(g+\"円回収！\");renderBaitAndMenu();'>集金</button></div></div>" +
    "<h3 style='margin:10px 0 6px;'>オリジナル新メニュー開発</h3>" +
    "<div style='display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;'><input id='new-jp' class='name-input' placeholder='寿司名' style='width:140px;'>" +
    "<input id='new-kana' class='name-input' placeholder='ひらがな' style='width:180px;'>" +
    "<button class='w-btn w-orange' onclick='addCustomMenu()'>追加</button></div>" + (menus || "<p style='color:#666;font-size:0.85rem;'>まだ追加されたメニューはありません。</p>")
  );
}
function addCustomMenu() {
  const jp = document.getElementById("new-jp").value.trim(), kana = document.getElementById("new-kana").value.trim();
  if (!jp || !kana) return;
  saveData.customMenus.push({ jp, kana }); persist(); renderBaitAndMenu();
}
function deleteCustomMenu(idx) {
  saveData.customMenus.splice(idx, 1); SFX.miss(); persist(); renderBaitAndMenu();
}
function renderInterior() {
  const items = new Array({ name: "標準の白木カウンター", cost: 0 }, { name: "江戸前・総檜カウンター", cost: 10000 }, { name: "黄金の純金回転レーン", cost: 50000 }, { name: "銀河宇宙ネオンカウンター", cost: 200000 });
  const html = items.map(it =>
    "<div class='list-card'><div><strong>" + it.name + "</strong> " + (saveData.interior === it.name ? "<span style='color:#d62828;'>[設置中]</span>" : "") + "</div>" +
    "<button class='w-btn w-amber' " + (saveData.interior === it.name || saveData.money < it.cost ? "disabled" : "") +
    " onclick='saveData.money-=" + it.cost + ";saveData.interior=\"" + it.name + "\";SFX.win();persist();renderInterior();'>" +
    (saveData.interior === it.name ? "設置済" : (it.cost === 0 ? "変更" : it.cost.toLocaleString() + "円")) + "</button></div>"
  ).join("");
  openModal("ショップ＆模様替え", "<p style='margin-bottom:10px;'>現在の内装: <strong>" + saveData.interior + "</strong></p>" + html);
}

function renderGacha() {
  let btns = "";
  for (let i = 1; i <= 10; i++) btns += "<button class='w-btn w-purple' style='margin:3px;' " + (saveData.money < 3000 ? "disabled" : "") + " onclick='pullSeriesGacha(" + i + ")'>第" + i + "弾 (3,000円)</button>";
  openModal("寿司ガチャ(全10弾)", "<p style='margin-bottom:10px;'>所持数: " + saveData.gachaBox.length + "個</p><div style='display:flex;flex-wrap:wrap;gap:4px;margin-bottom:12px;'>" + btns + "</div><p id='gacha-msg' style='font-weight:bold;color:#d62828;'></p>");
}
function pullSeriesGacha(vol) {
  if (saveData.money < 3000) return;
  saveData.money -= 3000;
  const rarities = new Array("【N】新鮮ネタ", "【R】極上握り", "【SR】職人秘伝の逸品", "【SSR】伝説の黄金神寿司");
  const r = Math.random(), tier = r < 0.08 ? 3 : (r < 0.3 ? 2 : (r < 0.65 ? 1 : 0));
  const item = "第" + vol + "弾 " + rarities[tier];
  saveData.gachaBox.push(item);
  if (tier === 3 && !saveData.titles.includes("第" + vol + "弾覇者")) saveData.titles.push("第" + vol + "弾覇者");
  checkTrophies(); SFX.win(); persist(); renderGacha();
  document.getElementById("gacha-msg").textContent = "獲得: " + item + "！";
}

function renderSlot() {
  openModal("本格パチスロ・寿司神777",
    "<div class='slot-cabinet'>" +
    "<div style='font-weight:900;color:#fef08a;letter-spacing:2px;margin-bottom:6px;'>★ SUSHI FEVER 777 ★</div>" +
    "<div class='slot-window'>" +
    "<div class='slot-reel' id='reel-0'>" + renderSlotSymbolArt(0) + "</div>" +
    "<div class='slot-reel' id='reel-1'>" + renderSlotSymbolArt(0) + "</div>" +
    "<div class='slot-reel' id='reel-2'>" + renderSlotSymbolArt(0) + "</div>" +
    "</div>" +
    "<button id='slot-btn' class='w-btn w-gold' style='font-size:1.05rem;padding:12px 28px;' " + (saveData.money < 2000 ? "disabled" : "") + " onclick='spinSlot()'>レバーを叩く (1回 2,000円)</button>" +
    "<p id='slot-msg' style='margin-top:12px;font-weight:bold;color:#fef08a;min-height:24px;'>赤7揃いで 100,000円！王冠揃いで 50,000円！</p></div>"
  );
}

function spinSlot() {
  if (saveData.money < 2000) return;
  saveData.money -= 2000; persist();
  const btn = document.getElementById("slot-btn"); if (btn) btn.disabled = true;
  document.getElementById("slot-msg").textContent = "リール高速回転中！！";
  const finals = new Array(Math.floor(Math.random() * 5), Math.floor(Math.random() * 5), Math.floor(Math.random() * 5));
  const stopped = new Array(false, false, false);

  let ticks = 0;
  const spinId = setInterval(() => {
    ticks++; SFX.type();
    if (ticks === 10) { stopped[0] = true; SFX.eat(); }
    if (ticks === 18) { stopped[1] = true; SFX.eat(); }
    if (ticks === 26) { stopped[2] = true; SFX.eat(); }
    for (let i = 0; i < 3; i++) {
      const el = document.getElementById("reel-" + i);
      if (!el) { clearInterval(spinId); return; }
      const sym = stopped[i] ? finals[i] : ((ticks + i) % 5);
      el.innerHTML = renderSlotSymbolArt(sym);
    }
    if (ticks >= 26) {
      clearInterval(spinId);
      const r1 = finals[0], r2 = finals[1], r3 = finals[2];
      let win = 0;
      if (r1 === r2 && r2 === r3) win = r1 === 0 ? 100000 : (r1 === 1 ? 50000 : 20000);
      else if (r1 === r2 || r2 === r3 || r1 === r3) win = 3500;
      saveData.money += win;
      if (win >= 20000) { SFX.win(); spawnParticles(new Array("#facc15", "#ef4444", "#38bdf8"), 45); }
      else if (win > 0) SFX.win(); else SFX.miss();
      persist();
      const m = document.getElementById("slot-msg");
      if (m) m.textContent = win > 0 ? "大当たり！！ +" + win.toLocaleString() + "円 獲得！！" : "ハズレ…次は狙え赤7！";
      if (btn) btn.disabled = saveData.money < 2000;
    }
  }, 65);
}

function renderDerby() {
  const racers = new Array("1枠: 大トロ号", "2枠: エビ天号", "3枠: 黄金ウニ号", "4枠: 銀河イクラ号");
  const html = racers.map((r, i) => "<button class='w-btn w-green' style='margin:4px;' " + (saveData.money < 3000 ? "disabled" : "") + " onclick='runDerby(" + i + ")'>" + r + " (3,000円)</button>").join("");
  openModal("寿司ダービー", "<p style='margin-bottom:8px;'>的中配当 <strong>12,000円</strong>！</p><div id='derby-track' style='background:#f0fdf4;border:2px solid #22c55e;border-radius:10px;padding:12px;margin-bottom:10px;font-family:monospace;font-weight:bold;'>出走準備OK！</div><div style='display:flex;flex-wrap:wrap;gap:4px;'>" + html + "</div><p id='derby-msg' style='margin-top:8px;font-weight:bold;color:#16a34a;'></p>");
}
function runDerby(pick) {
  if (saveData.money < 3000) return;
  saveData.money -= 3000; persist();
  const pos = new Array(0, 0, 0, 0), names = new Array("[大トロ]", "[エビ天]", "[黄金ウニ]", "[銀河イクラ]");
  const raceId = setInterval(() => {
    const tr = document.getElementById("derby-track"); if (!tr) { clearInterval(raceId); return; }
    let winner = -1;
    for (let i = 0; i < 4; i++) { pos[i] += Math.floor(Math.random() * 4) + 1; if (pos[i] >= 24 && winner === -1) winner = i; }
    tr.innerHTML = names.map((nm, i) => (i + 1) + "枠: " + "=".repeat(Math.min(24, pos[i])) + nm).join("<br>");
    if (winner !== -1) {
      clearInterval(raceId);
      const m = document.getElementById("derby-msg");
      if (winner === pick) { saveData.money += 12000; SFX.win(); persist(); if (m) m.textContent = "1着は" + (winner + 1) + "枠！的中 +12,000円！"; }
      else { SFX.miss(); if (m) m.textContent = "1着は" + (winner + 1) + "枠でした…残念！"; }
    }
  }, 110);
}

function renderTitles() {
  const all = new Array("駆け出し板前", "コンボの達人", "第1弾覇者", "銀河の寿司王", "伝説の寿司神");
  const html = all.map(t => {
    const has = saveData.titles.includes(t) || saveData.totalTyped >= 500;
    return "<div class='list-card'><div><strong>" + t + "</strong> " + (saveData.activeTitle === t ? "<span style='color:#d62828;'>[装備中]</span>" : "") + "</div>" +
      "<button class='w-btn w-gray' " + (!has || saveData.activeTitle === t ? "disabled" : "") + " onclick='saveData.activeTitle=\"" + t + "\";persist();renderTitles();'>" + (has ? (saveData.activeTitle === t ? "装備中" : "セット") : "未解放") + "</button></div>";
  }).join("");
  openModal("称号図鑑", html);
}

function renderQuestAndRebirth() {
  saveData.unlockedTrophies = saveData.unlockedTrophies || new Array();
  const canRb = (saveData.shopLv >= 3 || saveData.totalTyped >= 300) && saveData.rebirth < 10;
  const spell = btoa(unescape(encodeURIComponent(JSON.stringify(saveData))));
  const tList = TROPHIES.map(t => {
    const ok = saveData.unlockedTrophies.includes(t.id);
    return "<div class='list-card' style='opacity:" + (ok ? "1" : "0.55") + ";'><div><strong>" + (ok ? "[達成]" : "[未達成]") + " " + t.name + "</strong><div style='font-size:0.78rem;'>" + t.desc + " (報酬:" + t.reward.toLocaleString() + "円)</div></div><strong>" + (ok ? "済" : "-") + "</strong></div>";
  }).join("");
  openModal("実績トロフィー・転生・日課・呪文",
    "<div class='list-card'><div><strong>本日の日課ミッション</strong><div style='font-size:0.8rem;'>50打以上で報酬 10,000円！</div></div>" +
    "<button class='w-btn w-green' " + (saveData.dailyDone || saveData.totalTyped < 50 ? "disabled" : "") + " onclick='saveData.dailyDone=true;saveData.money+=10000;SFX.win();persist(true);renderQuestAndRebirth();'>" + (saveData.dailyDone ? "受取済" : "受取") + "</button></div>" +
    "<div class='list-card'><div><strong>転生システム (★" + saveData.rebirth + " / ★10)</strong><div style='font-size:0.8rem;'>店舗Lv.3以上で転生可能！全スコア+0.5倍＆スキルPt+3。</div></div>" +
    "<button class='w-btn w-red' " + (canRb ? "" : "disabled") + " onclick='execRebirth()'>転生する</button></div>" +
    "<h3 style='margin:10px 0 6px;'>データ引き継ぎ呪文</h3>" +
    "<textarea id='spell-box' style='width:100%;height:50px;font-size:0.72rem;padding:6px;border:1px solid #ccc;border-radius:8px;'>" + spell + "</textarea>" +
    "<button class='w-btn w-blue' style='margin:6px 0 12px;' onclick='importSpell()'>呪文を読み込む</button>" +
    "<h3 style='margin-bottom:6px;'>実績トロフィー (" + saveData.unlockedTrophies.length + "/" + TROPHIES.length + ")</h3>" + tList
  );
}
function execRebirth() {
  if (!confirm("所持金と店舗Lvをリセットして転生しますか？（永続スコア+0.5倍＆スキルPt+3）")) return;
  saveData.rebirth++; saveData.money = 10000; saveData.shopLv = 1;
  checkTrophies(); SFX.win(); persist(true); renderQuestAndRebirth();
}
function importSpell() {
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(document.getElementById("spell-box").value.trim()))));
    saveData = Object.assign({}, defaultSave, parsed);
    persist(true); alert("呪文からセーブデータを復元しました！"); closeModal();
  } catch (e) { alert("呪文が正しくありません。"); }
}

function renderPet() {
  const lv = saveData.pet.lv || 1;
  const stageName = lv >= 15 ? "銀河寿司ドラゴン（最終進化）" : (lv >= 6 ? "黄金イクラ狐（第2進化）" : "シャリわんこ（幼年期）");
  openModal("進化ペット育成",
    "<div style='text-align:center;padding:12px;'>" +
    "<div style='display:flex;justify-content:center;'>" + renderPetArt(lv) + "</div>" +
    "<h3 style='margin:6px 0;color:#b91c1c;'>" + stageName + " (Lv." + lv + ")</h3>" +
    "<p style='font-size:0.85rem;color:#666;'>※Lv.6で黄金イクラ狐、Lv.15で銀河寿司ドラゴンへ進化！</p>" +
    "<p style='font-size:0.9rem;color:#16a34a;font-weight:bold;margin:8px 0 14px;'>お皿単価ボーナス: +" + ((lv - 1) * 3) + "%</p>" +
    "<div style='display:flex;justify-content:center;gap:10px;flex-wrap:wrap;'>" +
function renderPet() {
  const lv = saveData.pet.lv || 1;
  const stageName = lv >= 15 ? "銀河寿司ドラゴン（最終進化）" : (lv >= 6 ? "黄金イクラ狐（第2進化）" : "シャリわんこ（幼年期）");
  openModal("進化ペット育成",
    "<div style='text-align:center;padding:12px;'>" +
    "<div style='display:flex;justify-content:center;'>" + renderPetArt(lv) + "</div>" +
    "<h3 style='margin:6px 0;color:#b91c1c;'>" + stageName + " (Lv." + lv + ")</h3>" +
    "<p style='font-size:0.85rem;color:#666;'>※Lv.6で黄金イクラ狐、Lv.15で銀河寿司ドラゴンへ進化！</p>" +
    "<p style='font-size:0.9rem;color:#16a34a;font-weight:bold;margin:8px 0 14px;'>お皿単価ボーナス: +" + ((lv - 1) * 3) + "%</p>" +
    "<div style='display:flex;justify-content:center;gap:10px;flex-wrap:wrap;'>" +
    "<button class='w-btn w-blue' onclick='SFX.eat();spawnParticles(new Array(\"#f43f5e\",\"#fb7185\"),18);alert(\"嬉しそうに尻尾を振っている！\");'>撫でる（無料）</button>" +
    "<button class='w-btn w-orange' " + (saveData.money < 3000 ? "disabled" : "") + " onclick='saveData.money-=3000;saveData.pet.lv++;SFX.win();spawnParticles(new Array(\"#facc15\",\"#38bdf8\"),25);persist();renderPet();'>特上エサをあげる (3,000円 / LvUP)</button>" +
    "</div></div>"
  );
}

function renderStock() {
  openModal("イベント・寿司市場株",
    "<p style='margin-bottom:8px;'>現在のマグロ株価: <strong style='color:#d62828;font-size:1.2rem;'>" + saveData.stockPrice.toLocaleString() + " 円</strong> (保有株: <strong>" + saveData.stockShares + " 株</strong>)</p>" +
    "<div style='display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;'>" +
    "<button class='w-btn w-green' " + (saveData.money < saveData.stockPrice ? "disabled" : "") + " onclick='buyStock()'>1株買う</button>" +
    "<button class='w-btn w-red' " + (saveData.stockShares <= 0 ? "disabled" : "") + " onclick='sellStock()'>1株売る</button>" +
    "<button class='w-btn w-blue' onclick='fluctuateStock()'>市場時間を進める(株価変動)</button></div>"
  );
}
function buyStock() { if (saveData.money >= saveData.stockPrice) { saveData.money -= saveData.stockPrice; saveData.stockShares++; persist(); renderStock(); } }
function sellStock() { if (saveData.stockShares > 0) { saveData.money += saveData.stockPrice; saveData.stockShares--; SFX.win(); persist(); renderStock(); } }
function fluctuateStock() { saveData.stockPrice = Math.max(200, saveData.stockPrice + Math.floor((Math.random() - 0.45) * 450)); persist(); renderStock(); }
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function renderAdmin() {
  await pullCloud();
  const hasHash = cloudCache.adminHash || localStorage.getItem("sushida3_local_admin_hash");
  if (!hasHash) {
    openModal("最高権力者パスワードの初回設定",
      "<p style='margin-bottom:10px;'>あなた専用のパスワードを設定してください（SHA-256暗号化で保存されるため誰にも見られません）。</p>" +
      "<div style='display:flex;gap:8px;flex-wrap:wrap;'><input type='password' id='init-god-pass' class='name-input' placeholder='新しいパスワード(4文字以上)'>" +
      "<button class='w-btn w-gold' onclick='setupInitialGodPass()'>このパスワードで登録</button></div>"
    );
    return;
  }

  if (adminRole === "none") {
    openModal("最高権力者認証",
      "<p style='margin-bottom:10px;'>設定した管理者パスワードを入力してください。</p>" +
      "<div style='display:flex;gap:8px;flex-wrap:wrap;'><input type='password' id='adm-pass-in' class='name-input' placeholder='パスワード'>" +
      "<button class='w-btn w-gold' onclick='checkAdminPass()'>認証する</button></div>"
    );
    return;
  }

  const userEntries = Object.values(cloudCache.users || {});
  const userRows = userEntries.length ? userEntries.map(u => {
    const isBan = (cloudCache.banned || new Array()).includes(u.uid);
    return "<div class='list-card' style='flex-direction:column;align-items:stretch;'>" +
      "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;'>" +
      "<div><strong>" + u.name + "</strong> <span style='font-size:0.75rem;color:#666;'>(" + u.uid + ")</span> " +
      (isBan ? "<span style='color:#dc2626;font-weight:bold;'>[BAN中]</span>" : "") +
      "<div style='font-size:0.82rem;'>所持金: <strong>" + Number(u.money || 0).toLocaleString() + "円</strong> / 転生★" + (u.rebirth || 0) + " / 店舗Lv." + (u.shopLv || 1) + " / <span style='color:#0369a1;font-weight:bold;'>合言葉: [" + (u.pin || "未設定") + "]</span></div></div>" +
      "<div style='display:flex;gap:4px;flex-wrap:wrap;'>" +
      "<button class='w-btn w-blue' style='padding:4px 8px;font-size:0.76rem;' onclick='adminEditUser(\"" + u.uid + "\")'>データ・合言葉編集</button>" +
      "<button class='w-btn w-amber' style='padding:4px 8px;font-size:0.76rem;' onclick='adminToggleBan(\"" + u.uid + "\")'>" + (isBan ? "BAN解除" : "BAN") + "</button>" +
      "<button class='w-btn w-red' style='padding:4px 8px;font-size:0.76rem;' onclick='adminDeleteUser(\"" + u.uid + "\")'>完全削除</button>" +
      "</div></div>" +
      "<div style='display:flex;gap:4px;flex-wrap:wrap;margin-top:6px;padding-top:6px;border-top:1px dashed #fcd34d;'>" +
      "<span style='font-size:0.75rem;font-weight:bold;color:#991b1b;align-self:center;'>リアルタイム妨害:</span>" +
      "<button class='w-btn w-gray' style='padding:3px 8px;font-size:0.74rem;' onclick='adminSendTroll(\"" + u.uid + "\",\"ink\")'>墨汁かけ</button>" +
      "<button class='w-btn w-purple' style='padding:3px 8px;font-size:0.74rem;' onclick='adminSendTroll(\"" + u.uid + "\",\"speed\")'>レーン超加速</button>" +
      "<button class='w-btn w-orange' style='padding:3px 8px;font-size:0.74rem;' onclick='adminSendTroll(\"" + u.uid + "\",\"combo\")'>コンボ破壊</button>" +
      "<button class='w-btn w-green' style='padding:3px 8px;font-size:0.74rem;' onclick='adminSendTroll(\"" + u.uid + "\",\"wasabi\")'>わさび爆弾</button>" +
      "</div></div>";
  }).join("") : "<p style='font-size:0.85rem;color:#666;'>クラウドに登録されたユーザーはまだいません。</p>";

  const lockState = cloudCache.schoolLockMode || "auto";
  openModal("最高権力者コントロールパネル",
    "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;'>" +
    "<button class='w-btn w-gold' onclick='saveData.money+=1000000;SFX.win();persist(true);renderAdmin();'>自分に+100万円</button>" +
    "<button class='w-btn w-purple' onclick='saveData.rebirth++;SFX.win();persist(true);renderAdmin();'>転生+1</button>" +
    "<button class='w-btn w-green' onclick='saveData.shopLv=8;SFX.win();persist(true);renderAdmin();'>店舗Lv.8解放</button>" +
    "<button class='w-btn w-orange' onclick='adminGiftAll()'>全員にお年玉一斉配布</button>" +
    "<button class='w-btn w-red' onclick='adminResetRanking()'>ランキング初期化</button>" +
    "</div>" +
    "<div style='margin-bottom:12px;'><input id='adm-banner-txt' class='name-input' style='width:68%;' value='" + (cloudCache.banner || "") + "'> <button class='w-btn w-blue' onclick='adminUpdateBanner()'>全画面バナー変更</button></div>" +
    "<div class='list-card' style='flex-wrap:wrap;'><div><strong>授業時間ロック設定</strong> (現在: <code>" + lockState + "</code>)</div>" +
    "<div style='display:flex;gap:4px;'>" +
    "<button class='w-btn w-blue' style='padding:5px 10px;font-size:0.8rem;' onclick='adminSetLock(\"auto\")'>自動(1〜6限)</button>" +
    "<button class='w-btn w-red' style='padding:5px 10px;font-size:0.8rem;' onclick='adminSetLock(\"force_on\")'>強制ロック</button>" +
    "<button class='w-btn w-green' style='padding:5px 10px;font-size:0.8rem;' onclick='adminSetLock(\"force_off\")'>常時開放</button></div></div>" +
    "<div class='list-card' style='flex-wrap:wrap;'><div><strong>最高権力者パスワード変更</strong></div>" +
    "<div style='display:flex;gap:4px;'><input id='new-god-pass' type='password' class='name-input' style='width:160px;' placeholder='新しいパスワード'>" +
    "<button class='w-btn w-gold' style='padding:6px 12px;' onclick='adminChangePass()'>変更保存</button></div></div>" +
    "<h3 style='margin:10px 0 6px;'>クラウド個人データ・合言葉管理＆リアルタイム妨害</h3>" + userRows
  );
}
async function setupInitialGodPass() {
  const np = document.getElementById("init-god-pass").value.trim();
  if (np.length < 4) { alert("4文字以上のパスワードにしてください。"); return; }
  const h = await sha256(np);
  cloudCache.adminHash = h;
  localStorage.setItem("sushida3_local_admin_hash", h);
  adminRole = "god";
  localStorage.setItem(OWNER_KEY, "true");
  updateAdminButtonVisibility();
  await pushCloud((db) => { db.adminHash = h; delete db.adminPass; });
  SFX.win(); alert("最高権力者パスワードを登録しました！"); renderAdmin();
}

async function checkAdminPass() {
  const v = document.getElementById("adm-pass-in").value.trim();
  const h = await sha256(v);
  const localHash = localStorage.getItem("sushida3_local_admin_hash");
  if ((cloudCache.adminHash && h === cloudCache.adminHash) || (localHash && h === localHash)) {
    adminRole = "god";
  } else { SFX.miss(); alert("パスワードが違います！"); return; }
  localStorage.setItem(OWNER_KEY, "true");
  updateAdminButtonVisibility();
  SFX.win(); checkSchoolTimeLock(); renderAdmin();
}

async function adminChangePass() {
  const np = document.getElementById("new-god-pass").value.trim();
  if (np.length < 4) { alert("4文字以上のパスワードにしてください。"); return; }
  const h = await sha256(np);
  cloudCache.adminHash = h;
  localStorage.setItem("sushida3_local_admin_hash", h);
  await pushCloud((db) => { db.adminHash = h; delete db.adminPass; });
  SFX.win(); alert("新しいパスワードを暗号化して保存しました！");
}

async function adminEditUser(uid) {
  const u = (cloudCache.users || {})[uid];
  if (!u) return;
  const newMoney = prompt(u.name + " の新しい所持金（円）:", u.money);
  if (newMoney === null || isNaN(Number(newMoney))) return;
  const newRebirth = prompt(u.name + " の転生回数（★0〜10）:", u.rebirth || 0);
  if (newRebirth === null || isNaN(Number(newRebirth))) return;
  const newShop = prompt(u.name + " の店舗Lv（1〜8）:", u.shopLv || 1);
  if (newShop === null || isNaN(Number(newShop))) return;
  const newPin = prompt(u.name + " の合言葉（PIN）:", u.pin || "");
  if (newPin === null) return;
  await pushCloud((db) => {
    if (db.users[uid]) {
      db.users[uid].money = Number(newMoney);
      db.users[uid].rebirth = Math.min(10, Math.max(0, Number(newRebirth)));
      db.users[uid].shopLv = Math.min(8, Math.max(1, Number(newShop)));
      if (newPin.trim()) db.users[uid].pin = newPin.trim();
      db.users[uid].adminEditedAt = Date.now();
    }
  });
  SFX.win(); alert(u.name + " のデータと合言葉を更新しました！"); renderAdmin();
}
async function adminSendTroll(uid, type) {
  await pushCloud((db) => {
    db.trolls = db.trolls || {};
    db.trolls[uid] = { id: "T_" + Date.now(), type: type, time: Date.now() };
  });
  SFX.win(); notifyLane("妨害コマンド [" + type + "] を送信しました！");
}

async function adminSetLock(mode) {
  await pushCloud((db) => { db.schoolLockMode = mode; });
  SFX.win(); alert("ロック設定を [" + mode + "] に変更しました！"); renderAdmin();
}

async function adminUpdateBanner() {
  const txt = document.getElementById("adm-banner-txt").value;
  await pushCloud((db) => { db.banner = txt; });
  document.getElementById("top-banner").textContent = txt; alert("バナーを更新しました！");
}

async function adminGiftAll() {
  const val = prompt("全プレイヤーに配布するお年玉金額（円）を入力してください:", "50000");
  if (val === null || isNaN(Number(val))) return;
  const add = Number(val);
  await pushCloud((db) => { Object.values(db.users || {}).forEach(u => { u.money = Number(u.money || 0) + add; u.adminEditedAt = Date.now(); }); });
  saveData.money += add; persist(false); SFX.win(); alert("全員に +" + add.toLocaleString() + "円 を配布しました！"); renderAdmin();
}

async function adminDeleteUser(uid) {
  if (!confirm("ユーザー [" + uid + "] の個人データとランキングをクラウドから完全削除しますか？")) return;
  await pushCloud((db) => { delete db.users[uid]; db.ranking = (db.ranking || new Array()).filter(r => r.uid !== uid); });
  SFX.miss(); renderAdmin();
}

async function adminToggleBan(uid) {
  await pushCloud((db) => {
    db.banned = db.banned || new Array();
    if (db.banned.includes(uid)) db.banned = db.banned.filter(x => x !== uid);
    else db.banned.push(uid);
  });
  renderAdmin();
}

async function adminResetRanking() {
  if (!confirm("全国ランキングをリセットしますか？")) return;
  await pushCloud((db) => { db.ranking = new Array(); });
  alert("全国ランキングを初期化しました！");
}

const OWNER_KEY = "sushida3_is_owner_device";
function updateAdminButtonVisibility() {
  const isUrlOwner = new URLSearchParams(window.location.search).get("owner") === "1" || new URLSearchParams(window.location.search).get("setup") === "owner";
  if (isUrlOwner) localStorage.setItem(OWNER_KEY, "true");
  const isOwnerDevice = localStorage.getItem(OWNER_KEY) === "true";
  const box = document.getElementById("admin-corner");
  if (box) box.style.display = (adminRole !== "none" || isOwnerDevice || isUrlOwner) ? "flex" : "none";
}

let ownerTapCount = 0, ownerTapTimer = null;
function secretOwnerTap() {
  ownerTapCount++;
  clearTimeout(ownerTapTimer);
  ownerTapTimer = setTimeout(() => { ownerTapCount = 0; }, 2000);
  if (ownerTapCount >= 5) {
    ownerTapCount = 0;
    localStorage.setItem(OWNER_KEY, "true");
    updateAdminButtonVisibility();
    openFeature("admin");
  }
}

persist(true);
pullCloud();
updateAdminButtonVisibility();
setInterval(() => { pullCloud(); checkSchoolTimeLock(); }, 6000);
