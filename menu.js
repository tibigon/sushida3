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
  box.textContent = "部屋 [" + code + "] で対戦相手の入室を待機中...";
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
      "<p style='margin-bottom:10px;'>あなた専用のパスワードを設定してください（暗号化保存されます）。</p>" +
      "<div style='display:flex;gap:8px;flex-wrap:wrap;'><input type='password' id='init-god-pass' class='name-input' placeholder='新しいパスワード(4文字以上)'>" +
      "<button class='w-btn w-gold' onclick='setupInitialGodPass()'>登録</button></div>"
    );
    return;
  }
  if (adminRole === "none") {
    openModal("最高権力者認証",
      "<p style='margin-bottom:10px;'>管理者パスワードを入力してください。</p>" +
      "<div style='display:flex;gap:8px;flex-wrap:wrap;'><input type='password' id='adm-pass-in' class='name-input' placeholder='パスワード'>" +
      "<button class='w-btn w-gold' onclick='checkAdminPass()'>認証</button></div>"
    );
    return;
  }
  const userEntries = Object.values(cloudCache.users || {});
  const userRows = userEntries.length ? userEntries.map(u => {
    const isBan = (cloudCache.banned || new Array()).includes(u.uid);
    return "<div class='list-card' style='flex-direction:column;align-items:stretch;'>" +
      "<div style='display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;'>" +
      "<div><strong>" + u.name + "</strong> (" + u.uid + ") " + (isBan ? "<span style='color:#dc2626;'>[BAN]</span>" : "") +
      "<div style='font-size:0.82rem;'>所持金: <strong>" + Number(u.money || 0).toLocaleString() + "円</strong> / 転生★" + (u.rebirth || 0) + " / 店舗Lv." + (u.shopLv || 1) + " / <b style='color:#0369a1;'>合言葉: [" + (u.pin || "未設定") + "]</b></div></div>" +
      "<div style='display:flex;gap:4px;'>" +
      "<button class='w-btn w-blue' style='padding:4px 8px;font-size:0.75rem;' onclick='adminEditUser(\"" + u.uid + "\")'>編集</button>" +
      "<button class='w-btn w-amber' style='padding:4px 8px;font-size:0.75rem;' onclick='adminToggleBan(\"" + u.uid + "\")'>" + (isBan ? "解除" : "BAN") + "</button>" +
      "<button class='w-btn w-red' style='padding:4px 8px;font-size:0.75rem;' onclick='adminDeleteUser(\"" + u.uid + "\")'>削除</button></div></div>" +
      "<div style='display:flex;gap:4px;flex-wrap:wrap;margin-top:6px;'>" +
      "<button class='w-btn w-gray' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + u.uid + "\",\"ink\")'>墨汁</button>" +
      "<button class='w-btn w-purple' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + u.uid + "\",\"speed\")'>超加速</button>" +
      "<button class='w-btn w-orange' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + u.uid + "\",\"combo\")'>コンボ破壊</button>" +
      "<button class='w-btn w-green' style='padding:3px 7px;font-size:0.72rem;' onclick='adminSendTroll(\"" + u.uid + "\",\"wasabi\")'>わさび</button></div></div>";
  }).join("") : "<p>登録ユーザーなし</p>";

  openModal("最高権力者パネル",
    "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;'>" +
    "<button class='w-btn w-gold' onclick='saveData.money+=1000000;SFX.win();persist(true);renderAdmin();'>+100万円</button>" +
    "<button class='w-btn w-purple' onclick='saveData.rebirth++;SFX.win();persist(true);renderAdmin();'>転生+1</button>" +
    "<button class='w-btn w-green' onclick='saveData.shopLv=8;SFX.win();persist(true);renderAdmin();'>店舗Lv.8</button>" +
    "<button class='w-btn w-orange' onclick='adminGiftAll()'>全員配布</button>" +
    "<button class='w-btn w-red' onclick='adminResetRanking()'>ランク初期化</button></div>" +
    "<div style='margin-bottom:10px;'><input id='adm-banner-txt' class='name-input' style='width:65%;' value='" + (cloudCache.banner || "") + "'> <button class='w-btn w-blue' onclick='adminUpdateBanner()'>バナー変更</button></div>" +
    "<div class='list-card'><div>授業ロック: <code>" + (cloudCache.schoolLockMode || "auto") + "</code></div><div style='display:flex;gap:4px;'><button class='w-btn w-blue' style='padding:4px 8px;font-size:0.78rem;' onclick='adminSetLock(\"auto\")'>自動</button><button class='w-btn w-red' style='padding:4px 8px;font-size:0.78rem;' onclick='adminSetLock(\"force_on\")'>ロック</button><button class='w-btn w-green' style='padding:4px 8px;font-size:0.78rem;' onclick='adminSetLock(\"force_off\")'>開放</button></div></div>" +
    "<div class='list-card'><div>PASS変更</div><div style='display:flex;gap:4px;'><input id='new-god-pass' type='password' class='name-input' style='width:140px;'><button class='w-btn w-gold' style='padding:4px 10px;' onclick='adminChangePass()'>保存</button></div></div>" +
    "<h3 style='margin:8px 0;'>プレイヤー・合言葉管理＆妨害</h3>" + userRows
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
  SFX.win(); alert("新しいパスワードを保存しました！");
}

