const ROMA_TABLE = {
  "あ":["a"],"い":["i"],"う":["u"],"え":["e"],"お":["o"],
  "か":["ka"],"き":["ki"],"く":["ku"],"け":["ke"],"こ":["ko"],
  "さ":["sa"],"し":["si","shi"],"す":["su"],"せ":["se"],"そ":["so"],
  "た":["ta"],"ち":["ti","chi"],"つ":["tu","tsu"],"て":["te"],"と":["to"],
  "な":["na"],"に":["ni"],"ぬ":["nu"],"ね":["ne"],"の":["no"],
  "は":["ha"],"ひ":["hi"],"ふ":["hu","fu"],"へ":["he"],"ほ":["ho"],
  "ま":["ma"],"み":["mi"],"む":["mu"],"め":["me"],"も":["mo"],
  "や":["ya"],"ゆ":["yu"],"よ":["yo"],
  "ら":["ra"],"り":["ri"],"る":["ru"],"れ":["re"],"ろ":["ro"],
  "わ":["wa"],"を":["wo"],"ん":["nn","n"],
  "が":["ga"],"ぎ":["gi"],"ぐ":["gu"],"げ":["ge"],"ご":["go"],
  "ざ":["za"],"じ":["zi","ji"],"ず":["zu"],"ぜ":["ze"],"ぞ":["zo"],
  "だ":["da"],"ぢ":["di"],"づ":["du"],"で":["de"],"ど":["do"],
  "ば":["ba"],"び":["bi"],"ぶ":["bu"],"べ":["be"],"ぼ":["bo"],
  "ぱ":["pa"],"ぴ":["pi"],"ぷ":["pu"],"ぺ":["pe"],"ぽ":["po"],
  "ぁ":["la","xa"],"ぃ":["li","xi"],"ぅ":["lu","xu"],"ぇ":["le","xe"],"ぉ":["lo","xo"],
  "ゃ":["lya","xya"],"ゅ":["lyu","xyu"],"ょ":["lyo","xyo"],"ー":["-"],
  "きゃ":["kya"],"きゅ":["kyu"],"きょ":["kyo"],
  "しゃ":["sya","sha"],"しゅ":["syu","shu"],"しょ":["syo","sho"],
  "ちゃ":["tya","cha"],"ちゅ":["tyu","chu"],"ちょ":["tyo","cho"],
  "にゃ":["nya"],"にゅ":["nyu"],"にょ":["nyo"],
  "ひゃ":["hya"],"ひゅ":["hyu"],"ひょ":["hyo"],
  "みゃ":["mya"],"みゅ":["myu"],"みょ":["myo"],
  "りゃ":["rya"],"りゅ":["ryu"],"りょ":["ryo"],
  "ぎゃ":["gya"],"ぎゅ":["gyu"],"ぎょ":["gyo"],
  "じゃ":["zya","ja"],"じゅ":["zyu","ju"],"じょ":["zyo","jo"],
  "びゃ":["bya"],"びゅ":["byu"],"びょ":["byo"],
  "ぴゃ":["pya"],"ぴゅ":["pyu"],"ぴょ":["pyo"],
  "ふぁ":["fa"],"ふぃ":["fi"],"ふぇ":["fe"],"ふぉ":["fo"]
};

function kataToHira(str) {
  return str.replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60));
}

function createTypingEngine(rawKana) {
  const kanaStr = kataToHira((rawKana || "").trim());
  const tokens = new Array();

  for (let i = 0; i < kanaStr.length; ) {
    const two = kanaStr.slice(i, i + 2);
    if (ROMA_TABLE[two]) {
      tokens.push(ROMA_TABLE[two].slice());
      i += 2;
      continue;
    }
    if (kanaStr[i] === "っ" && i + 1 < kanaStr.length) {
      const nTwo = kanaStr.slice(i + 1, i + 3);
      const nOne = kanaStr[i + 1];
      const nextOpts = ROMA_TABLE[nTwo] || ROMA_TABLE[nOne];
      if (nextOpts) {
        const doubled = new Array();
        nextOpts.forEach(opt => {
          if (!"aiueon".includes(opt[0])) doubled.push(opt[0] + opt);
        });
        if (doubled.length > 0) {
          tokens.push(doubled);
          i += ROMA_TABLE[nTwo] ? 3 : 2;
          continue;
        }
      }
      tokens.push(new Array("ltu", "xtu"));
      i++;
      continue;
    }
    if (ROMA_TABLE[kanaStr[i]]) {
      tokens.push(ROMA_TABLE[kanaStr[i]].slice());
    } else {
      tokens.push(new Array(kanaStr[i].toLowerCase()));
    }
    i++;
  }

  return {
    tokens,
    tokIdx: 0,
    charIdx: 0,
    typedStr: "",
    getDisplay() {
      let rem = "";
      for (let j = this.tokIdx; j < this.tokens.length; j++) {
        rem += (j === this.tokIdx) ? this.tokens[j][0].slice(this.charIdx) : this.tokens[j][0];
      }
      return { done: this.typedStr, left: rem };
    },
    input(ch) {
      if (this.tokIdx >= this.tokens.length) return "done";
      const curList = this.tokens[this.tokIdx];
      // 「ん」の単体入力 'n' のあと、次の文字が子音なら自動的に 'n' 1回で確定させる
      if (curList.includes("n") && this.charIdx === 1 && ch !== "n" && !"aiueoy".includes(ch)) {
        this.tokIdx++;
        this.charIdx = 0;
        if (this.tokIdx >= this.tokens.length) return "done";
        return this.input(ch);
      }
      const matched = curList.filter(opt => opt[this.charIdx] === ch);
      if (matched.length === 0) return "miss";
      this.tokens[this.tokIdx] = matched;
      this.charIdx++;
      this.typedStr += ch;
      if (this.charIdx >= matched[0].length) {
        this.tokIdx++;
        this.charIdx = 0;
        if (this.tokIdx >= this.tokens.length) return "done";
      }
      return "ok";
    }
  };
}
