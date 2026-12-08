function renderSushiPlateArt(type, plateTier = 0, customSpec = null) {
  const palettes = new Array(
    { rim: "#f8fafc", inner: "#e2e8f0", stroke: "#94a3b8", glow: "none" },
    { rim: "#22c55e", inner: "#dcfce7", stroke: "#15803d", glow: "none" },
    { rim: "#ef4444", inner: "#fee2e2", stroke: "#b91c1c", glow: "none" },
    { rim: "#cbd5e1", inner: "#f8fafc", stroke: "#475569", glow: "drop-shadow(0 0 6px rgba(148,163,184,0.85))" },
    { rim: "#facc15", inner: "#fef9c3", stroke: "#b45309", glow: "drop-shadow(0 0 11px rgba(250,204,21,0.95))" }
  );
  const pl = palettes[plateTier] || palettes[0];
  const uid = "s_" + Math.random().toString(36).slice(2, 6);
  const spec = customSpec || { shape: "nigiri", c1: "#ef4444", c2: "#991b1b", stripe: "#ffe4e6", top: "" };

  const defs =
    "<defs>" +
    "<radialGradient id='" + uid + "_shari' cx='35%' cy='30%' r='70%'><stop offset='0%' stop-color='#ffffff'/><stop offset='100%' stop-color='#cbd5e1'/></radialGradient>" +
    "<linearGradient id='" + uid + "_neta' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='" + spec.c1 + "'/><stop offset='100%' stop-color='" + spec.c2 + "'/></linearGradient>" +
    "</defs>";

  const plate =
    "<ellipse cx='70' cy='78' rx='63' ry='17' fill='rgba(0,0,0,0.38)'/>" +
    "<ellipse cx='70' cy='73' rx='61' ry='17' fill='" + pl.rim + "' stroke='" + pl.stroke + "' stroke-width='2.5'/>" +
    "<ellipse cx='70' cy='71' rx='47' ry='11' fill='" + pl.inner + "' stroke='" + pl.stroke + "' stroke-width='1'/>";

  const shari =
    "<rect x='36' y='48' width='68' height='22' rx='11' fill='url(#" + uid + "_shari)' stroke='#94a3b8' stroke-width='1.2'/>" +
    "<circle cx='48' cy='58' r='1.8' fill='#94a3b8' opacity='0.6'/><circle cx='62' cy='62' r='1.8' fill='#94a3b8' opacity='0.6'/><circle cx='78' cy='57' r='1.8' fill='#94a3b8' opacity='0.6'/><circle cx='91' cy='61' r='1.8' fill='#94a3b8' opacity='0.6'/>";

  let body = "";
  if (spec.shape === "maki") {
    body =
      "<g transform='translate(24,35)'><circle cx='22' cy='22' r='19' fill='#0f172a'/><circle cx='22' cy='22' r='14.5' fill='#fff'/><circle cx='22' cy='22' r='7' fill='url(#" + uid + "_neta)'/><circle cx='20' cy='20' r='2' fill='#fff' opacity='0.7'/></g>" +
      "<g transform='translate(68,35)'><circle cx='22' cy='22' r='19' fill='#0f172a'/><circle cx='22' cy='22' r='14.5' fill='#fff'/><circle cx='22' cy='22' r='7' fill='url(#" + uid + "_neta)'/><circle cx='20' cy='20' r='2' fill='#fff' opacity='0.7'/></g>";
  } else if (spec.shape === "gunkan") {
    body =
      "<rect x='36' y='40' width='68' height='30' rx='8' fill='#0f172a' stroke='#020617' stroke-width='2'/>" +
      "<ellipse cx='70' cy='40' rx='31' ry='11' fill='url(#" + uid + "_neta)' stroke='" + spec.c2 + "' stroke-width='1.5'/>" +
      "<circle cx='53' cy='39' r='4.5' fill='" + spec.c1 + "'/><circle cx='51' cy='37' r='1.5' fill='#fff'/>" +
      "<circle cx='65' cy='37' r='4.5' fill='" + spec.c1 + "'/><circle cx='63' cy='35' r='1.5' fill='#fff'/>" +
      "<circle cx='77' cy='38' r='4.5' fill='" + spec.c1 + "'/><circle cx='75' cy='36' r='1.5' fill='#fff'/>" +
      "<circle cx='88' cy='40' r='4.5' fill='" + spec.c1 + "'/><circle cx='86' cy='38' r='1.5' fill='#fff'/>";
  } else if (spec.shape === "ebi") {
    body = shari +
      "<path d='M28 49 Q68 23 106 46 L118 35 L113 52 L119 59 L101 51 Z' fill='url(#" + uid + "_neta)' stroke='" + spec.c2 + "' stroke-width='1.5'/>" +
      "<path d='M46 39 L50 47 M62 37 L66 46 M78 38 L82 47' stroke='#fff' stroke-width='2.6' stroke-linecap='round'/>";
  } else if (spec.shape === "tamago") {
    body = shari +
      "<rect x='30' y='33' width='80' height='19' rx='6' fill='url(#" + uid + "_neta)' stroke='" + spec.c2 + "' stroke-width='1.5'/>" +
      "<rect x='63' y='32' width='14' height='38' rx='2' fill='#0f172a'/>";
  } else {
    body = shari +
      "<path d='M26 49 Q70 21 114 49 Q108 57 70 52 Q32 57 26 49 Z' fill='url(#" + uid + "_neta)' stroke='" + spec.c2 + "' stroke-width='1.5'/>" +
      (spec.stripe ? "<path d='M42 43 L58 35 M61 45 L77 35 M80 45 L95 37' stroke='" + spec.stripe + "' stroke-width='2.4' stroke-linecap='round' opacity='0.85'/>" : "") +
      "<ellipse cx='58' cy='34' rx='14' ry='3' fill='#ffffff' opacity='0.35'/>";
  }

  let deco = "";
  if (spec.top === "aburi") deco = "<path d='M36 38 Q70 29 104 38' stroke='#431407' stroke-width='3.5' stroke-dasharray='7 4'/>";
  if (spec.top === "negi") deco = "<circle cx='70' cy='34' r='6' fill='#22c55e' stroke='#15803d' stroke-width='1.5'/><circle cx='65' cy='32' r='3' fill='#86efac'/>";
  if (spec.top === "gold") deco = "<circle cx='70' cy='26' r='5' fill='#fef08a' stroke='#eab308' stroke-width='1.5'/><circle cx='70' cy='45' r='44' fill='none' stroke='#facc15' stroke-width='1.8' stroke-dasharray='5 4'/>";
  if (spec.top === "egg") deco = "<circle cx='70' cy='36' r='7' fill='#facc15' stroke='#ca8a04' stroke-width='1.5'/>";

  return "<svg viewBox='0 0 140 96' width='140' height='96' style='filter:" + pl.glow + ";'>" + defs + plate + body + deco + "</svg>";
}
function renderFighterArt(id) {
  const db = {
    f_init:      { bg1: "#1e293b", bg2: "#475569", rim: "#94a3b8", hair: "#1e1b18", armor: "#f8fafc", sash: "#ef4444", weapon: "knife",  aura: "" },
    f_tamago:    { bg1: "#713f12", bg2: "#a16207", rim: "#facc15", hair: "#451a03", armor: "#fef08a", sash: "#0f172a", weapon: "shield", aura: "" },
    f_ika:       { bg1: "#0f172a", bg2: "#0369a1", rim: "#38bdf8", hair: "#e2e8f0", armor: "#1e293b", sash: "#38bdf8", weapon: "dual",   aura: "" },
    f_ebi:       { bg1: "#7c2d12", bg2: "#c2410c", rim: "#fb923c", hair: "#431407", armor: "#f97316", sash: "#fef08a", weapon: "spear",  aura: "" },
    f_salmon:    { bg1: "#9a3412", bg2: "#ea580c", rim: "#fdba74", hair: "#fff7ed", armor: "#fb923c", sash: "#ffffff", weapon: "katana", aura: "#fdba74" },
    f_ikura:     { bg1: "#7f1d1d", bg2: "#b91c1c", rim: "#f97316", hair: "#fef08a", armor: "#1e293b", sash: "#f97316", weapon: "staff",  aura: "#f97316" },
    f_unagi:     { bg1: "#451a03", bg2: "#78350f", rim: "#eab308", hair: "#1c1917", armor: "#78350f", sash: "#facc15", weapon: "katana", aura: "#eab308" },
    f_engawa:    { bg1: "#1e293b", bg2: "#334155", rim: "#e2e8f0", hair: "#ffffff", armor: "#0f172a", sash: "#38bdf8", weapon: "dual",   aura: "#e2e8f0" },
    f_otoro:     { bg1: "#881337", bg2: "#be123c", rim: "#fda4af", hair: "#ffe4e6", armor: "#fb7185", sash: "#ffffff", weapon: "katana", aura: "#fda4af" },
    f_uni:       { bg1: "#78350f", bg2: "#b45309", rim: "#facc15", hair: "#fef08a", armor: "#f59e0b", sash: "#1e1b18", weapon: "staff",  aura: "#facc15" },
    f_kani:      { bg1: "#991b1b", bg2: "#dc2626", rim: "#fecdd3", hair: "#ffffff", armor: "#ef4444", sash: "#facc15", weapon: "shield", aura: "#fecdd3" },
    f_fugu:      { bg1: "#312e81", bg2: "#4c1d95", rim: "#a855f7", hair: "#e9d5ff", armor: "#1e1b4b", sash: "#a855f7", weapon: "dual",   aura: "#a855f7" },
    f_dragon:    { bg1: "#1e1b4b", bg2: "#581c87", rim: "#facc15", hair: "#fef08a", armor: "#7e22ce", sash: "#38bdf8", weapon: "dragon", aura: "#facc15" },
    f_poseidon:  { bg1: "#0c4a6e", bg2: "#0369a1", rim: "#38bdf8", hair: "#e0f2fe", armor: "#0284c7", sash: "#facc15", weapon: "spear",  aura: "#38bdf8" },
    f_amaterasu: { bg1: "#7f1d1d", bg2: "#b45309", rim: "#fef08a", hair: "#ffffff", armor: "#f59e0b", sash: "#dc2626", weapon: "dragon", aura: "#fef08a" },
    f_genesis:   { bg1: "#090d16", bg2: "#3b0764", rim: "#f43f5e", hair: "#facc15", armor: "#1e1b4b", sash: "#f43f5e", weapon: "dragon", aura: "#f43f5e" }
  };
  const c = db[id] || db.f_init;
  const uid = "ch_" + Math.random().toString(36).slice(2, 6);

  let wpn = "";
  if (c.weapon === "katana" || c.weapon === "knife") {
    wpn = "<path d='M16 74 L74 16' stroke='#f8fafc' stroke-width='4' stroke-linecap='round'/><path d='M22 68 L30 60' stroke='#facc15' stroke-width='6'/>";
  } else if (c.weapon === "dual") {
    wpn = "<path d='M16 72 L72 18 M74 72 L18 18' stroke='#38bdf8' stroke-width='3.2' stroke-linecap='round'/>";
  } else if (c.weapon === "spear") {
    wpn = "<path d='M18 76 L72 14' stroke='#facc15' stroke-width='3.5'/><polygon points='72,14 62,18 68,24' fill='#fff'/>";
  } else if (c.weapon === "staff") {
    wpn = "<path d='M22 76 L68 18' stroke='#d97706' stroke-width='4'/><circle cx='68' cy='18' r='6' fill='#facc15' stroke='#fff' stroke-width='1.5'/>";
  } else if (c.weapon === "shield") {
    wpn = "<path d='M58 46 L76 46 L74 68 L67 74 L60 68 Z' fill='#facc15' stroke='#fff' stroke-width='1.5'/>";
  } else if (c.weapon === "dragon") {
    wpn = "<path d='M14 55 Q25 15 45 14 Q65 15 76 55' fill='none' stroke='#facc15' stroke-width='3.5' stroke-dasharray='8 3'/><circle cx='45' cy='14' r='5' fill='#ef4444'/>";
  }

  return "<svg viewBox='0 0 90 90' width='78' height='78' style='filter:" + (c.aura ? "drop-shadow(0 0 9px " + c.aura + ")" : "none") + ";'>" +
    "<defs><linearGradient id='" + uid + "' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='" + c.bg1 + "'/><stop offset='100%' stop-color='" + c.bg2 + "'/></linearGradient></defs>" +
    "<circle cx='45' cy='45' r='41' fill='url(#" + uid + ")' stroke='" + c.rim + "' stroke-width='3.5'/>" +
    (c.aura ? "<circle cx='45' cy='45' r='35' fill='none' stroke='#fff' stroke-width='1.2' stroke-dasharray='4 3'/>" : "") +
    wpn +
    "<path d='M25 78 L31 54 L59 54 L65 78 Z' fill='" + c.armor + "' stroke='#0f172a' stroke-width='1.5'/>" +
    "<path d='M33 54 L45 66 L57 54' fill='none' stroke='" + c.sash + "' stroke-width='3.5'/>" +
    "<circle cx='45' cy='38' r='14' fill='#fed7aa' stroke='#78350f' stroke-width='1.5'/>" +
    "<path d='M30 35 Q45 18 60 35 L58 26 L45 20 L32 26 Z' fill='" + c.hair + "'/>" +
    "<rect x='31' y='29' width='28' height='4.5' rx='2' fill='" + c.sash + "'/>" +
    "<circle cx='40' cy='39' r='2.3' fill='#0f172a'/><circle cx='50' cy='39' r='2.3' fill='#0f172a'/>" +
    "<path d='M42 45 Q45 48 48 45' stroke='#9a3412' stroke-width='1.8' fill='none'/></svg>";
}

