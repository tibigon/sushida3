const BAIT_WORDS = {
  hall: new Array(
    { name: "いらっしゃいませ！", kana: "いらっしゃいませ" },
    { name: "あがり一丁入ります！", kana: "あがりいっちょうはいります" },
    { name: "お皿を片付けます", kana: "おさらをかたづけます" },
    { name: "ガリとわさび追加", kana: "がりとわさびついか" },
    { name: "お会計ありがとうございます", kana: "おかいけいありがとうございます" },
    { name: "特上おまかせ一丁！", kana: "とくじょうおまかせいっちょう" },
    { name: "醤油さしを補充する", kana: "しょうゆさしをほじゅうする" },
    { name: "テーブルをピカピカに拭く", kana: "てーぶるをぴかぴかにふく" }
  ),
  delivery: new Array(
    { name: "銀座タワーマンションへ配達", kana: "ぎんざたわーまんしょんへはいたつ" },
    { name: "築地市場の親方宅へ急げ", kana: "つきじしじょうのおやかたたくへいそげ" },
    { name: "信号青よし安全運転！", kana: "しんごうあおよしあんぜんうんてん" },
    { name: "特上寿司桶を3つお届け", kana: "とくじょうすしおけをみっつおとどけ" },
    { name: "学園祭の打ち上げ会場へ", kana: "がくえんさいのうちあげかいじょうへ" },
    { name: "駅前のオフィスビル10階", kana: "えきまえのおふぃすびるじゅっかい" }
  )
};

function getBaitRankInfo() {
  const c = saveData.baitCount || 0;
  if (c >= 30) return { title: "👑 伝説の店長代理", bonus: 2.5 };
  if (c >= 15) return { title: "🔥 凄腕バイトリーダー", bonus: 1.8 };
  if (c >= 5)  return { title: "⭐ ベテランスタッフ", bonus: 1.3 };
  return { title: "🔰 見習いアルバイト", bonus: 1.0 };
}