async function adminEditUser(uid) {
  const u = (cloudCache.users || {})[uid];
  if (!u) return;
  const newMoney = prompt(u.name + " の新しい所持金:", u.money);
  if (newMoney === null || isNaN(Number(newMoney))) return;
  const newRebirth = prompt(u.name + " の転生回数:", u.rebirth || 0);
  if (newRebirth === null || isNaN(Number(newRebirth))) return;
  const newShop = prompt(u.name + " の店舗Lv(1〜8):", u.shopLv || 1);
  if (newShop === null || isNaN(Number(newShop))) return;
  const newPin = prompt(u.name + " の合言葉:", u.pin || "");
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
  SFX.win(); renderAdmin();
}

async function adminSendTroll(uid, type) {
  await pushCloud((db) => { db.trolls = db.trolls || {}; db.trolls[uid] = { id: "T_" + Date.now(), type: type, time: Date.now() }; });
  SFX.win(); notifyLane("妨害 [" + type + "] を送信しました！");
}
async function adminSetLock(mode) { await pushCloud((db) => { db.schoolLockMode = mode; }); SFX.win(); renderAdmin(); }
async function adminUpdateBanner() { const txt = document.getElementById("adm-banner-txt").value; await pushCloud((db) => { db.banner = txt; }); document.getElementById("top-banner").textContent = txt; alert("バナーを更新しました！"); }
async function adminGiftAll() { const val = prompt("全員配布金額:", "50000"); if (val === null || isNaN(Number(val))) return; const add = Number(val); await pushCloud((db) => { Object.values(db.users || {}).forEach(u => { u.money = Number(u.money || 0) + add; u.adminEditedAt = Date.now(); }); }); saveData.money += add; persist(false); SFX.win(); renderAdmin(); }
async function adminDeleteUser(uid) { if (!confirm("完全削除しますか？")) return; await pushCloud((db) => { delete db.users[uid]; db.ranking = (db.ranking || new Array()).filter(r => r.uid !== uid); }); SFX.miss(); renderAdmin(); }
async function adminToggleBan(uid) { await pushCloud((db) => { db.banned = db.banned || new Array(); if (db.banned.includes(uid)) db.banned = db.banned.filter(x => x !== uid); else db.banned.push(uid); }); renderAdmin(); }
async function adminResetRanking() { if (!confirm("ランキング初期化？")) return; await pushCloud((db) => { db.ranking = new Array(); }); alert("初期化しました！"); }

const OWNER_KEY = "sushida3_is_owner_device";
function updateAdminButtonVisibility() {
  const isUrlOwner = new URLSearchParams(window.location.search).get("owner") === "1" || new URLSearchParams(window.location.search).get("setup") === "owner";
  if (isUrlOwner) localStorage.setItem(OWNER_KEY, "true");
  const isOwnerDevice = localStorage.getItem(OWNER_KEY) === "true";
  const box = document.getElementById("admin-corner");
  if (box) box.style.display = (adminRole !== "none" || isOwnerDevice || isUrlOwner) ? "flex" : "none";
}
let ownerTapCount = 0, ownerTapTimer = null;
function secretOwnerTap() { ownerTapCount++; clearTimeout(ownerTapTimer); ownerTapTimer = setTimeout(() => { ownerTapCount = 0; }, 2000); if (ownerTapCount >= 5) { ownerTapCount = 0; localStorage.setItem(OWNER_KEY, "true"); updateAdminButtonVisibility(); openFeature("admin"); } }

persist(true); pullCloud(); updateAdminButtonVisibility();
setInterval(() => { pullCloud(); checkSchoolTimeLock(); }, 6000);
