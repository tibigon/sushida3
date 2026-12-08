let ownerTapCount = 0;
function secretOwnerTap() {
  ownerTapCount++;
  if (ownerTapCount >= 5) {
    ownerTapCount = 0;
    const box = document.getElementById("admin-corner");
    if (box) {
      box.style.display = "flex";
      box.innerHTML = "<button class='corner-btn cb-gold' onclick='openAdminHub()'>👑 管理者認証</button>";
    }
    SFX.win();
  }
}

function openModal(title, html) {
  clearInterval(activeInterval);
  activeInterval = null;
  battleHook = null;
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = html;
  document.getElementById("modal-box").style.display = "flex";
}

function closeModal() {
  clearInterval(activeInterval);
  activeInterval = null;
  battleHook = null;
  document.getElementById("modal-box").style.display = "none";
}

const HEIRLOOMS = new Array(
  { id: "h_1", name: "黄金のしゃもじ", rarity: "SSR", bonus: "+15%" },
  { id: "h_2", name: "竜宮の真珠皿", rarity: "SSR", bonus: "+20%" },
  { id: "h_3", name: "天照の包丁・極", rarity: "UR", bonus: "+40%" },
  { id: "h_4", name: "銀河宇宙マグロ王冠", rarity: "UR", bonus: "+60%" },
  { id: "h_5", name: "江戸前職人の魂", rarity: "SR", bonus: "+10%" }
);

function renderGachaFeature() {
  saveData.gachaBox = saveData.gachaBox || new Array();
  const list = HEIRLOOMS.map(h => {
    const has = saveData.gachaBox.includes(h.id);
    return "<div class='list-card'><div><span style='background:" + (h.rarity === "UR" ? "#dc2626" : "#7c3aed") + ";color:#fff;font-size:0.72rem;padding:2px 6px;border-radius:4px;'>" + h.rarity + "</span> " +
      "<strong>" + h.name + "</strong> (" + h.bonus + ")</div><span>" + (has ? "✅ 所持済" : "未所持") + "</span></div>";
  }).join("");
  openModal("🎰 虹色召喚ガチャ＆家宝図鑑",
    "<div style='text-align:center;margin-bottom:12px;'>" +
    "<button class='w-btn w-gold' style='font-size:1.05rem;padding:10px 24px;' " + (saveData.money < 30000 ? "disabled" : "") + " onclick='pullHeirloomGacha()'>🎰 虹色召喚を引く (1回 30,000円)</button></div>" + list
  );
}

function pullHeirloomGacha() {
  if (saveData.money < 30000) return;
  saveData.money -= 30000;
  saveData.gachaBox = saveData.gachaBox || new Array();
  const pick = HEIRLOOMS[Math.floor(Math.random() * HEIRLOOMS.length)];
  if (!saveData.gachaBox.includes(pick.id)) saveData.gachaBox.push(pick.id);
  SFX.win();
  spawnParticles(new Array("#facc15", "#a855f7", "#ef4444"), 45);
  persist(true);
  alert("🎰 虹色召喚結果：『[" + pick.rarity + "] " + pick.name + "』を獲得！");
  renderGachaFeature();
}

function renderArenaFeature() {
  openModal("⚔️ 寿司王座アリーナ（レート戦）",
    "<div style='background:#1e1b18;color:#fef08a;padding:14px;border-radius:12px;text-align:center;margin-bottom:12px;'>" +
    "<div style='font-size:1.3rem;font-weight:900;'>現在レート: " + (saveData.arenaRating || 1000) + "</div>" +
    "<p style='font-size:0.85rem;color:#fff;margin:6px 0;'>ライバル寿司職人と60秒スコア対決！勝利でレート+35＆賞金5万円！</p>" +
    "<button class='w-btn w-red' style='padding:10px 22px;' onclick='closeModal();startGame(\"normal\",{label:\"⚔️ 王座アリーナ対戦中\",target:" + Math.floor((saveData.arenaRating || 1000) * 6) + ",roomCode:\"ARENA\"})'>⚔️ アリーナ出撃！</button></div>"
  );
}
function renderShopUpgrade() {
  const rows = SHOPS.map(s => {
    const owned = saveData.shopLv >= s.lv;
    const isNext = saveData.shopLv + 1 === s.lv;
    return "<div class='list-card'><div><strong>Lv." + s.lv + " " + s.name + "</strong> (お皿単価 +" + s.bonus + "%)</div>" +
      "<button class='w-btn " + (owned ? "w-gray" : "w-green") + "' " + (!isNext || saveData.money < s.cost ? "disabled" : "") +
      " onclick='saveData.money-=" + s.cost + ";saveData.shopLv=" + s.lv + ";SFX.win();persist(true);renderShopUpgrade();'>" +
      (owned ? "解放済" : s.cost.toLocaleString() + "円") + "</button></div>";
  }).join("");
  openModal("🏪 お店の拡張（全8段階）", rows);
}

