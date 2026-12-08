// 1. 普通のガチャ専用「伝説の家宝・神具図鑑（全15種）」※ファイターガチャとは完全別枠！
const HEIRLOOM_DEX_15 = new Array(
  { id: "hm_1",  name: "職人の竹巻きす",       rarity: "N",   bonus: 5,   desc: "お皿単価 +5%" },
  { id: "hm_2",  name: "檜の特製まな板",       rarity: "N",   bonus: 8,   desc: "お皿単価 +8%" },
  { id: "hm_3",  name: "江戸前・朱塗り醤油皿", rarity: "N",   bonus: 10,  desc: "お皿単価 +10%" },
  { id: "hm_4",  name: "本わさび専用おろし金", rarity: "R",   bonus: 15,  desc: "お皿単価 +15%" },
  { id: "hm_5",  name: "有田焼・大漁湯呑み",   rarity: "R",   bonus: 20,  desc: "お皿単価 +20%" },
  { id: "hm_6",  name: "関孫六・鋼の柳刃包丁", rarity: "SR",  bonus: 30,  desc: "お皿単価 +30%" },
  { id: "hm_7",  name: "純銀製の寿司下駄",     rarity: "SR",  bonus: 35,  desc: "お皿単価 +35%" },
  { id: "hm_8",  name: "黄金のしゃもじ",       rarity: "SR",  bonus: 45,  desc: "お皿単価 +45%" },
  { id: "hm_9",  name: "竜宮城の真珠大皿",     rarity: "SSR", bonus: 65,  desc: "お皿単価 +65%" },
  { id: "hm_10", name: "大間マグロ黄金トロフィー", rarity: "SSR", bonus: 80, desc: "お皿単価 +80%" },
  { id: "hm_11", name: "人間国宝の秘伝タレ壺", rarity: "SSR", bonus: 100, desc: "お皿単価 +100%" },
  { id: "hm_12", name: "天照の包丁・極み",     rarity: "UR",  bonus: 150, desc: "お皿単価 +150%" },
  { id: "hm_13", name: "海神ポセイドンの三叉槍", rarity: "UR", bonus: 200, desc: "お皿単価 +200%" },
  { id: "hm_14", name: "銀河宇宙マグロ王冠",   rarity: "LR",  bonus: 300, desc: "お皿単価 +300%" },
  { id: "hm_15", name: "創世神・無限寿司の巻物", rarity: "LR", bonus: 500, desc: "お皿単価 +500%（6倍！）" }
);

function getHeirloomTotalBonus() {
  saveData.gachaBox = saveData.gachaBox || new Array();
  let sum = 0;
  saveData.gachaBox.forEach(id => {
    const item = HEIRLOOM_DEX_15.find(x => x.id === id);
    if (item) sum += item.bonus;
  });
  return sum;
}

window.renderHeirloomGachaHub = function() {
  saveData.gachaBox = saveData.gachaBox || new Array();
  const totalB = getHeirloomTotalBonus();
  const rCol = { N: "#475569", R: "#0284c7", SR: "#7c3aed", SSR: "#d97706", UR: "#dc2626", LR: "#db2777" };
  const listHtml = HEIRLOOM_DEX_15.map(h => {
    const has = saveData.gachaBox.includes(h.id);
    return "<div class='list-card' style='opacity:" + (has ? "1" : "0.55") + ";background:" + (has ? "#fffbeb" : "#f1f5f9") + ";'>" +
      "<div><span style='background:" + rCol[h.rarity] + ";color:#fff;padding:2px 6px;border-radius:4px;font-size:0.75rem;'>" + h.rarity + "</span> " +
      "<strong>" + (has ? h.name : "？？？未発見の家宝") + "</strong> <span style='color:#b45309;font-size:0.82rem;'>(" + h.desc + ")</span></div>" +
      "<span>" + (has ? "✅ 所持済" : "未所持") + "</span></div>";
  }).join("");

  openModal("🎰 普通のガチャ：伝説の家宝＆神具図鑑（全15種）",
    "<div style='background:linear-gradient(135deg,#78350f,#b45309);color:#fff;padding:12px;border-radius:12px;text-align:center;margin-bottom:12px;border:2px solid #facc15;'>" +
    "<div style='font-size:1rem;font-weight:bold;color:#fef08a;'>所持家宝の合計単価ボーナス：現在 ＋" + totalB + "% UP！</div>" +
    "<p style='font-size:0.8rem;margin:4px 0 8px;'>家宝は持っているだけで全効果が重複加算！被った場合は売却ボーナス＋15,000円還元！</p>" +
    "<div style='display:flex;gap:8px;justify-content:center;flex-wrap:wrap;'>" +
    "<button class='w-btn w-gold' " + (saveData.money < 25000 ? "disabled" : "") + " onclick='pullHeirloomBox(1)'>🎰 家宝ガチャ 1回 (25,000円)</button>" +
    "<button class='w-btn w-red' " + (saveData.money < 220000 ? "disabled" : "") + " onclick='pullHeirloomBox(10)'>✨ 家宝10連ガチャ (220,000円)</button></div></div>" +
    listHtml
  );
};

