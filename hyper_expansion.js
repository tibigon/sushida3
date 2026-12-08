// 1. メニューから「ボス戦」を削除＆単価道場から「制限時間延長」を削除
setInterval(() => {
  document.querySelectorAll("button").forEach(btn => {
    const txt = btn.textContent || "";
    if (txt.includes("四天王ボス") || txt.includes("ボス4体")) {
      btn.style.display = "none";
    }
  });
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-arcade-hub")) {
    const b = document.createElement("button");
    b.id = "btn-arcade-hub";
    b.className = "corner-btn cb-gold";
    b.style.background = "linear-gradient(135deg,#ec4899,#8b5cf6)";
    b.style.color = "#fff";
    b.textContent = "🎮 アクション遊技場(4種)";
    b.onclick = openArcadeGamesHub;
    leftCorner.appendChild(b);
  }
}, 800);

window.openPriceUpModal = function() {
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  const gLv = saveData.skills.goldUp || 0;
  const aLv = saveData.skills.atkUp || 0;
  const gCost = 5000 + gLv * 1500;
  const aCost = 5000 + aLv * 1500;

  openModal("📈 単価＆攻撃力UP道場（最大 Lv.1,000）",
    "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div><strong>💰 お皿獲得単価UP（Lv." + gLv + " / 1,000）</strong>" +
    "<div style='font-size:0.8rem;color:#b45309;'>現在効果: 全お皿単価 <strong>+" + (gLv * 10) + "% UP！</strong></div></div>" +
    "<div style='display:flex;gap:4px;'>" +
    "<button class='w-btn w-gold' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"goldUp\",1,5000,1500)'>+1Lv (" + gCost.toLocaleString() + "円)</button>" +
    "<button class='w-btn w-orange' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"goldUp\",10,5000,1500)'>+10Lv</button>" +
    "<button class='w-btn w-red' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"goldUp\",100,5000,1500)'>+100Lv</button></div></div>" +

    "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div><strong>⚔️ 包丁攻撃力UP（Lv." + aLv + " / 1,000）</strong>" +
    "<div style='font-size:0.8rem;color:#b91c1c;'>現在効果: アビス＆ダンジョン攻撃力 <strong>+" + (aLv * 20) + "% UP！</strong></div></div>" +
    "<div style='display:flex;gap:4px;'>" +
    "<button class='w-btn w-red' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"atkUp\",1,5000,1500)'>+1Lv (" + aCost.toLocaleString() + "円)</button>" +
    "<button class='w-btn w-amber' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"atkUp\",10,5000,1500)'>+10Lv</button>" +
    "<button class='w-btn w-purple' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"atkUp\",100,5000,1500)'>+100Lv</button></div></div>"
  );
};

