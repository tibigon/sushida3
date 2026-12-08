const FOUR_BOSSES = new Array(
  { id: 0, name: "🦑 深海大王ダイオウイカ", hp: 1200, time: 25, reward: 50000, title: "大王イカ撃破王" },
  { id: 1, name: "🦈 鋼鉄ザメ・ジョーズ親方", hp: 2800, time: 30, reward: 150000, title: "鋼鉄ザメハンター" },
  { id: 2, name: "🐉 竜宮海神リヴァイアサン", hp: 6000, time: 35, reward: 500000, title: "竜宮の覇者" },
  { id: 3, name: "👑 銀河創世・超寿司神オメガ", hp: 15000, time: 45, reward: 2000000, title: "銀河寿司神殺し" }
);

const INTERIORS = new Array(
  { name: "標準の白木カウンター", cost: 0, bonus: 0, bg: "#fffbeb" },
  { name: "江戸前・檜（ひのき）の高級カウンター", cost: 50000, bonus: 10, bg: "#fef3c7" },
  { name: "京都祇園・純金箔の黄金座敷", cost: 250000, bonus: 25, bg: "#fef08a" },
  { name: "海底竜宮城・アクアリウム水槽", cost: 1000000, bonus: 50, bg: "#e0f2fe" },
  { name: "銀河宇宙ステーション・ネオンVIP席", cost: 5000000, bonus: 100, bg: "#f3e8ff" }
);

function getTotalPartyAtk() {
  const fAtk = (saveData.fighters || new Array()).reduce((s, f) => s + (f.atk || 50) * (f.lv || 1), 0);
  const jobMul = (JOBS[saveData.job] || JOBS.apprentice).atk || 1;
  return Math.floor((100 + fAtk) * jobMul * (1 + (saveData.rebirth || 0) * 0.3));
}

function renderDungeonHub() {
  const f1 = saveData.dungeonFloor || 1;
  const f2 = saveData.abyssFloor || 1;
  const atk = getTotalPartyAtk();
  openModal("🐉 竜宮ダンジョン（表100層 / 裏200層）",
    "<div style='background:#1e1b4b;color:#fff;border:3px solid #a855f7;border-radius:12px;padding:12px;margin-bottom:12px;text-align:center;'>" +
    "<div>現在のパーティ総攻撃力: <strong style='color:#facc15;font-size:1.2rem;'>" + atk.toLocaleString() + " ATK</strong></div>" +
    "<div style='font-size:0.82rem;color:#cbd5e1;'>寿司を1皿タイプするごとに敵へダメージ！ファイターや転生で攻撃力UP！</div></div>" +
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:10px;'>" +
    "<div class='list-card' style='flex-direction:column;text-align:center;'><strong>🏯 表・竜宮ダンジョン</strong><div style='margin:6px 0;'>現在 <b>" + f1 + " / 100層</b></div>" +
    "<button class='w-btn w-blue' onclick='startDungeonBattle(false)'>表ダンジョンへ挑む</button></div>" +
    "<div class='list-card' style='flex-direction:column;text-align:center;'><strong>🌑 裏・深淵アビス</strong><div style='margin:6px 0;'>現在 <b>" + f2 + " / 200層</b></div>" +
    "<button class='w-btn w-purple' " + (f1 < 100 ? "disabled" : "") + " onclick='startDungeonBattle(true)'>" + (f1 < 100 ? "表100層制覇で解放" : "裏ダンジョンへ挑む") + "</button></div></div>"
  );
}
function startDungeonBattle(isAbyss) {
  const floor = isAbyss ? (saveData.abyssFloor || 1) : (saveData.dungeonFloor || 1);
  const maxHp = Math.floor((isAbyss ? 1500 : 300) * Math.pow(1.06, floor));
  let hp = maxHp, time = 20.0, word = SUSHI_DEX[0], eng = null;
  const atk = getTotalPartyAtk();

  function nextW() {
    const pool = getCoursePool(floor >= 50 || isAbyss ? "hard" : "normal");
    word = pool[Math.floor(Math.random() * pool.length)];
    eng = createTypingEngine(word.kana);
  }
  nextW();

  function draw() {
    const d = eng.getDisplay();
    const pct = Math.max(0, (hp / maxHp) * 100);
    openModal((isAbyss ? "🌑 裏・深淵アビス " : "🏯 表・竜宮ダンジョン ") + floor + "層",
      "<div style='background:#0f172a;color:#fff;border:3px solid #a855f7;border-radius:12px;padding:14px;text-align:center;'>" +
      "<div style='font-size:1.15rem;font-weight:bold;color:#fca5a5;'>👹 守護モンスター HP: " + hp.toLocaleString() + " / " + maxHp.toLocaleString() + "</div>" +
      "<div style='background:#334155;height:14px;border-radius:7px;overflow:hidden;margin:6px 0;'><div style='background:#ef4444;height:100%;width:" + pct + "%;'></div></div>" +
      "<div style='margin-bottom:8px;'>残り時間: <strong>" + time.toFixed(1) + "秒</strong> | 1皿ダメージ: <strong>" + atk.toLocaleString() + "</strong></div>" +
      "<div class='jp-target'>" + word.name + "</div>" +
      "<div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>"
    );
  }
  draw();

  battleHook = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") {
        SFX.eat(); hp = Math.max(0, hp - atk);
        if (hp <= 0) {
          clearInterval(activeInterval); activeInterval = null; battleHook = null;
          const reward = floor * (isAbyss ? 12000 : 4000);
          saveData.money += reward;
          if (isAbyss) saveData.abyssFloor = Math.min(200, floor + 1);
          else saveData.dungeonFloor = Math.min(100, floor + 1);
          SFX.win(); persist(true);
          alert("🎉 " + floor + "層 クリア！報酬 +" + reward.toLocaleString() + "円 獲得！");
          renderDungeonHub();
          return;
        }
        nextW();
      }
      draw();
    } else SFX.miss();
  };

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null; battleHook = null;
      SFX.miss(); alert("時間切れで撤退しました…ファイターを強化して再挑戦しよう！");
      renderDungeonHub();
    } else draw();
  }, 100);
}