window.pullHeirloomBox = function(times) {
  const cost = times === 10 ? 220000 : 25000;
  if (saveData.money < cost) return;
  saveData.money -= cost;
  saveData.gachaBox = saveData.gachaBox || new Array();
  const logs = new Array();
  for (let i = 0; i < times; i++) {
    const r = Math.random() * 100;
    let rar = "N";
    if (r < 2) rar = "LR";
    else if (r < 8) rar = "UR";
    else if (r < 22) rar = "SSR";
    else if (r < 50) rar = "SR";
    else if (r < 78) rar = "R";
    const pool = HEIRLOOM_DEX_15.filter(x => x.rarity === rar);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!saveData.gachaBox.includes(pick.id)) {
      saveData.gachaBox.push(pick.id);
      logs.push("🎉 NEW! [" + pick.rarity + "] " + pick.name + "（" + pick.desc + "）");
    } else {
      saveData.money += 15000;
      logs.push("💰 被り還元 +15,000円（[" + pick.rarity + "] " + pick.name + "）");
    }
  }
  SFX.win(); spawnParticles(new Array("#facc15", "#f97316", "#38bdf8"), 50); persist(true);
  alert("🎰 家宝ガチャ結果：\n" + logs.join("\n"));
  window.renderHeirloomGachaHub();
};

// 2. 単価＆能力UP道場（最大 Lv.1,000 まで大幅解放！まとめ買い対応）
window.openPriceUpModal = function() {
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  const gLv = saveData.skills.goldUp || 0;
  const tLv = saveData.skills.timeUp || 0;
  const aLv = saveData.skills.atkUp || 0;
  const gCost = 5000 + gLv * 1500;
  const tCost = 10000 + tLv * 2500;
  const aCost = 5000 + aLv * 1500;

  openModal("📈 単価＆能力UP道場（最大 Lv.1,000 解放！）",
    "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div><strong>💰 お皿獲得単価UP（Lv." + gLv + " / 1,000）</strong>" +
    "<div style='font-size:0.8rem;color:#b45309;'>現在効果: 全お皿単価 <strong>+" + (gLv * 10) + "% UP！</strong></div></div>" +
    "<div style='display:flex;gap:4px;'>" +
    "<button class='w-btn w-gold' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"goldUp\",1,5000,1500)'>+1Lv (" + gCost.toLocaleString() + "円)</button>" +
    "<button class='w-btn w-orange' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"goldUp\",10,5000,1500)'>+10Lv</button>" +
    "<button class='w-btn w-red' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"goldUp\",100,5000,1500)'>+100Lv</button></div></div>" +

    "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div><strong>⏱️ 制限時間延長（Lv." + tLv + " / 1,000）</strong>" +
    "<div style='font-size:0.8rem;color:#0369a1;'>現在効果: 制限時間 <strong>+" + (tLv * 2) + "秒 延長！</strong></div></div>" +
    "<div style='display:flex;gap:4px;'>" +
    "<button class='w-btn w-blue' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"timeUp\",1,10000,2500)'>+1Lv (" + tCost.toLocaleString() + "円)</button>" +
    "<button class='w-btn w-purple' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"timeUp\",10,10000,2500)'>+10Lv</button></div></div>" +

    "<div class='list-card' style='flex-wrap:wrap;gap:6px;'><div><strong>⚔️ 包丁攻撃力UP（Lv." + aLv + " / 1,000）</strong>" +
    "<div style='font-size:0.8rem;color:#b91c1c;'>現在効果: RPG＆アビス攻撃力 <strong>+" + (aLv * 20) + "% UP！</strong></div></div>" +
    "<div style='display:flex;gap:4px;'>" +
    "<button class='w-btn w-red' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"atkUp\",1,5000,1500)'>+1Lv (" + aCost.toLocaleString() + "円)</button>" +
    "<button class='w-btn w-amber' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"atkUp\",10,5000,1500)'>+10Lv</button>" +
    "<button class='w-btn w-purple' style='padding:6px 10px;' onclick='bulkUpgradeSkill(\"atkUp\",100,5000,1500)'>+100Lv</button></div></div>"
  );
};

