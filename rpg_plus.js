const FIGHTER_DEX = new Array(
  { id: "f_init",      name: "見習い寿司ファイター",     rarity: "N",   atk: 60,   bonusGold: 5,   skill: "お皿単価 +5%" },
  { id: "f_tamago",    name: "黄金厚焼き玉子ナイト",     rarity: "N",   atk: 90,   bonusGold: 8,   skill: "お皿単価 +8%" },
  { id: "f_ika",       name: "白銀やりいかアサシン",     rarity: "R",   atk: 140,  bonusGold: 14,  skill: "お皿単価 +14%" },
  { id: "f_ebi",       name: "紅蓮蒸しえびランサー",     rarity: "R",   atk: 170,  bonusGold: 18,  skill: "お皿単価 +18%" },
  { id: "f_salmon",    name: "炙りサーモン侍",           rarity: "SR",  atk: 260,  bonusGold: 26,  skill: "お皿単価 +26%" },
  { id: "f_ikura",     name: "北海道イクラ軍艦将軍",     rarity: "SR",  atk: 310,  bonusGold: 32,  skill: "お皿単価 +32%" },
  { id: "f_unagi",     name: "秘伝うなぎ蒲焼ソードマン", rarity: "SR",  atk: 360,  bonusGold: 38,  skill: "お皿単価 +38%" },
  { id: "f_engawa",    name: "疾風のえんがわ忍び",       rarity: "SR",  atk: 400,  bonusGold: 42,  skill: "お皿単価 +42%" },
  { id: "f_otoro",     name: "大トロ剣豪・極",           rarity: "SSR", atk: 620,  bonusGold: 60,  skill: "お皿単価 +60%" },
  { id: "f_uni",       name: "バフンウニ黄金魔導師",     rarity: "SSR", atk: 700,  bonusGold: 70,  skill: "お皿単価 +70%" },
  { id: "f_kani",      name: "越前ズワイガニ重装騎士",   rarity: "SSR", atk: 780,  bonusGold: 80,  skill: "お皿単価 +80%" },
  { id: "f_fugu",      name: "下関とらふぐ毒霧暗殺者",   rarity: "SSR", atk: 850,  bonusGold: 90,  skill: "お皿単価 +90%" },
  { id: "f_dragon",    name: "銀河宇宙寿司ドラゴン",     rarity: "UR",  atk: 1500, bonusGold: 130, skill: "お皿単価 +130%（2.3倍）" },
  { id: "f_poseidon",  name: "深海神ポセイドン大王",     rarity: "UR",  atk: 1800, bonusGold: 160, skill: "お皿単価 +160%（2.6倍）" },
  { id: "f_amaterasu", name: "天照・黄金寿司女神",       rarity: "LR",  atk: 3000, bonusGold: 220, skill: "お皿単価 +220%（3.2倍）" },
  { id: "f_genesis",   name: "創世神・全宇宙寿司マスター", rarity: "LR",  atk: 5000, bonusGold: 300, skill: "お皿単価 +300%（4.0倍！）" }
);

function syncFightersData() {
  saveData.fighters = saveData.fighters || new Array();
  const map = {};
  saveData.fighters.forEach(f => {
    if (!map[f.id]) map[f.id] = Object.assign({ lv: 1, maxLv: 10, dupes: 0 }, f);
    else {
      map[f.id].dupes = (map[f.id].dupes || 0) + 1;
      map[f.id].maxLv = Math.min(99, 10 + map[f.id].dupes * 5);
    }
  });
  saveData.fighters = Object.values(map);
  if (!saveData.activeFighterId && saveData.fighters.length) saveData.activeFighterId = saveData.fighters[0].id;
}

function getAllPlayerBonusMultiplier() {
  const goldLv = (saveData.skills && saveData.skills.goldUp) ? saveData.skills.goldUp : 0;
  const petLv = (saveData.pet && saveData.pet.lv) ? saveData.pet.lv : 1;
  const leader = FIGHTER_DEX.find(x => x.id === saveData.activeFighterId);
  const leaderBonus = leader ? leader.bonusGold : 0;
  return 1 + (goldLv * 0.15) + (petLv * 0.02) + (leaderBonus / 100);
}

