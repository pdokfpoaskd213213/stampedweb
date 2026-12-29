"use strict";
/* =========================================================
   ROUTER · hash based, back/forward aware
   ========================================================= */
const Router = (() => {
  let current = { path: [], query: {} };
  let lastBase = "";
  function parse() {
    const h = location.hash.replace(/^#\/?/, "") || "home";
    const [p, qs] = h.split("?");
    const query = {};
    (qs || "").split("&").filter(Boolean).forEach((kv) => { const [k, v] = kv.split("="); query[decodeURIComponent(k)] = decodeURIComponent((v || "").replace(/\+/g, " ")); });
    return { path: p.split("/").filter(Boolean).map(decodeURIComponent), query };
  }
  function go(hash) { if (location.hash === hash) refresh(); else location.hash = hash; }
  function qs(obj) { const p = Object.entries(obj).filter(([, v]) => v !== "" && v != null).map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)); return p.length ? "?" + p.join("&") : ""; }
  function setQuery(patch, replace = true) {
    const q = { ...current.query, ...patch };
    const h = "#/" + current.path.map(encodeURIComponent).join("/") + qs(q);
    if (replace) { history.replaceState(null, "", h); current = parse(); render(true); } else location.hash = h;
  }
  function render(keepScroll) {
    if (!DB.ready) return;
    current = parse();
    const base = current.path.slice(0, 2).join("/");
    const sameBase = base === lastBase;
    lastBase = base;
    const lb = $("#loadbar"); lb.style.opacity = "1"; lb.style.width = "70%";
    try {
      Public.render(current, sameBase || keepScroll);
    } catch (err) {
      console.error(err);
      $("#root").innerHTML = `<div class="wrap" style="padding:80px 0"><h1 class="h2">Bu sayfa gösterilirken bir sorun oldu.</h1><p class="muted">${esc(err.message)}</p><a class="btn" href="#/home">Ana sayfaya dön</a></div>`;
    }
    if (!(sameBase || keepScroll)) window.scrollTo(0, 0);
    requestAnimationFrame(() => { lb.style.width = "100%"; setTimeout(() => { lb.style.opacity = "0"; lb.style.width = "0"; }, 220); });
  }
  function refresh() { render(true); }
  window.addEventListener("hashchange", () => { closeMenu(); while (Overlay.closeTop()); render(false); });
  return { go, render, refresh, setQuery, qs, get cur() { return current; } };
})();

/* Global delegated actions: elements with data-go navigate, data-act run handlers */
const Actions = {};
document.addEventListener("click", (e) => {
  const go = e.target.closest("[data-go]");
  if (go && !e.target.closest("a[href]:not([data-go]),button:not([data-go]),input,select,textarea,[data-act]")) { e.preventDefault(); Router.go(go.dataset.go); return; }
  const a = e.target.closest("[data-act]");
  if (a && Actions[a.dataset.act]) { e.preventDefault(); Actions[a.dataset.act](a, e); }
});
document.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("tr[data-go],div[data-go][tabindex]")) { e.preventDefault(); Router.go(e.target.dataset.go); }
});

/* Shared bits */
function emptyState(title, text, action = "") { return `<div class="empty"><div class="serif">${esc(title)}</div><div>${text}</div>${action ? `<div style="margin-top:16px">${action}</div>` : ""}</div>`; }
function pager(total, page, per, act) {
  const pages = Math.max(1, Math.ceil(total / per)); if (pages <= 1) return "";
  let h = `<div class="pager"><button data-act="${act}" data-p="${page - 1}" ${page <= 1 ? "disabled" : ""} aria-label="Önceki sayfa">${icon("chevLeft", "sm")}</button>`;
  for (let i = 1; i <= pages; i++) h += `<button data-act="${act}" data-p="${i}" class="${i === page ? "on" : ""}">${i}</button>`;
  return h + `<button data-act="${act}" data-p="${page + 1}" ${page >= pages ? "disabled" : ""} aria-label="Sonraki sayfa">${icon("chevRight", "sm")}</button></div>`;
}
function sortBy(arr, key, dir) {
  const m = dir === "desc" ? -1 : 1;
  return [...arr].sort((a, b) => { const x = key(a), y = key(b); return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * m; });
}