// 2. ダンジョン＆裏・深淵アビス「撃破後すぐ次の階層へボタン」実装
window.startDungeonBattle = function(isAbyss) {
  if (typeof syncFightersData === "function") syncFightersData();
  const floor = isAbyss ? (saveData.abyssFloor || 1) : (saveData.dungeonFloor || 1);
  const maxHp = Math.floor((isAbyss ? 1800 : 350) * Math.pow(1.06, floor));
  let hp = maxHp, time = 22.0, word = SUSHI_DEX[0], eng = null;
  const leader = (saveData.fighters || new Array()).find(x => x.id === saveData.activeFighterId) || (saveData.fighters || new Array())[0];
  const atk = Math.floor(((leader ? leader.atk * leader.lv : 100) + 150) * (1 + ((saveData.skills && saveData.skills.atkUp) || 0) * 0.2) * (1 + (saveData.rebirth || 0) * 0.3));

  function nextW() {
    const pool = getCoursePool(floor >= 40 || isAbyss ? "hard" : "normal");
    word = pool[Math.floor(Math.random() * pool.length)];
    eng = createTypingEngine(word.kana);
  }
  nextW();

  function draw() {
    const modal = document.getElementById("modal-box");
    if (modal && modal.style.display === "none") { clearInterval(activeInterval); return; }
    const d = eng.getDisplay();
    const pct = Math.max(0, (hp / maxHp) * 100);
    const eName = typeof getAbyssEnemyName === "function" ? getAbyssEnemyName(floor, isAbyss) : ("深淵の守護者 Lv." + floor);
    const eArt = typeof renderAbyssEnemyArt === "function" ? renderAbyssEnemyArt(floor, isAbyss) : "";
    document.getElementById("modal-title").textContent = (isAbyss ? "🌑 裏・深淵アビス " : "🏯 表・竜宮ダンジョン ") + floor + "層";
    document.getElementById("modal-body").innerHTML =
      "<div style='background:linear-gradient(180deg,#0f172a,#1e1b4b);color:#fff;border:3px solid #a855f7;border-radius:12px;padding:12px;'>" +
      "<div style='display:flex;justify-content:space-around;align-items:center;margin-bottom:8px;'>" +
      "<div style='text-align:center;'>" + renderFighterArt(leader ? leader.id : "f_init") + "<div style='font-size:0.78rem;color:#fef08a;font-weight:bold;'>" + (leader ? leader.name : "見習い") + "<br>攻撃: " + atk.toLocaleString() + "</div></div>" +
      "<div style='font-size:1.5rem;font-weight:900;color:#ef4444;'>VS</div>" +
      "<div style='text-align:center;'>" + eArt + "<div style='font-size:0.78rem;color:#fca5a5;font-weight:bold;'>" + eName + "</div></div></div>" +
      "<div style='background:#334155;height:14px;border-radius:7px;overflow:hidden;margin-bottom:4px;'><div style='background:linear-gradient(90deg,#ef4444,#facc15);height:100%;width:" + pct + "%;'></div></div>" +
      "<div style='text-align:center;font-size:0.85rem;margin-bottom:8px;'>敵HP: <strong>" + hp.toLocaleString() + " / " + maxHp.toLocaleString() + "</strong> | 残り <strong>" + time.toFixed(1) + "秒</strong></div>" +
      "<div style='background:#1e1b18;border:2px solid #facc15;border-radius:10px;padding:10px;text-align:center;'>" +
      "<div class='jp-target'>" + word.name + "</div><div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div></div>";
    document.getElementById("modal-box").style.display = "flex";
  }

  clearInterval(activeInterval);
  window._rpgKeyFn = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") {
        SFX.eat(); hp = Math.max(0, hp - atk);
        spawnParticles(new Array("#ef4444", "#facc15"), 20);
        if (hp <= 0) {
          clearInterval(activeInterval); activeInterval = null; window._rpgKeyFn = null;
          const reward = floor * (isAbyss ? 15000 : 5000);
          saveData.money += reward;
          const nextFl = isAbyss ? Math.min(200, floor + 1) : Math.min(100, floor + 1);
          if (isAbyss) saveData.abyssFloor = nextFl; else saveData.dungeonFloor = nextFl;
          SFX.win(); persist(true);
          openModal("🎉 " + floor + "層 撃破！！",
            "<div style='text-align:center;padding:14px;'>" +
            "<div style='font-size:1.3rem;font-weight:900;color:#16a34a;margin-bottom:8px;'>獲得賞金: +" + reward.toLocaleString() + " 円！</div>" +
            "<div style='display:flex;gap:10px;justify-content:center;flex-wrap:wrap;'>" +
            "<button class='w-btn w-red' style='font-size:1.1rem;padding:12px 24px;' onclick='startDungeonBattle(" + isAbyss + ")'>⚔️ 次の " + nextFl + "層へすぐ進む！</button>" +
            "<button class='w-btn w-gray' onclick='renderDungeonHub()'>階層一覧へ戻る</button></div></div>"
          );
          return;
        }
        nextW();
      }
      draw();
    } else SFX.miss();
  };
  draw();

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null; window._rpgKeyFn = null;
      SFX.miss();
      openModal("💦 時間切れで撤退…",
        "<div style='text-align:center;padding:14px;'><p style='margin-bottom:10px;'>敵を倒しきれませんでした！</p>" +
        "<button class='w-btn w-amber' onclick='startDungeonBattle(" + isAbyss + ")'>🔄 同じ " + floor + "層に再挑戦</button></div>"
      );
    } else draw();
  }, 100);
};
// 3. 管理者ダッシュボードに「スプレッドシートでは不可能な超神コマンド10種」を自動注入
setInterval(() => {
  const modalBody = document.getElementById("modal-body");
  const modalTitle = document.getElementById("modal-title");
  if (modalBody && modalTitle && modalTitle.textContent.includes("最高権力者ダッシュボード") && !document.getElementById("god-hyper-bar")) {
    const wrap = document.createElement("div");
    wrap.id = "god-hyper-bar";
    wrap.style.cssText = "margin-top:12px;padding-top:10px;border-top:2px dashed #f59e0b;";
    const godCmds = new Array(
      new Array("quake",   "🌋 全員画面大地震",     "w-red"),
      new Array("shuffle", "🔀 全員所持金シャッフル", "w-purple"),
      new Array("rain500", "💰 全員に500万バラマキ", "w-gold"),
      new Array("neon",    "🌈 全員虹色ネオン空間",   "w-blue"),
      new Array("gravity", "🙃 全員画面180度逆転",   "w-purple"),
      new Array("giant",   "🍣 全員巨大寿司襲来",     "w-amber"),
      new Array("speed3",  "⚡ 全員レーン超高速3倍",  "w-red"),
      new Array("confetti","🎊 全員黄金紙吹雪祭り",   "w-gold"),
      new Array("rbplus",  "⭐ 全員に転生+1プレゼント","w-green"),
      new Array("reset0",  "💀 全員所持金10%没収税",  "w-gray")
    );
    wrap.innerHTML = "<div style='font-weight:bold;color:#b45309;margin-bottom:6px;'>⚡ スプレッドシートでは不可能な超神リアルタイムコマンド</div>" +
      "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:7px;'>" +
      godCmds.map(c => "<button class='w-btn " + c[2] + "' style='padding:9px 6px;font-size:0.84rem;' onclick='sendHyperGodCmd(\"" + c[0] + "\")'>" + c[1] + "</button>").join("") +
      "</div>";
    modalBody.appendChild(wrap);
  }
}, 400);