window.bulkUpgradeSkill = function(key, times, base, step) {
  saveData.skills = saveData.skills || { atkUp: 0, timeUp: 0, goldUp: 0 };
  let bought = 0;
  for (let i = 0; i < times; i++) {
    const cur = saveData.skills[key] || 0;
    if (cur >= 1000) break;
    const cost = base + cur * step;
    if (saveData.money < cost) break;
    saveData.money -= cost;
    saveData.skills[key] = cur + 1;
    bought++;
  }
  if (bought > 0) { SFX.win(); persist(true); window.openPriceUpModal(); }
  else { SFX.miss(); alert("所持金が足りません！"); }
};
// 3. 完全放置アルバイト経営＆働いている風景ライブシステム
const STAFF_ROSTER = new Array(
  { id: "st_1", name: "見習いホールスタッフ", icon: "🧑‍🍳", baseCost: 5000,   incomePerSec: 120 },
  { id: "st_2", name: "ベテラン高速皿洗い",   icon: "🧼", baseCost: 25000,  incomePerSec: 650 },
  { id: "st_3", name: "江戸前・熟練板前職人", icon: "🔪", baseCost: 100000, incomePerSec: 2800 },
  { id: "st_4", name: "超特急バイク配達隊長", icon: "🛵", baseCost: 400000, incomePerSec: 12000 },
  { id: "st_5", name: "全自動寿司握りロボ",   icon: "🤖", baseCost: 1500000,incomePerSec: 48000 },
  { id: "st_6", name: "銀河AI寿司総支配人",   icon: "👑", baseCost: 6000000,incomePerSec: 200000 }
);

function getTotalIdleIncomePerSec() {
  saveData.staffLvs = saveData.staffLvs || {};
  let sum = 0;
  STAFF_ROSTER.forEach(s => {
    const lv = saveData.staffLvs[s.id] || 0;
    sum += s.incomePerSec * lv;
  });
  return sum;
}

// 毎秒自動でお金が増える放置ループ＆閉じている間のオフライン報酬計算
setInterval(() => {
  if (typeof saveData === "undefined") return;
  const inc = getTotalIdleIncomePerSec();
  if (inc > 0) {
    saveData.money += inc;
    saveData.lastIdleTick = Date.now();
    if (typeof updateAllUI === "function") updateAllUI();
  }
}, 1000);

setTimeout(() => {
  if (typeof saveData === "undefined") return;
  const inc = getTotalIdleIncomePerSec();
  if (inc > 0 && saveData.lastIdleTick) {
    const elapsedSec = Math.min(3600 * 6, Math.floor((Date.now() - saveData.lastIdleTick) / 1000));
    if (elapsedSec >= 10) {
      const offlineEarn = Math.floor(inc * elapsedSec * 0.5);
      saveData.money += offlineEarn;
      saveData.lastIdleTick = Date.now();
      persist(true);
      alert("🏪 おかえりなさい！留守中にアルバイトたちが働いて +" + offlineEarn.toLocaleString() + "円 稼いでくれました！");
    }
  }
}, 2500);

