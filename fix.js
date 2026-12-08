(function() {
  const GOD_FLAG = "sushida3_master_owner_v9";
  const q = new URLSearchParams(window.location.search);
  if (q.get("owner") === "1") {
    localStorage.setItem(GOD_FLAG, "true");
  }

  function isMasterOwner() {
    return localStorage.getItem(GOD_FLAG) === "true" ||
           (typeof adminRole !== "undefined" && adminRole === "god") ||
           (typeof cloudCache !== "undefined" && typeof saveData !== "undefined" && cloudCache.godUid && cloudCache.godUid === saveData.uid);
  }

  window.updateAdminButtonVisibility = function() {
    const box = document.getElementById("admin-corner");
    if (!box) return;
    const meCloud = (typeof cloudCache !== "undefined" && typeof saveData !== "undefined" && cloudCache.users) ? cloudCache.users[saveData.uid] : null;
    const cRole = meCloud ? (meCloud.role || "none") : "none";

    if (isMasterOwner()) {
      adminRole = "god";
      box.style.display = "flex";
      box.innerHTML = "<button class='corner-btn cb-gold' onclick='openAdminHub()'>👑 管理者モード</button>";
    } else if (cRole === "sub" || cRole === "mini") {
      adminRole = cRole;
      box.style.display = "flex";
      const lbl = cRole === "sub" ? "🛡️ 副管理者パネル" : "🔰 ミニ管理者パネル";
      box.innerHTML = "<button class='corner-btn cb-gold' onclick='openAdminHub()'>" + lbl + "</button>";
    } else {
      adminRole = "none";
      box.style.display = "none";
      box.innerHTML = "";
    }
  };

  window.secretOwnerTap = function() {
    window._tapCnt = (window._tapCnt || 0) + 1;
    if (window._tapCnt >= 5) {
      window._tapCnt = 0;
      localStorage.setItem(GOD_FLAG, "true");
      adminRole = "god";
      window.updateAdminButtonVisibility();
      if (typeof SFX !== "undefined") SFX.win();
      alert("👑 最高権力者モードを有効化しました！");
    }
  };

  setInterval(() => {
    const ov = document.getElementById("lock-overlay");
    if (ov && isMasterOwner()) {
      ov.style.display = "none";
    }
    if (ov && ov.style.display === "none") {
      ov.style.pointerEvents = "none";
    } else if (ov) {
      ov.style.pointerEvents = "auto";
    }
    window.updateAdminButtonVisibility();
  }, 500);
})();
