"use strict";
/* =========================================================
   BOOT
   ========================================================= */
(async function boot() {
  const lb = $("#loadbar");
  if (!DB.ready) { lb.style.opacity = "1"; lb.style.width = "40%"; }
  try {
    await DB.init();
  } catch (err) {
    console.error(err);
    lb.style.opacity = "0"; lb.style.width = "0";
    $("#root").innerHTML = `<div class="wrap" style="padding:80px 0"><h1 class="h2">We couldn’t load the archive.</h1><p class="muted">Please check your connection and try again.</p><button class="btn" onclick="location.reload()">Try again</button></div>`;
    return;
  }
  applySettings();
  Router.render(false);
})();