window.renderIdleBaitOffice = function() {
  saveData.staffLvs = saveData.staffLvs || {};
  const perSec = getTotalIdleIncomePerSec();

  // 働いている風景（SVG＋CSSアニメーション舞台）
  const activeWorkers = STAFF_ROSTER.filter(s => (saveData.staffLvs[s.id] || 0) > 0);
  const sceneWorkersHtml = activeWorkers.length
    ? activeWorkers.map((s, idx) =>
        "<div style='display:inline-flex;flex-direction:column;align-items:center;margin:0 8px;animation:workerBounce " + (0.6 + (idx % 3) * 0.2) + "s infinite alternate;'>" +
        "<div style='font-size:2rem;'>" + s.icon + "</div>" +
        "<div style='background:#facc15;color:#1c1917;font-size:0.68rem;font-weight:bold;padding:1px 6px;border-radius:99px;'>Lv." + saveData.staffLvs[s.id] + " 稼働中</div></div>"
      ).join("")
    : "<div style='color:#cbd5e1;font-size:0.85rem;padding:16px;'>まだスタッフがいません！下でアルバイトを雇うとお店で働き始めます！</div>";

  const styleTag = "<style>@keyframes workerBounce{from{transform:translateY(0px) rotate(-4deg);}to{transform:translateY(-8px) rotate(4deg);}}</style>";
  const sceneBox = styleTag +
    "<div style='background:linear-gradient(180deg,#78350f,#451a03);border:3px solid #facc15;border-radius:12px;padding:10px;margin-bottom:12px;text-align:center;position:relative;overflow:hidden;'>" +
    "<div style='font-size:0.82rem;color:#fef08a;font-weight:bold;margin-bottom:6px;'>🏮 営業中の店内ライブ風景（自動収入: <span style='color:#4ade80;font-size:1.05rem;'>+" + perSec.toLocaleString() + " 円 / 毎秒</span>）</div>" +
    "<div style='background:#fffbeb;border-radius:8px;padding:10px 4px;border-bottom:6px solid #d97706;min-height:76px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;'>" +
    sceneWorkersHtml + "</div>" +
    "<div style='font-size:0.75rem;color:#fde68a;margin-top:4px;'>🍣 カウンターでお客さんにお寿司を提供中…画面を閉じても自動稼働！</div></div>";

  const rowsHtml = STAFF_ROSTER.map(s => {
    const lv = saveData.staffLvs[s.id] || 0;
    const cost = Math.floor(s.baseCost * Math.pow(1.25, lv));
    return "<div class='list-card' style='flex-wrap:wrap;gap:6px;'>" +
      "<div><span style='font-size:1.3rem;'>" + s.icon + "</span> <strong>" + s.name + "</strong> <span style='color:#b45309;font-weight:bold;'>(Lv." + lv + ")</span>" +
      "<div style='font-size:0.8rem;color:#15803d;'>収入: +" + (s.incomePerSec * lv).toLocaleString() + "円/秒（次Lvで +" + s.incomePerSec.toLocaleString() + "円/秒UP）</div></div>" +
      "<button class='w-btn w-green' " + (saveData.money < cost ? "disabled" : "") + " onclick='hireOrUpgradeStaff(\"" + s.id + "\"," + cost + ")'>" +
      (lv === 0 ? "雇用する" : "LvUP") + " (" + cost.toLocaleString() + "円)</button></div>";
  }).join("");

  openModal("💼 放置アルバイト雇用＆店内ライブ経営", sceneBox + rowsHtml);
};

window.hireOrUpgradeStaff = function(id, cost) {
  if (saveData.money < cost) return;
  saveData.money -= cost;
  saveData.staffLvs = saveData.staffLvs || {};
  saveData.staffLvs[id] = (saveData.staffLvs[id] || 0) + 1;
  saveData.lastIdleTick = Date.now();
  SFX.win(); spawnParticles(new Array("#22c55e", "#facc15"), 25); persist(true);
  window.renderIdleBaitOffice();
};

// 4. 普通のガチャ（家宝）とファイターガチャを完全別枠に分離＆新メニュー開発は別ボタンへ
const _origOpenFeatureEmpire = openFeature;
openFeature = function(type) {
  if (type === "gacha") {
    window.renderHeirloomGachaHub();
    return;
  }
  if (type === "fighter") {
    renderFighterMenu();
    return;
  }
  if (type === "bait") {
    window.renderIdleBaitOffice();
    return;
  }
  _origOpenFeatureEmpire(type);
};
