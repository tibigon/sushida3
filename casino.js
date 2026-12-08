let casinoState = { lastRouletteId: "", lastThemeId: "" };

async function triggerServerRoulette() {
  const prizes = [
    { id: "m100", label: "🎉 大当たり！全員に +1,000,000円 支給！", mul: 1, add: 1000000 },
    { id: "x2", label: "💎 奇跡のジャックポット！全員の所持金 2倍！", mul: 2, add: 0 },
    { id: "m20", label: "🍣 大トロボーナス！全員に +200,000円 支給！", mul: 1, add: 200000 },
    { id: "tax", label: "😱 ハズレ目『貧乏神』！所持金 10% 没収…", mul: 0.9, add: 0 }
  ];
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
    "<button class='w-btn w-gold' onclick='sendThemeJack(\"gold\")'>👑 黄金の宇宙宮殿</button>" +
    "<button class='w-btn w-purple' onclick='sendThemeJack(\"cyber\")'>🤖 サイバーネオン</button>" +
    "<button class='w-btn w-gray' onclick='sendThemeJack(\"horror\")'>👻 深夜の肝試し寿司屋</button>" +
    "<button class='w-btn w-red' onclick='sendThemeJack(\"thermal\")'>🔥 灼熱サーモグラフィ</button></div>"
  );
}

async function sendThemeJack(mode) {
  await pushCloud((db) => {
    db.themeJack = { id: "TJ_" + Date.now(), mode: mode, time: Date.now() };
  });
  SFX.win(); closeModal();
}

setInterval(() => {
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
      if (typeof spawnParticles === "function") spawnParticles(["#facc15", "#ef4444", "#38bdf8"], 50);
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
