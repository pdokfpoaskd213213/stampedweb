"use strict";
/* =========================================================
   SONG PAGE · lyrics reader, selection, annotations, editor
   ========================================================= */
const SongPage = (() => {
  const SP = { songId: null, sel: null, mode: "idle", read: null, draft: null, openReplies: new Set(), cover: [], justSelected: false, anchor: null };
  const fresh = () => ({ html: "", refs: [""], name: DB.s.local.name || "", preview: false });

  function reset(id) { Object.assign(SP, { songId: id, sel: null, mode: "idle", read: null, draft: fresh(), openReplies: new Set(), anchor: null }); }

  /* ---------- lyrics HTML ---------- */
  function lyricsHTML(song) {
    const toks = Lyr.tokens(song);
    const anns = DB.annsOf(song.id);
    const cover = toks.map(() => []);
    anns.forEach((a) => { for (let i = a.startIndex; i <= a.endIndex && i < cover.length; i++) cover[i].push(a); });
    SP.cover = cover.map((c) => c.map((a) => a.id));
    let wi = 0, gl = 0;
    if (!song.lyrics.length) return emptyState("Lyrics not added yet", "An editor hasn't published lyrics for this song.");
    return song.lyrics.map((sec) => `<div class="l-sec"><div class="lab">${esc(sec.label)}</div>${sec.lines.map((line) => {
      const no = gl++;
      const ws = line.split(/\s+/).filter(Boolean);
      const spans = ws.map((w, k) => {
        const c = cover[wi];
        const approved = c.filter((a) => a.status === "approved").length;
        let cls = "w";
        if (c.length) cls += approved ? " an" : " an pending";
        if (approved > 1) cls += " multi";
        const next = k < ws.length - 1 ? cover[wi + 1] : null;
        const joined = next && c.some((a) => next.includes(a));
        return `<span class="${cls}" data-w="${wi++}">${esc(w)}${joined ? " " : ""}</span>${k < ws.length - 1 && !joined ? " " : ""}`;
      }).join("");
      return `<div class="l-line" data-line="${no}"><span class="ln" data-ln="${no}" role="button" tabindex="0" title="Select this line" aria-label="Select line ${no + 1}">${pad2(no + 1)}</span><div class="tx">${spans}</div></div>`;
    }).join("")}</div>`).join("");
  }

  /* ---------- header + tabs ---------- */
  function render(r) {
    const song = DB.song(r.path[1]);
    if (!song || !DB.isPubSong(song.id)) return Public.notFound("song");
    if (SP.songId !== song.id) reset(song.id);
    try { if (!sessionStorage.getItem("v:" + song.id)) { sessionStorage.setItem("v:" + song.id, "1"); song.views++; if (REMOTE) REMOTE.view(song.id); else DB.save(); } } catch (e) {}
    DB.pushRecent("song", song.id);
    const tab = r.path[2] || "lyrics";
    const ar = DB.artist(song.artistId), al = song.albumId && DB.album(song.albumId);
    const anns = DB.annsOf(song.id).filter((a) => a.status === "approved");
    const threads = DB.songThreads(song.id).length + DB.s.replies.filter((x) => x.songId === song.id && x.annotationId && x.status === "visible").length;
    const saved = DB.s.local.saved.includes(song.id);
    const tabs = [["lyrics", "Lyrics"], ["meanings", "Meanings", anns.length], ["discussions", "Discussions", threads], ["credits", "Credits"]];
    const body = tab === "meanings" ? meaningsTab(song) : tab === "discussions" ? discussTab(song, r) : tab === "credits" ? creditsTab(song) : readerTab(song);
    return `<section class="song-hero"><div class="bg" style="background-image:url('${songArtUrl(song).replace(/'/g, "%27")}')"></div>
        <div class="wrap inner">
          ${songArt(song)}
          <div style="min-width:0">
            <div class="crumbs"><a href="#/songs">Songs</a>/<a href="#/artist/${ar.id}">${esc(ar.name)}</a>${al && al.status === "published" ? `/<a href="#/album/${al.id}">${esc(al.title)}</a>` : ""}</div>
            <h1>${esc(song.title)}</h1>
            <div class="by"><a href="#/artist/${ar.id}">${esc(ar.name)}</a>${al && al.status === "published" ? ` · <a href="#/album/${al.id}">${esc(al.title)}</a>` : " · Single"}</div>
            <div class="facts-line"><span>Released<b>${fmtDate(song.releaseDate)}</b></span><span>Length<b>${esc(song.duration)}</b></span><span>Genre<b>${esc(DB.genreName(song.genreId))}</b></span><span>Meanings<b>${anns.length}</b></span><span>Reads<b>${fmtNum(song.views)}</b></span></div>
          </div>
          <div class="actions">
            <button class="btn accent" data-act="addInterp">${icon("plus", "sm")} Add interpretation</button>
            <button class="btn ghost ${saved ? "on" : ""}" data-act="saveSong" aria-pressed="${saved}">${icon(saved ? "bookmarkFill" : "bookmark", "sm")} ${saved ? "Saved" : "Save song"}</button>
            <button class="btn ghost" data-act="shareSong">${icon("share", "sm")} Share</button>
            <a class="btn ghost" href="#/artist/${ar.id}">${icon("user", "sm")} View artist</a>
          </div>
        </div></section>
      <div class="song-tabs-wrap"><div class="wrap"><nav class="tabs" aria-label="Song sections">${tabs.map(([k, l, c]) => `<a href="#/song/${song.id}/${k}" class="${tab === k ? "on" : ""}">${l}${c != null ? `<span class="c">${c}</span>` : ""}</a>`).join("")}</nav></div></div>
      <div class="wrap">${body}</div>`;
  }

  function readerTab(song) {
    return `<div class="reader">
      <div class="lyrics" id="lyrics">
        <div class="hint">${icon("info", "sm")}<span>Select any words or lines (or tap a line number) to read or add meanings. Underlined passages already have interpretations.</span></div>
        ${lyricsHTML(song)}
      </div>
      <aside class="margin" id="margin" aria-live="polite"></aside>
    </div>`;
  }

  /* ---------- margin panel ---------- */
  const overlapping = (song, a, b) => DB.annsOf(song.id).filter((x) => x.startIndex <= b && x.endIndex >= a);
  function groupsOf(anns) {
    const g = new Map();
    anns.forEach((a) => { const k = a.startIndex + "-" + a.endIndex; if (!g.has(k)) g.set(k, []); g.get(k).push(a); });
    return [...g.values()].map((list) => list.sort((x, y) => (y.status === "approved") - (x.status === "approved") || y.votes - x.votes)).sort((x, y) => x[0].startIndex - y[0].startIndex);
  }

  function interpHTML(a, i) {
    const reps = DB.repliesOf(a.id);
    const mine = DB.isMine(a.id);
    const v = DB.s.local.votes[a.id] || 0;
    const name = DB.contributorName(a), c = DB.contributor(a.contributorId);
    const open = SP.openReplies.has(a.id);
    return `<div class="interp" data-ann="${a.id}">
      ${a.status === "pending" ? `<div class="status-note pending">${icon("clock", "sm")} Your interpretation is awaiting editor review. Only you can see it.</div>` : ""}
      ${a.status === "flagged" ? `<div class="status-note flagged">${icon("flag", "sm")} Held for moderation. Only you can see it.</div>` : ""}
      <div class="who">${avatar(name, c && c.color)}<b>${esc(name)}</b><span>${c && c.role !== "Visitor" ? esc(c.role) + " · " : ""}${fmtDate(a.createdAt)}</span>${a.featured ? `<span class="feat-badge" style="margin-left:auto">${icon("star", "sm")}Featured</span>` : i === 0 && a.status === "approved" ? `<span class="kicker" style="margin-left:auto">Top reading</span>` : ""}</div>
      <div class="body">${sanitize(a.content)}</div>
      ${a.refs && a.refs.filter(Boolean).length ? `<div class="refs"><div class="kicker" style="margin-bottom:4px">References</div>${a.refs.filter(Boolean).map((u) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer nofollow">${icon("ext", "sm")}${esc(u.replace(/^https?:\/\//, ""))}</a>`).join("")}</div>` : ""}
      <div class="acts">
        <span class="vote" role="group" aria-label="Vote"><button class="up ${v === 1 ? "on" : ""}" data-act="vote" data-id="${a.id}" data-d="1" aria-label="Upvote" aria-pressed="${v === 1}" ${a.status !== "approved" ? "disabled" : ""}>${icon("up", "sm")}</button><b>${a.votes}</b><button class="down ${v === -1 ? "on" : ""}" data-act="vote" data-id="${a.id}" data-d="-1" aria-label="Downvote" aria-pressed="${v === -1}" ${a.status !== "approved" ? "disabled" : ""}>${icon("down", "sm")}</button></span>
        <button class="btn quiet sm" data-act="toggleReplies" data-id="${a.id}" aria-expanded="${open}">${icon("chat", "sm")} ${reps.length ? reps.length + " repl" + (reps.length === 1 ? "y" : "ies") : "Reply"}</button>
        <button class="btn quiet sm" data-act="copyAnn" data-id="${a.id}" aria-label="Copy link to this interpretation">${icon("link", "sm")}</button>
        ${mine ? `<span class="tag" style="margin-left:auto">Yours</span>` : ""}
      </div>
      ${open ? `<div class="replies">${reps.map((rp) => `<div class="reply"><div class="rw">${avatar(rp.author)}<b>${esc(rp.author)}</b>${relTime(rp.createdAt)}</div><p>${esc(rp.body)}</p></div>`).join("")}
        ${a.status !== "approved" ? "" : !Account.can() ? Account.gate() : `<form class="reply-form" data-ann="${a.id}"><textarea class="inp" name="body" rows="2" placeholder="Add to the discussion…" required maxlength="800"></textarea><div class="row">${REMOTE ? "" : `<input class="inp sm" name="author" placeholder="Display name (optional)" value="${esc(DB.s.local.name)}" maxlength="40">`}<button class="btn sm" type="submit">Reply</button></div></form>`}</div>` : ""}
    </div>`;
  }

  function idleHTML(song) {
    const top = groupsOf(DB.annsOf(song.id).filter((a) => a.status === "approved")).sort((x, y) => y.reduce((n, a) => n + a.votes, 0) - x.reduce((n, a) => n + a.votes, 0)).slice(0, 3);
    return `<div class="mp-idle"><div class="mp-head"><span class="kicker">About this song</span></div>
      <p class="about-song">${esc(song.description || "No description yet.")}</p>
      <div class="legend"><span><i class="sw" style="background:linear-gradient(transparent 55%,var(--accent-soft) 55%);box-shadow:inset 0 -1.5px 0 var(--accent-line)"></i>Has an interpretation</span><span><i class="sw" style="box-shadow:inset 0 -3px 0 var(--accent-line)"></i>Several interpretations</span><span><i class="sw" style="background:var(--select)"></i>Your selection</span></div>
      ${top.length ? `<div class="related" style="margin-top:var(--s6)"><div class="kicker" style="margin-bottom:6px">Most discussed passages</div>${top.map((g) => `<a href="#" data-act="openPassage" data-id="${g[0].id}"><i>${esc(g[0].selectedLyric.split("\n").join(" / "))}</i><span>${g.length} interpretation${g.length > 1 ? "s" : ""} · ${g.reduce((n, a) => n + a.votes, 0)} votes</span></a>`).join("")}</div>` : ""}
      <button class="btn ghost sm" style="margin-top:var(--s5)" data-act="addInterp">${icon("plus", "sm")} Add an interpretation</button></div>`;
  }

  function readHTML(song) {
    const ids = (SP.read && SP.read.ids) || [];
    const anns = ids.map(DB.ann).filter((a) => a && DB.visibleAnn(a));
    const toks = Lyr.tokens(song);
    const [ra, rb] = SP.read.range;
    const groups = groupsOf(anns);
    const relatedSame = groupsOf(DB.annsOf(song.id).filter((a) => a.status === "approved" && !ids.includes(a.id))).slice(0, 3);
    const relatedArtist = DB.pubAnns().filter((a) => a.songId !== song.id && DB.song(a.songId).artistId === song.artistId).sort((x, y) => y.votes - x.votes).slice(0, 2);
    return `<div class="mp-head"><span class="kicker red">${anns.length} interpretation${anns.length === 1 ? "" : "s"}</span><button class="icon-btn" data-act="closeMargin" aria-label="Close panel">${icon("x")}</button></div>
      ${groups.length ? groups.map((g) => `<div style="margin-bottom:var(--s5)"><div class="quote-box">${esc(g[0].selectedLyric)}</div>${g.length > 1 ? `<div class="meta" style="margin-top:8px">${g.length} readings of this passage. None is the single correct one.</div>` : ""}${g.map((a, i) => interpHTML(a, i)).join("")}</div>`).join("")
        : `<div class="quote-box sel">${esc(Lyr.textOf(toks, ra, rb))}</div><div class="empty" style="margin-top:16px"><div class="serif">No meanings yet</div>Nobody has written about this passage.</div>`}
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" data-act="composeFor" data-a="${ra}" data-b="${rb}">${icon("plus", "sm")} ${anns.length ? "Add another interpretation" : "Write the first one"}</button></div>
      ${relatedSame.length || relatedArtist.length ? `<div class="related"><div class="kicker" style="margin:var(--s5) 0 6px">Related interpretations</div>
        ${relatedSame.map((g) => `<a href="#" data-act="openPassage" data-id="${g[0].id}"><i>${esc(g[0].selectedLyric.split("\n").join(" / "))}</i><span>This song · ${g.length} reading${g.length > 1 ? "s" : ""}</span></a>`).join("")}
        ${relatedArtist.map((a) => `<a href="#/song/${a.songId}?a=${a.id}"><i>${esc(a.selectedLyric.split("\n").join(" / "))}</i><span>${esc(DB.song(a.songId).title)} · ${a.votes} votes</span></a>`).join("")}</div>` : ""}`;
  }

  function editHTML(song) {
    const toks = Lyr.tokens(song);
    const [a, b] = SP.sel;
    const d = SP.draft;
    const existing = overlapping(song, a, b).filter((x) => x.status === "approved").length;
    const st = DB.s.settings;
    if (!Account.can()) return `<div class="mp-head"><span class="kicker red">Add a meaning</span><button class="icon-btn" data-act="cancelEdit" aria-label="Cancel">${icon("x")}</button></div>
      <div class="quote-box sel" style="margin-bottom:16px">${esc(Lyr.textOf(toks, a, b))}</div>${Account.gate()}`;
    return `<div class="mp-head"><span class="kicker red">Add a meaning</span><button class="icon-btn" data-act="cancelEdit" aria-label="Cancel">${icon("x")}</button></div>
      <div class="editor" id="editor">
        <div><div class="lbl" style="margin-bottom:6px">Selected lyric</div><div class="quote-box sel">${esc(Lyr.textOf(toks, a, b))}</div>
        ${existing ? `<div class="meta" style="margin-top:8px">${existing} existing reading${existing > 1 ? "s" : ""} overlap this passage. <a class="link" href="#" data-act="readSel">Read them first</a></div>` : ""}</div>
        ${REMOTE ? `<p class="meta" style="margin:0">Posting as <b>${esc(REMOTE.member().name)}</b></p>` : `<div class="field"><label for="edName">Display name ${st.allowAnonymous ? `<span class="muted" style="font-weight:400">(optional)</span>` : ""}</label><input class="inp" id="edName" maxlength="40" placeholder="${esc(st.defaultName)}" value="${esc(d.name)}"><span class="err-msg">Please add a display name.</span></div>`}
        <div class="field" id="edField"><label>Your interpretation</label>
          <div class="rte">
            <div class="tb" role="toolbar" aria-label="Formatting">
              <button type="button" data-cmd="bold" title="Bold" aria-label="Bold">${icon("bold", "sm")}</button>
              <button type="button" data-cmd="italic" title="Italic" aria-label="Italic">${icon("italic", "sm")}</button>
              <button type="button" data-cmd="quote" title="Quote" aria-label="Quote">${icon("quote", "sm")}</button>
              <button type="button" data-cmd="link" title="Link" aria-label="Insert link">${icon("link", "sm")}</button>
              <span class="sp"></span>
              <span class="seg"><button type="button" data-view="write" class="${d.preview ? "" : "on"}">Write</button><button type="button" data-view="preview" class="${d.preview ? "on" : ""}">Preview</button></span>
            </div>
            <div id="linkRow" style="display:none;padding:8px;border-bottom:1px solid var(--rule);gap:6px"><input class="inp sm" id="linkUrl" placeholder="https://" style="flex:1"><button type="button" class="btn sm" id="linkApply">Apply</button></div>
            ${d.preview ? `<div class="pv interp" style="padding:12px 14px;border:0"><div class="body">${sanitize(d.html) || '<p class="muted">Nothing to preview yet.</p>'}</div></div>` : `<div class="ce" id="ce" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Interpretation" data-ph="What does this passage mean? Context, wordplay, references, your own reading…">${sanitize(d.html)}</div>`}
          </div>
          <span class="err-msg">Write at least 20 characters.</span>
        </div>
        <div class="field"><label>References <span class="muted" style="font-weight:400">(optional links)</span></label>
          <div id="refs" style="display:flex;flex-direction:column;gap:6px">${d.refs.map((u, i) => `<div class="ref-row"><input class="inp sm" data-ref="${i}" value="${esc(u)}" placeholder="https://source.example/interview"><button type="button" class="btn quiet sm" data-delref="${i}" aria-label="Remove reference">${icon("x", "sm")}</button></div>`).join("")}</div>
          <button type="button" class="arrow-link" id="addRef" style="margin-top:6px">${icon("plus", "sm")} Add reference</button><span class="err-msg">References must be full web addresses starting with http.</span></div>
        <div class="foot"><span class="counter" id="edCount">${stripHtml(d.html).length} characters</span><div style="display:flex;gap:8px"><button class="btn quiet sm" data-act="cancelEdit">Cancel</button><button class="btn sm accent" data-act="publish">${icon("check", "sm")} Publish</button></div></div>
        ${REMOTE ? "" : `<p class="meta" style="margin:0">${st.requireApproval ? "New interpretations are reviewed by an editor before everyone can see them. You'll see yours straight away." : "Your interpretation will appear immediately."} No account required.</p>`}
      </div>`;
  }

  function pickHTML() {
    return `<div class="mp-head"><span class="kicker red">Add a meaning</span><button class="icon-btn" data-act="closeMargin" aria-label="Close panel">${icon("x")}</button></div>
      <div class="h3" style="margin-bottom:12px">Start by selecting the lyric.</div>
      <p style="color:var(--ink-2);font-size:15px">Drag across a few words, tap a single word, or click a line number to take the whole line. Shift-click another line number to extend the selection.</p>
      <div class="quote-box sel" style="margin-top:16px;color:var(--ink-3)">Your selection will appear here.</div>`;
  }

  function paintMargin() {
    const song = DB.song(SP.songId), m = $("#margin");
    if (!m || !song) return;
    if (SP.mode === "edit" && !SP.sel) SP.mode = "idle";
    if (SP.mode === "read" && !SP.read) SP.mode = "idle";
    m.innerHTML = SP.mode === "read" ? readHTML(song) : SP.mode === "edit" ? editHTML(song) : SP.mode === "pick" ? pickHTML() : idleHTML(song);
    m.classList.toggle("open", SP.mode !== "idle");
    m.classList.toggle("idle-hide", SP.mode === "idle");
    m.scrollTop = 0;
    if (SP.mode === "edit" && Account.can()) bindEditor(song);
    paintWords();
  }

  /* ---------- painting words ---------- */
  function paintWords() {
    const ly = $("#lyrics"); if (!ly) return;
    $$(".w.sel,.w.act", ly).forEach((w) => w.classList.remove("sel", "act"));
    $$(".l-line.sel", ly).forEach((l) => l.classList.remove("sel"));
    const words = $$(".w", ly);
    if (SP.sel) for (let i = SP.sel[0]; i <= SP.sel[1]; i++) { words[i]?.classList.add("sel"); words[i]?.closest(".l-line").classList.add("sel"); }
    if (SP.mode === "read" && SP.read) SP.read.ids.map(DB.ann).filter(Boolean).forEach((a) => { for (let i = a.startIndex; i <= a.endIndex; i++) words[i]?.classList.add("act"); });
    placeSelbar();
  }
  function placeSelbar() {
    const ly = $("#lyrics"); if (!ly) return;
    $("#selbar")?.remove();
    if (!SP.sel || SP.mode === "edit") return;
    const song = DB.song(SP.songId);
    const words = $$(".w", ly);
    const first = words[SP.sel[0]]; if (!first) return;
    const lr = ly.getBoundingClientRect(), fr = first.getBoundingClientRect();
    const n = overlapping(song, SP.sel[0], SP.sel[1]).length;
    const bar = document.createElement("div");
    bar.className = "selbar"; bar.id = "selbar"; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Selection actions");
    bar.innerHTML = `<button data-act="readSel" ${n ? "" : 'title="No meanings yet"'}>${icon("note", "sm")} Read meanings <span class="c">${n}</span></button><button data-act="composeSel">${icon("plus", "sm")} Add meaning</button><button data-act="discussSel">${icon("chat", "sm")} Discussions</button>`;
    ly.appendChild(bar);
    const bw = bar.offsetWidth;
    let x = fr.left - lr.left + fr.width / 2;
    x = clamp(x, bw / 2 + 4, Math.max(bw / 2 + 4, lr.width - bw / 2 - 4));
    bar.style.left = x + "px"; bar.style.top = fr.top - lr.top + "px";
  }

  /* ---------- selection logic ---------- */
  function setSel(a, b, { quiet = false } = {}) {
    SP.sel = [Math.min(a, b), Math.max(a, b)];
    if (SP.mode === "edit") { SP.mode = "edit"; paintMargin(); return; }
    if (SP.mode === "read" || SP.mode === "pick") { SP.mode = SP.mode === "pick" ? "edit" : "idle"; SP.read = null; paintMargin(); return; }
    if (!quiet) paintWords();
  }
  function clearSel() { SP.sel = null; SP.anchor = null; paintWords(); }
  function selectionToWords(ly) {
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed) return null;
    const range = sel.getRangeAt(0);
    if (!ly.contains(range.commonAncestorContainer)) return null;
    let ws = $$(".w", ly).filter((w) => range.intersectsNode(w));
    if (!ws.length) return null;
    const last = ws[ws.length - 1];
    if (ws.length > 1 && last.contains(range.endContainer) && range.endOffset === 0) ws.pop();
    const first = ws[0];
    if (ws.length > 1 && first.contains(range.startContainer) && range.startContainer.nodeType === 3 && range.startOffset >= range.startContainer.length) ws.shift();
    return [+ws[0].dataset.w, +ws[ws.length - 1].dataset.w];
  }
  function openReadForWord(i) {
    const ids = SP.cover[i] || [];
    const anns = ids.map(DB.ann).filter(Boolean);
    if (!anns.length) return;
    const a = Math.min(...anns.map((x) => x.startIndex)), b = Math.max(...anns.map((x) => x.endIndex));
    SP.sel = null; SP.mode = "read"; SP.read = { ids, range: [a, b] };
    paintMargin();
  }
  function openReadForAnn(id) {
    const ann = DB.ann(id); if (!ann || !DB.visibleAnn(ann)) return false;
    const ids = DB.annsOf(ann.songId).filter((x) => x.startIndex === ann.startIndex && x.endIndex === ann.endIndex).map((x) => x.id);
    SP.sel = null; SP.mode = "read"; SP.read = { ids, range: [ann.startIndex, ann.endIndex] };
    paintMargin();
    const w = $$(".w", $("#lyrics"))[ann.startIndex];
    if (w) setTimeout(() => w.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), 60);
    return true;
  }

  /* ---------- editor ---------- */
  function bindEditor(song) {
    const ed = $("#editor"); if (!ed) return;
    const ce = $("#ce", ed);
    let savedRange = null;
    const sync = () => { if (ce) SP.draft.html = ce.innerHTML; $("#edCount").textContent = stripHtml(SP.draft.html).length + " characters"; $("#edField").classList.remove("invalid"); };
    ce && ce.addEventListener("input", sync);
    ce && ce.addEventListener("paste", (e) => { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData("text/plain"); document.execCommand("insertText", false, t); });
    $("#edName")?.addEventListener("input", (e) => { SP.draft.name = e.target.value; e.target.closest(".field").classList.remove("invalid"); });
    $$(".tb [data-cmd]", ed).forEach((b) => b.addEventListener("mousedown", (e) => e.preventDefault()));
    $(".tb", ed).addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.view) { if (ce) sync(); SP.draft.preview = b.dataset.view === "preview"; paintMargin(); return; }
      if (!ce) return;
      const cmd = b.dataset.cmd; ce.focus();
      if (cmd === "bold" || cmd === "italic") document.execCommand(cmd);
      if (cmd === "quote") { const inQ = getSelection().anchorNode && getSelection().anchorNode.parentElement?.closest("blockquote"); document.execCommand("formatBlock", false, inQ ? "p" : "blockquote"); }
      if (cmd === "link") { const s = getSelection(); savedRange = s.rangeCount ? s.getRangeAt(0).cloneRange() : null; const row = $("#linkRow"); row.style.display = "flex"; $("#linkUrl").focus(); }
      sync();
    });
    const applyLink = () => {
      const url = $("#linkUrl").value.trim();
      if (!/^https?:\/\/\S+\.\S+/.test(url)) { toast("Links need a full address starting with http", "err"); return; }
      ce.focus(); const s = getSelection(); s.removeAllRanges(); if (savedRange) s.addRange(savedRange);
      if (s.isCollapsed) document.execCommand("insertHTML", false, `<a href="${esc(url)}">${esc(url)}</a>`); else document.execCommand("createLink", false, url);
      $("#linkRow").style.display = "none"; $("#linkUrl").value = ""; sync();
    };
    $("#linkApply").addEventListener("click", applyLink);
    $("#linkUrl").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); applyLink(); } });
    $("#refs").addEventListener("input", (e) => { const i = e.target.dataset.ref; if (i != null) SP.draft.refs[+i] = e.target.value; });
    $("#refs").addEventListener("click", (e) => { const b = e.target.closest("[data-delref]"); if (!b) return; if (ce) sync(); SP.draft.refs.splice(+b.dataset.delref, 1); if (!SP.draft.refs.length) SP.draft.refs = [""]; paintMargin(); });
    $("#addRef").addEventListener("click", () => { if (ce) sync(); if (SP.draft.refs.length < 5) SP.draft.refs.push(""); paintMargin(); setTimeout(() => $$("#refs input").pop()?.focus(), 10); });
    if (ce && !SP.draft.html) setTimeout(() => ce.focus(), 40);
  }
  let sending = false;
  async function publish() {
    if (sending) return;
    const song = DB.song(SP.songId), st = DB.s.settings;
    const ce = $("#ce"); if (ce) SP.draft.html = ce.innerHTML;
    if (!Account.can()) { paintMargin(); Account.open(); return; } /* oturum arada kapanmış */
    const html = sanitize(SP.draft.html), text = stripHtml(html), name = REMOTE ? REMOTE.member().name : SP.draft.name.trim();
    let ok = true;
    if (text.length < 20) { $("#edField").classList.add("invalid"); ok = false; }
    if (!REMOTE && !st.allowAnonymous && !name) { $("#edName").closest(".field").classList.add("invalid"); ok = false; }
    const refs = SP.draft.refs.map((x) => x.trim()).filter(Boolean);
    if (refs.some((u) => !/^https?:\/\/\S+\.\S+/.test(u))) { $("#refs").closest(".field").classList.add("invalid"); ok = false; }
    if (!ok) { toast("Please fix the highlighted fields", "err"); return; }
    const toks = Lyr.tokens(song);
    const [a, b] = SP.sel;
    const flagged = !REMOTE && DB.autoFlag(text + " " + refs.join(" "));
    const status = REMOTE ? "approved" : flagged ? "flagged" : st.requireApproval ? "pending" : "approved"; /* veritabanında şimdilik yalnızca admin yazar */
    const id = uid("a");
    const content = /^<(p|blockquote)/.test(html) ? html : `<p>${html}</p>`;
    if (REMOTE) {
      sending = true;
      try { await REMOTE.insert("annotations", { id, song_id: song.id, selected_lyric: Lyr.textOf(toks, a, b), start_index: a, end_index: b, content, author_name: name, refs }); }
      catch (e) { console.error(e); toast("Could not submit. Please try again.", "err"); return; }
      finally { sending = false; }
    }
    commit((s) => {
      const cid = REMOTE ? DB.visitorFor(name) : DB.ensureContributor(name).id;
      s.annotations.unshift({ id, songId: song.id, selectedLyric: Lyr.textOf(toks, a, b), startIndex: a, endIndex: b, content, contributorId: cid, votes: 0, createdAt: new Date().toISOString(), status, featured: false, refs, detached: false });
      s.local.mine.push(id);
      if (name && !REMOTE) s.local.name = name;
    }, { log: [flagged ? "flag" : "annotation", `${flagged ? "Interpretation auto-flagged" : status === "pending" ? "New interpretation submitted" : "New interpretation published"} on “${song.title}”`], render: false });
    if (SP.songId !== song.id) { toast("Interpretation published"); return; }
    SP.draft = fresh();
    SP.sel = null; SP.mode = "read";
    SP.read = { ids: DB.annsOf(song.id).filter((x) => x.startIndex === a && x.endIndex === b).map((x) => x.id), range: [a, b] };
    Router.refresh();
    toast(status === "approved" ? "Interpretation published" : status === "pending" ? "Submitted. An editor will review it shortly." : "Submitted and held for moderation", status === "approved" ? "ok" : "warn");
  }

  /* ---------- tabs other than lyrics ---------- */
  function meaningsTab(song) {
    const groups = groupsOf(DB.annsOf(song.id));
    if (!groups.length) return `<div class="tab-body">${emptyState("No meanings yet", "Select any lyric on the Lyrics tab to write the first interpretation.", `<a class="btn sm" href="#/song/${song.id}?compose=1">Start annotating</a>`)}</div>`;
    return `<div class="tab-body"><div class="two-col"><div>${groups.map((g) => `<div class="passage-group"><div class="quote-box" data-go="#/song/${song.id}?a=${g[0].id}" title="Show in lyrics" tabindex="0" role="link">${esc(g[0].selectedLyric)}</div>${g.length > 1 ? `<div class="meta" style="margin-top:8px">${g.length} interpretations of this passage</div>` : ""}${g.map((a, i) => interpHTML(a, i)).join("")}</div>`).join("")}</div>
      <aside><div style="position:sticky;top:140px">${Public.secHead("", "In this song")}<div class="facts"><div><span>Passages annotated</span><span>${groups.length}</span></div><div><span>Interpretations</span><span>${groups.reduce((n, g) => n + g.length, 0)}</span></div><div><span>Total votes</span><span>${groups.flat().reduce((n, a) => n + a.votes, 0)}</span></div><div><span>Contributors</span><span>${new Set(groups.flat().map((a) => a.contributorId)).size}</span></div></div>
      <a class="btn ghost sm" style="margin-top:20px" href="#/song/${song.id}?compose=1">${icon("plus", "sm")} Add an interpretation</a></div></aside></div></div>`;
  }
  function discussTab(song, r) {
    const threads = DB.songThreads(song.id);
    const annThreads = DB.annsOf(song.id).filter((a) => a.status === "approved" && DB.repliesOf(a.id).length);
    const pre = r.query.quote ? `“${r.query.quote}” ` : "";
    return `<div class="tab-body"><div class="two-col"><div>
      ${Public.secHead("", "Song discussion")}
      ${!Account.can() ? Account.gate() : `<form class="reply-form" id="threadForm" style="margin-bottom:var(--s5);padding:var(--s4);background:var(--paper-2)">
        <label class="lbl" for="thBody">Start or join the conversation about this song</label>
        <textarea class="inp" id="thBody" rows="3" maxlength="1200" placeholder="Ask a question, share context, or disagree kindly…">${esc(pre)}</textarea>
        <div class="row">${REMOTE ? "" : `<input class="inp sm" id="thName" maxlength="40" placeholder="Display name (optional)" value="${esc(DB.s.local.name)}">`}<button class="btn sm" type="submit">Post</button></div>
      </form>`}
      ${threads.length ? threads.map((t) => `<div class="thread">${avatar(t.author)}<div><b style="font-size:14px">${esc(t.author)}</b> <span class="meta">· ${relTime(t.createdAt)}</span><p>${esc(t.body)}</p></div></div>`).join("") : emptyState("No discussion yet", "Questions about this song are welcome.")}
    </div><aside>${Public.secHead("", "Threads on interpretations")}
      ${annThreads.length ? annThreads.map((a) => `<div style="padding:var(--s4) 0;border-bottom:1px solid var(--rule)"><a class="quote-box" style="display:block;font-size:16px" href="#/song/${song.id}?a=${a.id}">${esc(a.selectedLyric)}</a>${DB.repliesOf(a.id).slice(-2).map((rp) => `<div class="reply"><div class="rw">${avatar(rp.author)}<b>${esc(rp.author)}</b>${relTime(rp.createdAt)}</div><p>${esc(rp.body)}</p></div>`).join("")}<a class="arrow-link" href="#/song/${song.id}?a=${a.id}">Open thread (${DB.repliesOf(a.id).length}) ${icon("arrow", "sm")}</a></div>`).join("") : `<p class="muted">No replies on interpretations yet.</p>`}
    </aside></div></div>`;
  }
  function creditsTab(song) {
    const al = song.albumId && DB.album(song.albumId), ar = DB.artist(song.artistId);
    return `<div class="tab-body"><div class="credits">
      <div>${Public.secHead("", "Credits")}<div class="credit-list">${(song.credits || []).filter((c) => c.name).map((c) => `<div><span class="k">${esc(c.role)}</span><span class="v">${esc(c.name)}</span></div>`).join("") || `<div><span class="k">—</span><span class="v muted">No credits listed.</span></div>`}</div></div>
      <div>${Public.secHead("", "Release")}<div class="credit-list">
        <div><span class="k">Artist</span><span class="v"><a class="link" href="#/artist/${ar.id}">${esc(ar.name)}</a></span></div>
        <div><span class="k">Album</span><span class="v">${al && al.status === "published" ? `<a class="link" href="#/album/${al.id}">${esc(al.title)}</a> · track ${al.songIds.indexOf(song.id) + 1}` : "Single"}</span></div>
        <div><span class="k">Released</span><span class="v">${fmtDate(song.releaseDate)}</span></div>
        <div><span class="k">Length</span><span class="v">${esc(song.duration)}</span></div>
        <div><span class="k">Genre</span><span class="v">${esc(DB.genreName(song.genreId))}</span></div>
        <div><span class="k">Lyrics</span><span class="v">${song.lyrics.length} sections · ${song.lyrics.reduce((n, s) => n + s.lines.length, 0)} lines</span></div>
      </div></div></div></div>`;
  }

  /* ---------- mount: wire interactions after each render ---------- */
  function mount(r) {
    const song = DB.song(r.path[1]); if (!song || !DB.isPubSong(song.id)) return;
    const tab = r.path[2] || "lyrics";
    const tf = $("#threadForm");
    if (tf) tf.addEventListener("submit", (e) => {
      e.preventDefault();
      const body = $("#thBody").value.trim(), name = $("#thName")?.value.trim() || "";
      if (body.length < 3) { toast("Write a little more before posting", "err"); return; }
      postReply(song, null, body, name).then((ok) => { if (ok && SP.songId === song.id) Router.setQuery({ quote: "" }); });
    });
    $("#main").onsubmit = (e) => {
      const f = e.target.closest(".reply-form[data-ann]"); if (!f) return;
      e.preventDefault();
      const body = f.body.value.trim(); if (body.length < 2) { toast("Reply is empty", "err"); return; }
      postReply(song, f.dataset.ann, body, f.author?.value.trim() || "").then((ok) => { if (!ok || SP.songId !== song.id) return; if (tab === "lyrics") paintMargin(); else Router.refresh(); });
    };
    if (tab !== "lyrics") return;
    const ly = $("#lyrics");
    if (r.query.a) { const id = r.query.a; history.replaceState(null, "", `#/song/${song.id}`); if (!openReadForAnn(id)) paintMargin(); }
    else if (r.query.compose) { history.replaceState(null, "", `#/song/${song.id}`); SP.mode = SP.sel ? "edit" : "pick"; paintMargin(); }
    else if (r.query.line != null) {
      const ln = +r.query.line; history.replaceState(null, "", `#/song/${song.id}`);
      paintMargin();
      const el = $(`.l-line[data-line="${ln}"]`, ly);
      if (el) { const ws = $$(".w", el); if (ws.length) setSel(+ws[0].dataset.w, +ws[ws.length - 1].dataset.w); setTimeout(() => el.scrollIntoView({ block: "center" }), 60); }
    } else paintMargin();

    ly.addEventListener("mouseup", () => { const w = selectionToWords(ly); if (w) { SP.justSelected = true; getSelection().removeAllRanges(); setSel(w[0], w[1]); } });
    ly.addEventListener("click", (e) => {
      if (e.target.closest("#selbar")) return;
      if (SP.justSelected) { SP.justSelected = false; return; }
      const ln = e.target.closest(".ln");
      if (ln) { selectLine(+ln.dataset.ln, e.shiftKey); return; }
      const w = e.target.closest(".w");
      if (!w) { if (SP.sel && SP.mode !== "edit") clearSel(); return; }
      const i = +w.dataset.w;
      if (e.shiftKey && SP.sel) { setSel(Math.min(SP.sel[0], i), Math.max(SP.sel[1], i)); return; }
      if (w.classList.contains("an")) { openReadForWord(i); return; }
      if (SP.sel && SP.sel[0] === i && SP.sel[1] === i) { clearSel(); return; }
      setSel(i, i);
    });
    ly.addEventListener("keydown", (e) => { const ln = e.target.closest(".ln"); if (ln && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selectLine(+ln.dataset.ln, e.shiftKey); } });
    ly.addEventListener("mouseover", (e) => {
      const w = e.target.closest(".w.an"); if (!w) return;
      const ids = SP.cover[+w.dataset.w] || []; const words = $$(".w", ly);
      ids.map(DB.ann).filter(Boolean).forEach((a) => { for (let i = a.startIndex; i <= a.endIndex; i++) words[i]?.classList.add("hov"); });
    });
    ly.addEventListener("mouseout", (e) => { if (e.target.closest(".w.an")) $$(".w.hov", ly).forEach((x) => x.classList.remove("hov")); });
  }
  /* global listeners, registered once */
  addEventListener("resize", debounce(() => { if ($("#lyrics")) placeSelbar(); }, 100));
  if (matchMedia("(pointer:coarse)").matches) {
    document.addEventListener("selectionchange", debounce(() => {
      const ly = $("#lyrics"); if (!ly) return;
      const w = selectionToWords(ly); if (w) { SP.justSelected = true; setSel(w[0], w[1]); }
    }, 450));
  }
  function selectLine(ln, extend) {
    const ly = $("#lyrics");
    const pick = (n) => $$(".w", $(`.l-line[data-line="${n}"]`, ly)).map((w) => +w.dataset.w);
    const ws = pick(ln); if (!ws.length) return;
    if (extend && SP.anchor != null) { const as = pick(SP.anchor); setSel(Math.min(ws[0], as[0]), Math.max(ws[ws.length - 1], as[as.length - 1])); return; }
    SP.anchor = ln;
    if (SP.sel && SP.sel[0] === ws[0] && SP.sel[1] === ws[ws.length - 1] && SP.mode !== "edit") { clearSel(); return; }
    setSel(ws[0], ws[ws.length - 1]);
  }
  async function postReply(song, annId, body, name) {
    if (REMOTE) {
      if (sending) return false;
      sending = true;
      if (!Account.can()) { Account.open(); return false; }
      const author = REMOTE.member().name;
      const id = uid("r");
      try { await REMOTE.insert("replies", { id, song_id: song.id, annotation_id: annId, author, body }); }
      catch (e) { console.error(e); toast("Could not send your reply. Please try again.", "err"); return false; }
      finally { sending = false; }
      commit((s) => s.replies.push({ id, songId: song.id, annotationId: annId, author, body, createdAt: new Date().toISOString(), votes: 0, status: "visible" }), { render: false });
      toast("Reply posted");
      return true;
    }
    const flagged = DB.autoFlag(body);
    const author = name || DB.s.settings.defaultName || "Anonymous listener";
    commit((s) => { s.replies.push({ id: uid("r"), songId: song.id, annotationId: annId, author, body, createdAt: new Date().toISOString(), votes: 0, status: flagged ? "flagged" : "visible" }); if (name) s.local.name = name; },
      { log: [flagged ? "flag" : "reply", `${flagged ? "Reply auto-flagged" : "New reply"} on “${song.title}”`], render: false });
    toast(flagged ? "Your reply was held for moderation" : "Reply posted", flagged ? "warn" : "ok");
    return true;
  }

  /* ---------- actions ---------- */
  Actions.readSel = () => { const song = DB.song(SP.songId); const [a, b] = SP.sel; const ids = overlapping(song, a, b).map((x) => x.id); SP.mode = "read"; SP.read = { ids, range: [a, b] }; SP.sel = null; paintMargin(); };
  Actions.composeSel = () => { SP.mode = "edit"; paintMargin(); };
  Actions.composeFor = (el) => { SP.sel = [+el.dataset.a, +el.dataset.b]; SP.mode = "edit"; SP.read = null; paintMargin(); };
  Actions.discussSel = () => {
    const song = DB.song(SP.songId); const [a, b] = SP.sel;
    const anns = overlapping(song, a, b).filter((x) => x.status === "approved");
    if (anns.length) { anns.forEach((x) => SP.openReplies.add(x.id)); Actions.readSel(); return; }
    const q = Lyr.textOf(Lyr.tokens(song), a, b).replace(/\n/g, " / ");
    SP.sel = null; Router.go(`#/song/${song.id}/discussions?quote=${encodeURIComponent(q)}`);
  };
  Actions.cancelEdit = () => { SP.mode = "idle"; SP.sel = null; paintMargin(); };
  Actions.closeMargin = () => { SP.mode = "idle"; SP.read = null; SP.sel = null; paintMargin(); };
  Actions.publish = publish;
  Actions.openPassage = (el) => openReadForAnn(el.dataset.id);
  Actions.toggleReplies = (el) => { const id = el.dataset.id; SP.openReplies.has(id) ? SP.openReplies.delete(id) : SP.openReplies.add(id); if ($("#margin")) paintMargin(); else Router.refresh(); };
  Actions.vote = (el) => {
    const id = el.dataset.id, d = +el.dataset.d;
    const cur = DB.s.local.votes[id] || 0, nv = cur === d ? 0 : d;
    const apply = (from, to) => {
      commit((s) => { const a = DB.ann(id); a.votes += to - from; if (to) s.local.votes[id] = to; else delete s.local.votes[id]; }, { render: false });
      if ($("#margin")) paintMargin(); else Router.refresh();
    };
    apply(cur, nv);
    if (REMOTE) REMOTE.vote(id, nv).catch((e) => { console.error(e); apply(nv, cur); toast("Could not save your vote", "err"); });
  };
  Actions.copyAnn = (el) => copyText(location.href.split("#")[0] + `#/song/${SP.songId}?a=${el.dataset.id}`, "Link to interpretation copied");
  Actions.saveSong = () => {
    const id = SP.songId; let on;
    commit((s) => { on = !s.local.saved.includes(id); s.local.saved = on ? [id, ...s.local.saved] : s.local.saved.filter((x) => x !== id); });
    toast(on ? "Saved to your shelf" : "Removed from saved");
  };
  Actions.shareSong = () => {
    const song = DB.song(SP.songId), url = location.href.split("#")[0] + "#/song/" + song.id;
    if (navigator.share && matchMedia("(pointer:coarse)").matches) navigator.share({ title: song.title, url }).catch(() => {});
    else copyText(url, "Song link copied");
  };
  Actions.addInterp = () => {
    const r = Router.cur;
    if (r.path[0] !== "song" || (r.path[2] && r.path[2] !== "lyrics")) { Router.go(`#/song/${SP.songId}?compose=1`); return; }
    SP.mode = SP.sel ? "edit" : "pick"; SP.read = null; paintMargin();
    if (SP.mode === "pick") { $("#lyrics")?.scrollIntoView({ block: "start", behavior: "smooth" }); toast("Select the words you want to explain", "warn"); }
  };
  document.addEventListener("app:escape", () => { if ($("#lyrics") && (SP.sel || SP.mode !== "idle")) { if (SP.mode === "edit" && stripHtml(SP.draft.html)) return; SP.mode = "idle"; SP.sel = null; SP.read = null; paintMargin(); } });
  document.addEventListener("click", (e) => {
    if (!$("#lyrics") || !SP.sel || SP.mode === "edit") return;
    if (e.target.closest("#lyrics,#margin,.selbar,.modal,.drawer,.pub-top")) return;
    clearSel();
  });
  return { render, mount };
})();

function copyText(text, msg) {
  const done = () => toast(msg || "Copied");
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  function fallback() { const t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) { toast("Copy failed: " + text, "err"); } t.remove(); }
}
