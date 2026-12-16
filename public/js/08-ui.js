"use strict";
/* =========================================================
   UI COMPONENTS · toast, modal, drawer, confirm, menus
   ========================================================= */
function toast(msg, type = "ok") {
  const el = document.createElement("div");
  el.className = "toast " + (type === "ok" ? "" : type);
  el.innerHTML = icon(type === "err" ? "alert" : type === "warn" ? "info" : "check", "sm") + `<span>${esc(msg)}</span>`;
  $("#toasts").appendChild(el);
  setTimeout(() => { el.style.transition = "opacity .3s"; el.style.opacity = "0"; setTimeout(() => el.remove(), 300); }, 3200);
}
const Overlay = {
  stack: [],
  open(kind, { title, body, footer = "", wide = false, onMount, onClose }) {
    const id = uid("ov");
    const wrap = document.createElement("div");
    wrap.dataset.ov = id;
    wrap.innerHTML = `<div class="scrim" data-close></div>
      <div class="${kind} ${wide ? "wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="mh"><h3>${title}</h3><button class="icon-btn" data-close aria-label="Close">${icon("x")}</button></div>
        <div class="mb">${body}</div>${footer ? `<div class="mf">${footer}</div>` : ""}
      </div>`;
    $("#overlay").appendChild(wrap);
    const prev = document.activeElement;
    const close = () => { wrap.remove(); Overlay.stack = Overlay.stack.filter((x) => x.id !== id); onClose && onClose(); if (prev && prev.focus) try { prev.focus(); } catch (e) {} };
    wrap.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
    Overlay.stack.push({ id, close });
    const panel = wrap.querySelector("." + kind);
    onMount && onMount(panel, close);
    const f = panel.querySelector("input,textarea,select,[contenteditable]") || panel.querySelector("button:not([data-close])");
    setTimeout(() => f && f.focus(), 30);
    return close;
  },
  closeTop() { const t = Overlay.stack[Overlay.stack.length - 1]; if (t) { t.close(); return true; } return false; }
};
const openModal = (o) => Overlay.open("modal", o);
const openDrawer = (o) => Overlay.open("drawer", o);
function confirmDialog({ title = "Are you sure?", text = "", confirm = "Confirm", danger = false }) {
  return new Promise((resolve) => {
    let done = false;
    openModal({
      title: esc(title),
      body: `<p style="margin:0;color:var(--ink-2);font-size:15px;line-height:1.6">${text}</p>`,
      footer: `<button class="btn quiet" data-close>Cancel</button><button class="btn ${danger ? "danger" : ""}" data-ok>${esc(confirm)}</button>`,
      onMount: (p, close) => { p.querySelector("[data-ok]").addEventListener("click", () => { done = true; resolve(true); close(); }); setTimeout(() => p.querySelector("[data-ok]").focus(), 40); },
      onClose: () => { if (!done) resolve(false); }
    });
  });
}
let openMenuEl = null;
function closeMenu() { if (openMenuEl) { openMenuEl.remove(); openMenuEl = null; } }
function showMenu(anchor, items) {
  closeMenu();
  const m = document.createElement("div");
  m.className = "menu"; m.setAttribute("role", "menu");
  m.innerHTML = items.map((it, i) => it === "-" ? "<hr>" : `<button role="menuitem" data-i="${i}" class="${it.danger ? "danger" : ""}">${icon(it.icon || "chevRight", "sm")}${esc(it.label)}</button>`).join("");
  document.body.appendChild(m);
  const r = anchor.getBoundingClientRect();
  const mw = m.offsetWidth, mh = m.offsetHeight;
  let left = r.right - mw, top = r.bottom + 4;
  if (left < 8) left = 8;
  if (top + mh > innerHeight - 8) top = r.top - mh - 4;
  m.style.left = left + "px"; m.style.top = Math.max(8, top) + "px";
  m.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; const it = items[+b.dataset.i]; closeMenu(); it.action(); });
  openMenuEl = m;
  const first = m.querySelector("button"); first && first.focus();
}
document.addEventListener("click", (e) => { if (openMenuEl && !e.target.closest(".menu") && !e.target.closest("[data-menu]")) closeMenu(); });
window.addEventListener("scroll", () => closeMenu(), { passive: true });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { if (openMenuEl) return closeMenu(); if (Overlay.closeTop()) return; document.dispatchEvent(new CustomEvent("app:escape")); }
});
