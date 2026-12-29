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
    $("#root").innerHTML = `<div class="wrap" style="padding:80px 0"><h1 class="h2">Arşiv yüklenemedi.</h1><p class="muted">Bağlantını kontrol edip tekrar dene.</p><button class="btn" onclick="location.reload()">Tekrar dene</button></div>`;
    return;
  }
  applySettings();
  Router.render(false);
})();

/* Sayfa Türkçe (büyük harfte i → İ). İsimler ve sözler İngilizce kalmalı ki "KIRO" → "KİRO" olmasın. */
new MutationObserver(() => {
  if (!DB.ready) return;
  const names = new Set([...DB.s.artists.map((a) => a.name), ...DB.s.albums.map((a) => a.title), ...DB.s.songs.map((s) => s.title), ...DB.s.contributors.filter((c) => c.id !== "c-anon").map((c) => c.name), DB.s.settings.title]);
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) if (names.has(n.textContent.trim())) n.parentElement.lang = "en";
  $$(".lyrics, .quote-box, .lyr, .selected-lyric, a.q").forEach((el) => (el.lang = "en"));
}).observe(document.body, { childList: true, subtree: true });
