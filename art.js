function renderSushiPlateArt(type, tier = 0) {
  const plates = new Array(
    { base: "#f8fafc", rim: "#94a3b8", inner: "#e2e8f0", glow: "" },
    { base: "#dcfce7", rim: "#16a34a", inner: "#86efac", glow: "" },
    { base: "#fee2e2", rim: "#dc2626", inner: "#fca5a5", glow: "" },
    { base: "#f1f5f9", rim: "#475569", inner: "#cbd5e1", glow: "drop-shadow(0 0 6px rgba(148,163,184,0.8))" },
    { base: "#fef9c3", rim: "#ca8a04", inner: "#fde047", glow: "drop-shadow(0 0 10px rgba(250,204,21,0.9))" }
  );
  const pl = plates[Math.min(4, Math.max(0, tier))];
  const uid = "g_" + Math.random().toString(36).slice(2, 7);

  let sushiSvg = "";
  const shari = `<ellipse cx="75" cy="64" rx="34" ry="15" fill="url(#shari_${uid})" stroke="#cbd5e1" stroke-width="1.2"/>
    <path d="M52,62 Q65,58 78,62 M60,67 Q75,64 90,67 M48,66 Q58,64 65,67" stroke="#e2e8f0" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;

  if (type === "maguro" || type === "tyuutoro" || type === "ootoro" || type === "katsuo") {
    const c1 = type === "ootoro" ? "#fda4af" : (type === "tyuutoro" ? "#fb7185" : (type === "katsuo" ? "#991b1b" : "#e11d48"));
    const c2 = type === "ootoro" ? "#fecdd3" : (type === "tyuutoro" ? "#f43f5e" : (type === "katsuo" ? "#7f1d1d" : "#9f1239"));
    const sashi = (type === "ootoro" || type === "tyuutoro")
      ? `<path d="M46,48 L62,56 M58,44 L76,55 M72,43 L90,54 M86,45 L102,54" stroke="#fff1f2" stroke-width="${type === "ootoro" ? 3.2 : 1.8}" stroke-linecap="round" opacity="0.85"/>`
      : `<path d="M52,47 Q75,44 98,47" stroke="#fda4af" stroke-width="1.5" fill="none" opacity="0.6"/>`;
    sushiSvg = `${shari}
      <defs><linearGradient id="neta_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>
      <path d="M36,54 C36,38 114,38 114,54 C114,61 95,62 75,62 C55,62 36,61 36,54 Z" fill="url(#neta_${uid})" stroke="#881337" stroke-width="1.2"/>
      ${sashi}
      <ellipse cx="66" cy="44" rx="18" ry="3.5" fill="#fff" opacity="0.45"/>`;
  } else if (type === "salmon" || type === "aburi" || type === "salmon_avo") {
    sushiSvg = `${shari}
      <defs><linearGradient id="sal_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#ea580c"/></linearGradient></defs>
      <path d="M36,54 C36,38 114,38 114,54 C114,61 95,62 75,62 C55,62 36,61 36,54 Z" fill="url(#sal_${uid})" stroke="#9a3412" stroke-width="1.2"/>
      <path d="M48,46 L64,57 M62,43 L80,57 M76,43 L94,56 M90,45 L105,55" stroke="#ffedd5" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
      ${type === "aburi" ? `<path d="M44,46 Q60,51 75,45 Q90,51 106,46" stroke="#431407" stroke-width="3.2" fill="none" opacity="0.75"/>` : ""}
      ${type === "salmon_avo" ? `<ellipse cx="75" cy="43" rx="22" ry="6" fill="#84cc16" stroke="#3f6212" stroke-width="1.2"/><ellipse cx="75" cy="42" rx="14" ry="3" fill="#fef08a"/>` : ""}
      <ellipse cx="65" cy="43" rx="16" ry="3" fill="#fff" opacity="0.45"/>`;
  } else if (type === "tamago") {
    sushiSvg = `${shari}
      <rect x="40" y="38" width="70" height="20" rx="5" fill="#facc15" stroke="#ca8a04" stroke-width="1.4"/>
      <rect x="43" y="40" width="64" height="6" rx="2" fill="#fef08a" opacity="0.8"/>
      <rect x="68" y="37" width="14" height="34" rx="2" fill="#1e293b"/>`;
  } else if (type === "ikura" || type === "uni" || type === "corn" || type === "kanimiso" || type === "negitoro" || type === "yukke") {
    const topCol = type === "ikura" ? "#ea580c" : (type === "uni" ? "#f59e0b" : (type === "corn" ? "#fde047" : (type === "kanimiso" ? "#65a30d" : "#f43f5e")));
    let grains = "";
    for (let i = 0; i < 16; i++) {
      const gx = 50 + (i % 6) * 9 + (i % 2) * 3;
      const gy = 38 + Math.floor(i / 6) * 5;
      grains += `<circle cx="${gx}" cy="${gy}" r="4.8" fill="${topCol}" stroke="#7c2d12" stroke-width="0.7"/><circle cx="${gx - 1.5}" cy="${gy - 1.5}" r="1.5" fill="#fff" opacity="0.8"/>`;
    }
    sushiSvg = `<path d="M44,42 L106,42 L102,70 C102,75 48,75 48,70 Z" fill="#1e293b" stroke="#0f172a" stroke-width="1.4"/>
      <ellipse cx="75" cy="42" rx="31" ry="9" fill="${topCol}"/>
      ${grains}`;
  } else if (type === "ebi" || type === "amaebi" || type === "kani") {
    const col = type === "amaebi" ? "#fb7185" : (type === "kani" ? "#ef4444" : "#f97316");
    sushiSvg = `${shari}
      <path d="M36,53 C42,38 98,38 106,52 C100,59 44,59 36,53 Z" fill="${col}" stroke="#9a3412" stroke-width="1.2"/>
      <path d="M52,43 L56,55 M66,42 L70,56 M80,43 L84,55" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M104,50 L122,40 L118,52 L124,60 L104,54 Z" fill="#dc2626"/>
      <ellipse cx="65" cy="43" rx="16" ry="3" fill="#fff" opacity="0.45"/>`;
  } else {
    const bodyCol = (type === "unagi" || type === "anago") ? "#78350f" : (type === "kappa" || type === "menegi" ? "#16a34a" : "#f8fafc");
    sushiSvg = `${shari}
      <path d="M38,53 C38,38 112,38 112,53 C112,60 38,60 38,53 Z" fill="${bodyCol}" stroke="#64748b" stroke-width="1.2"/>
      <ellipse cx="68" cy="44" rx="18" ry="3.5" fill="#fff" opacity="0.5"/>`;
  }

  return `<svg width="150" height="96" viewBox="0 0 150 96" style="${pl.glow}">
    <defs>
      <radialGradient id="shari_${uid}" cx="50%" cy="40%" r="55%"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#e2e8f0"/></radialGradient>
    </defs>
    <ellipse cx="75" cy="74" rx="68" ry="18" fill="${pl.rim}"/>
    <ellipse cx="75" cy="70" rx="66" ry="16" fill="${pl.base}" stroke="${pl.rim}" stroke-width="2"/>
    <ellipse cx="75" cy="70" rx="52" ry="11" fill="none" stroke="${pl.inner}" stroke-width="1.5"/>
    ${sushiSvg}
  </svg>`;
}
function renderFighterArt(id) {
  if (id === "f_dragon") {
    return `<svg width="78" height="78" viewBox="0 0 100 100">
      <defs>
        <radialGradient id="urglow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a"/><stop offset="60%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#7e22ce"/></radialGradient>
        <linearGradient id="drbody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient>
      </defs>
      <circle cx="50" cy="50" r="46" fill="url(#urglow)" stroke="#facc15" stroke-width="3"/>
      <path d="M18,52 L6,30 L28,42 Z M82,52 L94,30 L72,42 Z" fill="#facc15" stroke="#b45309" stroke-width="1.5"/>
      <path d="M26,74 C22,42 36,22 50,22 C64,22 78,42 74,74 Z" fill="url(#drbody)" stroke="#1e3a8a" stroke-width="2"/>
      <path d="M35,25 L26,8 L43,21 M65,25 L74,8 L57,21" fill="#fde047" stroke="#ca8a04" stroke-width="1.5"/>
      <ellipse cx="50" cy="48" rx="18" ry="11" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
      <path d="M33,46 C35,36 65,36 67,46 Z" fill="#f43f5e"/>
      <circle cx="42" cy="34" r="3.8" fill="#fef08a"/><circle cx="42" cy="34" r="1.8" fill="#dc2626"/>
      <circle cx="58" cy="34" r="3.8" fill="#fef08a"/><circle cx="58" cy="34" r="1.8" fill="#dc2626"/>
      <path d="M16,82 L84,18" stroke="#fef08a" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
    </svg>`;
  }
  if (id === "f_otoro") {
    return `<svg width="78" height="78" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="46" fill="#7f1d1d" stroke="#facc15" stroke-width="3"/>
      <path d="M14,26 L30,44 L18,48 L34,68" stroke="#facc15" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M86,26 L70,44 L82,48 L66,68" stroke="#facc15" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="50" cy="48" r="24" fill="#ffe4e6" stroke="#be123c" stroke-width="2"/>
      <path d="M26,40 L74,40 L66,22 L34,22 Z" fill="#1e293b" stroke="#facc15" stroke-width="2"/>
      <path d="M40,22 L50,10 L60,22 Z" fill="#facc15"/>
      <rect x="26" y="37" width="48" height="6" fill="#fff"/>
      <circle cx="42" cy="50" r="3" fill="#0f172a"/><circle cx="58" cy="50" r="3" fill="#0f172a"/>
      <path d="M43,60 Q50,65 57,60" stroke="#9f1239" stroke-width="2.5" fill="none"/>
    </svg>`;
  }
  if (id === "f_salmon") {
    return `<svg width="78" height="78" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="46" fill="#9a3412" stroke="#fb923c" stroke-width="3"/>
      <path d="M22,74 Q14,45 32,26 Q50,10 68,26 Q86,45 78,74 Z" fill="#f97316"/>
      <circle cx="50" cy="52" r="22" fill="#ffedd5" stroke="#c2410c" stroke-width="2"/>
      <path d="M30,44 L70,44 L64,28 L36,28 Z" fill="#ea580c"/>
      <path d="M38,28 L46,44 M50,28 L58,44" stroke="#fff" stroke-width="2.5"/>
      <circle cx="43" cy="53" r="3" fill="#1c1917"/><circle cx="57" cy="53" r="3" fill="#1c1917"/>
      <path d="M44,62 L56,62" stroke="#9a3412" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg width="78" height="78" viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="45" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>
    <circle cx="50" cy="52" r="24" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    <rect x="26" y="34" width="48" height="8" rx="3" fill="#fff" stroke="#0284c7" stroke-width="1.5"/>
    <circle cx="42" cy="52" r="3" fill="#1e293b"/><circle cx="58" cy="52" r="3" fill="#1e293b"/>
    <path d="M44,61 Q50,66 56,61" stroke="#b45309" stroke-width="2.5" fill="none"/>
  </svg>`;
}
function renderPetArt(lv) {
  if (lv >= 15) {
    return `<svg width="135" height="135" viewBox="0 0 120 120">
      <defs>
        <radialGradient id="petdr" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fef08a"/><stop offset="65%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#6d28d9"/></radialGradient>
      </defs>
      <circle cx="60" cy="60" r="55" fill="url(#petdr)" stroke="#facc15" stroke-width="3.5"/>
      <path d="M22,60 L8,34 L34,48 Z M98,60 L112,34 L86,48 Z" fill="#fde047" stroke="#b45309" stroke-width="1.8"/>
      <ellipse cx="60" cy="70" rx="32" ry="26" fill="#38bdf8" stroke="#1d4ed8" stroke-width="2.5"/>
      <path d="M36,56 C36,38 84,38 84,56 Z" fill="#f43f5e" stroke="#9f1239" stroke-width="1.8"/>
      <path d="M44,44 L54,53 M60,42 L70,53" stroke="#ffe4e6" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M42,38 L32,16 L50,34 M78,38 L88,16 L70,34" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>
      <circle cx="48" cy="66" r="4.5" fill="#fef08a"/><circle cx="48" cy="66" r="2.2" fill="#dc2626"/>
      <circle cx="72" cy="66" r="4.5" fill="#fef08a"/><circle cx="72" cy="66" r="2.2" fill="#dc2626"/>
      <path d="M52,78 Q60,84 68,78" stroke="#1e3a8a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  if (lv >= 6) {
    return `<svg width="135" height="135" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="54" fill="#fef3c7" stroke="#f59e0b" stroke-width="3.5"/>
      <path d="M28,44 L22,16 L46,34 Z M92,44 L98,16 L74,34 Z" fill="#f97316" stroke="#9a3412" stroke-width="2"/>
      <ellipse cx="60" cy="68" rx="30" ry="25" fill="#fb923c" stroke="#c2410c" stroke-width="2.2"/>
      <ellipse cx="60" cy="74" rx="22" ry="15" fill="#fff7ed"/>
      <circle cx="60" cy="36" r="9" fill="#ea580c" stroke="#9a3412" stroke-width="1.5"/>
      <circle cx="57" cy="33" r="2.5" fill="#fff"/>
      <circle cx="48" cy="64" r="3.8" fill="#1c1917"/><circle cx="72" cy="64" r="3.8" fill="#1c1917"/>
      <ellipse cx="60" cy="71" rx="3.5" ry="2.2" fill="#1c1917"/>
      <path d="M52,77 Q60,83 68,77" stroke="#9a3412" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg width="135" height="135" viewBox="0 0 120 120">
    <circle cx="60" cy="60" r="54" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3.5"/>
    <ellipse cx="32" cy="56" rx="9" ry="16" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
    <ellipse cx="88" cy="56" rx="9" ry="16" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
    <ellipse cx="60" cy="68" rx="30" ry="24" fill="#ffffff" stroke="#94a3b8" stroke-width="2.2"/>
    <path d="M36,52 C38,38 82,38 84,52 Z" fill="#f43f5e" stroke="#be123c" stroke-width="1.8"/>
    <circle cx="48" cy="66" r="3.8" fill="#1e293b"/><circle cx="72" cy="66" r="3.8" fill="#1e293b"/>
    <ellipse cx="60" cy="72" rx="3.5" ry="2.2" fill="#1e293b"/>
    <path d="M52,78 Q60,84 68,78" stroke="#64748b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function renderSlotSymbolArt(idx) {
  const syms = new Array(
    `<svg width="64" height="64" viewBox="0 0 80 80"><rect x="6" y="6" width="68" height="68" rx="12" fill="#fef2f2" stroke="#dc2626" stroke-width="3"/><text x="40" y="56" text-anchor="middle" font-size="48" font-weight="900" fill="#dc2626" stroke="#facc15" stroke-width="2">7</text></svg>`,
    `<svg width="64" height="64" viewBox="0 0 80 80"><rect x="6" y="6" width="68" height="68" rx="12" fill="#fefce8" stroke="#ca8a04" stroke-width="3"/><path d="M16,56 L22,26 L40,42 L58,26 L64,56 Z" fill="#facc15" stroke="#a16207" stroke-width="2.5"/></svg>`,
    `<svg width="64" height="64" viewBox="0 0 80 80"><rect x="6" y="6" width="68" height="68" rx="12" fill="#fff1f2" stroke="#e11d48" stroke-width="3"/><ellipse cx="40" cy="48" rx="22" ry="10" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/><path d="M18,44 C18,30 62,30 62,44 Z" fill="#f43f5e"/></svg>`,
    `<svg width="64" height="64" viewBox="0 0 80 80"><rect x="6" y="6" width="68" height="68" rx="12" fill="#fff7ed" stroke="#ea580c" stroke-width="3"/><rect x="20" y="34" width="40" height="22" rx="4" fill="#1e293b"/><circle cx="32" cy="34" r="6" fill="#f97316"/><circle cx="48" cy="34" r="6" fill="#f97316"/></svg>`,
    `<svg width="64" height="64" viewBox="0 0 80 80"><rect x="6" y="6" width="68" height="68" rx="12" fill="#f0fdf4" stroke="#16a34a" stroke-width="3"/><path d="M40,18 L47,33 L63,35 L51,46 L54,62 L40,54 L26,62 L29,46 L17,35 L33,33 Z" fill="#4ade80" stroke="#15803d" stroke-width="2"/></svg>`
  );
  return syms[idx % syms.length];
}

function renderCounterProps() {
  const shoyu = document.getElementById("prop-shoyu");
  const tea = document.getElementById("prop-tea");
  if (shoyu) {
    shoyu.innerHTML = `<svg width="46" height="64" viewBox="0 0 50 70">
      <path d="M14,22 L36,22 L40,62 C40,66 10,66 10,62 Z" fill="#451a03" stroke="#1c1917" stroke-width="2"/>
      <rect x="17" y="10" width="16" height="12" rx="2" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.5"/>
      <rect x="16" y="34" width="18" height="16" rx="2" fill="#fef3c7"/>
      <text x="25" y="45" text-anchor="middle" font-size="9" font-weight="bold" fill="#78350f">醤油</text>
    </svg>`;
  }
  if (tea) {
    tea.innerHTML = `<svg width="52" height="64" viewBox="0 0 56 70">
      <rect x="12" y="18" width="32" height="46" rx="5" fill="#f8fafc" stroke="#64748b" stroke-width="2"/>
      <ellipse cx="28" cy="22" rx="13" ry="4" fill="#65a30d"/>
      <text x="28" y="46" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e293b">寿司</text>
    </svg>`;
  }
}