function renderBossHub() {
  saveData.bossCleared = saveData.bossCleared || new Array(false, false, false, false);
  const rows = FOUR_BOSSES.map(b => {
    const done = saveData.bossCleared[b.id];
    return "<div class='list-card'><div><strong>" + b.name + "</strong> (HP: " + b.hp.toLocaleString() + " / 制限" + b.time + "秒)" +
      "<div style='font-size:0.8rem;color:#b45309;'>報酬: " + b.reward.toLocaleString() + "円 ＋ 称号『" + b.title + "』</div></div>" +
      "<button class='w-btn w-red' onclick='startBossFight(" + b.id + ")'>" + (done ? "再戦する" : "討伐に挑む") + "</button></div>";
  }).join("");
  openModal("👹 江戸前四天王ボス討伐", rows);
}

function startBossFight(bossId) {
  const b = FOUR_BOSSES[bossId]; if (!b) return;
  let hp = b.hp, time = b.time, word = SUSHI_DEX[0], eng = null;
  const atk = getTotalPartyAtk();
  function nextW() { const p = getCoursePool("hard"); word = p[Math.floor(Math.random() * p.length)]; eng = createTypingEngine(word.kana); }
  nextW();

  function draw() {
    const d = eng.getDisplay();
    openModal("👹 ボス戦: " + b.name,
      "<div style='background:#450a0a;color:#fff;border:3px solid #facc15;border-radius:12px;padding:14px;text-align:center;'>" +
      "<div style='font-size:1.3rem;font-weight:900;color:#fef08a;'>HP: " + hp.toLocaleString() + " / " + b.hp.toLocaleString() + "</div>" +
      "<div style='margin:6px 0;'>残り時間: <strong>" + time.toFixed(1) + "秒</strong></div>" +
      "<div class='jp-target'>" + word.name + "</div>" +
      "<div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>"
    );
  }
  draw();

  battleHook = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") {
        SFX.eat(); hp = Math.max(0, hp - atk);
        if (hp <= 0) {
          clearInterval(activeInterval); activeInterval = null; battleHook = null;
          saveData.money += b.reward;
          saveData.bossCleared[b.id] = true;
          if (!saveData.titles.includes(b.title)) saveData.titles.push(b.title);
          SFX.win(); spawnParticles(new Array("#facc15", "#ef4444"), 50); persist(true);
          alert("🏆 ボス『" + b.name + "』を撃破！！\n賞金 +" + b.reward.toLocaleString() + "円 ＆ 称号『" + b.title + "』獲得！");
          renderBossHub();
          return;
        }
        nextW();
      }
      draw();
    } else SFX.miss();
  };

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null; battleHook = null;
      SFX.miss(); alert("討伐失敗…！時間切れです！"); renderBossHub();
    } else draw();
  }, 100);
}

function renderInteriorHub() {
  const rows = INTERIORS.map(it => {
    const active = saveData.interior === it.name;
    return "<div class='list-card' style='background:" + it.bg + ";'><div><strong>🏯 " + it.name + "</strong>" +
      "<div style='font-size:0.8rem;color:#555;'>内装豪華度ボーナス +" + it.bonus + "%</div></div>" +
      "<button class='w-btn " + (active ? "w-gray" : "w-amber") + "' " + (active || saveData.money < it.cost ? "disabled" : "") +
      " onclick='saveData.money-=" + it.cost + ";saveData.interior=\"" + it.name + "\";SFX.win();persist(true);renderInteriorHub();'>" +
      (active ? "改装済" : (it.cost === 0 ? "無料" : it.cost.toLocaleString() + "円")) + "</button></div>";
  }).join("");
  openModal("🏯 お店の内装・模様替えショップ", rows);
}

const _origOpenFeatureDungeon = openFeature;
openFeature = function(type) {
  if (type === "dungeon") { renderDungeonHub(); return; }
  if (type === "boss") { renderBossHub(); return; }
  if (type === "interior") { renderInteriorHub(); return; }
  _origOpenFeatureDungeon(type);
};
