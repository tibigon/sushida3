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
  if (id === "f_dragon") {
    return "<svg viewBox='0 0 80 80' width='68' height='68' style='filter:drop-shadow(0 0 8px rgba(250,204,21,0.9));'>" +
      "<defs><linearGradient id='drg_g' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='#fef08a'/><stop offset='50%' stop-color='#a855f7'/><stop offset='100%' stop-color='#ef4444'/></linearGradient></defs>" +
      "<circle cx='40' cy='40' r='36' fill='#1e1b4b' stroke='url(#drg_g)' stroke-width='3.5'/>" +
      "<circle cx='40' cy='40' r='30' fill='none' stroke='#38bdf8' stroke-width='1.5' stroke-dasharray='4 3'/>" +
      "<path d='M20 52 Q40 16 60 52 L50 62 L30 62 Z' fill='url(#drg_g)' stroke='#fff' stroke-width='1.5'/>" +
      "<path d='M24 26 L16 14 L30 22 M56 26 L64 14 L50 22' fill='#facc15'/>" +
      "<circle cx='33' cy='38' r='3.5' fill='#fff'/><circle cx='47' cy='38' r='3.5' fill='#fff'/>" +
      "<circle cx='33' cy='38' r='1.8' fill='#dc2626'/><circle cx='47' cy='38' r='1.8' fill='#dc2626'/>" +
      "<path d='M32 48 L40 53 L48 48' stroke='#fff' stroke-width='2' fill='none'/></svg>";
  } else if (id === "f_otoro") {
    return "<svg viewBox='0 0 80 80' width='68' height='68'>" +
      "<circle cx='40' cy='40' r='36' fill='#7f1d1d' stroke='#fb7185' stroke-width='3'/>" +
      "<path d='M22 46 Q40 24 58 46 Z' fill='#fda4af' stroke='#fff' stroke-width='1.5'/>" +
      "<path d='M16 58 L64 22' stroke='#e2e8f0' stroke-width='4' stroke-linecap='round'/>" +
      "<circle cx='34' cy='42' r='2.5' fill='#1c1917'/><circle cx='46' cy='42' r='2.5' fill='#1c1917'/></svg>";
  } else if (id === "f_salmon") {
    return "<svg viewBox='0 0 80 80' width='68' height='68'>" +
      "<circle cx='40' cy='40' r='36' fill='#9a3412' stroke='#fb923c' stroke-width='3'/>" +
      "<ellipse cx='40' cy='42' rx='22' ry='14' fill='#fb923c' stroke='#fff' stroke-width='1.5'/>" +
      "<path d='M28 34 L34 48 M40 32 L46 48 M52 34 L56 46' stroke='#ffedd5' stroke-width='2.5'/></svg>";
  }
  return "<svg viewBox='0 0 80 80' width='68' height='68'>" +
    "<circle cx='40' cy='40' r='36' fill='#f8fafc' stroke='#64748b' stroke-width='3'/>" +
    "<rect x='22' y='34' width='36' height='18' rx='9' fill='#fff' stroke='#94a3b8' stroke-width='2'/>" +
    "<rect x='20' y='28' width='40' height='10' rx='5' fill='#ef4444'/>" +
    "<circle cx='34' cy='43' r='2.5' fill='#1e293b'/><circle cx='46' cy='43' r='2.5' fill='#1e293b'/></svg>";
}

function renderPetArt(lv) {
  if (lv >= 15) {
    return "<svg viewBox='0 0 120 120' width='115' height='115' style='filter:drop-shadow(0 0 12px rgba(168,85,247,0.85));'>" +
      "<circle cx='60' cy='60' r='54' fill='#1e1b4b' stroke='#facc15' stroke-width='4'/>" +
      "<path d='M30 78 Q60 22 90 78 L75 94 L45 94 Z' fill='#a855f7' stroke='#fef08a' stroke-width='2.5'/>" +
      "<path d='M36 38 L24 18 L46 32 M84 38 L96 18 L74 32' fill='#facc15'/>" +
      "<circle cx='48' cy='56' r='5' fill='#fff'/><circle cx='72' cy='56' r='5' fill='#fff'/>" +
      "<circle cx='48' cy='56' r='2.5' fill='#ef4444'/><circle cx='72' cy='56' r='2.5' fill='#ef4444'/></svg>";
  } else if (lv >= 6) {
    return "<svg viewBox='0 0 120 120' width='115' height='115'>" +
      "<circle cx='60' cy='60' r='54' fill='#fffbeb' stroke='#f59e0b' stroke-width='4'/>" +
      "<path d='M34 46 L26 20 L50 38 M86 46 L94 20 L70 38' fill='#f97316'/>" +
      "<ellipse cx='60' cy='66' rx='28' ry='22' fill='#fb923c' stroke='#c2410c' stroke-width='2'/>" +
      "<circle cx='50' cy='62' r='4' fill='#1c1917'/><circle cx='70' cy='62' r='4' fill='#1c1917'/>" +
      "<circle cx='60' cy='46' r='7' fill='#ea580c' stroke='#fff' stroke-width='1.5'/></svg>";
  }
  return "<svg viewBox='0 0 120 120' width='115' height='115'>" +
    "<circle cx='60' cy='60' r='54' fill='#f0fdf4' stroke='#22c55e' stroke-width='4'/>" +
    "<ellipse cx='36' cy='54' rx='10' ry='16' fill='#cbd5e1'/><ellipse cx='84' cy='54' rx='10' ry='16' fill='#cbd5e1'/>" +
    "<rect x='34' y='44' width='52' height='36' rx='18' fill='#ffffff' stroke='#94a3b8' stroke-width='2.5'/>" +
    "<path d='M36 44 Q60 32 84 44' fill='#ef4444'/>" +
    "<circle cx='48' cy='62' r='4' fill='#1e293b'/><circle cx='72' cy='62' r='4' fill='#1e293b'/>" +
    "<ellipse cx='60' cy='68' rx='4' ry='3' fill='#1e293b'/></svg>";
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