function renderJobMenu() {
  const rows = Object.entries(JOBS).map(([k, j]) => {
    const active = saveData.job === k;
    const locked = j.reqRebirth && saveData.rebirth < j.reqRebirth;
    return "<div class='list-card'><div><strong>" + j.name + "</strong><div style='font-size:0.8rem;color:#555;'>" + j.desc + "</div></div>" +
      "<button class='w-btn " + (active ? "w-red" : "w-purple") + "' " + (active || locked ? "disabled" : "") +
      " onclick='saveData.job=\"" + k + "\";SFX.win();persist(true);renderJobMenu();'>" + (active ? "転職済" : (locked ? "転生★" + j.reqRebirth + "必要" : "転職する")) + "</button></div>";
  }).join("");
  openModal("🔪 職業チェンジ", rows);
}

function renderFighterMenu() {
  const list = (saveData.fighters || new Array()).map(f =>
    "<div class='list-card' style='display:flex;align-items:center;gap:10px;'>" + renderFighterArt(f.id) +
    "<div><strong>[" + f.rarity + "] " + f.name + "</strong> (Lv." + f.lv + " / 攻撃:" + (f.atk * f.lv) + ")</div></div>"
  ).join("");
  openModal("🐉 ファイターガチャ＆育成",
    "<div style='text-align:center;margin-bottom:10px;'>" +
    "<button class='w-btn w-red' " + (saveData.money < 20000 ? "disabled" : "") + " onclick='pullFighter()'>🎲 ファイターガチャ (20,000円)</button></div>" + list
  );
}

function pullFighter() {
  if (saveData.money < 20000) return;
  saveData.money -= 20000;
  const pool = new Array(
    { id: "f_init", name: "見習い寿司ファイター", rarity: "N", atk: 50, lv: 1 },
    { id: "f_salmon", name: "炙りサーモン侍", rarity: "SR", atk: 140, lv: 1 },
    { id: "f_otoro", name: "大トロ剣豪", rarity: "SSR", atk: 320, lv: 1 },
    { id: "f_dragon", name: "銀河宇宙寿司ドラゴン", rarity: "UR", atk: 750, lv: 1 }
  );
  const pick = pool[Math.floor(Math.random() * pool.length)];
  saveData.fighters.push(Object.assign({}, pick));
  SFX.win(); persist(true); alert("『[" + pick.rarity + "] " + pick.name + "』を仲間にしました！");
  renderFighterMenu();
}

function renderPetMenu() {
  const p = saveData.pet || { name: "シャリわんこ", lv: 1, exp: 0 };
  const stageName = p.lv >= 15 ? "銀河寿司ドラゴン" : (p.lv >= 6 ? "黄金イクラ狐" : "シャリわんこ");
  openModal("🐾 ペット育成（現在 Lv." + p.lv + "『" + stageName + "』）",
    "<div style='text-align:center;'>" + renderPetArt(p.lv) +
    "<p style='margin:8px 0;'>経験値: " + (p.exp || 0) + " EXP（Lv.6で進化 / Lv.15で最終進化！）</p>" +
    "<button class='w-btn w-green' " + (saveData.money < 15000 ? "disabled" : "") + " onclick='saveData.money-=15000;saveData.pet.exp+=150;saveData.pet.lv=Math.min(20,Math.floor(saveData.pet.exp/100)+1);SFX.win();persist(true);renderPetMenu();'>🍖 特上エサをあげる (15,000円 / +150EXP)</button></div>"
  );
}

