const STUDY_BANK = {
  english: new Array(
    { q: "図書館 (l______)", ans: "library", hint: "本を借りる場所" },
    { q: "環境 (e__________)", ans: "environment", hint: "自然や周りの状況" },
    { q: "将来・未来 (f_____)", ans: "future", hint: "これからやってくる時間" },
    { q: "挑戦する (c________)", ans: "challenge", hint: "新しいことに挑む" },
    { q: "経験 (e_________)", ans: "experience", hint: "実際に見たりやったりしたこと" },
    { q: "科学 (s______)", ans: "science", hint: "理科の英語" },
    { q: "歴史 (h______)", ans: "history", hint: "過去の出来事を学ぶ教科" },
    { q: "文化 (c______)", ans: "culture", hint: "伝統や芸術などの生活様式" },
    { q: "重要な (i________)", ans: "important", hint: "とても大切な" },
    { q: "必要な (n________)", ans: "necessary", hint: "なくてはならない" },
    { q: "異なる・違う (d________)", ans: "different", hint: "同じではない" },
    { q: "人気の (p______)", ans: "popular", hint: "みんなに好かれている" },
    { q: "病院 (h_______)", ans: "hospital", hint: "病気やケガを治す場所" },
    { q: "空港 (a______)", ans: "airport", hint: "飛行機が発着する場所" },
    { q: "季節 (s_____)", ans: "season", hint: "春夏秋冬" },
    { q: "天気 (w______)", ans: "weather", hint: "晴れ・雨・曇り" },
    { q: "言語 (l_______)", ans: "language", hint: "日本語や英語などのことば" },
    { q: "約束 (p______)", ans: "promise", hint: "必ず守ると決めること" },
    { q: "知識 (k________)", ans: "knowledge", hint: "学んで身につけたこと" },
    { q: "成功 (s______)", ans: "success", hint: "目標を達成すること" }
  ),
  social: new Array(
    { q: "織田信長（戦国武将）", ans: "おだのぶなが", hint: "天下統一を目指した戦国の覇王" },
    { q: "徳川家康（初代将軍）", ans: "とくがわいえやす", hint: "江戸幕府を開いた武将" },
    { q: "鎌倉幕府（1192年）", ans: "かまくらばくふ", hint: "源頼朝が開いた武家政権" },
    { q: "聖徳太子（十七条憲法）", ans: "しょうとくたいし", hint: "冠位十二階を定めた人物" },
    { q: "琵琶湖（日本最大の湖）", ans: "びわこ", hint: "滋賀県にある日本一大きな湖" },
    { q: "信濃川（日本最長の川）", ans: "しなのがわ", hint: "長野県から新潟県へ流れる川" },
    { q: "富士山（日本最高峰）", ans: "ふじさん", hint: "標高3776mの日本一の山" },
    { q: "太平洋（世界最大の海）", ans: "たいへいよう", hint: "日本の東側に広がる大きな海" },
    { q: "日本国憲法（三原則）", ans: "にほんこくけんぽう", hint: "国民主権・基本的人権の尊重・平和主義" },
    { q: "産業革命（イギリス発祥）", ans: "さんぎょうかくめい", hint: "蒸気機関の発明による技術革新" },
    { q: "オーストラリア（南半球の大陸）", ans: "おーすとらりあ", hint: "コアラやカンガルーがいる国" },
    { q: "ブラジル（南米最大の国）", ans: "ぶらじる", hint: "アマゾン川が流れる国" }
  ),
  science: new Array(
    { q: "光合成（植物の働き）", ans: "こうごうせい", hint: "光のエネルギーでデンプンを作る働き" },
    { q: "二酸化炭素（CO2）", ans: "にさんかたんそ", hint: "石灰水を白くにごらせる気体" },
    { q: "アンモニア（NH3）", ans: "あんもにあ", hint: "刺激臭があり水にとてもよく溶ける気体" },
    { q: "水素（最も軽い気体）", ans: "すいそ", hint: "火をつけるとポンと音を立てて燃える気体" },
    { q: "マグマ（地下の高温物質）", ans: "まぐま", hint: "火山の地下にあるドロドロに溶けた岩石" },
    { q: "初期微動（地震の最初の揺れ）", ans: "しょきびどう", hint: "P波によって引き起こされる小さな揺れ" },
    { q: "太陽系（惑星たちの集まり）", ans: "たいようけい", hint: "水金地火木土天海の8つの惑星" },
    { q: "細胞分裂（成長の仕組み）", ans: "さいぼうぶんれつ", hint: "1つの細胞が2つに分かれて増えること" },
    { q: "オームの法則（電圧と電流）", ans: "おーむのほうそく", hint: "電圧＝電流×抵抗" },
    { q: "中和（酸とアルカリの反応）", ans: "ちゅうわ", hint: "お互いの性質を打ち消し合って塩と水ができる反応" }
  ),
  japanese: new Array(
    { q: "一期一会（一生に一度の出会い）", ans: "いちごいちえ", hint: "その機会を大切にすること" },
    { q: "以心伝心（心から心へ伝わること）", ans: "いしんでんしん", hint: "言葉を使わなくても気持ちが通じ合うこと" },
    { q: "温故知新（古きを学び新しきを知る）", ans: "おんこちしん", hint: "過去の歴史や知識から新しい発見をすること" },
    { q: "百発百中（狙った通りすべて当たる）", ans: "ひゃっぱつひゃくちゅう", hint: "予想や計画がすべて的中すること" },
    { q: "試行錯誤（何度も試して工夫する）", ans: "しこうさくご", hint: "失敗を繰り返しながら解決策を見つけること" },
    { q: "切磋琢磨（仲間と競い合い成長する）", ans: "せっさたくま", hint: "お互いに励まし合って実力を高めること" },
    { q: "十人十色（人それぞれ好みが違う）", ans: "じゅうにんといろ", hint: "考え方や性格が一人ひとり異なること" },
    { q: "自画自賛（自分で自分を褒める）", ans: "じがじさん", hint: "自分のしたことに自分で満足して褒めること" },
    { q: "日進月歩（毎日絶えず進歩する）", ans: "にっしんげっぽ", hint: "科学や技術がすごい勢いで進歩すること" },
    { q: "一石二鳥（一つの行動で二つの利益）", ans: "いっせきにちょう", hint: "同時に二つの良い結果を得ること" }
  )
};
function initStudyUI() {
  const leftCorner = document.querySelector(".corner-left");
  if (leftCorner && !document.getElementById("btn-study")) {
    const b = document.createElement("button");
    b.id = "btn-study";
    b.className = "corner-btn cb-cyan";
    b.style.background = "linear-gradient(135deg,#0ea5e9,#0369a1)";
    b.textContent = "📚 勉強タイピング";
    b.onclick = openStudyMenu;
    leftCorner.appendChild(b);
  }
}
setInterval(initStudyUI, 1200);