function renderFighterMenu() {
  syncFightersData();
  const owned = {};
  saveData.fighters.forEach(f => { owned[f.id] = f; });
  const rColors = { N: "#475569", R: "#0284c7", SR: "#7c3aed", SSR: "#d97706", UR: "#dc2626", LR: "#db2777" };

  const cards = FIGHTER_DEX.map(b => {
    const own = owned[b.id];
    const isL = saveData.activeFighterId === b.id;
    const col = rColors[b.rarity] || "#475569";
    if (!own) {
      return "<div class='list-card' style='opacity:0.55;background:#f1f5f9;'><div><span style='background:" + col + ";color:#fff;padding:2px 6px;border-radius:4px;font-size:0.75rem;'>" + b.rarity + "</span> <strong>？？？未入手</strong><div style='font-size:0.78rem;'>スキル: " + b.skill + "</div></div><span>未所持</span></div>";
    }
    const maxLv = own.maxLv || 10;
    const upCost = (own.lv || 1) * 5000;
    return "<div class='list-card' style='border:2px solid " + (isL ? "#facc15" : "#cbd5e1") + ";background:" + (isL ? "#fffbeb" : "#fff") + ";flex-wrap:wrap;gap:8px;'>" +
      "<div style='display:flex;align-items:center;gap:10px;'>" + renderFighterArt(b.id) +
      "<div><span style='background:" + col + ";color:#fff;padding:2px 6px;border-radius:4px;font-size:0.75rem;font-weight:bold;'>" + b.rarity + "</span> " +
      "<strong>" + b.name + "</strong> <span style='color:#db2777;font-weight:bold;'>[" + (own.dupes || 0) + "凸]</span>" +
      "<div style='font-size:0.82rem;'>Lv.<strong>" + (own.lv || 1) + " / " + maxLv + "</strong> | 攻撃: " + ((b.atk * (own.lv || 1))).toLocaleString() + "</div>" +
      "<div style='font-size:0.8rem;color:#b45309;font-weight:bold;'>固有効果: " + b.skill + "</div></div></div>" +
      "<div style='display:flex;gap:5px;flex-wrap:wrap;'>" +
      "<button class='w-btn " + (isL ? "w-red" : "w-blue") + "' style='padding:6px 10px;font-size:0.8rem;' onclick='saveData.activeFighterId=\"" + b.id + "\";SFX.win();persist(true);renderFighterMenu();'>" + (isL ? "★出撃リーダー中" : "⚔️ リーダーに選ぶ") + "</button>" +
      "<button class='w-btn w-green' style='padding:6px 10px;font-size:0.8rem;' " + ((own.lv || 1) >= maxLv || saveData.money < upCost ? "disabled" : "") + " onclick='levelUpFighter(\"" + b.id + "\"," + upCost + ")'>LvUP (" + upCost.toLocaleString() + "円)</button></div></div>";
  }).join("");

  openModal("🐉 全16種キャラ図鑑＆限界突破・出撃編成",
    "<div style='background:linear-gradient(135deg,#1e1b4b,#701a75);color:#fff;padding:12px;border-radius:12px;text-align:center;margin-bottom:12px;border:3px solid #facc15;'>" +
    "<div style='font-size:0.85rem;color:#fef08a;margin-bottom:8px;'>被ると自動で<strong>限界突破（凸）</strong>して上限Lvが+5ずつ解放（最大Lv.99）！LR確率1% / UR確率5%！</div>" +
    "<div style='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;'>" +
    "<button class='w-btn w-gold' style='font-size:1rem;padding:9px 18px;' " + (saveData.money < 20000 ? "disabled" : "") + " onclick='playCinematicGacha(1)'>🎰 虹色召喚 1回 (20,000円)</button>" +
    "<button class='w-btn w-red' style='font-size:1rem;padding:9px 18px;' " + (saveData.money < 180000 ? "disabled" : "") + " onclick='playCinematicGacha(10)'>🌈 10連虹色召喚 (180,000円)</button></div></div>" +
    cards
  );
}

function levelUpFighter(id, cost) {
  if (saveData.money < cost) return;
  const f = saveData.fighters.find(x => x.id === id);
  if (!f || f.lv >= (f.maxLv || 10)) return;
  saveData.money -= cost; f.lv++; SFX.win(); persist(true); renderFighterMenu();
}

