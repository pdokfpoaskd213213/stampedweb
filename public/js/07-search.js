"use strict";
/* =========================================================
   SEARCH
   ========================================================= */
function searchAll(q, { includeDrafts = false, limit = 6 } = {}) {
  q = String(q || "").trim().toLowerCase();
  const res = { artists: [], albums: [], songs: [], lyrics: [], annotations: [] };
  if (q.length < 1) return res;
  const terms = q.split(/\s+/);
  const score = (text) => { const t = String(text || "").toLowerCase(); if (!terms.every((x) => t.includes(x))) return -1; return t.startsWith(q) ? 3 : t.includes(q) ? 2 : 1; };
  const artists = includeDrafts ? DB.s.artists : DB.pubArtists();
  const albums = includeDrafts ? DB.s.albums : DB.pubAlbums();
  const songs = includeDrafts ? DB.s.songs : DB.pubSongs();
  res.artists = artists.map((a) => [a, Math.max(score(a.name) * 2, score(a.location) - 1)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  res.albums = albums.map((a) => [a, Math.max(score(a.title) * 2, score(DB.artist(a.artistId)?.name))]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  res.songs = songs.map((s) => [s, Math.max(score(s.title) * 2, score(s.title + " " + (DB.artist(s.artistId)?.name || "")))]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  songs.forEach((s) => { let gl = 0; s.lyrics.forEach((sec) => sec.lines.forEach((line) => { if (score(line) > 0 && res.lyrics.length < 40) res.lyrics.push({ song: s, line, label: sec.label, idx: gl }); gl++; })); });
  const anns = includeDrafts ? DB.s.annotations : DB.pubAnns();
  res.annotations = anns.filter((a) => score(a.selectedLyric + " " + stripHtml(a.content)) > 0).sort((a, b) => b.votes - a.votes);
  if (limit) Object.keys(res).forEach((k) => (res[k + "Total"] = res[k].length));
  return res;
}