window.sendHyperGodCmd = async function(cmd) {
  await pushCloud(db => {
    db.hyperCmd = { id: "HC_" + Date.now(), cmd: cmd, time: Date.now() };
    if (cmd === "rain500") {
      Object.values(db.users || {}).forEach(u => { u.money = Number(u.money || 0) + 5000000; u.adminEditedAt = Date.now(); });
    } else if (cmd === "rbplus") {
      Object.values(db.users || {}).forEach(u => { u.rebirth = Math.min(100, Number(u.rebirth || 0) + 1); u.adminEditedAt = Date.now(); });
    } else if (cmd === "reset0") {
      Object.values(db.users || {}).forEach(u => { u.money = Math.floor(Number(u.money || 0) * 0.9); u.adminEditedAt = Date.now(); });
    } else if (cmd === "shuffle") {
      const list = Object.values(db.users || {});
      const moneys = list.map(u => Number(u.money || 0)).sort(() => Math.random() - 0.5);
      list.forEach((u, idx) => { u.money = moneys[idx]; u.adminEditedAt = Date.now(); });
    }
  });
  SFX.win();
  alert("⚡ 超神コマンド『" + cmd + "』を全プレイヤーに発動しました！");
};

let lastHyperCmdId = "";
setInterval(() => {
  const hc = (typeof cloudCache !== "undefined") ? cloudCache.hyperCmd : null;
  if (!hc || !hc.id || hc.id === lastHyperCmdId || (Date.now() - hc.time > 10000)) return;
  lastHyperCmdId = hc.id;
  SFX.win();
  const board = document.querySelector(".wood-board") || document.body;
  if (hc.cmd === "quake") {
    let q = 0;
    const qTimer = setInterval(() => {
      q++; board.style.transform = "translate(" + ((q % 2 ? 1 : -1) * 12) + "px," + ((q % 3 - 1) * 8) + "px)";
      if (q > 35) { clearInterval(qTimer); board.style.transform = ""; }
    }, 50);
  } else if (hc.cmd === "neon") {
    board.style.filter = "hue-rotate(180deg) saturate(2.5)";
    setTimeout(() => { board.style.filter = ""; }, 12000);
  } else if (hc.cmd === "gravity") {
    board.style.transform = "rotate(180deg)";
    setTimeout(() => { board.style.transform = ""; }, 8000);
  } else if (hc.cmd === "confetti") {
    if (typeof spawnParticles === "function") spawnParticles(new Array("#facc15", "#ef4444", "#38bdf8", "#a855f7"), 120);
  } else if (hc.cmd === "speed3") {
    if (typeof trollState !== "undefined") { trollState.speedMul = 3.0; setTimeout(() => { trollState.speedMul = 1; }, 10000); }
  } else if (hc.cmd === "giant") {
    const art = document.getElementById("sushi-art-box");
    if (art) { art.style.transform = "scale(3.8)"; setTimeout(() => { art.style.transform = ""; }, 8000); }
  }
}, 800);