function playCinematicGacha(times) {
  const cost = times === 10 ? 180000 : 20000;
  if (saveData.money < cost) return;
  saveData.money -= cost;
  syncFightersData();

  const pulled = new Array();
  let bestRank = 0;
  const rankOrder = { N: 1, R: 2, SR: 3, SSR: 4, UR: 5, LR: 6 };

  for (let i = 0; i < times; i++) {
    const r = Math.random() * 100;
    let rarity = "N";
    if (r < 1.5) rarity = "LR";
    else if (r < 6.5) rarity = "UR";
    else if (r < 20) rarity = "SSR";
    else if (r < 48) rarity = "SR";
    else if (r < 75) rarity = "R";
    if (rankOrder[rarity] > bestRank) bestRank = rankOrder[rarity];
    const pool = FIGHTER_DEX.filter(x => x.rarity === rarity);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const exist = saveData.fighters.find(x => x.id === pick.id);
    if (exist) {
      exist.dupes = (exist.dupes || 0) + 1;
      exist.maxLv = Math.min(99, 10 + exist.dupes * 5);
      pulled.push({ item: pick, isNew: false, maxLv: exist.maxLv });
    } else {
      saveData.fighters.push(Object.assign({ lv: 1, maxLv: 10, dupes: 0 }, pick));
      pulled.push({ item: pick, isNew: true, maxLv: 10 });
    }
  }
  persist(true);

  const ov = document.createElement("div");
  ov.style.cssText = "position:fixed;inset:0;background:#090d16;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:10020;text-align:center;padding:20px;";
  ov.innerHTML = "<div style='font-size:4rem;animation:spin 1s linear infinite;'>🔮</div><h2 id='gacha-cin-txt' style='font-size:1.8rem;color:#38bdf8;margin-top:12px;'>召喚魔法陣 展開中……！</h2>";
  document.body.appendChild(ov);
  SFX.type();

  setTimeout(() => {
    SFX.eat();
    const txt = document.getElementById("gacha-cin-txt");
    if (txt) {
      txt.style.color = bestRank >= 5 ? "#facc15" : (bestRank >= 4 ? "#f43f5e" : "#a855f7");
      txt.textContent = bestRank >= 6 ? "⚡⚡ 創世神 LR 降臨確定！！ ⚡⚡" : (bestRank >= 5 ? "🌈 虹色昇格！！UR 確定！！ 🌈" : "✨ 黄金昇格！！昇格演出発生！！ ✨");
    }
    spawnParticles(new Array("#facc15", "#a855f7", "#ef4444", "#38bdf8"), 80);
  }, 1100);

  setTimeout(() => {
    ov.remove();
    SFX.win();
    const gridHtml = "<div style='display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;max-height:360px;overflow-y:auto;'>" +
      pulled.map(p =>
        "<div style='background:#1e1b4b;color:#fff;border:2px solid " + (p.item.rarity === "LR" || p.item.rarity === "UR" ? "#facc15" : "#6366f1") + ";border-radius:10px;padding:8px;text-align:center;'>" +
        renderFighterArt(p.item.id) +
        "<div style='font-size:0.75rem;color:#fef08a;font-weight:bold;'>[" + p.item.rarity + "] " + (p.isNew ? "🎉NEW!" : "✨限界突破 Lv." + p.maxLv) + "</div>" +
        "<div style='font-size:0.82rem;font-weight:bold;'>" + p.item.name + "</div></div>"
      ).join("") + "</div>" +
      "<div style='text-align:center;margin-top:12px;'><button class='w-btn w-gold' onclick='renderFighterMenu()'>図鑑＆リーダー編成へ</button></div>";
    openModal("🌈 虹色召喚ガチャ結果（" + times + "連）", gridHtml);
  }, 2400);
}
// 1. 敵モンスター専用SVGイラスト描画（アビス＆ダンジョン階層別）
function renderAbyssEnemyArt(floor, isAbyss) {
  const kind = floor % 5;
  const palettes = new Array(
    { bg: "#1e1b4b", ring: "#a855f7", body: "#c084fc", eye: "#facc15" },
    { bg: "#450a0a", ring: "#ef4444", body: "#f87171", eye: "#fef08a" },
    { bg: "#0c4a6e", ring: "#38bdf8", body: "#7dd3fc", eye: "#ef4444" },
    { bg: "#3f6212", ring: "#84cc16", body: "#bef264", eye: "#dc2626" },
    { bg: "#090d16", ring: "#facc15", body: "#f43f5e", eye: "#38bdf8" }
  );
  const p = palettes[kind];
  const isBoss = floor % 10 === 0 || isAbyss;
  return "<svg viewBox='0 0 110 110' width='96' height='96' style='filter:drop-shadow(0 0 10px " + p.ring + ");'>" +
    "<circle cx='55' cy='55' r='48' fill='" + p.bg + "' stroke='" + p.ring + "' stroke-width='4'/>" +
    (isBoss ? "<path d='M25 32 L15 10 L40 24 M85 32 L95 10 L70 24' fill='#facc15'/>" : "") +
    "<path d='M25 75 Q55 20 85 75 L72 88 L38 88 Z' fill='" + p.body + "' stroke='#fff' stroke-width='2'/>" +
    "<circle cx='43' cy='52' r='6' fill='#0f172a'/><circle cx='67' cy='52' r='6' fill='#0f172a'/>" +
    "<circle cx='43' cy='52' r='3' fill='" + p.eye + "'/><circle cx='67' cy='52' r='3' fill='" + p.eye + "'/>" +
    "<path d='M38 70 L46 64 L55 72 L64 64 L72 70' stroke='#fff' stroke-width='2.5' fill='none'/></svg>";
}