function renderPetArt(lv) {
  const tier = lv >= 80 ? 4 : (lv >= 50 ? 3 : (lv >= 25 ? 2 : (lv >= 10 ? 1 : 0)));
  const cfgs = new Array(
    { bg: "#f0fdf4", ring: "#22c55e", body: "#ffffff", ear: "#cbd5e1", horn: false },
    { bg: "#fffbeb", ring: "#f59e0b", body: "#fb923c", ear: "#ea580c", horn: false },
    { bg: "#eef2ff", ring: "#6366f1", body: "#818cf8", ear: "#4f46e5", horn: true },
    { bg: "#faf5ff", ring: "#a855f7", body: "#c084fc", ear: "#facc15", horn: true },
    { bg: "#1e1b4b", ring: "#facc15", body: "#f43f5e", ear: "#38bdf8", horn: true }
  );
  const c = cfgs[tier];
  return "<svg viewBox='0 0 120 120' width='120' height='120' style='filter:drop-shadow(0 0 10px " + c.ring + ");'>" +
    "<circle cx='60' cy='60' r='54' fill='" + c.bg + "' stroke='" + c.ring + "' stroke-width='4.5'/>" +
    (tier >= 3 ? "<circle cx='60' cy='60' r='46' fill='none' stroke='#facc15' stroke-width='2' stroke-dasharray='6 4'/>" : "") +
    "<path d='M32 48 L22 18 L48 38 M88 48 L98 18 L72 38' fill='" + c.ear + "'/>" +
    (c.horn ? "<path d='M52 32 L60 12 L68 32 Z' fill='#facc15' stroke='#b45309' stroke-width='1.5'/>" : "") +
    "<ellipse cx='60' cy='68' rx='32' ry='24' fill='" + c.body + "' stroke='#fff' stroke-width='2'/>" +
    "<circle cx='48' cy='64' r='4.5' fill='#0f172a'/><circle cx='72' cy='64' r='4.5' fill='#0f172a'/>" +
    "<circle cx='49' cy='63' r='1.5' fill='#fff'/><circle cx='73' cy='63' r='1.5' fill='#fff'/>" +
    "<path d='M54 74 Q60 80 66 74' stroke='#0f172a' stroke-width='2.5' fill='none'/></svg>";
}

function renderSlotSymbolArt(idx) {
  const symbols = new Array(
    "<svg viewBox='0 0 60 60' width='52' height='52'><text x='30' y='46' font-size='44' font-weight='900' text-anchor='middle' fill='#ef4444' stroke='#fef08a' stroke-width='2'>7</text></svg>",
    "<svg viewBox='0 0 60 60' width='52' height='52'><path d='M10 44 L16 20 L30 32 L44 20 L50 44 Z' fill='#facc15' stroke='#b45309' stroke-width='2'/></svg>",
    "<svg viewBox='0 0 60 60' width='52' height='52'><ellipse cx='30' cy='34' rx='22' ry='12' fill='#fb7185' stroke='#fff' stroke-width='2'/></svg>",
    "<svg viewBox='0 0 60 60' width='52' height='52'><circle cx='30' cy='32' r='18' fill='#f97316' stroke='#fff' stroke-width='2'/></svg>",
    "<svg viewBox='0 0 60 60' width='52' height='52'><rect x='14' y='20' width='32' height='20' rx='6' fill='#38bdf8' stroke='#fff' stroke-width='2'/></svg>"
  );
  return symbols[idx % symbols.length];
}
