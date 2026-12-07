let casinoState = { lastRouletteId: "", lastThemeId: "" };

function initCasinoUI() {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-sudden")) {
    const b = document.createElement("button");
    b.id = "btn-sudden";
    b.className = "corner-btn cb-gold";
    b.style.background = "linear-gradient(135deg,#b91c1c,#f59e0b)";
    b.style.color = "#fff";
    b.textContent = "💀 サドンデス王座戦";
    b.onclick = openSuddenDeathMode;
    leftCorner.appendChild(b);
  }
  const modalBody = document.getElementById("modal-body");
  const modalTitle = document.getElementById("modal-title");
  if (modalBody && modalTitle && modalTitle.textContent.includes("管理者ダッシュボード") && !document.getElementById("adm-casino-roulette")) {
    const grid = modalBody.querySelector("div");
    if (grid) {
      const b1 = document.createElement("button");
      b1.id = "adm-casino-roulette";
      b1.className = "w-btn w-gold";
      b1.style.cssText = "padding:12px 10px;font-size:0.9rem;";
      b1.textContent = "🎡 全員大回転ルーレット";
      b1.onclick = triggerServerRoulette;
      grid.appendChild(b1);

      const b2 = document.createElement("button");
      b2.id = "adm-casino-theme";
      b2.className = "w-btn w-purple";
      b2.style.cssText = "padding:12px 10px;font-size:0.9rem;";
      b2.textContent = "🎨 全画面テーマジャック";
      b2.onclick = openThemeJackMenu;
      grid.appendChild(b2);
    }
  }
}

function openSuddenDeathMode() {
  let streak = 0, word = SUSHI_DEX[0], eng = null, time = 10.0;
  function nextW() {
    const pool = getCoursePool(streak >= 10 ? "god" : (streak >= 5 ? "hard" : "normal"));
    word = pool[Math.floor(Math.random() * pool.length)];
    eng = createTypingEngine(word.kana);
    time = Math.max(3.5, 10.0 - streak * 0.35);
  }
  nextW();

  function draw() {
    const d = eng.getDisplay();
    openModal("💀 1ミス即敗退・サドンデス王座決定戦（連続撃破: " + streak + "皿）",
      "<div style='background:#450a0a;color:#fef08a;border:3px solid #ef4444;border-radius:12px;padding:14px;text-align:center;'>" +
      "<div style='font-size:1.1rem;font-weight:bold;color:#fca5a5;'>⚠️ 1回でもタイプミス、または時間切れで即終了！</div>" +
      "<div style='font-size:1.6rem;font-weight:900;margin:6px 0;'>制限時間: " + time.toFixed(1) + " 秒</div>" +
      "<div class='jp-target' style='margin-top:8px;'>" + word.name + "</div>" +
      "<div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>"
    );
  }
  draw();

  battleHook = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") { SFX.eat(); streak++; nextW(); }
      draw();
    } else {
      endSudden("タイプミスで敗退！");
    }
  };

  function endSudden(reason) {
    clearInterval(activeInterval); activeInterval = null; battleHook = null;
    SFX.miss();
    const reward = streak * streak * 2500;
    saveData.money += reward;
    if (streak >= 15 && !saveData.titles.includes("無敗のサドンデス神")) saveData.titles.push("無敗のサドンデス神");
    persist(true);
    alert("💀 " + reason + "\n連続撃破記録: " + streak + "皿！\n獲得賞金: +" + reward.toLocaleString() + "円！");
    closeModal();
  }

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) endSudden("時間切れで敗退！");
    else draw();
  }, 100);
}
async function triggerServerRoulette() {
  const prizes = new Array(
    { id: "m100", label: "🎉 大当たり！全員に +1,000,000円 支給！", mul: 1, add: 1000000 },
    { id: "x2", label: "💎 奇跡のジャックポット！全員の所持金 2倍！", mul: 2, add: 0 },
    { id: "m20", label: "🍣 大トロボーナス！全員に +200,000円 支給！", mul: 1, add: 200000 },
    { id: "tax", label: "😱 ハズレ目『貧乏神』！所持金 10% 没収…", mul: 0.9, add: 0 }
  );
  const pick = prizes[Math.floor(Math.random() * prizes.length)];
  await pushCloud((db) => {
    db.serverRoulette = { id: "RL_" + Date.now(), label: pick.label, mul: pick.mul, add: pick.add, time: Date.now() };
  });
  SFX.win(); closeModal();
}