function getAbyssEnemyName(floor, isAbyss) {
  const names = isAbyss
    ? new Array("深淵の闇イカ魔導師", "アビス鋼鉄タラバガニ将軍", "深海冥王クラーケン", "混沌の竜宮リヴァイアサン", "創世の深淵神オメガ")
    : new Array("浅瀬の暴れん坊タコ", "武装シャコ剣士", "大王ウツボの主", "竜宮の門番・大サメ", "海神ポセイドンの影");
  return names[floor % names.length] + " (Lv." + floor + ")";
}

// 2. 本格RPGダンジョン＆裏アビス戦闘（味方リーダー vs 敵モンスターイラスト対決）
function startDungeonBattle(isAbyss) {
  syncFightersData();
  const floor = isAbyss ? (saveData.abyssFloor || 1) : (saveData.dungeonFloor || 1);
  const maxHp = Math.floor((isAbyss ? 1800 : 350) * Math.pow(1.06, floor));
  let hp = maxHp, time = 22.0, word = SUSHI_DEX[0], eng = null;
  const leader = saveData.fighters.find(x => x.id === saveData.activeFighterId) || saveData.fighters[0];
  const atk = Math.floor(((leader ? leader.atk * leader.lv : 100) + 150) * (1 + (saveData.skills.atkUp || 0) * 0.25) * (1 + (saveData.rebirth || 0) * 0.3));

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
    const eName = getAbyssEnemyName(floor, isAbyss);
    document.getElementById("modal-title").textContent = (isAbyss ? "🌑 裏・深淵アビス " : "🏯 表・竜宮ダンジョン ") + floor + "層 RPGバトル";
    document.getElementById("modal-body").innerHTML =
      "<div style='background:linear-gradient(180deg,#0f172a,#1e1b4b);color:#fff;border:3px solid #a855f7;border-radius:12px;padding:12px;'>" +
      "<div style='display:flex;justify-content:space-around;align-items:center;margin-bottom:8px;'>" +
      "<div style='text-align:center;'>" + renderFighterArt(leader ? leader.id : "f_init") + "<div style='font-size:0.78rem;color:#fef08a;font-weight:bold;'>" + (leader ? leader.name : "見習い") + "<br>攻撃力: " + atk.toLocaleString() + "</div></div>" +
      "<div style='font-size:1.5rem;font-weight:900;color:#ef4444;'>VS</div>" +
      "<div style='text-align:center;'>" + renderAbyssEnemyArt(floor, isAbyss) + "<div style='font-size:0.78rem;color:#fca5a5;font-weight:bold;'>" + eName + "</div></div></div>" +
      "<div style='background:#334155;height:14px;border-radius:7px;overflow:hidden;margin-bottom:4px;'><div style='background:linear-gradient(90deg,#ef4444,#facc15);height:100%;width:" + pct + "%;transition:width 0.15s;'></div></div>" +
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
          if (isAbyss) saveData.abyssFloor = Math.min(200, floor + 1);
          else saveData.dungeonFloor = Math.min(100, floor + 1);
          SFX.win(); persist(true);
          alert("🎉 " + getAbyssEnemyName(floor, isAbyss) + " を撃破！！\n報酬 +" + reward.toLocaleString() + "円 獲得！");
          renderDungeonHub(); return;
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
      SFX.miss(); alert("時間切れ！ガチャでファイターを強化して再挑戦しよう！"); renderDungeonHub();
    } else draw();
  }, 100);
}