function renderBaitAndMenuHub() {
  const rank = getBaitRankInfo();
  const c = saveData.baitCount || 0;
  const menus = saveData.customMenus || new Array();
  const menuList = menus.length
    ? menus.map((m, i) => "<div class='list-card'><div>🍣 <strong>" + m.name + "</strong>（読み: " + m.kana + " / 金皿 450円）</div><button class='w-btn w-red' style='padding:4px 8px;font-size:0.78rem;' onclick='deleteCustomMenu(" + i + ")'>削除</button></div>").join("")
    : "<div style='font-size:0.83rem;color:#666;margin-bottom:8px;'>まだオリジナル新メニューはありません。</div>";

  const html =
    "<div style='background:#eff6ff;border:2px solid #3b82f6;border-radius:10px;padding:10px;margin-bottom:12px;'>" +
    "<div>現在のバイトランク: <strong>" + rank.title + "</strong>（累計シフト: " + c + "回 / 給料倍率 <strong>" + rank.bonus + "倍</strong>）</div></div>" +
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;'>" +
    "<button class='w-btn w-blue' style='padding:12px;' onclick='startBaitShift(\"hall\")'>🧽 ホール＆皿洗いバイト<br><span style='font-size:0.78rem;'>(15秒シフト / 時給 8,000円〜)</span></button>" +
    "<button class='w-btn w-green' style='padding:12px;' onclick='startBaitShift(\"delivery\")'>🛵 超特急出前デリバリー<br><span style='font-size:0.78rem;'>(20秒シフト / 時給 15,000円〜)</span></button></div>" +
    "<div style='border-top:2px dashed #cbd5e1;padding-top:10px;'>" +
    "<div style='font-weight:bold;margin-bottom:6px;'>✨ オリジナル新メニュー開発（開発費 30,000円）</div>" +
    "<p style='font-size:0.8rem;color:#555;margin-bottom:6px;'>開発したお寿司はタイピング本番レーンに<strong>金皿(450円)</strong>として出現します！</p>" +
    "<div style='display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;'>" +
    "<input id='cust-sushi-name' class='name-input' style='flex:1;min-width:130px;' placeholder='寿司名 (例: 黄金プリン軍艦)'>" +
    "<input id='cust-sushi-kana' class='name-input' style='flex:1;min-width:130px;' placeholder='ひらがな (例: おうごんぷりんぐんかん)'>" +
    "<button class='w-btn w-gold' " + (saveData.money < 30000 ? "disabled" : "") + " onclick='createCustomSushiMenu()'>開発する(3万円)</button></div>" +
    menuList + "</div>";
  openModal("💼 寿司屋アルバイト＆新メニュー開発", html);
}
function startBaitShift(type) {
  const pool = BAIT_WORDS[type] || BAIT_WORDS.hall;
  const rank = getBaitRankInfo();
  let time = type === "delivery" ? 20.0 : 15.0;
  let doneCnt = 0, missCnt = 0, word = null, eng = null;

  function nextW() {
    word = pool[Math.floor(Math.random() * pool.length)];
    eng = createTypingEngine(word.kana);
  }
  nextW();

  function draw() {
    const d = eng.getDisplay();
    const title = type === "delivery" ? "🛵 超特急出前デリバリー中！" : "🧽 ホール＆皿洗いシフト中！";
    openModal(title + "（残り " + time.toFixed(1) + "秒 / 完了: " + doneCnt + "件）",
      "<div style='background:#0f172a;color:#fff;border:3px solid #38bdf8;border-radius:12px;padding:16px;text-align:center;'>" +
      "<div style='font-size:0.85rem;color:#7dd3fc;margin-bottom:4px;'>業務指示を正確にタイピングしよう！</div>" +
      "<div style='font-size:1.4rem;font-weight:900;color:#fef08a;margin-bottom:10px;'>" + word.name + "</div>" +
      "<div class='ro-target' style='font-size:1.35rem;'><span class='ro-done'>" + d.done + "</span><span class='ro-left'>" + d.left + "</span></div></div>"
    );
  }
  draw();

  battleHook = (k) => {
    const res = eng.input(k);
    if (res === "ok" || res === "done") {
      SFX.type(); saveData.totalTyped++;
      if (res === "done") { SFX.eat(); doneCnt++; nextW(); }
      draw();
    } else {
      SFX.miss(); missCnt++;
    }
  };

  activeInterval = setInterval(() => {
    time -= 0.1;
    if (time <= 0) {
      clearInterval(activeInterval); activeInterval = null; battleHook = null;
      const basePay = type === "delivery" ? 15000 : 8000;
      const tip = (missCnt === 0 && doneCnt >= 3) ? 10000 : 0;
      const totalPay = Math.floor((basePay + doneCnt * 2500) * rank.bonus) + tip;
      saveData.money += totalPay;
      saveData.baitCount = (saveData.baitCount || 0) + 1;
      SFX.win(); persist(true);
      alert("💼 バイトお疲れ様でした！\n完了件数: " + doneCnt + "件" + (tip ? "（ノーミス特別チップ +10,000円！）" : "") + "\nお給料: +" + totalPay.toLocaleString() + "円 支給！");
      renderBaitAndMenuHub();
    } else {
      draw();
    }
  }, 100);
}

function createCustomSushiMenu() {
  if (saveData.money < 30000) return;
  const name = (document.getElementById("cust-sushi-name").value || "").trim();
  const kana = (document.getElementById("cust-sushi-kana").value || "").trim();
  if (!name || !kana) { alert("お寿司の名前とひらがな読みの両方を入力してください！"); return; }
  if (!/^[ぁ-んー]+$/.test(kana)) { alert("読みは「ひらがな」と「ー」だけで入力してください！"); return; }
  saveData.money -= 30000;
  saveData.customMenus = saveData.customMenus || new Array();
  saveData.customMenus.push({ name: name, kana: kana });
  SUSHI_DEX.push({
    id: "custom_" + Date.now(), name: name, kana: kana, svg: "sushi_65", p: 450, plateTier: 4, tier: "normal",
    spec: { shape: "nigiri", c1: "#facc15", c2: "#ca8a04", stripe: "#ffffff", top: "gold" }
  });
  SFX.win(); spawnParticles(new Array("#facc15", "#38bdf8"), 35);
  persist(true);
  alert("🍣 新メニュー『" + name + "（450円・金皿）』を開発しました！");
  renderBaitAndMenuHub();
}

function deleteCustomMenu(idx) {
  saveData.customMenus.splice(idx, 1);
  persist(true);
  renderBaitAndMenuHub();
}

const _origOpenFeatureBait = openFeature;
openFeature = function(type) {
  if (type === "bait") { renderBaitAndMenuHub(); return; }
  _origOpenFeatureBait(type);
};