function renderZukanMenu() {
  saveData.zukan = saveData.zukan || {};
  const rows = SUSHI_DEX.map(s => {
    const z = saveData.zukan[s.id] || { count: 0, star: 0 };
    return "<div class='list-card' style='display:flex;align-items:center;gap:10px;'>" + renderSushiPlateArt(s.svg, s.plateTier) +
      "<div><strong>" + s.name + "</strong> (" + s.p + "円)<div style='font-size:0.82rem;color:#b45309;'>食べた数: " + z.count + "皿 / ★" + z.star + "</div></div></div>";
  }).join("");
  openModal("📖 寿司ネタ図鑑（全30種）", rows);
}
function renderQuestAndRebirth() {
  const rb = saveData.rebirth || 0;
  const cost = 100000 + rb * 50000;
  const canRb = rb < 100 && saveData.money >= cost;
  const nextMul = (1 + (rb + 1) * 0.5).toFixed(1);

  const html =
    "<div style='background:linear-gradient(135deg,#312e81,#1e1b4b);color:#fff;border:3px solid #facc15;border-radius:12px;padding:14px;text-align:center;margin-bottom:12px;'>" +
    "<div style='font-size:1.3rem;font-weight:900;color:#fef08a;'>⭐ 転生システム（上限 ★100 解放！）</div>" +
    "<div style='margin:6px 0;font-size:1.05rem;'>現在の転生: <strong>★" + rb + " / 100</strong>（お皿単価 <strong>" + (1 + rb * 0.5).toFixed(1) + "倍</strong>）</div>" +
    "<p style='font-size:0.83rem;color:#cbd5e1;margin-bottom:10px;'>転生すると所持金と店舗Lvはリセットされますが、全お皿の獲得単価が永続で <strong>+0.5倍ずつ（最大 51.0倍！）</strong> 跳ね上がります！</p>" +
    (rb >= 100
      ? "<div style='color:#4ade80;font-weight:bold;font-size:1.1rem;'>👑 転生MAX ★100（51.0倍）達成済！</div>"
      : "<button class='w-btn w-gold' style='font-size:1.05rem;padding:10px 22px;' " + (!canRb ? "disabled" : "") + " onclick='doRebirth100(" + cost + ")'>⭐ 転生する (必要資金: " + cost.toLocaleString() + "円 → 次 " + nextMul + "倍)</button>") +
    "</div>" +
    "<div class='list-card'><div><strong>🎁 デイリーログインボーナス</strong><div style='font-size:0.8rem;'>1日1回 +30,000円 支給！</div></div>" +
    "<button class='w-btn w-green' " + (saveData.dailyDone ? "disabled" : "") + " onclick='saveData.dailyDone=true;saveData.money+=30000;SFX.win();persist(true);renderQuestAndRebirth();'>" + (saveData.dailyDone ? "受取済" : "受け取る") + "</button></div>";
  openModal("⭐ 転生（上限★100）・実績・デイリー", html);
}

function doRebirth100(cost) {
  if (saveData.rebirth >= 100 || saveData.money < cost) return;
  if (!confirm("所持金と店舗Lvをリセットして転生 ★" + (saveData.rebirth + 1) + " に進化しますか？")) return;
  saveData.money = 10000;
  saveData.shopLv = 1;
  saveData.rebirth = Math.min(100, (saveData.rebirth || 0) + 1);
  if (saveData.rebirth >= 100 && !saveData.titles.includes("転生★100・銀河創世神")) saveData.titles.push("転生★100・銀河創世神");
  SFX.win();
  spawnParticles(new Array("#facc15", "#a855f7", "#38bdf8"), 60);
  persist(true);
  alert("🎉 転生 ★" + saveData.rebirth + " 達成！お皿単価が " + (1 + saveData.rebirth * 0.5).toFixed(1) + "倍 になりました！");
  renderQuestAndRebirth();
}

async function renderRankingMenu() {
  openModal("🏆 全国3部門 TOP10 ランキング", "<p>ランキング集計中...</p>");
  await pullCloud();
  const users = Object.values(cloudCache.users || {});
  const byMoney = users.slice().sort((a, b) => (b.money || 0) - (a.money || 0)).slice(0, 10);
  const byRb = users.slice().sort((a, b) => (b.rebirth || 0) - (a.rebirth || 0)).slice(0, 10);
  const byTyped = users.slice().sort((a, b) => (b.totalTyped || 0) - (a.totalTyped || 0)).slice(0, 10);

  const mkList = (arr, fmt) => arr.map((u, i) => "<div style='padding:4px 0;border-bottom:1px dashed #e2e8f0;'>#" + (i + 1) + " <strong>" + u.name + "</strong> : " + fmt(u) + "</div>").join("") || "データなし";
  openModal("🏆 全国3部門 TOP10 ランキング",
    "<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;font-size:0.86rem;'>" +
    "<div style='background:#fffbeb;padding:10px;border-radius:10px;border:1px solid #fcd34d;'><strong>💰 大富豪部門</strong>" + mkList(byMoney, u => Number(u.money || 0).toLocaleString() + "円") + "</div>" +
    "<div style='background:#f5f3ff;padding:10px;border-radius:10px;border:1px solid #c4b5fd;'><strong>⭐ 転生★部門</strong>" + mkList(byRb, u => "★" + (u.rebirth || 0)) + "</div>" +
    "<div style='background:#f0fdf4;padding:10px;border-radius:10px;border:1px solid #86efac;'><strong>⌨️ 累計打鍵部門</strong>" + mkList(byTyped, u => Number(u.totalTyped || 0).toLocaleString() + "打") + "</div></div>"
  );
}