// 3. オンライン部屋対戦（出撃リーダーファイター参戦＆リアルタイムスコア対決）
function openOnlineRoomMatch() {
  syncFightersData();
  const leader = saveData.fighters.find(x => x.id === saveData.activeFighterId) || saveData.fighters[0];
  openModal("⚔️ オンライン部屋対戦（ファイター参戦バトル）",
    "<div style='display:flex;align-items:center;gap:12px;background:#1e1b4b;color:#fff;padding:10px;border-radius:10px;margin-bottom:10px;border:2px solid #facc15;'>" +
    renderFighterArt(leader ? leader.id : "f_init") +
    "<div><div style='font-size:0.8rem;color:#fef08a;'>現在の出撃リーダーファイター</div><strong>" + (leader ? leader.name : "見習い") + " (Lv." + (leader ? leader.lv : 1) + ")</strong><div style='font-size:0.8rem;color:#4ade80;'>効果: " + (leader ? leader.skill : "") + "</div></div></div>" +
    "<p style='font-size:0.85rem;margin-bottom:8px;'>友達と同じ<strong>4桁の部屋番号</strong>を入力して入室！リーダーのスキル倍率も反映されます！</p>" +
    "<div style='display:flex;gap:8px;justify-content:center;'>" +
    "<input id='room-code-in' class='name-input' style='width:140px;text-align:center;font-size:1.1rem;' maxlength='6' placeholder='例: 1234'>" +
    "<button class='w-btn w-red' onclick='joinOnlineRoomBattle()'>⚔️ 対戦スタート！</button></div>"
  );
}

async function joinOnlineRoomBattle() {
  const code = (document.getElementById("room-code-in").value || "").trim() || "1111";
  const leader = saveData.fighters.find(x => x.id === saveData.activeFighterId) || saveData.fighters[0];
  let myScore = 0, time = 30.0, word = SUSHI_DEX[0], eng = null;
  function nextW() { const p = getCoursePool("normal"); word = p[Math.floor(Math.random() * p.length)]; eng = createTypingEngine(word.kana); }
  nextW();

  function draw() {
    const modal = document.getElementById("modal-box");
    if (modal && modal.style.display === "none") { clearInterval(activeInterval); return; }
    const d = eng.getDisplay();
    const room = (cloudCache.rooms || {})[code] || {};
    const members = Object.values(room).filter(m => Date.now() - (m.time || 0) < 15000).sort((a, b) => b.score - a.score);
    const boardHtml = members.map((m, i) => "<span style='margin-right:10px;'>#" + (i + 1) + " <b>" + m.name + "</b>: " + Number(m.score).toLocaleString() + "円</span>").join("");
    document.getElementById("modal-title").textContent = "⚔️ オンライン部屋 [" + code + "] ファイター対戦中！";
    document.getElementById("modal-body").innerHTML =
      "<div style='background:#7f1d1d;color:#fff;padding:8px;border-radius:8px;margin-bottom:8px;font-size:0.85rem;'>" + (boardHtml || "対戦相手を待機中…") + "</div>" +
      "<div style='background:#1e1b18;border:3px solid #facc15;border-radius:12px;padding:12px;text-align:center;color:#fff;display:flex;align-items:center;gap:10px;'>" +
      "<div>" + renderFighterArt(leader ? leader.id : "f_init") + "</div>" +
      "<div style='flex:1;'><div style='font-weight:bold;color:#fef08a;'>残り " + time.toFixed(1) + "秒 | スコア: " + myScore.toLocaleString() + "円</div>" +
      "<div class='jp-target'>" + word.name + "</div><div class='ro-target'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div></div>";
    document.getElementById("modal-box").style.display = "flex";
  }

  clearInterval(activeInterval);
  window._rpgKeyFn = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") { SFX.eat(); myScore += Math.floor(word.p * getAllPlayerBonusMultiplier()); nextW(); }
      draw();
    } else SFX.miss();
  };
  draw();

  let tick = 0;
  activeInterval = setInterval(async () => {
    time -= 0.1; tick++;
    if (tick % 20 === 0) {
      await pushCloud(db => {
        db.rooms = db.rooms || {}; db.rooms[code] = db.rooms[code] || {};
        db.rooms[code][saveData.uid] = { name: saveData.name, score: myScore, time: Date.now() };
      });
    }
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null; window._rpgKeyFn = null;
      const prize = myScore * 3 + 25000;
      saveData.money += prize; SFX.win(); persist(true);
      alert("⚔️ 部屋 [" + code + "] 対戦終了！\nあなたのスコア: " + myScore.toLocaleString() + "円\n賞金 +" + prize.toLocaleString() + "円 獲得！");
      closeModal();
    } else draw();
  }, 100);
}

