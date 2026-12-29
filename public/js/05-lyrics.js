"use strict";
/* =========================================================
   LYRICS · parsing, tokenising, anchoring
   ========================================================= */
const Lyr = {
  /* bölüm adları yalnızca ekranda Türkçe gösterilir; sözler değişmez */
  label: (l) => String(l).replace(/^(Intro|Verse|Pre-Chorus|Chorus|Bridge|Outro)/i, (m) => ({ intro: "Giriş", verse: "Kıta", "pre-chorus": "Ön nakarat", chorus: "Nakarat", bridge: "Köprü", outro: "Kapanış" })[m.toLowerCase()]),
  parse(text) {
    const secs = []; let cur = null;
    String(text || "").replace(/\r/g, "").split("\n").forEach((raw) => {
      const line = raw.trim();
      const m = line.match(/^\[(.+)\]$/);
      if (m) { cur = { id: uid("sec"), label: m[1].trim(), lines: [] }; secs.push(cur); return; }
      if (!line) return;
      if (!cur) { cur = { id: uid("sec"), label: "Verse", lines: [] }; secs.push(cur); }
      cur.lines.push(line);
    });
    return secs;
  },
  serialize(secs) { return (secs || []).map((s) => `[${s.label}]\n${s.lines.join("\n")}`).join("\n"); },
  tokens(song) {
    const toks = []; let gl = 0;
    (song.lyrics || []).forEach((sec, si) => sec.lines.forEach((line, li) => {
      line.split(/\s+/).filter(Boolean).forEach((w) => toks.push({ w, n: norm(w), line: gl, sec: si, li }));
      gl++;
    }));
    return toks;
  },
  textOf(toks, a, b) {
    const out = []; let lastLine = -1;
    for (let i = a; i <= b && i < toks.length; i++) {
      const t = toks[i];
      if (t.line !== lastLine) { out.push([]); lastLine = t.line; }
      out[out.length - 1].push(t.w);
    }
    return out.map((l) => l.join(" ")).join("\n");
  },
  find(toks, quote, near = 0) {
    const q = String(quote).split(/\s+/).map(norm).filter(Boolean);
    if (!q.length) return null;
    let best = null;
    for (let i = 0; i + q.length <= toks.length; i++) {
      let ok = true;
      for (let j = 0; j < q.length; j++) if (toks[i + j].n !== q[j]) { ok = false; break; }
      if (ok && (!best || Math.abs(i - near) < Math.abs(best - near))) best = i;
    }
    return best === null ? null : [best, best + q.length - 1];
  },
  /* keep annotation anchors stable when lyrics change */
  reanchor(song, anns) {
    const toks = Lyr.tokens(song);
    anns.forEach((a) => {
      const q = String(a.selectedLyric).split(/\s+/).map(norm).filter(Boolean);
      let ok = a.startIndex >= 0 && a.endIndex < toks.length && a.endIndex - a.startIndex + 1 === q.length;
      if (ok) for (let j = 0; j < q.length; j++) if (toks[a.startIndex + j].n !== q[j]) { ok = false; break; }
      if (ok) { a.detached = false; return; }
      const f = Lyr.find(toks, a.selectedLyric, a.startIndex || 0);
      if (f) { a.startIndex = f[0]; a.endIndex = f[1]; a.selectedLyric = Lyr.textOf(toks, f[0], f[1]); a.detached = false; }
      else a.detached = true;
    });
  }
};
