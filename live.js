let liveSyncState = { lastChatId: "", lastDropId: "", lastFreezeId: "", freezeUntil: 0, lastStatHash: "" };

function initLiveFeatures() {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-danmaku")) {
    const btn = document.createElement("button");
    btn.id = "btn-danmaku";
    btn.className = "corner-btn cb-cyan";
    btn.style.background = "linear-gradient(135deg,#ec4899,#be185d)";
    btn.textContent = "💬 弾幕チャット";
    btn.onclick = openDanmakuChat;
    leftCorner.appendChild(btn);
  }
  const adminBox = document.getElementById("admin-corner");
  if (adminBox && !document.getElementById("btn-live-events")) {
    const evBtn = document.createElement("button");
    evBtn.id = "btn-live-events";
    evBtn.className = "corner-btn cb-gold";
    evBtn.textContent = "⚡ リアルタイム神イベント";
    evBtn.onclick = openGodLiveEventPad;
    adminBox.appendChild(evBtn);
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
  sendDanmakuMsg(el.value.trim());
  el.value = "";
}

async function sendDanmakuMsg(text) {
  spawnDanmakuText(saveData.name + ": " + text);
  await pushCloud((db) => {
    db.liveChat = { id: "C_" + Date.now() + "_" + Math.random().toString(36).slice(2, 5), text: saveData.name + ": " + text, time: Date.now() };
  });
}

function spawnDanmakuText(msg) {
  const el = document.createElement("div");
  el.textContent = msg;
  const topPct = 12 + Math.floor(Math.random() * 68);
  el.style.cssText = "position:fixed;top:" + topPct + "%;left:100vw;white-space:nowrap;font-size:1.45rem;font-weight:900;color:#fff;text-shadow:2px 2px 0 #000,-2px -2px 0 #000,0 0 10px #f59e0b;z-index:9999;pointer-events:none;transition:transform 6.5s linear;";
  document.body.appendChild(el);
  requestAnimationFrame(() => { el.style.transform = "translateX(-140vw)"; });
  setTimeout(() => el.remove(), 6600);
}

function openGodLiveEventPad() {
  openModal("⚡ リアルタイム神イベント（即時発動）",
    "<p style='margin-bottom:10px;'>今遊んでいる全員の画面にリアルタイムで割り込みイベントを発生させます！</p>" +
    "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;'>" +
    "<button class='w-btn w-gold' style='padding:12px;' onclick='triggerTreasureDrop()'>🎁 黄金宝箱・早い者勝ち争奪戦 (100万円)</button>" +
    "<button class='w-btn w-red' style='padding:12px;' onclick='triggerDarumaFreeze()'>🛑 だるまさんがころんだ (全員4秒停止)</button></div>"
  );
}

async function triggerTreasureDrop() {
  await pushCloud((db) => {
    db.treasureDrop = { id: "D_" + Date.now(), claimedBy: "", reward: 1000000, time: Date.now() };
  });
  SFX.win(); closeModal();
}

async function triggerDarumaFreeze() {
  await pushCloud((db) => {
    db.darumaFreeze = { id: "F_" + Date.now(), time: Date.now() };
  });
  SFX.win(); closeModal();
}

function showTreasureBox(drop) {
  const box = document.createElement("div");
  box.id = "live-treasure-box";
  box.innerHTML = "🎁 黄金大トロ宝箱！<br><span style='font-size:0.85rem;'>早い者勝ち 100万円！クリック！</span>";
  box.style.cssText = "position:fixed;top:22%;left:" + (20 + Math.random() * 55) + "%;background:linear-gradient(135deg,#fef08a,#d97706);color:#1c1917;border:4px solid #fff;border-radius:16px;padding:14px 20px;font-weight:900;font-size:1.15rem;z-index:10001;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,0.6);text-align:center;";
  box.onclick = async () => {
    box.remove();
    let won = false;
    await pushCloud((db) => {
      if (db.treasureDrop && db.treasureDrop.id === drop.id && !db.treasureDrop.claimedBy) {
        db.treasureDrop.claimedBy = saveData.name;
        won = true;
      }
    });
    if (won) {
      saveData.money += 1000000; SFX.win(); persist(true);
      spawnParticles(new Array("#facc15", "#ef4444", "#38bdf8"), 50);
      alert("🎉 おめでとう！一番乗りで黄金宝箱（100万円）を獲得しました！");
    } else {
      SFX.miss(); alert("惜しい！他のプレイヤーに先に取られてしまいました！");
    }
  };
  document.body.appendChild(box);
  setTimeout(() => { if (box.parentNode) box.remove(); }, 10000);
}

window.addEventListener("keydown", (e) => {
  if (Date.now() < liveSyncState.freezeUntil && e.key.length === 1) {
    liveSyncState.freezeUntil = 0;
    SFX.miss();
    const pen = Math.min(saveData.money, 50000);
    saveData.money -= pen; persist(true);
    alert("🚨 動いたな！！『だるまさんがころんだ』ペナルティで " + pen.toLocaleString() + "円 没収！");
  }
}, true);

setInterval(async () => {
  initLiveFeatures();
  await pullCloud();
  const meCloud = (cloudCache.users || {})[saveData.uid];
  if (meCloud && meCloud.adminEditedAt) {
    const sig = meCloud.adminEditedAt + "_" + meCloud.money + "_" + meCloud.rebirth + "_" + meCloud.shopLv;
    if (sig !== liveSyncState.lastStatHash) {
      liveSyncState.lastStatHash = sig;
      saveData = Object.assign({}, saveData, meCloud);
      localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
      updateAllUI(); SFX.win();
      const notice = document.createElement("div");
      notice.style.cssText = "position:fixed;top:14%;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,#4f46e5,#9333ea);color:#fff;border:3px solid #facc15;padding:14px 24px;border-radius:14px;font-weight:900;font-size:1.1rem;z-index:10002;box-shadow:0 10px 25px rgba(0,0,0,0.6);text-align:center;";
      notice.innerHTML = "⚡ 最高権力者の神の介入！<br>所持金: " + Number(saveData.money).toLocaleString() + "円 / 転生★" + saveData.rebirth + " / 店舗Lv." + saveData.shopLv;
      document.body.appendChild(notice);
      setTimeout(() => notice.remove(), 4500);
    }
  }
  const chat = cloudCache.liveChat;
  if (chat && chat.id && chat.id !== liveSyncState.lastChatId && (Date.now() - chat.time < 8000)) {
    liveSyncState.lastChatId = chat.id;
    spawnDanmakuText(chat.text);
  }
  const drop = cloudCache.treasureDrop;
  if (drop && drop.id && drop.id !== liveSyncState.lastDropId && !drop.claimedBy && (Date.now() - drop.time < 10000)) {
    liveSyncState.lastDropId = drop.id;
    SFX.win(); showTreasureBox(drop);
  }
  const frz = cloudCache.darumaFreeze;
  if (frz && frz.id && frz.id !== liveSyncState.lastFreezeId && (Date.now() - frz.time < 6000)) {
    liveSyncState.lastFreezeId = frz.id;
    liveSyncState.freezeUntil = Date.now() + 4000;
    SFX.miss();
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:rgba(185,28,28,0.82);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:2rem;font-weight:900;z-index:10003;pointer-events:none;text-align:center;";
    ov.innerHTML = "🛑 だるまさんがころんだ！！<br><span style='font-size:1.2rem;color:#fef08a;'>4秒間キーボードに触るな！動いたら罰金5万円！</span>";
    document.body.appendChild(ov);
    setTimeout(() => ov.remove(), 4000);
  }
}, 1800);