// 4. 最優先キー入力リスナー（RPGアビス・オンライン対戦）
window.addEventListener("keydown", (e) => {
  if (typeof window._rpgKeyFn !== "function") return;
  const modal = document.getElementById("modal-box");
  if (!modal || modal.style.display === "none") { window._rpgKeyFn = null; return; }
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  window._rpgKeyFn(e.key);
}, true);

// 5. 単価UP道場＆ペットLv99育成の画面制御
window.openPriceUpModal = function() {
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  const gLv = saveData.skills.goldUp || 0;
  const gCost = 15000 + gLv * 12000;
  openModal("📈 お皿単価UP道場（現在 +" + (gLv * 15) + "%）",
    "<div class='list-card'>" +
    "<div><strong>💰 お皿獲得単価UP（Lv." + gLv + " → +" + ((gLv + 1) * 15) + "%）</strong>" +
    "<div style='font-size:0.8rem;'>全お寿司の獲得単価が永続で+15%ずつ上昇！</div></div>" +
    "<button class='w-btn w-gold' " + (saveData.money < gCost ? "disabled" : "") + " onclick='buyGoldUp(" + gCost + ")'>" + gCost.toLocaleString() + "円</button>" +
    "</div>"
  );
};

window.buyGoldUp = function(cost) {
  if (saveData.money < cost) return;
  saveData.money -= cost;
  saveData.skills.goldUp = (saveData.skills.goldUp || 0) + 1;
  SFX.win();
  persist(true);
  window.openPriceUpModal();
};

window.feedPetRpg = function(cost, expAdd) {
  if (saveData.money < cost) return;
  saveData.money -= cost;
  saveData.pet = saveData.pet || { name: "シャリわんこ", lv: 1, exp: 0 };
  saveData.pet.exp = (saveData.pet.exp || 0) + expAdd;
  saveData.pet.lv = Math.min(99, Math.floor(saveData.pet.exp / 100) + 1);
  SFX.win();
  spawnParticles(new Array("#22c55e", "#facc15"), 35);
  persist(true);
  openFeature("pet");
};

setInterval(() => {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-price-up")) {
    const b = document.createElement("button");
    b.id = "btn-price-up";
    b.className = "corner-btn cb-gold";
    b.style.background = "linear-gradient(135deg,#d97706,#b45309)";
    b.style.color = "#fff";
    b.textContent = "📈 単価＆能力UP";
    b.onclick = window.openPriceUpModal;
    leftCorner.appendChild(b);
  }
}, 1000);

const _origOpenFeatureRpg = openFeature;
openFeature = function(type) {
  if (type === "match") { openOnlineRoomMatch(); return; }
  if (type === "pet") {
    const p = saveData.pet || { name: "シャリわんこ", lv: 1, exp: 0 };
    const stageName = p.lv >= 80 ? "👑 創世銀河寿司神龍" : (p.lv >= 50 ? "🐉 銀河寿司ドラゴン" : (p.lv >= 25 ? "⚡ 雷神イクラ白虎" : (p.lv >= 10 ? "🦊 黄金イクラ狐" : "🐶 シャリわんこ")));
    openModal("🐾 ペット育成＆単価ボーナス（Lv." + p.lv + " / 99）",
      "<div style='text-align:center;'>" + renderPetArt(p.lv) +
      "<div style='font-size:1.15rem;font-weight:900;color:#b45309;margin:6px 0;'>" + stageName + " (Lv." + p.lv + ")</div>" +
      "<div style='background:#fef3c7;padding:8px;border-radius:8px;margin-bottom:10px;font-size:0.9rem;'>現在効果：全お皿の獲得単価 <strong>+" + (p.lv * 2) + "% UP！</strong>（最大+198%）</div>" +
      "<div style='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;'>" +
      "<button class='w-btn w-green' " + (saveData.money < 15000 || p.lv >= 99 ? "disabled" : "") + " onclick='feedPetRpg(15000, 200)'>🍖 特上エサ (1.5万円 / +2Lv)</button>" +
      "<button class='w-btn w-gold' " + (saveData.money < 100000 || p.lv >= 99 ? "disabled" : "") + " onclick='feedPetRpg(100000, 1500)'>👑 黄金大トロ盛り (10万円 / +15Lv)</button>" +
      "</div></div>"
    );
    return;
  }
  _origOpenFeatureRpg(type);
};
// 1. 寿司タワーボタンを画面から完全削除
setInterval(() => {
  const tw = document.getElementById("btn-tower");
  if (tw) tw.remove();
}, 500);