function openStudyMenu() {
  openModal("📚 寿司アカデミー（4教科・勉強タイピング道場）",
    "<p style='margin-bottom:12px;font-size:0.88rem;'>学校の勉強（英単語・社会・理科・国語）をタイピングして賞金を稼ごう！10問連続正解で<strong>秀才ボーナス +10,000円</strong>！</p>" +
    "<div style='display:grid;grid-template-columns:1fr 1fr;gap:10px;'>" +
    "<button class='w-btn w-blue' style='padding:14px;' onclick='startStudyMode(\"english\")'>🇬🇧 英単語スペル道場 (20問)</button>" +
    "<button class='w-btn w-amber' style='padding:14px;' onclick='startStudyMode(\"social\")'>🏯 歴史・地理マスター (12問)</button>" +
    "<button class='w-btn w-green' style='padding:14px;' onclick='startStudyMode(\"science\")'>🧪 理科・科学用語 (10問)</button>" +
    "<button class='w-btn w-purple' style='padding:14px;' onclick='startStudyMode(\"japanese\")'>📖 四字熟語・国語 (10問)</button></div>"
  );
}

function startStudyMode(subject) {
  const pool = STUDY_BANK[subject] || STUDY_BANK.english;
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
    openModal("📚 勉強タイピング道場（連続正解: " + streak + "問 / 獲得: " + earned.toLocaleString() + "円）",
      "<div style='background:#0f172a;color:#fff;border:3px solid #38bdf8;border-radius:12px;padding:16px;text-align:center;'>" +
      "<div style='font-size:0.85rem;color:#7dd3fc;margin-bottom:4px;'>ヒント: " + cur.hint + "</div>" +
      "<div style='font-size:1.35rem;font-weight:900;color:#fef08a;margin-bottom:10px;'>" + cur.q + "</div>" +
      "<div class='ro-target' style='font-size:1.45rem;'><span class='ro-done'>" + doneStr + "</span><span class='ro-left'>" + leftStr + "</span></div></div>" +
      "<div style='text-align:center;margin-top:10px;'><button class='w-btn w-gray' onclick='openStudyMenu()'>← 教科選択へ戻る</button></div>"
    );
  }
  draw();

  battleHook = (k) => {
    if (isEng) {
      if (k.toLowerCase() === cur.ans[pos].toLowerCase()) {
        SFX.type(); pos++; saveData.totalTyped++;
        if (pos >= cur.ans.length) {
          SFX.eat(); streak++;
          const bonus = streak % 10 === 0 ? 10000 : 1000;
          earned += bonus; saveData.money += bonus; persist(false);
          if (streak % 10 === 0) spawnParticles(new Array("#38bdf8", "#facc15"), 35);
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
          const bonus = streak % 10 === 0 ? 10000 : 800;
          earned += bonus; saveData.money += bonus; persist(false);
          if (streak % 10 === 0) spawnParticles(new Array("#38bdf8", "#facc15"), 35);
          nextQ();
        }
        draw();
      } else { SFX.miss(); streak = 0; draw(); }
    }
  };
}