// 4. スプレッドシートでは不可能な「🎮 アクション遊技場（4種）」
window.openArcadeGamesHub = function() {
  openModal("🎮 江戸前アクション遊技場（全4種のミニゲーム）",
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:10px;'>" +
    "<button class='w-btn w-red' style='padding:14px;' onclick='startWhackSushi()'>🔨 モグラたたき寿司<br><span style='font-size:0.78rem;'>(20秒間・クリック連打！)</span></button>" +
    "<button class='w-btn w-blue' style='padding:14px;' onclick='startSushiMemory()'>🎴 江戸前・神経衰弱<br><span style='font-size:0.78rem;'>(ペアを揃えて賞金5万円)</span></button>" +
    "<button class='w-btn w-gold' style='padding:14px;' onclick='startMaguroShooting()'>🎯 動く黄金マグロ射撃<br><span style='font-size:0.78rem;'>(高速大トロを狙い撃ち！)</span></button>" +
    "<button class='w-btn w-purple' style='padding:14px;' onclick='startHighLowGame()'>🎲 大富豪ハイ＆ロー<br><span style='font-size:0.78rem;'>(連続的中で賞金倍々！)</span></button></div>"
  );
};

// ミニゲーム①：モグラたたき寿司
window.startWhackSushi = function() {
  let pts = 0, time = 20.0, activeHole = Math.floor(Math.random() * 9), isBomb = false;
  function draw() {
    const modal = document.getElementById("modal-box");
    if (modal && modal.style.display === "none") { clearInterval(activeInterval); return; }
    let grid = "<div style='display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:300px;margin:10px auto;'>";
    for (let i = 0; i < 9; i++) {
      const hit = i === activeHole;
      const icon = hit ? (isBomb ? "💣" : "🍣") : "🕳️";
      grid += "<button style='height:72px;font-size:2rem;border-radius:12px;border:3px solid #d97706;background:#451a03;cursor:pointer;' onclick='hitWhackHole(" + i + ")'>" + icon + "</button>";
    }
    grid += "</div>";
    document.getElementById("modal-title").textContent = "🔨 モグラたたき寿司（残り " + time.toFixed(1) + "秒 / " + pts + "点）";
    document.getElementById("modal-body").innerHTML = "<div style='text-align:center;'>🍣をクリックで+10点！💣爆弾は-15点！" + grid + "</div>";
    document.getElementById("modal-box").style.display = "flex";
  }
  window.hitWhackHole = function(idx) {
    if (idx !== activeHole) return;
    if (isBomb) { SFX.miss(); pts = Math.max(0, pts - 15); }
    else { SFX.eat(); pts += 10; }
    activeHole = Math.floor(Math.random() * 9);
    isBomb = Math.random() < 0.25;
    draw();
  };
  clearInterval(activeInterval);
  draw();
  activeInterval = setInterval(() => {
    time -= 0.2;
    if (Math.random() < 0.35) { activeHole = Math.floor(Math.random() * 9); isBomb = Math.random() < 0.25; }
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null;
      const prize = pts * 500;
      saveData.money += prize; SFX.win(); persist(true);
      alert("🔨 モグラたたき終了！スコア: " + pts + "点 → 賞金 +" + prize.toLocaleString() + "円！");
      openArcadeGamesHub();
    } else draw();
  }, 200);
};

// ミニゲーム②：江戸前・神経衰弱
window.startSushiMemory = function() {
  const icons = new Array("🍣", "🦐", "🦀", "🐡", "🐙", "🦑");
  let cards = icons.concat(icons).sort(() => Math.random() - 0.5).map((ic, idx) => ({ id: idx, ic: ic, open: false, done: false }));
  let picked = new Array();

  function draw() {
    const html = "<div style='display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:340px;margin:10px auto;'>" +
      cards.map(c => "<button style='height:68px;font-size:1.8rem;border-radius:10px;border:2px solid #f59e0b;background:" + (c.done ? "#bbf7d0" : (c.open ? "#fffbeb" : "#1e293b")) + ";color:#fff;cursor:pointer;' onclick='flipMemCard(" + c.id + ")'>" + (c.open || c.done ? c.ic : "🎴") + "</button>").join("") +
      "</div>";
    openModal("🎴 江戸前・神経衰弱（全部揃えて50,000円！）", html);
  }
  window.flipMemCard = function(id) {
    const c = cards[id];
    if (!c || c.open || c.done || picked.length >= 2) return;
    c.open = true; picked.push(c); SFX.type(); draw();
    if (picked.length === 2) {
      if (picked[0].ic === picked[1].ic) {
        picked[0].done = true; picked[1].done = true; picked = new Array(); SFX.eat(); draw();
        if (cards.every(x => x.done)) {
          saveData.money += 50000; SFX.win(); persist(true);
          alert("🎉 神経衰弱パーフェクトクリア！賞金 +50,000円 獲得！");
          openArcadeGamesHub();
        }
      } else {
        setTimeout(() => { picked[0].open = false; picked[1].open = false; picked = new Array(); draw(); }, 600);
      }
    }
  };
  draw();
};