// 2. メニューの「虹色召喚ガチャ」ボタンも新・全16種限界突破ガチャに直結
const _prevOpenFeature = openFeature;
openFeature = function(type) {
  if (type === "gacha" || type === "fighter") {
    renderFighterMenu();
    return;
  }
  _prevOpenFeature(type);
};

// 3. 勉強タイピング道場（4教科）を100%確実にタイピングできる直接入力エンジンに刷新
window.startStudyMode = function(subject) {
  const pool = (typeof STUDY_BANK !== "undefined" && STUDY_BANK[subject]) ? STUDY_BANK[subject] : new Array(
    { q: "図書館 (l______)", ans: "library", hint: "本を借りる場所" },
    { q: "環境 (e__________)", ans: "environment", hint: "自然や周りの状況" }
  );
  const isEng = subject === "english";
  let cur = null, eng = null, pos = 0, streak = 0, earned = 0;

  function nextQ() {
    cur = pool[Math.floor(Math.random() * pool.length)];
    pos = 0;
    eng = isEng ? null : createTypingEngine(cur.ans);
  }
  nextQ();

  function draw() {
    let doneStr = "", leftStr = "";
    if (isEng) {
      doneStr = cur.ans.slice(0, pos);
      leftStr = cur.ans.slice(pos);
    } else {
      const d = eng.getDisplay();
      doneStr = d.done;
      leftStr = d.left;
    }
    document.getElementById("modal-title").textContent = "📚 勉強タイピング道場（連続正解: " + streak + "問 / 獲得: " + earned.toLocaleString() + "円）";
    document.getElementById("modal-body").innerHTML =
      "<div style='background:#0f172a;color:#fff;border:3px solid #38bdf8;border-radius:12px;padding:16px;text-align:center;'>" +
      "<div style='font-size:0.85rem;color:#7dd3fc;margin-bottom:4px;'>ヒント: " + cur.hint + "</div>" +
      "<div style='font-size:1.45rem;font-weight:900;color:#fef08a;margin-bottom:10px;'>" + cur.q + "</div>" +
      "<div class='ro-target' style='font-size:1.6rem;letter-spacing:2px;'><span class='ro-done'>" + doneStr + "</span><span class='ro-left'>" + leftStr + "</span></div>" +
      "<div style='font-size:0.78rem;color:#94a3b8;margin-top:8px;'>※半角英数モードでキーボードをそのまま打ってください</div></div>" +
      "<div style='text-align:center;margin-top:10px;'><button class='w-btn w-gray' onclick='window._rpgKeyFn=null;openStudyMenu()'>← 教科選択へ戻る</button></div>";
    document.getElementById("modal-box").style.display = "flex";
  }

  window._rpgKeyFn = function(k) {
    if (isEng) {
      if (k.toLowerCase() === cur.ans[pos].toLowerCase()) {
        SFX.type(); pos++; saveData.totalTyped++;
        if (pos >= cur.ans.length) {
          SFX.eat(); streak++;
          const bonus = Math.floor((streak % 10 === 0 ? 15000 : 1500) * getAllPlayerBonusMultiplier());
          earned += bonus; saveData.money += bonus; persist(false);
          spawnParticles(new Array("#38bdf8", "#facc15"), 25);
          nextQ();
        }
        draw();
      } else { SFX.miss(); streak = 0; draw(); }
    } else {
      const res = eng.input(k);
      if (res === "ok" || res === "done") {
        SFX.type(); saveData.totalTyped++;
        if (res === "done") {
          SFX.eat(); streak++;
          const bonus = Math.floor((streak % 10 === 0 ? 15000 : 1200) * getAllPlayerBonusMultiplier());
          earned += bonus; saveData.money += bonus; persist(false);
          spawnParticles(new Array("#38bdf8", "#facc15"), 25);
          nextQ();
        }
        draw();
      } else { SFX.miss(); streak = 0; draw(); }
    }
  };
  draw();
};
