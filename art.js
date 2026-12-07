function renderSushiPlateArt(type, plateTier = 0) {
  const palettes = new Array(
    { rim: "#f8fafc", inner: "#e2e8f0", stroke: "#94a3b8", glow: "none" },
    { rim: "#22c55e", inner: "#dcfce7", stroke: "#15803d", glow: "none" },
    { rim: "#ef4444", inner: "#fee2e2", stroke: "#b91c1c", glow: "none" },
    { rim: "#cbd5e1", inner: "#f8fafc", stroke: "#475569", glow: "drop-shadow(0 0 6px rgba(148,163,184,0.8))" },
    { rim: "#facc15", inner: "#fef9c3", stroke: "#b45309", glow: "drop-shadow(0 0 10px rgba(250,204,21,0.95))" }
  );
  const pl = palettes[plateTier] || palettes[0];
  const uid = "g_" + Math.random().toString(36).slice(2, 6);

  const defs =
    "<defs>" +
    "<radialGradient id='" + uid + "_shari' cx='40%' cy='35%' r='65%'><stop offset='0%' stop-color='#ffffff'/><stop offset='100%' stop-color='#e2e8f0'/></radialGradient>" +
    "<linearGradient id='" + uid + "_maguro' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='#ef4444'/><stop offset='50%' stop-color='#dc2626'/><stop offset='100%' stop-color='#991b1b'/></linearGradient>" +
    "<linearGradient id='" + uid + "_otoro' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='#fda4af'/><stop offset='50%' stop-color='#fb7185'/><stop offset='100%' stop-color='#f43f5e'/></linearGradient>" +
    "<linearGradient id='" + uid + "_salmon' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='#fdba74'/><stop offset='50%' stop-color='#fb923c'/><stop offset='100%' stop-color='#ea580c'/></linearGradient>" +
    "<linearGradient id='" + uid + "_gold' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' stop-color='#fef08a'/><stop offset='50%' stop-color='#facc15'/><stop offset='100%' stop-color='#ca8a04'/></linearGradient>" +
    "</defs>";

  const plate =
    "<ellipse cx='70' cy='76' rx='62' ry='18' fill='rgba(0,0,0,0.35)'/>" +
    "<ellipse cx='70' cy='72' rx='60' ry='17' fill='" + pl.rim + "' stroke='" + pl.stroke + "' stroke-width='2.5'/>" +
    "<ellipse cx='70' cy='70' rx='46' ry='11' fill='" + pl.inner + "' stroke='" + pl.stroke + "' stroke-width='1'/>";

  const shari =
    "<rect x='38' y='48' width='64' height='22' rx='11' fill='url(#" + uid + "_shari)' stroke='#cbd5e1' stroke-width='1.5'/>" +
    "<circle cx='50' cy='58' r='2' fill='#cbd5e1' opacity='0.6'/><circle cx='65' cy='61' r='2' fill='#cbd5e1' opacity='0.6'/><circle cx='82' cy='57' r='2' fill='#cbd5e1' opacity='0.6'/>";

  const gunkan =
    "<rect x='38' y='40' width='64' height='30' rx='8' fill='#1e293b' stroke='#0f172a' stroke-width='2'/>" +
    "<line x1='38' y1='55' x2='102' y2='55' stroke='#334155' stroke-width='1.5'/>";

  let neta = "";
  if (type === "tamago") {
    neta = shari + "<rect x='32' y='34' width='76' height='18' rx='6' fill='url(#" + uid + "_gold)' stroke='#d97706' stroke-width='1.5'/>" +
      "<rect x='63' y='33' width='14' height='37' rx='2' fill='#1e293b'/>";
  } else if (type === "ika") {
    neta = shari + "<path d='M32 46 Q70 28 108 46 Q104 54 70 50 Q36 54 32 46 Z' fill='#f8fafc' stroke='#cbd5e1' stroke-width='1.5'/>" +
      "<path d='M48 41 L92 41 M54 45 L86 45' stroke='#94a3b8' stroke-width='1.2'/>";
  } else if (type === "kappa" || type === "natto" || type === "tekka") {
    const core = type === "kappa" ? "#22c55e" : (type === "natto" ? "#b45309" : "#dc2626");
    neta = "<g transform='translate(28,36)'><circle cx='22' cy='22' r='18' fill='#1e293b'/><circle cx='22' cy='22' r='14' fill='#fff'/><circle cx='22' cy='22' r='6' fill='" + core + "'/></g>" +
      "<g transform='translate(68,36)'><circle cx='22' cy='22' r='18' fill='#1e293b'/><circle cx='22' cy='22' r='14' fill='#fff'/><circle cx='22' cy='22' r='6' fill='" + core + "'/></g>";
  } else if (type === "corn") {
    neta = gunkan + "<ellipse cx='70' cy='40' rx='29' ry='9' fill='#fef08a'/>" +
      "<circle cx='54' cy='39' r='4' fill='#facc15'/><circle cx='65' cy='37' r='4' fill='#eab308'/><circle cx='77' cy='38' r='4' fill='#facc15'/><circle cx='87' cy='40' r='4' fill='#eab308'/>";
  } else if (type === "maguro" || type === "tyuutoro" || type === "ootoro" || type === "katsuo") {
    const fill = type === "ootoro" ? "url(#" + uid + "_otoro)" : (type === "tyuutoro" ? "#f43f5e" : "url(#" + uid + "_maguro)");
    neta = shari + "<path d='M30 48 Q70 24 110 48 Q106 56 70 52 Q34 56 30 48 Z' fill='" + fill + "' stroke='#881337' stroke-width='1.5'/>" +
      "<path d='M44 43 L60 36 M62 45 L78 36 M80 45 L94 38' stroke='#ffe4e6' stroke-width='2.2' stroke-linecap='round' opacity='0.85'/>";
  } else if (type === "salmon" || type === "aburi" || type === "salmon_avo") {
    neta = shari + "<path d='M30 48 Q70 24 110 48 Q106 56 70 52 Q34 56 30 48 Z' fill='url(#" + uid + "_salmon)' stroke='#c2410c' stroke-width='1.5'/>" +
      "<path d='M45 43 L60 36 M64 44 L79 36 M82 44 L95 38' stroke='#ffedd5' stroke-width='2.2' stroke-linecap='round'/>" +
      (type === "salmon_avo" ? "<ellipse cx='70' cy='34' rx='16' ry='5' fill='#84cc16' stroke='#3f6212' stroke-width='1'/>" : "") +
      (type === "aburi" ? "<path d='M40 38 Q70 30 100 38' stroke='#431407' stroke-width='3' stroke-dasharray='6 4'/>" : "");
  }
  return "<svg viewBox='0 0 140 96' width='140' height='96' style='filter:" + pl.glow + ";'>" + defs + plate + (neta || renderSushiNetaPart2(type, uid, shari, gunkan)) + "</svg>";
}
function renderSushiNetaPart2(type, uid, shari, gunkan) {
  if (type === "ebi" || type === "amaebi") {
    const isGod = type === "amaebi";
    return (isGod ? "<circle cx='70' cy='45' r='42' fill='none' stroke='#facc15' stroke-width='2' stroke-dasharray='5 4'/>" : "") +
      shari + "<path d='M32 48 Q68 25 104 46 L116 36 L112 52 L118 58 L100 50 Z' fill='" + (isGod ? "#fb7185" : "#f97316") + "' stroke='#9a3412' stroke-width='1.5'/>" +
      "<path d='M48 39 L52 47 M64 37 L68 46 M80 38 L84 47' stroke='#fff' stroke-width='2.5'/>" +
      (isGod ? "<circle cx='70' cy='24' r='5' fill='#fef08a'/>" : "");
  } else if (type === "hamachi" || type === "engawa" || type === "tai" || type === "nodoguro") {
    const col = type === "nodoguro" ? "#fda4af" : (type === "tai" ? "#fecdd3" : (type === "engawa" ? "#f1f5f9" : "#fed7aa"));
    return shari + "<path d='M30 48 Q70 25 110 48 Q105 55 70 51 Q35 55 30 48 Z' fill='" + col + "' stroke='#94a3b8' stroke-width='1.5'/>" +
      "<path d='M46 42 L94 42' stroke='#ef4444' stroke-width='2' opacity='0.6'/>";
  } else if (type === "ikura") {
    return gunkan + "<ellipse cx='70' cy='40' rx='30' ry='10' fill='#ea580c'/>" +
      "<circle cx='50' cy='39' r='5' fill='#f97316'/><circle cx='48' cy='37' r='1.5' fill='#fff'/>" +
      "<circle cx='61' cy='37' r='5' fill='#ea580c'/><circle cx='59' cy='35' r='1.5' fill='#fff'/>" +
      "<circle cx='72' cy='38' r='5' fill='#f97316'/><circle cx='70' cy='36' r='1.5' fill='#fff'/>" +
      "<circle cx='83' cy='37' r='5' fill='#ea580c'/><circle cx='81' cy='35' r='1.5' fill='#fff'/>" +
      "<circle cx='91' cy='40' r='5' fill='#f97316'/><circle cx='89' cy='38' r='1.5' fill='#fff'/>";
  } else if (type === "uni") {
    return gunkan + "<ellipse cx='70' cy='38' rx='29' ry='12' fill='url(#" + uid + "_gold)' stroke='#b45309' stroke-width='1.5'/>" +
      "<path d='M46 38 Q58 30 70 38 Q82 30 94 38' stroke='#d97706' stroke-width='2' fill='none'/>" +
      "<circle cx='58' cy='35' r='1.5' fill='#92400e'/><circle cx='70' cy='34' r='1.5' fill='#92400e'/><circle cx='82' cy='35' r='1.5' fill='#92400e'/>";
  } else if (type === "kanimiso" || type === "yukke" || type === "negitoro") {
    const c = type === "kanimiso" ? "#65a30d" : (type === "yukke" ? "#dc2626" : "#fb7185");
    return gunkan + "<ellipse cx='70' cy='40' rx='29' ry='10' fill='" + c + "'/>" +
      (type === "yukke" ? "<circle cx='70' cy='37' r='7' fill='#facc15' stroke='#ca8a04' stroke-width='1'/>" : "<circle cx='70' cy='37' r='5' fill='#22c55e'/>");
  } else if (type === "unagi" || type === "anago") {
    return shari + "<path d='M24 48 Q70 22 116 48 Q110 56 70 52 Q30 56 24 48 Z' fill='#78350f' stroke='#451a03' stroke-width='2'/>" +
      "<path d='M42 40 L98 40 M50 45 L90 45' stroke='#f59e0b' stroke-width='2'/>";
  } else if (type === "kani" || type === "hotate") {
    return shari + "<ellipse cx='70' cy='42' rx='36' ry='12' fill='" + (type === "kani" ? "#fecdd3" : "#f8fafc") + "' stroke='#e11d48' stroke-width='1.5'/>";
  } else if (type === "menegi") {
    return shari + "<rect x='36' y='34' width='68' height='16' rx='6' fill='#4ade80' stroke='#15803d' stroke-width='1.5'/>" +
      "<rect x='64' y='33' width='12' height='37' fill='#1e293b'/>";
  }
  return shari + "<ellipse cx='70' cy='43' rx='35' ry='11' fill='#fb7185'/>";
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
