let liveSyncState = { lastChatId: "", lastDropId: "", lastFreezeId: "", freezeUntil: 0, lastBrId: "", lastAucId: "", lastVoiceSpeakId: "" };

function speakJapanese(text) {
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ja-JP";
    u.rate = 1.05;
    u.pitch = 1.1;
    window.speechSynthesis.speak(u);
  } catch (e) {}
}

function initLiveFeatures() {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-danmaku")) {
    const b1 = document.createElement("button");
    b1.id = "btn-danmaku"; b1.className = "corner-btn cb-cyan";
    b1.style.background = "linear-gradient(135deg,#ec4899,#be185d)";
    b1.textContent = "💬 弾幕チャット"; b1.onclick = openDanmakuChat;
    leftCorner.appendChild(b1);

    const b2 = document.createElement("button");
    b2.id = "btn-bounty"; b2.className = "corner-btn cb-cyan";
    b2.style.background = "linear-gradient(135deg,#7c3aed,#4c1d95)";
    b2.textContent = "🎯 お邪魔ショップ"; b2.onclick = openBountyShop;
    leftCorner.appendChild(b2);

    const b3 = document.createElement("button");
    b3.id = "btn-auction"; b3.className = "corner-btn cb-gold";
    b3.textContent = "🔨 ライブ競り"; b3.onclick = openLiveAuction;
    leftCorner.appendChild(b3);
  }
}

