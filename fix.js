(function() {
  function isMasterOwner() {
    return !!localStorage.getItem("sushida3_local_admin_hash") ||
           localStorage.getItem("sushida3_master_owner_v9") === "true" ||
           new URLSearchParams(window.location.search).get("owner") === "1" ||
           (typeof adminRole !== "undefined" && adminRole === "god") ||
           (typeof cloudCache !== "undefined" && typeof saveData !== "undefined" && cloudCache.godUid && cloudCache.godUid === saveData.uid);
  }

  window.updateAdminButtonVisibility = function() {
    const box = document.getElementById("admin-corner");
    if (!box) return;
    const meCloud = (typeof cloudCache !== "undefined" && typeof saveData !== "undefined" && cloudCache.users) ? cloudCache.users[saveData.uid] : null;
    const cRole = meCloud ? (meCloud.role || "none") : "none";

    if (isMasterOwner()) {
      window.adminRole = "god";
      box.style.display = "flex";
      box.style.pointerEvents = "auto";
      box.innerHTML = "<button class='corner-btn cb-gold' onclick='openAdminHub()'>👑 管理者モード</button>";
    } else if (cRole === "sub" || cRole === "mini") {
      window.adminRole = cRole;
      box.style.display = "flex";
      box.style.pointerEvents = "auto";
      const lbl = cRole === "sub" ? "🛡️ 副管理者パネル" : "🔰 ミニ管理者パネル";
      box.innerHTML = "<button class='corner-btn cb-gold' onclick='openAdminHub()'>" + lbl + "</button>";
    } else {
      window.adminRole = "none";
      box.style.display = "none";
      box.innerHTML = "";
    }
  };

  setInterval(() => {
    const ov = document.getElementById("lock-overlay");
    if (ov) {
      if (isMasterOwner()) {
        ov.style.display = "none";
        ov.style.pointerEvents = "none";
      } else {
        ov.style.pointerEvents = ov.style.display === "none" ? "none" : "auto";
      }
    }
    const ban = document.getElementById("ban-overlay");
    if (ban && isMasterOwner()) {
      ban.remove();
    }
    window.updateAdminButtonVisibility();
  }, 300);

  window.updateAdminButtonVisibility();
})();
