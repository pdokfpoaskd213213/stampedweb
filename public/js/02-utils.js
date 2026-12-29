"use strict";
/* =========================================================
   CORE · utilities
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = (p) => p + "-" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
const slugify = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const norm = (w) => String(w).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}]/gu, "");
const stripHtml = (h) => { const d = new DOMParser().parseFromString(h || "", "text/html").body; return (d.textContent || "").replace(/\s+/g, " ").trim(); };
const pad2 = (n) => String(n).padStart(2, "0");
const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
function fmtDate(iso) { if (!iso) return "—"; const d = new Date(iso); if (isNaN(d)) return "—"; return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; }
function fmtYear(iso) { const d = new Date(iso); return isNaN(d) ? "—" : d.getFullYear(); }
function relTime(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "az önce";
  if (s < 3600) return Math.floor(s / 60) + " dk önce";
  if (s < 86400) return Math.floor(s / 3600) + " sa önce";
  if (s < 86400 * 30) return Math.floor(s / 86400) + " gün önce";
  return fmtDate(iso);
}
function fmtNum(n) { n = +n || 0; if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M"; if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "k"; return String(n); }
function daysSince(iso) { return (Date.now() - new Date(iso).getTime()) / 864e5; }
function durToSec(d) { const m = String(d || "").match(/^(\d+):(\d{2})$/); return m ? +m[1] * 60 + +m[2] : 0; }
function hexToRgb(h) { const m = h.replace("#", "").match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [217, 67, 30]; }
function hl(text, q) {
  const t = esc(text); if (!q) return t;
  const re = new RegExp("(" + q.trim().split(/\s+/).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "ig");
  return t.replace(re, "<mark>$1</mark>");
}
function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; }

/* HTML sanitizer for contributed rich text */
function sanitize(html) {
  const tpl = document.createElement("template");
  tpl.innerHTML = html || "";
  const ALLOWED = { P: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, BLOCKQUOTE: 1, A: 1, UL: 1, OL: 1, LI: 1 };
  const walk = (node) => {
    Array.from(node.childNodes).forEach((c) => {
      if (c.nodeType === 1) {
        if (!ALLOWED[c.tagName]) {
          if (c.tagName === "DIV") { const p = document.createElement("p"); while (c.firstChild) p.appendChild(c.firstChild); c.replaceWith(p); walk(p); return; }
          const frag = document.createDocumentFragment(); while (c.firstChild) frag.appendChild(c.firstChild); c.replaceWith(frag); walk(node); return;
        }
        Array.from(c.attributes).forEach((a) => { if (!(c.tagName === "A" && a.name === "href")) c.removeAttribute(a.name); });
        if (c.tagName === "A") { const h = c.getAttribute("href") || ""; if (!/^https?:\/\//i.test(h)) c.removeAttribute("href"); c.setAttribute("target", "_blank"); c.setAttribute("rel", "noopener noreferrer nofollow"); }
        walk(c);
      } else if (c.nodeType !== 3) c.remove();
    });
  };
  walk(tpl.content);
  return tpl.innerHTML.trim();
}