function openDanmakuChat() {
  const stamps = new Array("🍣ナイス！", "🔥神速すぎｗ", "😱墨汁きたｗ", "💰大富豪だ！", "👑最高権力者様〜！");
  const sBtns = stamps.map(s => "<button class='w-btn w-blue' style='padding:5px 9px;font-size:0.8rem;' onclick='sendDanmakuMsg(\"" + s + "\")'>" + s + "</button>").join("");
  openModal("💬 全員リアルタイム弾幕チャット",
    "<p style='margin-bottom:8px;font-size:0.85rem;'>送ったコメントが今接続している全員の画面を右から左へリアルタイムで流れます！</p>" +
    "<div style='display:flex;gap:6px;margin-bottom:10px;'>" +
    "<input id='danmaku-in' class='name-input' style='flex:1;' maxlength='30' placeholder='コメントを入力...'>" +
    "<button class='w-btn w-red' onclick='sendDanmakuFromInput()'>送信</button></div>" +
    "<div style='display:flex;gap:5px;flex-wrap:wrap;'>" + sBtns + "</div>"
  );
}
function sendDanmakuFromInput() {
  const el = document.getElementById("danmaku-in");
  if (!el || !el.value.trim()) return;
  sendDanmakuMsg(el.value.trim()); el.value = "";
}
async function sendDanmakuMsg(text) {
  spawnDanmakuText(saveData.name + ": " + text);
  await pushCloud((db) => {
    db.liveChat = { id: "C_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5), text: saveData.name + ": " + text, time: Date.now() };
  });
}
function spawnDanmakuText(msg) {
  const el = document.createElement("div"); el.textContent = msg;
  const topPct = 12 + Math.floor(Math.random() * 68);
  el.style.cssText = "position:fixed;top:" + topPct + "%;left:100vw;white-space:nowrap;font-size:1.45rem;font-weight:900;color:#fff;text-shadow:2px 2px 0 #000,-2px -2px 0 #000,0 0 10px #f59e0b;z-index:9999;pointer-events:none;transition:transform 6.5s linear;";
  document.body.appendChild(el);
  requestAnimationFrame(() => { el.style.transform = "translateX(-140vw)"; });
  setTimeout(() => el.remove(), 6600);
}

async function openBountyShop() {
  await pullCloud();
  const users = Object.values(cloudCache.users || {}).filter(u => u.uid !== saveData.uid);
  const opts = users.length ? users.map(u => "<option value='" + u.uid + "'>" + u.name + " (所持:" + Number(u.money || 0).toLocaleString() + "円)</option>").join("") : "<option value=''>他のプレイヤーがいません</option>";
  openModal("🎯 ライバルお邪魔ショップ（お金で妨害を送り込む！）",
    "<p style='margin-bottom:10px;font-size:0.85rem;'>稼いだお金を使って、ライバルのプレイ画面にリアルタイムで妨害を送り込めます！</p>" +
    "<div style='margin-bottom:12px;'>ターゲット: <select id='bounty-target' class='name-input' style='width:240px;'>" + opts + "</select></div>" +
    "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;'>" +
    "<button class='w-btn w-gray' onclick='buyTrollAttack(\"ink\",15000)'>墨汁かけ (15,000円)</button>" +
    "<button class='w-btn w-purple' onclick='buyTrollAttack(\"speed\",25000)'>レーン超加速 (25,000円)</button>" +
    "<button class='w-btn w-blue' onclick='buyTrollAttack(\"mirror\",35000)'>左右ミラー反転 (35,000円)</button>" +
    "<button class='w-btn w-red' onclick='buyTrollAttack(\"upside\",50000)'>画面上下さかさま (50,000円)</button></div>"
  );
}
async function buyTrollAttack(type, cost) {
  const uid = document.getElementById("bounty-target").value;
  if (!uid) { alert("ターゲットがいません！"); return; }
  if (saveData.money < cost) { SFX.miss(); alert("所持金が足りません！"); return; }
  saveData.money -= cost; persist(true);
  await pushCloud((db) => { db.trolls = db.trolls || {}; db.trolls[uid] = { id: "T_" + Date.now(), type: type, time: Date.now() }; });
  SFX.win(); alert("ライバルに妨害 [" + type + "] を送り込みました！");
}
async function openLiveAuction() {
  openModal("🔨 江戸前・黄金マグロ初競りライブオークション", "<p>オークション会場に接続中...</p>");
  async function drawAuc() {
    await pullCloud();
    const auc = cloudCache.liveAuction;
    const now = Date.now();
    if (!auc || now > auc.endTime) {
      const b = document.getElementById("modal-body");
      if (b) b.innerHTML = "<p style='margin-bottom:10px;'>現在開催中のオークションはありません。</p>" +
        "<button class='w-btn w-gold' onclick='startNewAuction()'>🔨 10,000円から初競りを開催する！</button>" +
        (auc && auc.topBidder ? "<div style='margin-top:12px;background:#fef3c7;padding:10px;border-radius:8px;'>前回落札者: <strong>" + auc.topBidder + "</strong> (" + Number(auc.price).toLocaleString() + "円)</div>" : "");
      return;
    }
    const rem = Math.max(0, (auc.endTime - now) / 1000).toFixed(1);
    const nextBid = Number(auc.price) + 10000;
    const b = document.getElementById("modal-body");
    if (b) b.innerHTML =
      "<div style='background:#1e1b18;color:#fff;border:3px solid #facc15;border-radius:12px;padding:14px;text-align:center;'>" +
      "<div style='font-size:1.1rem;color:#fef08a;font-weight:bold;'>🏆 出品物：『伝説の黄金大トロ（全お皿単価+50%パス）』</div>" +
      "<div style='font-size:2rem;font-weight:900;color:#4ade80;margin:8px 0;'>現在価格: " + Number(auc.price).toLocaleString() + " 円</div>" +
      "<div style='margin-bottom:8px;'>最高入札者: <strong>" + (auc.topBidder || "なし") + "</strong> | 残り <strong>" + rem + "秒</strong></div>" +
      "<button class='w-btn w-red' style='font-size:1.05rem;padding:10px 24px;' " + (saveData.money < nextBid ? "disabled" : "") + " onclick='bidLiveAuction(" + nextBid + ")'>🔨 " + nextBid.toLocaleString() + " 円で入札する！</button></div>";
  }
  drawAuc();
  activeInterval = setInterval(drawAuc, 1000);
}
async function startNewAuction() {
  await pushCloud((db) => {
    db.liveAuction = { id: "A_" + Date.now(), price: 10000, topBidder: "", topUid: "", endTime: Date.now() + 25000, paid: false };
  });
  SFX.win(); openLiveAuction();
}
async function bidLiveAuction(amt) {
  if (saveData.money < amt) return;
  await pushCloud((db) => {
    if (db.liveAuction && Date.now() < db.liveAuction.endTime && amt > db.liveAuction.price) {
      db.liveAuction.price = amt;
      db.liveAuction.topBidder = saveData.name;
      db.liveAuction.topUid = saveData.uid;
      db.liveAuction.endTime = Math.max(db.liveAuction.endTime, Date.now() + 7000);
    }
  });
  SFX.eat(); openLiveAuction();
}

function startBattleRoyaleClient(br) {
  let myScore = 0, word = SUSHI_DEX[0], eng = null;
  function nextW() { const pool = getCoursePool("normal"); word = pool[Math.floor(Math.random() * pool.length)]; eng = createTypingEngine(word.kana); }
  nextW();
  battleHook = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") { SFX.eat(); myScore += word.p; nextW(); }
      drawBr();
    } else SFX.miss();
  };
  async function drawBr() {
    const rem = Math.max(0, (br.endTime - Date.now()) / 1000).toFixed(1);
    const d = eng.getDisplay();
    const players = Object.values((cloudCache.battleRoyale || {}).scores || {}).sort((a, b) => b.score - a.score);
    const rankHtml = players.map((p, i) => "<span style='margin-right:10px;'>#" + (i + 1) + " " + p.name + ":" + p.score + "円</span>").join("");
    openModal("⚔️ 全員同時参加・リアルタイム寿司バトロワ！",
      "<div style='background:#7f1d1d;color:#fff;padding:8px;border-radius:8px;margin-bottom:8px;font-size:0.85rem;'>" + (rankHtml || "集計中...") + "</div>" +
      "<div style='font-weight:bold;margin-bottom:6px;'>残り " + rem + "秒 | あなたのスコア: " + myScore + "円</div>" +
      "<div style='background:#1e1b18;border:3px solid #facc15;border-radius:12px;padding:12px;text-align:center;color:#fff;'>" +
      "<div class='jp-target'>" + word.name + "</div><div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>"
    );
  }
  drawBr();
  let syncTick = 0;
  activeInterval = setInterval(async () => {
    syncTick++;
    if (syncTick % 12 === 0) {
      await pushCloud((db) => {
        if (db.battleRoyale && db.battleRoyale.id === br.id) {
          db.battleRoyale.scores = db.battleRoyale.scores || {};
          db.battleRoyale.scores[saveData.uid] = { name: saveData.name, score: myScore };
        }
      });
    }
    if (Date.now() >= br.endTime) {
      clearInterval(activeInterval); activeInterval = null; battleHook = null;
      saveData.money += myScore * 5; SFX.win(); persist(true);
      alert("⚔️ リアルタイムバトロワ終了！獲得賞金: +" + (myScore * 5).toLocaleString() + "円！");
      closeModal();
    } else drawBr();
  }, 100);
}