function openFeature(type) {
  if (type === "gacha") { renderGachaFeature(); return; }
  if (type === "arena") { renderArenaFeature(); return; }
  if (type === "shopUpgrade") { renderShopUpgrade(); return; }
  if (type === "job") { renderJobMenu(); return; }
  if (type === "fighter") { renderFighterMenu(); return; }
  if (type === "pet") { renderPetMenu(); return; }
  if (type === "zukan") { renderZukanMenu(); return; }
  if (type === "quest") { renderQuestAndRebirth(); return; }
  if (type === "ranking") { renderRankingMenu(); return; }
  if (type === "slot") {
    openModal("🎰 江戸前パチスロ（1回 5,000円）",
      "<div style='text-align:center;'><div id='slot-reels' style='display:flex;justify-content:center;gap:12px;margin:12px 0;'>" +
      renderSlotSymbolArt(0) + renderSlotSymbolArt(1) + renderSlotSymbolArt(2) + "</div>" +
      "<button class='w-btn w-gold' style='font-size:1.1rem;padding:10px 26px;' " + (saveData.money < 5000 ? "disabled" : "") + " onclick='spinSushiSlot()'>🎰 レバーを叩く！(5,000円)</button></div>"
    );
    return;
  }
  if (type === "derby") {
    openModal("🏇 江戸前寿司ダービー（1回 10,000円）",
      "<p style='margin-bottom:10px;'>1着になるお寿司を予想しよう！的中すると<strong>配当 40,000円</strong>！</p>" +
      "<div style='display:flex;gap:8px;flex-wrap:wrap;justify-content:center;'>" +
      new Array("①大トロ号", "②サーモン号", "③黄金ウニ号", "④大ボタンエビ号").map((n, i) => "<button class='w-btn w-green' onclick='runSushiDerby(" + i + ",\"" + n + "\")'>" + n + "に賭ける</button>").join("") + "</div>"
    );
    return;
  }
  if (type === "titles") {
    const list = (saveData.titles || new Array("駆け出し板前")).map(t => "<div class='list-card'><strong>🏅 " + t + "</strong></div>").join("");
    openModal("🏅 獲得称号図鑑", list);
    return;
  }
  if (type === "dungeon" || type === "boss" || type === "match" || type === "bait" || type === "interior") {
    openModal("⚔️ 特別モード",
      "<p style='margin-bottom:10px;'>特別コースで高額賞金を狙おう！</p>" +
      "<button class='w-btn w-purple' onclick='closeModal();startGame(\"hard\")'>🔥 特別バトル出撃！(高級コース)</button>"
    );
  }
}

function spinSushiSlot() {
  if (saveData.money < 5000) return;
  saveData.money -= 5000;
  const r1 = Math.floor(Math.random() * 5), r2 = Math.floor(Math.random() * 5), r3 = Math.floor(Math.random() * 5);
  document.getElementById("slot-reels").innerHTML = renderSlotSymbolArt(r1) + renderSlotSymbolArt(r2) + renderSlotSymbolArt(r3);
  if (r1 === r2 && r2 === r3) {
    const win = r1 === 0 ? 150000 : 50000;
    saveData.money += win; SFX.win(); spawnParticles(new Array("#facc15", "#ef4444"), 45);
    alert("🎉 777 大当たり！！ +" + win.toLocaleString() + "円 獲得！");
  } else { SFX.miss(); }
  persist(true);
}

function runSushiDerby(pickIdx, pickName) {
  if (saveData.money < 10000) { alert("所持金が10,000円足りません！"); return; }
  saveData.money -= 10000;
  const winIdx = Math.floor(Math.random() * 4);
  const names = new Array("①大トロ号", "②サーモン号", "③黄金ウニ号", "④大ボタンエビ号");
  if (pickIdx === winIdx) {
    saveData.money += 40000; SFX.win(); spawnParticles(new Array("#22c55e", "#facc15"), 40);
    alert("🎉 1着は『" + names[winIdx] + "』！予想的中！ +40,000円 獲得！");
  } else {
    SFX.miss(); alert("残念！1着は『" + names[winIdx] + "』でした…");
  }
  persist(true);
}

updateAllUI();
