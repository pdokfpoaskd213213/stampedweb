"use strict";
/* =========================================================
   GENERATIVE ARTWORK (fallback & default imagery)
   ========================================================= */
const ART = (() => {
  const cache = new Map();
  const PAL = [
    ["#E8DCC4", "#7A000C", "#161513", "#F3C94B"],
    ["#1F2A2E", "#E6B655", "#C8553D", "#F2EEE5"],
    ["#2B3A55", "#E8A87C", "#F2EEE5", "#C38D9E"],
    ["#0F3D3E", "#E2DCC8", "#F1A661", "#100F0F"],
    ["#5B2333", "#F7F4F3", "#F24333", "#E0B1A0"],
    ["#DCD3C1", "#3A5A40", "#A3B18A", "#161513"],
    ["#161513", "#7A000C", "#E9E3D6", "#7A6F5B"],
    ["#F4C95D", "#161513", "#E26D5C", "#F2EEE5"],
    ["#C9D6DF", "#1E2022", "#52616B", "#F0F5F9"],
    ["#3D2C2E", "#E4C3AD", "#A26769", "#F1E3D3"]
  ];
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const uri = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

  function cover(seed, label) {
    const h = hash(seed), r = rng(h), p = PAL[h % PAL.length], S = 400;
    const [bg, a, b, c] = p; let g = "";
    switch (h % 6) {
      case 0: { const cx = 120 + r() * 160, cy = 120 + r() * 160; for (let i = 9; i > 0; i--) g += `<circle cx="${cx}" cy="${cy}" r="${i * 26}" fill="${i % 2 ? a : bg}" opacity="${i % 3 === 0 ? .9 : 1}"/>`; g += `<circle cx="${cx}" cy="${cy}" r="10" fill="${b}"/>`; break; }
      case 1: { let y = 0; while (y < S) { const hh = 6 + r() * 34; g += `<rect x="0" y="${y}" width="${S}" height="${hh * .6}" fill="${r() > .7 ? c : a}" opacity="${.5 + r() * .5}"/>`; y += hh; } g += `<circle cx="${100 + r() * 200}" cy="${90 + r() * 120}" r="${60 + r() * 40}" fill="${b}"/>`; break; }
      case 2: { const n = 8, st = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g += `<circle cx="${st / 2 + i * st}" cy="${st / 2 + j * st}" r="${3 + r() * 14}" fill="${r() > .92 ? c : a}"/>`; g += `<rect x="${S * .62}" y="0" width="${S * .38}" height="${S}" fill="${b}" opacity=".88"/>`; break; }
      case 3: { g += `<path d="M0 ${S} A${S} ${S} 0 0 1 ${S} 0 L${S} ${S}Z" fill="${a}"/><path d="M0 ${S} A${S * .62} ${S * .62} 0 0 1 ${S * .62} ${S * .38} L${S * .62} ${S}Z" fill="${b}"/><circle cx="${S * .78}" cy="${S * .22}" r="${30 + r() * 30}" fill="${c}"/>`; break; }
      case 4: { for (let i = -4; i < 10; i++) g += `<path d="M${i * 60} ${S} L${i * 60 + S} 0 L${i * 60 + S + 28 + r() * 20} 0 L${i * 60 + 28 + r() * 20} ${S}Z" fill="${i % 3 === 0 ? c : a}" opacity="${.65 + r() * .35}"/>`; g += `<rect x="40" y="40" width="${S - 80}" height="${S - 80}" fill="none" stroke="${b}" stroke-width="10"/>`; break; }
      default: { const ch = (label || "M").trim().charAt(0).toUpperCase(); g += `<rect x="0" y="${S * .7}" width="${S}" height="${S * .3}" fill="${a}"/><text x="${S * .08}" y="${S * .78}" font-family="Georgia,serif" font-size="${S * .9}" font-style="italic" fill="${b}">${esc(ch)}</text><rect x="${S * .82}" y="${S * .08}" width="14" height="${S * .55}" fill="${c}"/>`; }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" preserveAspectRatio="xMidYMid slice"><rect width="${S}" height="${S}" fill="${bg}"/>${g}</svg>`;
    return uri(svg);
  }
  function portrait(seed, label) {
    const h = hash(seed + "p"), r = rng(h), p = PAL[h % PAL.length], W = 400, H = 500;
    const [bg, a, b, c] = p; const off = 10 + r() * 16; const hx = 170 + r() * 60, hy = 175 + r() * 30, hr = 72 + r() * 16;
    let lines = ""; for (let y = 0; y < H; y += 7) lines += `<rect x="0" y="${y}" width="${W}" height="1.6" fill="${bg}" opacity=".32"/>`;
    const fig = (dx, col, op) => `<g opacity="${op}" transform="translate(${dx} ${dx * .4})"><circle cx="${hx}" cy="${hy}" r="${hr}" fill="${col}"/><path d="M${hx - 170} ${H} C${hx - 160} ${hy + 140} ${hx - 70} ${hy + 92} ${hx} ${hy + 92} C${hx + 70} ${hy + 92} ${hx + 160} ${hy + 140} ${hx + 170} ${H} Z" fill="${col}"/></g>`;
    const ch = (label || "").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${bg}"/><circle cx="${W * .78}" cy="${H * .18}" r="${50 + r() * 50}" fill="${c}" opacity=".85"/>${fig(off, a, .55)}${fig(0, b, 1)}${lines}<text x="22" y="${H - 22}" font-family="monospace" font-size="20" letter-spacing="4" fill="${c}">${esc(ch)}</text></svg>`;
    return uri(svg);
  }
  function get(kind, seed, label) {
    const k = kind + "|" + seed + "|" + label;
    if (!cache.has(k)) cache.set(k, kind === "portrait" ? portrait(seed, label) : cover(seed, label));
    return cache.get(k);
  }
  return { get, hash };
})();

document.addEventListener("error", (e) => {
  const el = e.target;
  if (el && el.tagName === "IMG" && el.dataset.fb && !el.dataset.fbd) {
    el.dataset.fbd = "1";
    const [kind, seed, label] = el.dataset.fb.split("|");
    el.src = ART.get(kind, seed, label);
  }
}, true);

function artImg(entity, kind, cls = "") {
  if (!entity) return `<div class="art ${cls}"></div>`;
  const label = entity.title || entity.name || "";
  const url = entity.artwork || entity.image || "";
  const seedKind = kind === "portrait" ? "portrait" : "cover";
  const seed = entity.id;
  const fb = `${seedKind}|${seed}|${label.replace(/\|/g, "")}`;
  const src = url || ART.get(seedKind, seed, label.replace(/\|/g, ""));
  return `<div class="art ${cls}"><img src="${esc(src)}" alt="${esc(entity.alt || label)}" loading="lazy" data-fb="${esc(fb)}"></div>`;
}
const songArt = (s, cls) => { if (!s) return artImg(null); if (s.artwork) return artImg(s, "cover", cls); const al = s.albumId && DB.album(s.albumId); return al ? artImg(al, "cover", cls) : artImg(s, "cover", cls); };
const songArtUrl = (s) => { const al = s.albumId && DB.album(s.albumId); const e = s.artwork ? s : (al || s); return e.artwork || ART.get("cover", e.id, (e.title || "").replace(/\|/g, "")); };
function avatar(name, color, cls = "") {
  const c = DB.contributorByName(name);
  const col = color || (c && c.color) || ["#7A000C", "#2B4C7E", "#2F6B4F", "#A86A12", "#7A3B69", "#3A5A40", "#45413A"][ART.hash(name || "?") % 7];
  const ini = String(name || "?").split(/\s+/).map((w) => w[0]).join("").slice(0, 2);
  const img = (DB.s.photos && DB.s.photos[name]) || (c && c.avatar);
  if (img) return `<span class="avatar ${cls}" style="background:${col};overflow:hidden"><img src="${esc(img)}" alt="" referrerpolicy="no-referrer" style="width:100%;height:100%;object-fit:cover"></span>`;
  return `<span class="avatar ${cls}" style="background:${col}">${esc(ini)}</span>`;
}
