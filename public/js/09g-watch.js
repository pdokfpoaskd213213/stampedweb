"use strict";
/* İzle videoları (site içinde oynar) ve önizlemeden düzenlenen yazı/bağlantılar */
const Watch = (() => {
  const parse = (url = "") => {
    const y = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
    if (y) return { yt: y[1] };
    const s = url.match(/streamable\.com\/(?:e\/)?([a-z0-9]+)/i);
    return s ? { st: s[1] } : null;
  };
  const card = (v) => {
    const p = parse(v.url), img = v.image || (p.yt ? `https://i.ytimg.com/vi/${p.yt}/hqdefault.jpg` : "");
    return `<div class="vid" data-url="${esc(v.url)}"><div class="vid-media"><button data-act="vidPlay" aria-label="${esc(v.title)} videosunu oynat">${img ? `<img src="${esc(img)}" alt="">` : ""}<i>▶</i></button></div>
      <div class="vid-info"><b>${esc(v.title)}</b><div>${esc(v.category || "")}</div></div></div>`;
  };
  const list = (hp) => (hp.videos || []).filter((v) => parse(v.url)).map((v) => ({ ...v, title: v.title || DB.song(v.songId)?.title || "Video" }));
  let active = null; /* { box, frame, poster, time, length, playing, muted } */

  const send = (func, args = []) => active?.frame.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), "*");
  const paint = () => {
    const q = (s) => active.box.querySelector(s);
    if (!q(".vid-ctl")) return;
    q('[data-act="vidToggle"]').textContent = active.playing ? "❚❚" : "▶";
    q('[data-act="vidMute"]').classList.toggle("off", active.muted);
    q("input").max = active.length || 1;
    q("input").value = active.time;
  };
  function stop() {
    if (!active) return;
    active.box.querySelector(".vid-media").innerHTML = active.poster;
    active.box.querySelector(".vid-ctl")?.remove();
    active.box.classList.remove("big");
    active = null;
  }
  Actions.vidPlay = (b) => {
    stop();
    const box = b.closest(".vid"), media = box.querySelector(".vid-media"), p = parse(box.dataset.url), poster = media.innerHTML;
    const src = p.yt ? `https://www.youtube-nocookie.com/embed/${p.yt}?autoplay=1&controls=0&rel=0&playsinline=1&fs=0&disablekb=1&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}` : `https://streamable.com/e/${p.st}?autoplay=1`;
    /* sandbox'ta popup izni yok: oynatıcı yeni sekme açamaz */
    media.innerHTML = `<iframe src="${src}" title="Video" allow="autoplay; encrypted-media; fullscreen" sandbox="allow-scripts allow-same-origin allow-presentation"></iframe>`;
    active = { box, frame: media.firstChild, poster, time: 0, length: 0, playing: true, muted: false };
    box.querySelector(".vid-info").insertAdjacentHTML("beforeend", `<div class="vid-ctl">${p.yt ? `<button data-act="vidToggle" aria-label="Oynat veya duraklat">❚❚</button><input type="range" min="0" value="0" step="1" aria-label="Video konumu"><button data-act="vidMute" aria-label="Sesi aç veya kapat">♪</button>` : "<span></span>"}<button data-act="vidBig" aria-label="Büyüt">⛶</button><button data-act="vidStop" aria-label="Kapat">✕</button></div>`);
    if (p.yt) active.frame.addEventListener("load", () => active?.frame.contentWindow.postMessage('{"event":"listening"}', "*"));
  };
  Actions.vidToggle = () => { send(active.playing ? "pauseVideo" : "playVideo"); active.playing = !active.playing; paint(); };
  Actions.vidMute = () => { send(active.muted ? "unMute" : "mute"); active.muted = !active.muted; paint(); };
  Actions.vidStop = stop;
  Actions.vidBig = (b) => {
    const box = b.closest(".vid");
    if (document.fullscreenElement) document.exitFullscreen();
    else if (box.requestFullscreen) box.requestFullscreen();
    else box.classList.toggle("big");
  };
  document.addEventListener("input", (e) => { if (e.target.closest(".vid-ctl")) send("seekTo", [+e.target.value, true]); });
  window.addEventListener("message", (e) => {
    if (!active || e.source !== active.frame.contentWindow || typeof e.data !== "string") return;
    let info; try { info = JSON.parse(e.data).info; } catch (x) { return; }
    if (!info) return;
    if (info.currentTime != null) active.time = info.currentTime;
    if (info.duration) active.length = info.duration;
    if (info.playerState != null) active.playing = info.playerState === 1 || info.playerState === 3;
    paint();
  });
  return { list, card, parse };
})();

const LiveEdit = (() => {
  const TARGETS = [["menu", "#pubnav a"], ["label", ".feat .lab"], ["headline", ".feat h1 a"], ["lede", ".feat p"], ["news", ".news h3"], ["heading", "#main h2"], ["button", "#main .charts .btn, #main .arrow-link"], ["about", ".pub-foot .top p"], ["footTitle", ".pub-foot h4"], ["footLink", ".pub-foot .top div a:not(.brand)"]];
  let on = false, timer = 0;
  const safe = (h) => /^(#\/|https:\/\/)/.test(h);
  const textNode = (el) => [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());

  function apply() {
    const edits = DB.s.homepage.edits || {};
    const home = !!document.querySelector("#main .charts");
    TARGETS.filter(([, sel]) => home || !sel.startsWith("#main")).forEach(([name, selector]) => $$(selector).forEach((el, i) => {
      const a = el.closest("a");
      if (!el.dataset.edit) el.dataset.edit = `${name}:${name === "menu" || name === "news" ? a.dataset.to || a.getAttribute("href") : i}`;
      const v = edits[el.dataset.edit];
      if (!v) return;
      if (v.text) { if (el.querySelector("svg") && textNode(el)) textNode(el).textContent = v.text + " "; else el.textContent = v.text; }
      if (v.href && a && safe(v.href)) {
        a.setAttribute("href", v.href);
        delete a.dataset.act;
        if (v.href.startsWith("https")) { a.target = "_blank"; a.rel = "noopener"; }
      }
    }));
  }

  /* önizleme: tek tık seçer, çift tık bağlantıya gider */
  const intercept = (e) => {
    if (!on) return;
    const el = e.target.closest("[data-edit]") || e.target.closest("a")?.querySelector("[data-edit]");
    const a = e.target.closest("a");
    if (!el && !a) return;
    e.preventDefault(); e.stopImmediatePropagation();
    clearTimeout(timer);
    if (e.type === "dblclick") {
      const href = a?.getAttribute("href") || "";
      if (a?.dataset.to) $(a.dataset.to)?.scrollIntoView({ behavior: "smooth" });
      else if (href.startsWith("#/")) location.hash = href;
      else if (href.startsWith("https")) window.open(href, "_blank", "noopener");
    } else if (el) timer = setTimeout(() => window.parent.postMessage({ stampedPick: { key: el.dataset.edit, text: el.textContent.trim(), href: el.closest("a")?.getAttribute("href") ?? null } }, location.origin), 250);
  };
  if (window.parent !== window) ["click", "dblclick"].forEach((t) => window.addEventListener(t, intercept, true));
  return { apply, mode: (v) => { on = v; document.documentElement.classList.toggle("editing", v); }, safe };
})();