window.addEventListener("keydown", (e) => {
  if (Date.now() < liveSyncState.freezeUntil && e.key.length === 1) {
    liveSyncState.freezeUntil = 0; SFX.miss();
    const pen = Math.min(saveData.money, 50000);
    saveData.money -= pen; persist(true);
    alert("🚨 動いたな！！『だるまさんがころんだ』ペナルティで " + pen.toLocaleString() + "円 没収！");
  }
}, true);

setInterval(() => {
  initLiveFeatures();
  const gv = cloudCache.godVoice;
  if (gv && gv.id && gv.id !== liveSyncState.lastVoiceSpeakId && (Date.now() - gv.time < 12000)) {
    liveSyncState.lastVoiceSpeakId = gv.id;
    speakJapanese("最高権力者からのお知らせです。" + gv.text);
  }
  const chat = cloudCache.liveChat;
  if (chat && chat.id && chat.id !== liveSyncState.lastChatId && (Date.now() - chat.time < 8000)) {
    liveSyncState.lastChatId = chat.id; spawnDanmakuText(chat.text);
  }
  const drop = cloudCache.treasureDrop;
  if (drop && drop.id && drop.id !== liveSyncState.lastDropId && !drop.claimedBy && (Date.now() - drop.time < 10000)) {
    liveSyncState.lastDropId = drop.id; SFX.win();
    const box = document.createElement("div");
    box.innerHTML = "🎁 黄金大トロ宝箱！<br><span style='font-size:0.85rem;'>早い者勝ち 100万円！クリック！</span>";
    box.style.cssText = "position:fixed;top:22%;left:" + (20 + Math.random() * 55) + "%;background:linear-gradient(135deg,#fef08a,#d97706);color:#1c1917;border:4px solid #fff;border-radius:16px;padding:14px 20px;font-weight:900;font-size:1.15rem;z-index:10001;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,0.6);text-align:center;";
    box.onclick = async () => {
      box.remove(); let won = false;
      await pushCloud((db) => { if (db.treasureDrop && db.treasureDrop.id === drop.id && !db.treasureDrop.claimedBy) { db.treasureDrop.claimedBy = saveData.name; won = true; } });
      if (won) { saveData.money += 1000000; SFX.win(); persist(true); alert("🎉 一番乗りで黄金宝箱（100万円）を獲得！"); }
      else { SFX.miss(); alert("他のプレイヤーに先に取られました！"); }
    };
    document.body.appendChild(box);
    setTimeout(() => { if (box.parentNode) box.remove(); }, 10000);
  }
  const frz = cloudCache.darumaFreeze;
  if (frz && frz.id && frz.id !== liveSyncState.lastFreezeId && (Date.now() - frz.time < 6000)) {
    liveSyncState.lastFreezeId = frz.id; liveSyncState.freezeUntil = Date.now() + 4000; SFX.miss();
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:rgba(185,28,28,0.82);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:2rem;font-weight:900;z-index:10003;pointer-events:none;text-align:center;";
    ov.innerHTML = "🛑 だるまさんがころんだ！！<br><span style='font-size:1.2rem;color:#fef08a;'>4秒間キーボードに触るな！動いたら罰金5万円！</span>";
    document.body.appendChild(ov); setTimeout(() => ov.remove(), 4000);
  }
  const br = cloudCache.battleRoyale;
  if (br && br.id && br.id !== liveSyncState.lastBrId && Date.now() < br.endTime) {
    liveSyncState.lastBrId = br.id;
    speakJapanese("緊急開催！全員参加のリアルタイム寿司バトルロワイヤル開始！");
    startBattleRoyaleClient(br);
  }
  const auc = cloudCache.liveAuction;
  if (auc && auc.topUid === saveData.uid && Date.now() > auc.endTime && !auc.paid) {
    auc.paid = true;
    saveData.money = Math.max(0, saveData.money - Number(auc.price));
    saveData.titles.push("黄金大トロ落札王");
    persist(true); SFX.win();
    alert("🎉 黄金マグロ初競りを " + Number(auc.price).toLocaleString() + "円で落札しました！称号『黄金大トロ落札王』獲得！");
  }
}, 1500);