// ミニゲーム③：動く黄金マグロ射撃場
window.startMaguroShooting = function() {
  let hits = 0, time = 15.0, x = 0, dir = 1;
  clearInterval(activeInterval);
  activeInterval = setInterval(() => {
    const modal = document.getElementById("modal-box");
    if (modal && modal.style.display === "none") { clearInterval(activeInterval); return; }
    time -= 0.05;
    x += dir * 16;
    if (x > 260) dir = -1;
    if (x < 0) dir = 1;
    document.getElementById("modal-title").textContent = "🎯 動く黄金マグロ射撃（残り " + time.toFixed(1) + "秒 / 命中: " + hits + "発）";
    document.getElementById("modal-body").innerHTML =
      "<div style='background:#0c4a6e;height:140px;border-radius:12px;position:relative;overflow:hidden;border:3px solid #38bdf8;'>" +
      "<button style='position:absolute;top:35px;left:" + x + "px;font-size:2.6rem;background:none;border:none;cursor:pointer;' onclick='shootMaguroHit()'>🐟✨</button></div>" +
      "<div style='text-align:center;margin-top:8px;'>泳ぎ回る黄金マグロをクリックで撃ち抜け！（1発 8,000円）</div>";
    document.getElementById("modal-box").style.display = "flex";
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null;
      const prize = hits * 8000;
      saveData.money += prize; SFX.win(); persist(true);
      alert("🎯 射撃終了！命中数: " + hits + "発 → 賞金 +" + prize.toLocaleString() + "円！");
      openArcadeGamesHub();
    }
  }, 50);
  window.shootMaguroHit = function() { SFX.eat(); hits++; x = Math.random() * 240; };
};

// ミニゲーム④：大富豪ハイ＆ロー
window.startHighLowGame = function() {
  let curNum = Math.floor(1 + Math.random() * 13), pot = 10000;
  function draw() {
    openModal("🎲 大富豪ハイ＆ロー（現在の賞金プール: " + pot.toLocaleString() + "円）",
      "<div style='background:#1e1b4b;color:#fff;border:3px solid #facc15;border-radius:12px;padding:16px;text-align:center;'>" +
      "<div style='font-size:3.2rem;font-weight:900;color:#fef08a;margin:8px 0;'>" + curNum + "</div>" +
      "<p style='font-size:0.88rem;margin-bottom:12px;'>次の数字（1〜13）は今の数字より大きい？小さい？</p>" +
      "<div style='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-bottom:10px;'>" +
      "<button class='w-btn w-red' style='padding:10px 18px;' onclick='guessHighLow(true)'>⬆️ HIGH（大きい）</button>" +
      "<button class='w-btn w-blue' style='padding:10px 18px;' onclick='guessHighLow(false)'>⬇️ LOW（小さい）</button></div>" +
      "<button class='w-btn w-gold' onclick='cashOutHighLow()'>💰 賞金を受け取る (" + pot.toLocaleString() + "円)</button></div>"
    );
  }
  window.guessHighLow = function(isHigh) {
    const next = Math.floor(1 + Math.random() * 13);
    if ((isHigh && next >= curNum) || (!isHigh && next <= curNum)) {
      SFX.eat(); curNum = next; pot *= 2; draw();
    } else {
      SFX.miss(); alert("💥 残念！次の数字は『" + next + "』でした！賞金没収…"); openArcadeGamesHub();
    }
  };
  window.cashOutHighLow = function() {
    saveData.money += pot; SFX.win(); persist(true);
    alert("🎉 見事ドロップアウト成功！ +" + pot.toLocaleString() + "円 獲得！");
    openArcadeGamesHub();
  };
  draw();
};
