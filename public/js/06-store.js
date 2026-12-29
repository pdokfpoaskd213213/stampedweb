"use strict";
/* =========================================================
   STORE · single shared data source for public + admin
   ========================================================= */
const DB = (() => {
  const KEY = "stamped.store.v1";
  const LOCAL_KEY = "stamped.local.v1"; /* veritabanı modunda yalnızca cihaza özel bilgiler */
  let S = null;
  let ready = !REMOTE;

  function fromSeed() {
    const s = JSON.parse(JSON.stringify(SEED));
    s.songs.forEach((song) => { song.lyrics = Lyr.parse(song.lyricsText); delete song.lyricsText; });
    s.annotations = s.annotations.map((a) => {
      const song = s.songs.find((x) => x.id === a.songId);
      const toks = Lyr.tokens(song);
      const f = Lyr.find(toks, a.quote) || [0, 0];
      const out = { id: a.id, songId: a.songId, selectedLyric: Lyr.textOf(toks, f[0], f[1]), startIndex: f[0], endIndex: f[1], content: a.content, contributorId: a.contributorId, votes: a.votes, createdAt: a.createdAt, status: a.status, featured: a.featured, refs: a.refs, detached: false };
      return out;
    });
    s.local = { votes: {}, saved: [], recent: [], mine: [], name: "" };
    return s;
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const p = JSON.parse(raw); if (p && p.version === SEED.version) { S = p; return; } }
    } catch (e) { /* storage unavailable */ }
    S = fromSeed();
  }
  const persist = debounce(() => {
    try {
      if (!REMOTE) localStorage.setItem(KEY, JSON.stringify(S));
      else if (ready) localStorage.setItem(LOCAL_KEY, JSON.stringify({ saved: S.local.saved, recent: S.local.recent, name: S.local.name }));
    } catch (e) { toast("Tarayıcı deposuna kaydedilemedi", "err"); }
  }, 120);

  /* veritabanındaki katkıcısı olmayan yorumlar için görünen ad kaydı */
  function visitorFor(name, joined) {
    const nm = String(name || "").trim();
    if (!nm || nm === (S.settings.defaultName || "İsimsiz dinleyici")) return "c-anon";
    const id = "v-" + encodeURIComponent(nm.toLowerCase()).replace(/[^A-Za-z0-9]/g, "_");
    if (!S.contributors.some((c) => c.id === id)) S.contributors.push({ id, name: nm, role: "Visitor", bio: "", color: "", joined: joined || new Date().toISOString() });
    return id;
  }

  async function init() {
    if (!REMOTE) return;
    const d = await REMOTE.load();
    const s = fromSeed();
    const c = d.content;
    Object.assign(s, { genres: d.genres, contributors: d.contributors, artists: d.artists, albums: d.albums, collections: d.collections, replies: d.replies, activity: [] });
    if (c.homepage) s.homepage = c.homepage;
    if (c.nav) s.nav = c.nav;
    if (c.settings) s.settings = c.settings;
    s.songs = d.songs.map(({ lyricsText, ...song }) => ({ ...song, lyrics: Lyr.parse(lyricsText) }));
    try { Object.assign(s.local, JSON.parse(localStorage.getItem(LOCAL_KEY)) || {}); } catch (e) {}
    s.photos = Object.fromEntries(d.profiles.map((p) => [p.displayName, p.avatarUrl]));
    s.local.mine = d.mine;
    s.local.votes = Object.fromEntries(d.votes.map((v) => [v.annotationId, v.value]));
    S = s;
    S.annotations = d.annotations.map(({ authorName, ...a }) => ({ ...a, contributorId: a.contributorId || visitorFor(authorName, a.createdAt) }));
    ready = true;
  }

  if (REMOTE) S = fromSeed(); else load();

  const byId = (arr, id) => arr.find((x) => x.id === id);
  const api = {
    get s() { return S; },
    get ready() { return ready; },
    init,
    visitorFor,
    save() { persist(); },
    reset() { S = fromSeed(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} },
    log(type, text) { S.activity.unshift({ id: uid("ev"), type, text, at: new Date().toISOString() }); S.activity = S.activity.slice(0, 80); },

    artist: (id) => byId(S.artists, id),
    album: (id) => byId(S.albums, id),
    song: (id) => byId(S.songs, id),
    genre: (id) => byId(S.genres, id),
    ann: (id) => byId(S.annotations, id),
    reply: (id) => byId(S.replies, id),
    contributor: (id) => byId(S.contributors, id),
    contributorByName: (n) => S.contributors.find((c) => c.name.toLowerCase() === String(n || "").toLowerCase()),
    collection: (id) => byId(S.collections, id),

    /* public visibility */
    pubArtists: () => S.artists.filter((a) => a.status === "published"),
    pubAlbums: () => S.albums.filter((a) => a.status === "published" && api.isPubArtist(a.artistId)),
    pubSongs: () => S.songs.filter((s) => s.status === "published" && api.isPubArtist(s.artistId)),
    isPubArtist: (id) => { const a = api.artist(id); return !!a && a.status === "published"; },
    isPubSong: (id) => { const s = api.song(id); return !!s && s.status === "published" && api.isPubArtist(s.artistId); },

    albumsOf: (artistId, all) => S.albums.filter((a) => a.artistId === artistId && (all || a.status === "published")).sort((a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || "")),
    songsOf: (artistId, all) => S.songs.filter((s) => s.artistId === artistId && (all || s.status === "published")),
    tracksOf: (album, all) => (album.songIds || []).map(api.song).filter((s) => s && (all || s.status === "published")),
    contributorName: (a) => { const c = api.contributor(a.contributorId); return c ? c.name : "İsimsiz dinleyici"; },

    isMine: (annId) => S.local.mine.includes(annId),
    /* approved annotations, plus this visitor's own pending ones */
    visibleAnn: (a) => !a.detached && (a.status === "approved" || (api.isMine(a.id) && (a.status === "pending" || a.status === "flagged"))),
    annsOf: (songId) => S.annotations.filter((a) => a.songId === songId && api.visibleAnn(a)),
    pubAnns: () => S.annotations.filter((a) => a.status === "approved" && !a.detached && api.isPubSong(a.songId)),
    annCount: (songId) => S.annotations.filter((a) => a.songId === songId && a.status === "approved" && !a.detached).length,
    repliesOf: (annId) => S.replies.filter((r) => r.annotationId === annId && r.status === "visible").sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    songThreads: (songId) => S.replies.filter((r) => r.songId === songId && !r.annotationId && r.status === "visible").sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

    artistAnnCount: (artistId) => api.songsOf(artistId).reduce((n, s) => n + api.annCount(s.id), 0),
    songScore(s) {
      const anns = api.annsOf(s.id);
      const votes = anns.reduce((n, a) => n + Math.max(0, a.votes), 0);
      const recentAct = anns.filter((a) => daysSince(a.createdAt) < 30).length + S.replies.filter((r) => r.songId === s.id && daysSince(r.createdAt) < 30).length;
      return s.views / 400 + anns.length * 6 + votes / 8 + recentAct * 9;
    },
    activity7(songId) {
      return S.annotations.filter((a) => a.songId === songId && daysSince(a.createdAt) < 7 && a.status === "approved").length +
        S.replies.filter((r) => r.songId === songId && daysSince(r.createdAt) < 7 && r.status === "visible").length;
    },
    annScore(a) { const rep = api.repliesOf(a.id).length; return (a.votes + rep * 6 + 12) / Math.pow(daysSince(a.createdAt) + 2, 0.55); },
    artistScore(ar) { return api.songsOf(ar.id).reduce((n, s) => n + api.songScore(s), 0); },
    albumScore(al) { return api.tracksOf(al).reduce((n, s) => n + api.songScore(s), 0); },
    genreName: (id) => { const g = api.genre(id); return g ? g.name : "—"; },
    contributorStats() {
      const m = new Map();
      S.annotations.filter((a) => a.status === "approved").forEach((a) => {
        const c = api.contributor(a.contributorId); if (!c || c.id === "c-anon") return;
        const o = m.get(c.id) || { c, count: 0, votes: 0, replies: 0 }; o.count++; o.votes += a.votes; m.set(c.id, o);
      });
      S.replies.filter((r) => r.status === "visible").forEach((r) => {
        const c = api.contributorByName(r.author); if (!c || c.id === "c-anon") return;
        const o = m.get(c.id) || { c, count: 0, votes: 0, replies: 0 }; o.replies++; m.set(c.id, o);
      });
      return [...m.values()].sort((a, b) => (b.count * 10 + b.votes / 10 + b.replies * 3) - (a.count * 10 + a.votes / 10 + a.replies * 3));
    },
    ensureContributor(name) {
      const nm = String(name || "").trim() || S.settings.defaultName || "İsimsiz dinleyici";
      let c = api.contributorByName(nm);
      if (!c) { c = { id: uid("c"), name: nm, role: "Visitor", bio: "", color: "", joined: new Date().toISOString() }; S.contributors.push(c); }
      return c;
    },
    autoFlag(text) {
      const words = String(S.settings.flagWords || "").split(",").map((w) => w.trim().toLowerCase()).filter(Boolean);
      const t = String(text).toLowerCase();
      return words.some((w) => t.includes(w));
    },
    pushRecent(type, id) {
      S.local.recent = [{ type, id }, ...S.local.recent.filter((r) => !(r.type === type && r.id === id))].slice(0, 8);
      persist();
    },
    /* referential integrity helpers */
    setSongAlbum(song, albumId) {
      if (song.albumId === albumId) return;
      if (song.albumId) { const old = api.album(song.albumId); if (old) old.songIds = old.songIds.filter((x) => x !== song.id); }
      song.albumId = albumId || null;
      if (albumId) { const al = api.album(albumId); if (al && !al.songIds.includes(song.id)) al.songIds.push(song.id); }
    },
    deleteSong(id) {
      const s = api.song(id); if (!s) return;
      api.setSongAlbum(s, null);
      S.songs = S.songs.filter((x) => x.id !== id);
      const annIds = S.annotations.filter((a) => a.songId === id).map((a) => a.id);
      S.annotations = S.annotations.filter((a) => a.songId !== id);
      S.replies = S.replies.filter((r) => r.songId !== id);
      S.collections.forEach((c) => (c.songIds = c.songIds.filter((x) => x !== id)));
      S.homepage.songIds = S.homepage.songIds.filter((x) => x !== id);
      S.homepage.annotationIds = S.homepage.annotationIds.filter((x) => !annIds.includes(x));
      if (S.homepage.hero.type === "song" && S.homepage.hero.id === id) S.homepage.hero = { type: "", id: "" };
      S.local.saved = S.local.saved.filter((x) => x !== id);
      S.local.recent = S.local.recent.filter((r) => !(r.type === "song" && r.id === id));
    },
    deleteAlbum(id, withSongs) {
      const al = api.album(id); if (!al) return;
      [...al.songIds].forEach((sid) => { const s = api.song(sid); if (!s) return; if (withSongs) api.deleteSong(sid); else s.albumId = null; });
      S.albums = S.albums.filter((x) => x.id !== id);
      S.homepage.albumIds = S.homepage.albumIds.filter((x) => x !== id);
      if (S.homepage.hero.type === "album" && S.homepage.hero.id === id) S.homepage.hero = { type: "", id: "" };
      S.local.recent = S.local.recent.filter((r) => !(r.type === "album" && r.id === id));
    },
    deleteArtist(id) {
      api.songsOf(id, true).forEach((s) => api.deleteSong(s.id));
      api.albumsOf(id, true).forEach((a) => api.deleteAlbum(a.id));
      S.artists = S.artists.filter((x) => x.id !== id);
      S.homepage.artistIds = S.homepage.artistIds.filter((x) => x !== id);
      if (S.homepage.hero.type === "artist" && S.homepage.hero.id === id) S.homepage.hero = { type: "", id: "" };
      S.local.recent = S.local.recent.filter((r) => !(r.type === "artist" && r.id === id));
    },
    deleteAnnotation(id) {
      S.annotations = S.annotations.filter((a) => a.id !== id);
      S.replies = S.replies.filter((r) => r.annotationId !== id);
      S.homepage.annotationIds = S.homepage.annotationIds.filter((x) => x !== id);
    },
    deleteGenre(id) {
      S.genres = S.genres.filter((g) => g.id !== id);
      S.artists.forEach((a) => (a.genreIds = a.genreIds.filter((x) => x !== id)));
      S.albums.forEach((a) => (a.genreIds = (a.genreIds || []).filter((x) => x !== id)));
      S.songs.forEach((s) => { if (s.genreId === id) s.genreId = ""; });
    }
  };
  return api;
})();

/* Commit a mutation: persist, then re-render the current view. */
function commit(fn, opts = {}) {
  fn(DB.s);
  if (opts.log) DB.log(opts.log[0], opts.log[1]);
  DB.save();
  applySettings();
  if (opts.render !== false) Router.refresh();
}

function applySettings() {
  const st = DB.s.settings;
  if (/^#d9431e$/i.test(st.accent)) st.accent = "#7A000C";
  const [r, g, b] = hexToRgb(st.accent || "#7A000C");
  const root = document.documentElement.style;
  root.setProperty("--accent", st.accent);
  root.setProperty("--accent-soft", `rgba(${r},${g},${b},.11)`);
  root.setProperty("--accent-line", `rgba(${r},${g},${b},.55)`);
}