function openThemeJackMenu() {
  openModal("🎨 全画面テーマジャック（全員の画面雰囲気を強制変更！）",
    "<p style='margin-bottom:10px;font-size:0.88rem;'>今遊んでいる全員の画面の色調・雰囲気を15秒間強制チェンジします！</p>" +
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px;'>" +
    "<button class='w-btn w-gold' onclick='sendThemeJack(\"gold\")'>👑 黄金の宇宙宮殿（輝度＆黄金色）</button>" +
    "<button class='w-btn w-purple' onclick='sendThemeJack(\"cyber\")'>🤖 サイバーネオン（色相回転）</button>" +
    "<button class='w-btn w-gray' onclick='sendThemeJack(\"horror\")'>👻 深夜の肝試し寿司屋（白黒ホラー）</button>" +
    "<button class='w-btn w-red' onclick='sendThemeJack(\"thermal\")'>🔥 灼熱サーモグラフィ（色反転）</button></div>"
  );
}

async function sendThemeJack(mode) {
  await pushCloud((db) => {
    db.themeJack = { id: "TJ_" + Date.now(), mode: mode, time: Date.now() };
  });
  SFX.win(); closeModal();
}

setInterval(() => {
  initCasinoUI();
  const now = Date.now();

  const rl = cloudCache.serverRoulette;
  if (rl && rl.id && rl.id !== casinoState.lastRouletteId && (now - rl.time < 12000)) {
    casinoState.lastRouletteId = rl.id;
    SFX.win();
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.88);color:#fef08a;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:10012;text-align:center;padding:20px;";
    ov.innerHTML = "<div style='font-size:3.5rem;'>🎡</div><h2 style='font-size:1.8rem;margin:10px 0;'>全サーバー大回転ルーレット回転中…！</h2><p id='rl-spin-txt' style='font-size:1.3rem;color:#38bdf8;'>ﾄﾞｺﾄﾞｺﾄﾞｺﾄﾞｺ…</p>";
    document.body.appendChild(ov);
    setTimeout(() => {
      const txt = document.getElementById("rl-spin-txt");
      if (txt) txt.innerHTML = "<strong style='font-size:1.6rem;color:#4ade80;'>" + rl.label + "</strong>";
      saveData.money = Math.floor(saveData.money * Number(rl.mul || 1)) + Number(rl.add || 0);
      persist(true);
      if (typeof spawnParticles === "function") spawnParticles(new Array("#facc15", "#ef4444", "#38bdf8"), 50);
    }, 2200);
    setTimeout(() => ov.remove(), 5200);
  }

  const tj = cloudCache.themeJack;
  if (tj && tj.id && tj.id !== casinoState.lastThemeId && (now - tj.time < 12000)) {
    casinoState.lastThemeId = tj.id;
    SFX.win();
    const board = document.querySelector(".wood-board") || document.body;
    const filters = {
      gold: "sepia(0.8) saturate(2.5) brightness(1.15)",
      cyber: "hue-rotate(150deg) saturate(2.2)",
      horror: "grayscale(1) contrast(1.6) brightness(0.75)",
      thermal: "invert(1) hue-rotate(180deg)"
    };
    board.style.filter = filters[tj.mode] || "";
    if (typeof notifyLane === "function") notifyLane("🎨 最高権力者が画面テーマを変更しました！");
    setTimeout(() => { board.style.filter = ""; }, 15000);
  }
}, 1000);
