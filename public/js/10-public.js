"use strict";
/* =========================================================
   PUBLIC · shell, header, search
   ========================================================= */
const NAV_ROUTES = { home: "#/home", discover: "#/discover", artists: "#/artists", songs: "#/songs", albums: "#/albums", meanings: "#/meanings", community: "#/community" };
const routeKeyFor = (p0) => ({ home: "home", discover: "discover", artists: "artists", artist: "artists", songs: "songs", song: "songs", albums: "albums", album: "albums", meanings: "meanings", community: "community" }[p0] || "");

const Public = (() => {
  function shell() {
    const st = DB.s.settings;
    return `<div id="pub">
      <header class="pub-top">
        <div class="wrap bar">
          <a class="brand" href="#/home" aria-label="${esc(st.title)} home"><span class="word">${esc(st.title).replace(/a/i, '<i class="seal">$&</i>')}</span></a>
          <nav class="pub-nav" id="pubnav" aria-label="Ana menü"></nav>
          <div class="top-actions">
            <div class="searchbox" id="gsearch-box">
              ${icon("search")}
              <input class="inp" id="gsearch" type="search" placeholder="Sözlerde ara" autocomplete="off" aria-label="Ara" aria-controls="gsuggest" aria-expanded="false">
              <kbd>/</kbd>
              <div class="suggest" id="gsuggest" role="listbox"></div>
            </div>
            <button class="icon-btn mobile-search" style="display:none" data-act="mobileSearch" aria-label="Ara">${icon("search")}</button>
            <a class="icon-btn" href="#/saved" aria-label="Kaydedilen şarkılar" id="savedBtn">${icon("bookmark")}</a>
            <button class="btn sm accent" id="mainBtn"></button>
            <a class="icon-btn" id="profileBtn" href="#/profile" aria-label="Profil">${icon("user")}</a>
            <button class="icon-btn menu-btn" data-act="toggleNav" aria-label="Menü" aria-expanded="false">${icon("menu")}</button>
          </div>
        </div>
      </header>
      <main class="pub-main" id="main" tabindex="-1"></main>
      <footer class="pub-foot">
        <div class="wrap">
          <div class="top">
            <div>
              <a class="brand" href="#/home"><span class="mark"></span><span class="word">${esc(st.title)}</span></a>
              <p style="margin-top:16px">${esc(st.description)}</p>
            </div>
            <div><h4>Keşfet</h4>${DB.s.nav.filter((n) => n.visible).map((n) => `<a href="${NAV_ROUTES[n.key]}">${esc(({home:"Ana sayfa",discover:"Keşfet",artists:"Sanatçılar",songs:"Şarkılar",albums:"Albümler",meanings:"Sözler ve Anlamlar",community:"Topluluk"})[n.key] || n.label)}</a>`).join("")}</div>
            <div><h4>Katkı</h4><a href="#" data-act="contribute">Anlam ekle</a><a href="#/meanings?view=recent">Son yorumlar</a><a href="#/community">En çok katkı yapanlar</a><a href="#/saved">Kaydedilen şarkılar</a></div>
            <div><h4>Site</h4><a href="#/albums">Tüm albümler</a><a href="#/search?q=">Ara</a></div>
          </div>
          <div class="base"><span>Buradaki tüm sanatçı, şarkı ve sözler kurgusal örnek içeriktir.</span><span>${REMOTE ? "Hesapsız oy verebilirsin · Yazmak GTA World girişiyle açılacak" : "Hesap gerekmez · Katkılar bu tarayıcıda saklanır"}</span></div>
        </div>
      </footer>
    </div>`;
  }
  function paintNav(key) {
    const nav = $("#pubnav");
    nav.innerHTML = `<a href="#/home" data-act="jump" data-to=".charts">Çok okunanlar</a><a href="#/home" data-act="jump" data-to=".band">İzle</a><a href="#/community" class="${key === "community" ? "active" : ""}">Topluluk</a>`;
    nav.classList.remove("open");
    const saved = DB.s.local.saved.filter((id) => DB.isPubSong(id)).length;
    $("#savedBtn").innerHTML = icon(saved ? "bookmarkFill" : "bookmark") + (saved ? `<span class="badge">${saved}</span>` : "");
  }

  /* ---------- global search with live suggestions ---------- */
  function suggestHTML(q) {
    if (!q) {
      const rec = DB.s.local.recent.map((r) => ({ ...r, e: r.type === "song" ? DB.song(r.id) : r.type === "artist" ? DB.artist(r.id) : DB.album(r.id) })).filter((r) => r.e && r.e.status === "published");
      if (!rec.length) return `<div class="grp"><div class="gh kicker">Dene</div>${["salt", "glass weather", "harmattan", "porch light"].map((t) => `<a class="row" href="#/search?q=${encodeURIComponent(t)}">${icon("search", "sm")}<span class="t"><b>${esc(t)}</b></span></a>`).join("")}</div>`;
      return `<div class="grp"><div class="gh kicker">Son bakılanlar</div>${rec.map((r) => `<a class="row" href="#/${r.type}/${r.e.id}">${r.type === "artist" ? artImg(r.e, "portrait") : r.type === "song" ? songArt(r.e) : artImg(r.e, "cover")}<span class="t"><b>${esc(r.e.title || r.e.name)}</b><span>${r.type === "artist" ? "Sanatçı" : (r.type === "song" ? "Şarkı · " : "Albüm · ") + esc(DB.artist(r.e.artistId)?.name || "")}</span></span></a>`).join("")}</div>`;
    }
    const r = searchAll(q);
    const grp = (title, items, fn, n) => items.length ? `<div class="grp"><div class="gh"><span class="kicker">${title}</span><span class="mono muted">${n}</span></div>${items.slice(0, 3).map(fn).join("")}</div>` : "";
    const body =
      grp("Şarkılar", r.songs, (s) => `<a class="row" href="#/song/${s.id}">${songArt(s)}<span class="t"><b>${hl(s.title, q)}</b><span>${esc(DB.artist(s.artistId).name)}</span></span></a>`, r.songs.length) +
      grp("Sanatçılar", r.artists, (a) => `<a class="row" href="#/artist/${a.id}">${artImg(a, "portrait")}<span class="t"><b>${hl(a.name, q)}</b><span>${esc(a.location || "")}</span></span></a>`, r.artists.length) +
      grp("Albümler", r.albums, (a) => `<a class="row" href="#/album/${a.id}">${artImg(a, "cover")}<span class="t"><b>${hl(a.title, q)}</b><span>${esc(DB.artist(a.artistId).name)} · ${fmtYear(a.releaseDate)}</span></span></a>`, r.albums.length) +
      grp("Sözler", r.lyrics, (l) => `<a class="row" href="#/song/${l.song.id}?line=${l.idx}">${icon("lyrics")}<span class="t"><b class="serif" style="font-style:italic">${hl(l.line, q)}</b><span>${esc(l.song.title)} · ${esc(DB.artist(l.song.artistId).name)}</span></span></a>`, r.lyrics.length) +
      grp("Anlamlar", r.annotations, (a) => `<a class="row" href="#/song/${a.songId}?a=${a.id}">${icon("note")}<span class="t"><b>${hl(a.selectedLyric.replace(/\n/g, " / "), q)}</b><span>${hl(stripHtml(a.content).slice(0, 90), q)}</span></span></a>`, r.annotations.length);
    return body ? `<div class="sg-title">Arama sonuçları</div>` + body + `<a class="all" href="#/search?q=${encodeURIComponent(q)}">“${esc(q)}” için tüm sonuçlar ${icon("arrow", "sm")}</a>` : `<div class="grp" style="padding:18px 14px;color:var(--ink-3);font-size:14px">“${esc(q)}” bulunamadı. Bir sanatçı, şarkı adı ya da aklında kalan bir dize dene.</div>`;
  }
  function mountSearch() {
    const inp = $("#gsearch"), box = $("#gsuggest");
    let hi = -1;
    const open = () => { box.innerHTML = suggestHTML(inp.value.trim()); box.classList.add("open"); inp.setAttribute("aria-expanded", "true"); hi = -1; };
    const close = () => { box.classList.remove("open"); inp.setAttribute("aria-expanded", "false"); };
    inp.addEventListener("focus", open);
    inp.addEventListener("input", debounce(open, 90));
    inp.addEventListener("keydown", (e) => {
      const rows = $$("a.row,a.all", box);
      if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(rows.length - 1, hi + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); hi = Math.max(-1, hi - 1); }
      else if (e.key === "Enter") { e.preventDefault(); if (hi >= 0 && rows[hi]) location.hash = rows[hi].getAttribute("href"); else Router.go("#/search?q=" + encodeURIComponent(inp.value.trim())); close(); inp.blur(); $("#gsearch-box").classList.remove("mobile-open"); return; }
      else if (e.key === "Escape") { close(); inp.blur(); return; }
      rows.forEach((r, i) => r.classList.toggle("hi", i === hi));
    });
    box.addEventListener("click", (e) => { if (e.target.closest("a")) { close(); inp.blur(); $("#gsearch-box").classList.remove("mobile-open"); } });
    document.addEventListener("click", (e) => { if (!e.target.closest("#gsearch-box") && !e.target.closest("[data-act=mobileSearch]")) { close(); $("#gsearch-box")?.classList.remove("mobile-open"); } });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !e.target.matches("input,textarea,select,[contenteditable]") && $("#gsearch")) {
      e.preventDefault();
      if (getComputedStyle($("#gsearch-box")).display === "none") $("#gsearch-box").classList.add("mobile-open");
      $("#gsearch").focus();
    }
  });
  Actions.mobileSearch = () => { const b = $("#gsearch-box"); b.classList.toggle("mobile-open"); if (b.classList.contains("mobile-open")) $("#gsearch").focus(); };
  Actions.toggleNav = (el) => { const n = $("#pubnav"); n.classList.toggle("open"); el.setAttribute("aria-expanded", n.classList.contains("open")); };

  /* ---------- contribute picker ---------- */
  Actions.contribute = () => {
    const songs = DB.pubSongs();
    openModal({
      title: "Anlam ekle",
      body: `<p style="margin:0 0 16px;color:var(--ink-2)">Bir şarkı seç, sonra yorumlamak istediğin kelime ya da dizeleri işaretle.</p>
        <div class="searchbox" style="width:100%;margin-bottom:12px">${icon("search")}<input class="inp" id="pickq" placeholder="Şarkı ya da sanatçı bul" autocomplete="off"></div>
        <div id="picklist" style="max-height:340px;overflow:auto;border-top:1px solid var(--rule)"></div>`,
      onMount: (p, close) => {
        const paint = () => {
          const q = $("#pickq", p).value.trim().toLowerCase();
          const list = songs.filter((s) => !q || (s.title + " " + DB.artist(s.artistId).name).toLowerCase().includes(q)).slice(0, 30);
          $("#picklist", p).innerHTML = list.length ? list.map((s) => `<a class="recent-row" href="#/song/${s.id}?compose=1" style="padding:10px 0">${songArt(s)}<span style="min-width:0"><b>${esc(s.title)}</b><span>${esc(DB.artist(s.artistId).name)}</span></span><span class="ann-pill"><i></i>${DB.annCount(s.id)}</span></a>`).join("") : `<p class="muted" style="padding:16px 0">Eşleşen şarkı yok.</p>`;
        };
        $("#pickq", p).addEventListener("input", paint); paint();
        $("#picklist", p).addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
      }
    });
  };

  /* =========================================================
     Reusable fragments
     ========================================================= */
  const aLink = (id) => { const a = DB.artist(id); return a ? `<a class="link" href="#/artist/${a.id}">${esc(a.name)}</a>` : "Unknown artist"; };
  const contribName = (a) => DB.contributorName(a);
  const contribColor = (a) => DB.contributor(a.contributorId)?.color;

  function trackTable(songs, { num = true, album = true, sortable = false, sort = "", dir = "", act = "" } = {}) {
    if (!songs.length) return emptyState("Henüz şarkı yok", "Bu süzgeçlere uyan bir şey yok.");
    const th = (k, label, cls = "") => sortable ? `<th class="${cls}"><button data-act="${act}" data-k="${k}" class="${sort === k ? "on" : ""}">${label}${sort === k ? icon(dir === "desc" ? "chevDown" : "chevUp", "sm") : ""}</button></th>` : `<th class="${cls}">${label}</th>`;
    return `<table class="tracks"><thead><tr>${num ? "<th>#</th>" : ""}${th("title", "Ad")}${album ? th("album", "Albüm", "hide-sm") : ""}${th("genre", "Tür", "hide-sm")}${th("ann", "Anlam", "r")}${th("dur", "Süre", "r hide-sm")}</tr></thead><tbody>
      ${songs.map((s, i) => { const al = s.albumId && DB.album(s.albumId); return `<tr class="clickable" data-go="#/song/${s.id}" tabindex="0">
        ${num ? `<td class="no">${pad2(i + 1)}</td>` : ""}
        <td><div class="cell-art">${songArt(s)}<div style="min-width:0"><div class="tt">${esc(s.title)}</div><span>${esc(DB.artist(s.artistId)?.name || "")}</span></div></div></td>
        ${album ? `<td class="hide-sm">${al && al.status === "published" ? `<a class="link" href="#/album/${al.id}">${esc(al.title)}</a>` : `<span class="muted">Tekli</span>`}</td>` : ""}
        <td class="hide-sm muted">${esc(DB.genreName(s.genreId))}</td>
        <td class="r"><span class="ann-pill"><i></i>${DB.annCount(s.id)}</span></td>
        <td class="r hide-sm muted">${esc(s.duration)}</td></tr>`; }).join("")}
      </tbody></table>`;
  }

  function annEntry(a, { showSong = true } = {}) {
    const s = DB.song(a.songId); if (!s) return "";
    const reps = DB.repliesOf(a.id).length;
    return `<article class="ann-entry" data-go="#/song/${s.id}?a=${a.id}" tabindex="0" role="link" aria-label="Yorum: ${esc(a.selectedLyric)}">
      <div><div class="lyr">${esc(a.selectedLyric)}</div>${showSong ? `<div class="song"><b>${esc(s.title)}</b> · ${esc(DB.artist(s.artistId)?.name || "")}</div>` : ""}</div>
      <div><div class="body"><div class="clamp">${sanitize(a.content)}</div></div>
        <div class="foot"><span class="who">${avatar(contribName(a), contribColor(a))}${esc(contribName(a))}</span><span>${fmtDate(a.createdAt)}</span><span class="mono">${icon("up", "sm")} ${a.votes}</span><span class="mono">${icon("chat", "sm")} ${reps}</span>${a.featured ? `<span class="feat-badge">${icon("star", "sm")}Öne çıkan</span>` : ""}</div>
      </div></article>`;
  }

  function secHead(idx, title, right = "") { return `<div class="sec-head"><h2 class="h2" lang="tr">${idx ? `<span class="idx">${idx}</span>` : ""}${title}</h2>${right}</div>`; }
  function pageHead(kicker, title, lede, right = "") {
    return `<section class="wrap page-head"><div class="kicker red">${kicker}</div><div class="row"><h1 class="h1" lang="tr">${title}</h1>${right}</div>${lede ? `<p class="lede">${lede}</p>` : ""}</section>`;
  }
  const topSongs = (list) => [...list].sort((a, b) => DB.songScore(b) - DB.songScore(a));

  /* =========================================================
     HOME
     ========================================================= */
  function home() {
    const hp = DB.s.homepage, st = DB.s.settings;
    const songs = DB.pubSongs();
    const today = new Date();
    let out = st.showMasthead ? `<div class="wrap"><div class="masthead"><span>${["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"][today.getDay()]}, ${fmtDate(today.toISOString())}</span><span>${DB.pubSongs().length} şarkı · ${DB.pubAnns().length} anlam · ${DB.pubArtists().length} sanatçı</span><span>Dikkatle oku. Nazikçe itiraz et.</span></div></div>` : "";
    hp.sections.filter((x) => x.visible).forEach((sec) => { out += (HOME_SECTIONS[sec.key] || (() => ""))(hp, songs, st); });
    return out;
  }
  const HOME_SECTIONS = {
    hero(hp, songs) {
      let { type, id } = hp.hero || {};
      let ent = type === "song" ? (DB.isPubSong(id) && DB.song(id)) : type === "album" ? DB.pubAlbums().find((a) => a.id === id) : type === "artist" ? DB.pubArtists().find((a) => a.id === id) : null;
      if (!ent) { ent = topSongs(songs)[0]; type = "song"; }
      if (!ent) return "";
      if (type === "song") {
        const s = ent, al = s.albumId && DB.album(s.albumId);
        const top = [...DB.annsOf(s.id)].filter((a) => a.status === "approved").sort((a, b) => b.votes - a.votes)[0];
        return `<section class="wrap hero">
          <a class="cover" href="#/song/${s.id}">${songArt(s, "")}<span class="cap">Öne çıkan şarkı · ${esc(DB.genreName(s.genreId))}</span></a>
          <div class="copy">
            <div><div class="kicker red">Kapak hikâyesi</div><h1 class="title">${esc(s.title)}</h1>
              <div class="by">by ${aLink(s.artistId)}${al ? ` · from <a href="#/album/${al.id}" style="border-bottom:1px solid var(--ink-4)">${esc(al.title)}</a>` : ""} · ${fmtYear(s.releaseDate)}</div>
              <p class="lede" style="margin-top:18px">${esc(s.description || "")}</p></div>
            ${top ? `<a class="pull" href="#/song/${s.id}?a=${top.id}"><q>${esc(top.selectedLyric)}</q><div class="note">${esc(stripHtml(top.content).slice(0, 170))}…</div><div class="who">${avatar(contribName(top), contribColor(top))}${esc(contribName(top))} · ${top.votes} votes</div></a>` : ""}
            <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#/song/${s.id}">Sözleri oku ${icon("arrow", "sm")}</a><a class="btn ghost" href="#/song/${s.id}/meanings">${DB.annCount(s.id)} anlam</a></div>
          </div></section>`;
      }
      if (type === "album") {
        const al = ent, tr = DB.tracksOf(al);
        return `<section class="wrap hero"><a class="cover" href="#/album/${al.id}">${artImg(al, "cover")}<span class="cap">Öne çıkan albüm · ${fmtYear(al.releaseDate)}</span></a>
          <div class="copy"><div><div class="kicker red">Haftanın albümü</div><h1 class="title">${esc(al.title)}</h1><div class="by">${aLink(al.artistId)}</div><p class="lede" style="margin-top:18px">${esc(al.description || "")}</p></div>
          <div>${tr.slice(0, 4).map((s, i) => `<a class="recent-row" href="#/song/${s.id}" style="grid-template-columns:28px minmax(0,1fr) auto"><span class="mono muted">${pad2(i + 1)}</span><b>${esc(s.title)}</b><span class="ann-pill"><i></i>${DB.annCount(s.id)}</span></a>`).join("")}</div>
          <div><a class="btn" href="#/album/${al.id}">Albümü aç ${icon("arrow", "sm")}</a></div></div></section>`;
      }
      const ar = ent;
      return `<section class="wrap hero"><a class="cover" href="#/artist/${ar.id}">${artImg(ar, "portrait")}<span class="cap">Öne çıkan sanatçı · ${esc(ar.location || "")}</span></a>
        <div class="copy"><div><div class="kicker red">Yakın plan</div><h1 class="title">${esc(ar.name)}</h1><p class="lede">${esc(ar.bio)}</p></div>
        <div class="stat-row"><div><b>${DB.songsOf(ar.id).length}</b><span>Şarkı</span></div><div><b>${DB.albumsOf(ar.id).length}</b><span>Albüm</span></div><div><b>${DB.artistAnnCount(ar.id)}</b><span>Anlam</span></div></div>
        <div><a class="btn" href="#/artist/${ar.id}">Profili oku ${icon("arrow", "sm")}</a></div></div></section>`;
    },
    trending(hp, songs, st) {
      const top = topSongs(songs).slice(0, st.trendingCount || 8);
      const recent = [...songs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6);
      return `<section class="wrap home-grid">
        <div>${secHead("01", "Yükselen şarkılar", `<a class="arrow-link" href="#/songs?sort=popular">Tüm şarkılar ${icon("arrow", "sm")}</a>`)}
          <div class="rank-list">${top.map((s, i) => { const al = s.albumId && DB.album(s.albumId); const act = DB.activity7(s.id); return `<a class="rank" href="#/song/${s.id}"><span class="n">${pad2(i + 1)}</span>${songArt(s)}<span class="t"><b>${esc(s.title)}</b><span>${esc(DB.artist(s.artistId).name)}${al ? " · " + esc(al.title) : ""}</span><span class="stats"><span>${DB.annCount(s.id)} anlam</span><span class="${act ? "hot" : ""}">${act ? "+" + act + " this week" : fmtNum(s.views) + " reads"}</span></span></span></a>`; }).join("")}</div>
        </div>
        <aside><div class="aside-block">${secHead("", "Yeni eklenenler")}${recent.map((s) => `<a class="recent-row" href="#/song/${s.id}">${songArt(s)}<span style="min-width:0"><b>${esc(s.title)}</b><span>${esc(DB.artist(s.artistId).name)}</span></span><span class="mono muted">${relTime(s.createdAt)}</span></a>`).join("")}</div></aside>
      </section>`;
    },
    meanings() {
      const list = DB.pubAnns().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
      if (!list.length) return "";
      return `<section class="wrap" style="padding-top:var(--s7)">${secHead("02", "Son sözler ve anlamlar", `<a class="arrow-link" href="#/meanings?view=recent">Arşiv ${icon("arrow", "sm")}</a>`)}
        <div class="meaning-col">${list.map((a) => { const s = DB.song(a.songId); return `<a class="meaning" href="#/song/${s.id}?a=${a.id}"><div class="lyr">${esc(a.selectedLyric)}</div><div class="src"><b>${esc(s.title)}</b> · ${esc(DB.artist(s.artistId).name)}</div><p>${esc(stripHtml(a.content))}</p><div class="foot">${avatar(contribName(a), contribColor(a))}<span>${esc(contribName(a))}</span><span style="margin-left:auto">${fmtDate(a.createdAt)}</span></div></a>`; }).join("")}</div></section>`;
    },
    artists(hp) {
      const list = hp.artistIds.map(DB.artist).filter((a) => a && a.status === "published");
      if (!list.length) return "";
      return `<section class="wrap" style="padding-top:var(--s7)">${secHead("03", "Popüler sanatçılar", `<a class="arrow-link" href="#/artists">Rehber ${icon("arrow", "sm")}</a>`)}
        <div class="artist-strip" style="padding-top:0;border:0">${list.map((a) => `<a href="#/artist/${a.id}">${artImg(a, "portrait")}<b>${esc(a.name)}</b><span>${esc(a.genreIds.map(DB.genreName).join(", "))} · ${DB.songsOf(a.id).length} şarkı</span></a>`).join("")}</div></section>`;
    },
    picks(hp) {
      const list = hp.songIds.filter(DB.isPubSong).map(DB.song);
      if (!list.length) return "";
      return `<section class="wrap" style="padding-top:var(--s7)">${secHead("04", "Editörün seçtikleri")}<div class="picks">${list.map((s) => `<a class="pick" href="#/song/${s.id}">${songArt(s)}<div><div class="kicker">${esc(DB.artist(s.artistId).name)}</div><b>${esc(s.title)}</b><p>${esc(s.description || "")}</p></div></a>`).join("")}</div></section>`;
    },
    albums(hp) {
      const list = hp.albumIds.map(DB.album).filter((a) => a && a.status === "published" && DB.isPubArtist(a.artistId));
      if (!list.length) return "";
      return `<section class="wrap" style="padding-top:var(--s7)">${secHead("05", "Raftakiler", `<a class="arrow-link" href="#/albums">Tüm albümler ${icon("arrow", "sm")}</a>`)}<div class="shelf">${list.map((a) => `<a href="#/album/${a.id}">${artImg(a, "cover")}<b>${esc(a.title)}</b><span>${esc(DB.artist(a.artistId).name)} · ${fmtYear(a.releaseDate)}</span></a>`).join("")}</div></section>`;
    },
    community(hp) {
      const list = hp.annotationIds.map(DB.ann).filter((a) => a && a.status === "approved" && DB.isPubSong(a.songId));
      if (!list.length) return "";
      return `<section class="ink-band"><div class="wrap">${secHead("06", "Topluluktan öne çıkanlar", `<a class="arrow-link" href="#/community" style="color:var(--paper)">Topluluk ${icon("arrow", "sm")}</a>`)}
        <div class="highlights">${list.map((a) => { const s = DB.song(a.songId), r = DB.repliesOf(a.id); return `<div class="hl-item"><a class="q" href="#/song/${s.id}?a=${a.id}">${esc(a.selectedLyric)}</a><p>${esc(stripHtml(a.content).slice(0, 220))}${stripHtml(a.content).length > 220 ? "…" : ""}</p><div class="who">${avatar(contribName(a), contribColor(a))}<span>${esc(contribName(a))} on <a href="#/song/${s.id}">${esc(s.title)}</a></span><span>· ${a.votes} votes · ${r.length} replies</span></div></div>`; }).join("")}</div></div></section>`;
    }
  };

  const byNew = (list) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const who = (s) => esc(DB.artist(s.artistId)?.name || "");
  HOME_SECTIONS.hero = (hp, songs) => {
    const h = hp.hero || {};
    const s = (h.type === "song" && DB.isPubSong(h.id) && DB.song(h.id)) || topSongs(songs)[0];
    if (!s) return "";
    let ent = s, href = "#/song/" + s.id, title = `<span lang="en">${who(s)}</span>: “<span lang="en">${esc(s.title)}</span>” şarkısının hikâyesi`, text = s.description, img = songArt(s);
    const al = h.type === "album" && DB.pubAlbums().find((a) => a.id === h.id);
    const ar = h.type === "artist" && DB.pubArtists().find((a) => a.id === h.id);
    if (al) { href = "#/album/" + al.id; title = `Inside the album “${esc(al.title)}”`; text = al.description; img = artImg(al, "cover"); }
    if (ar) { href = "#/artist/" + ar.id; title = `In profile: ${esc(ar.name)}`; text = ar.bio; img = artImg(ar, "portrait"); }
    const heads = [(x) => `${who(x)} “${esc(x.title)}” şarkısını yayınladı: tüm sözler`, (x) => `${who(x)} imzalı “${esc(x.title)}” ne anlatıyor?`, (x) => `${who(x)} “${esc(x.title)}” ile geri döndü`, (x) => `Okurlar “${esc(x.title)}” şarkısını çözüyor`];
    return `<section class="wrap feat"><div><div class="lab">Dosya</div><h1><a href="${href}">${title}</a></h1><p>${esc(text || "")}</p></div><a href="${href}">${img}</a></section>
      <section class="wrap news">${byNew(songs).filter((x) => x.id !== s.id).slice(0, 4).map((x, i) => `<a href="#/song/${x.id}"><span class="kicker">Haber</span><h3>${heads[i](x)}</h3><span class="meta">${fmtDate(x.createdAt)}</span>${songArt(x)}</a>`).join("")}</section>`;
  };
  const chartRows = (kind) => {
    const songs = DB.pubSongs();
    const list = kind === "artists" ? [...DB.pubArtists()].sort((a, b) => DB.artistAnnCount(b.id) - DB.artistAnnCount(a.id)) : topSongs(songs);
    return list.slice(0, DB.s.settings.trendingCount || 8).map((x, i) => `<a class="row-c" href="#/${kind === "artists" ? "artist" : "song"}/${x.id}"><b>${i + 1}</b>${kind === "artists" ? artImg(x, "cover") : songArt(x)}<span><b>${esc(x.title || x.name)}</b><small>${x.title ? who(x) : esc(x.location || "")}</small></span><small>${x.title ? DB.annCount(x.id) : DB.artistAnnCount(x.id)} anlam</small></a>`).join("");
  };
  Actions.jump = (el) => {
    const to = el.dataset.to;
    $("#pubnav").classList.remove("open");
    if (!$(to)) location.hash = "#/home";
    setTimeout(() => $(to)?.scrollIntoView({ behavior: "smooth" }), 120);
  };
  Actions.chartTab = (el) => {
    $$(".tabs .chip").forEach((c) => c.classList.toggle("on", c === el));
    $("#chart").innerHTML = chartRows(el.dataset.k);
  };
  HOME_SECTIONS.trending = (hp, songs) => `<section class="wrap charts"><h2>Çok okunanlar</h2><div class="tabs"><button class="chip on" data-act="chartTab" data-k="songs">Şarkılar</button><button class="chip" data-act="chartTab" data-k="artists">Sanatçılar</button></div><div id="chart">${chartRows("songs")}</div><p><a class="btn quiet" href="#/songs?sort=popular">Tüm şarkılara göz at</a></p></section>
    <section class="band"><div class="wrap"><h2>İzle</h2><div class="vids">${topSongs(songs).slice(0, 3).map((x) => `<a href="#/song/${x.id}">${songArt(x)}<b>${esc(x.title)}, dize dize</b><div>${who(x)}</div></a>`).join("")}</div></div></section>`;

  /* =========================================================
     DISCOVER
     ========================================================= */
  function discover(r) {
    const g = r.query.genre || "", sort = r.query.sort || "trending";
    const inG = (ids) => !g || ids.includes(g);
    const songs = DB.pubSongs().filter((s) => inG([s.genreId]));
    const sorters = { trending: (a, b) => DB.songScore(b) - DB.songScore(a), annotated: (a, b) => DB.annCount(b.id) - DB.annCount(a.id), newest: (a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || ""), az: (a, b) => a.title.localeCompare(b.title) };
    const sorted = [...songs].sort(sorters[sort] || sorters.trending);
    const artists = DB.pubArtists().filter((a) => inG(a.genreIds)).sort((a, b) => DB.artistScore(b) - DB.artistScore(a));
    const albums = DB.pubAlbums().filter((a) => inG(a.genreIds || [])).sort((a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || ""));
    const most = [...songs].sort((a, b) => DB.annCount(b.id) - DB.annCount(a.id)).slice(0, 6);
    const maxA = Math.max(1, ...most.map((s) => DB.annCount(s.id)));
    const genres = DB.s.genres.map((x) => ({ ...x, n: DB.pubSongs().filter((s) => s.genreId === x.id).length + DB.pubArtists().filter((a) => a.genreIds.includes(x.id)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
    const threads = DB.s.replies.filter((x) => x.status === "visible" && DB.isPubSong(x.songId) && inG([DB.song(x.songId).genreId])).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
    const recent = DB.s.local.recent.map((x) => ({ ...x, e: x.type === "song" ? DB.song(x.id) : x.type === "artist" ? DB.artist(x.id) : DB.album(x.id) })).filter((x) => x.e && x.e.status === "published").slice(0, 6);
    const colls = DB.s.collections.filter((c) => c.songIds.some(DB.isPubSong));
    return `${pageHead("Keşfet", "Sıradaki<br>keşfin.", "Türe göre gez, bu hafta neyin tartışıldığını izle ya da hazırladığımız seçkilere göz at.")}
      <div class="wrap">
        ${recent.length ? `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:var(--s5)"><span class="kicker">Son bakılanlar</span>${recent.map((x) => `<a class="chip" href="#/${x.type}/${x.e.id}">${esc(x.e.title || x.e.name)}</a>`).join("")}</div>` : ""}
        <div class="filterbar">
          <div class="chips" role="group" aria-label="Türe göre süz"><button class="chip ${!g ? "on" : ""}" data-act="discGenre" data-g="">Tüm türler</button>${genres.map((x) => `<button class="chip ${g === x.id ? "on" : ""}" data-act="discGenre" data-g="${x.id}">${esc(x.name)}<span class="c">${x.n}</span></button>`).join("")}</div>
          <div class="right"><label class="lbl" for="discSort">Şarkıları sırala</label><select class="inp sm" id="discSort" style="width:auto"><option value="trending" ${sort === "trending" ? "selected" : ""}>Yükselenler</option><option value="annotated" ${sort === "annotated" ? "selected" : ""}>En çok yorumlanan</option><option value="newest" ${sort === "newest" ? "selected" : ""}>En yeni çıkan</option><option value="az" ${sort === "az" ? "selected" : ""}>A–Z</option></select></div>
        </div>

        <section style="padding-top:var(--s6)" class="disc-grid">
          <div>${secHead("01", "Yükselen şarkılar")}${trackTable(sorted.slice(0, 8), { album: true })}</div>
          <div>${secHead("02", "En çok yorumlanan")}<div class="bars">${most.length ? most.map((s, i) => `<a class="bar-row" href="#/song/${s.id}"><span class="n">${pad2(i + 1)}</span><span style="min-width:0"><b>${esc(s.title)}</b><span>${esc(DB.artist(s.artistId).name)}</span></span><span class="track"><i style="width:${(DB.annCount(s.id) / maxA) * 100}%"></i></span><span class="v">${DB.annCount(s.id)}</span></a>`).join("") : emptyState("Henüz yok", "Bu türde şarkı yok.")}</div></div>
        </section>

        <section style="padding-top:var(--s8)">${secHead("03", "Popüler türler", g ? `<button class="arrow-link" data-act="discGenre" data-g="">Süzgeci kaldır ${icon("x", "sm")}</button>` : "")}
          <div class="genre-index">${genres.map((x) => `<button class="genre-row ${g === x.id ? "on" : ""}" data-act="discGenre" data-g="${x.id}"><span class="g">${esc(x.name)}</span><span class="c">${DB.pubArtists().filter((a) => a.genreIds.includes(x.id)).length} sanatçı · ${DB.pubSongs().filter((s) => s.genreId === x.id).length} şarkı</span></button>`).join("")}</div>
        </section>

        <section style="padding-top:var(--s8)">${secHead("04", "Yeni çıkan albümler", `<a class="arrow-link" href="#/albums">Tüm albümler ${icon("arrow", "sm")}</a>`)}
          ${albums.length ? `<div class="shelf">${albums.slice(0, 4).map((a) => `<a href="#/album/${a.id}">${artImg(a, "cover")}<b>${esc(a.title)}</b><span>${esc(DB.artist(a.artistId).name)} · ${fmtDate(a.releaseDate)}</span></a>`).join("")}</div>` : emptyState("Albüm yok", "Bu türde henüz albüm yok.")}
        </section>

        <section style="padding-top:var(--s8)" class="disc-grid">
          <div>${secHead("05", "Yükselen sanatçılar")}${artists.length ? `<div class="artist-tiles" style="grid-template-columns:repeat(2,minmax(0,1fr))">${artists.slice(0, 6).map((a) => `<a class="artist-tile" href="#/artist/${a.id}">${artImg(a, "portrait")}<span><b>${esc(a.name)}</b><span>${esc(a.location || "")}<br>${DB.artistAnnCount(a.id)} anlam</span></span></a>`).join("")}</div>` : emptyState("Sanatçı yok", "Bu türde sanatçı yok.")}</div>
          <div>${secHead("06", "Süren tartışmalar")}${threads.length ? threads.map((t) => { const s = DB.song(t.songId); const an = t.annotationId && DB.ann(t.annotationId); return `<div class="thread">${avatar(t.author)}<div><b style="font-size:14px">${esc(t.author)}</b> <span class="meta">· ${relTime(t.createdAt)}</span><p>${esc(t.body)}</p><div class="on">Konu: <a href="#/song/${s.id}${an ? "?a=" + an.id : "/discussions"}">${an ? "“" + esc(an.selectedLyric.split("\n")[0]) + "”" : esc(s.title)}</a> · ${esc(DB.artist(s.artistId).name)}</div></div></div>`; }).join("") : emptyState("Burası sessiz", "Bu türde henüz tartışma yok.")}</div>
        </section>

        ${colls.length ? `<section style="padding-top:var(--s8)">${secHead("07", "Seçkiler")}<div class="collections">${colls.map((c) => { const ss = c.songIds.filter(DB.isPubSong).map(DB.song); return `<div class="coll"><div class="stack">${ss.slice(0, 4).map((s) => songArt(s)).join("")}</div><h3 class="h3">${esc(c.title)}</h3><p>${esc(c.description)}</p><ol>${ss.map((s, i) => `<li><span class="mono">${pad2(i + 1)}</span><a href="#/song/${s.id}">${esc(s.title)}</a><span class="muted" style="margin-left:auto;font-size:12.5px">${esc(DB.artist(s.artistId).name)}</span></li>`).join("")}</ol></div>`; }).join("")}</div></section>` : ""}
      </div>`;
  }
  Actions.discGenre = (el) => Router.setQuery({ genre: el.dataset.g });
  function mountDiscover() { $("#discSort")?.addEventListener("change", (e) => Router.setQuery({ sort: e.target.value })); }

  /* =========================================================
     ARTISTS DIRECTORY
     ========================================================= */
  function artists(r) {
    const q = (r.query.q || "").toLowerCase(), letter = r.query.l || "", g = r.query.genre || "";
    const all = DB.pubArtists();
    const letterOf = (n) => { const c = n.replace(/^the\s+/i, "").charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : "#"; };
    let list = all.filter((a) => (!q || (a.name + " " + (a.location || "")).toLowerCase().includes(q)) && (!g || a.genreIds.includes(g)) && (!letter || letterOf(a.name) === letter));
    list.sort((a, b) => a.name.replace(/^the\s+/i, "").localeCompare(b.name.replace(/^the\s+/i, "")));
    const groups = {}; list.forEach((a) => (groups[letterOf(a.name)] = groups[letterOf(a.name)] || []).push(a));
    const avail = new Set(all.map((a) => letterOf(a.name)));
    const feat = all.filter((a) => a.featured);
    const popular = (feat.length ? feat : [...all].sort((a, b) => DB.artistScore(b) - DB.artistScore(a))).slice(0, 6);
    const recent = [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
    return `${pageHead("Sanatçılar", "Rehber", "Arşivdeki bütün sanatçılar, alfabetik sırayla. Ada ya da şehre göre ara, türe göre daralt.", `<div class="mono muted">${all.length} sanatçı</div>`)}
      <div class="wrap">
        <div class="artist-strip" style="padding-top:0">${popular.map((a, i) => `<a href="#/artist/${a.id}">${artImg(a, "portrait")}<b>${esc(a.name)}</b><span>${a.featured ? "Öne çıkan sanatçı" : "Bu ay " + (i + 1) + ". sırada"}</span></a>`).join("")}</div>
        <div style="display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:10px;padding:var(--s5) 0 var(--s4)" class="filters-inline-art">
          <div class="searchbox" style="width:100%">${icon("search")}<input class="inp" id="artQ" value="${esc(r.query.q || "")}" placeholder="Sanatçı ya da şehir ara" aria-label="Sanatçı ara"></div>
          <select class="inp" id="artG" aria-label="Türe göre süz"><option value="">Tüm türler</option>${DB.s.genres.map((x) => `<option value="${x.id}" ${g === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>
        </div>
        <div class="az" role="group" aria-label="İlk harfe göre süz"><button data-act="artL" data-l="" class="${!letter ? "on" : ""}" style="width:auto;padding:0 12px">Tümü</button>${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((L) => `<button data-act="artL" data-l="${L}" class="${letter === L ? "on" : ""}" ${avail.has(L) ? "" : "disabled"}>${L}</button>`).join("")}</div>
        <div class="dir-layout">
          <div>${list.length ? Object.keys(groups).sort().map((L) => `<div class="letter-group"><div class="L">${L}</div><div>${groups[L].map((a) => `<a class="dir-row" href="#/artist/${a.id}">${artImg(a, "portrait")}<div style="min-width:0"><div class="name">${hl(a.name, r.query.q)}</div><div class="sub"><span>${esc(a.genreIds.map(DB.genreName).join(" / "))}</span>${a.location ? `<span>${icon("pin", "sm")} ${esc(a.location)}</span>` : ""}</div></div><div class="nums"><div><b>${DB.albumsOf(a.id).length}</b>Albüm</div><div><b>${DB.songsOf(a.id).length}</b>Şarkı</div><div><b>${DB.artistAnnCount(a.id)}</b>Not</div></div></a>`).join("")}</div></div>`).join("") : emptyState("Sanatçı bulunamadı", "Bir süzgeci kaldırmayı dene.", `<a class="btn ghost sm" href="#/artists">Süzgeçleri sıfırla</a>`)}</div>
          <aside>
            <div class="aside-block">${secHead("", "Yeni eklenenler")}${recent.map((a) => `<a class="recent-row" href="#/artist/${a.id}">${artImg(a, "portrait")}<span style="min-width:0"><b>${esc(a.name)}</b><span>${esc(a.location || "")}</span></span><span class="mono muted">${relTime(a.createdAt)}</span></a>`).join("")}</div>
            <div class="aside-block">${secHead("", "Türe göre")}<div style="display:flex;flex-wrap:wrap;gap:6px">${DB.s.genres.map((x) => `<button class="chip ${g === x.id ? "on" : ""}" data-act="artGenre" data-g="${g === x.id ? "" : x.id}">${esc(x.name)}</button>`).join("")}</div></div>
          </aside>
        </div>
      </div>`;
  }
  Actions.artL = (el) => Router.setQuery({ l: el.dataset.l });
  Actions.artGenre = (el) => Router.setQuery({ genre: el.dataset.g });
  function mountArtists() {
    const q = $("#artQ"); if (!q) return;
    q.addEventListener("input", debounce(() => { Router.setQuery({ q: q.value }); const n = $("#artQ"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 220));
    $("#artG").addEventListener("change", (e) => Router.setQuery({ genre: e.target.value }));
  }

  /* =========================================================
     ARTIST PROFILE
     ========================================================= */
  function artistPage(r) {
    const a = DB.artist(r.path[1]);
    if (!a || a.status !== "published") return notFound("artist");
    DB.pushRecent("artist", a.id);
    const tab = r.path[2] || "overview";
    const songs = DB.songsOf(a.id), albums = DB.albumsOf(a.id);
    const anns = DB.pubAnns().filter((x) => DB.song(x.songId).artistId === a.id);
    const tabs = [["overview", "Genel"], ["discography", "Diskografi", albums.length], ["songs", "Şarkılar", songs.length], ["meanings", "Sözler ve Anlamlar", anns.length], ["about", "Hakkında"]];
    let body = "";
    const pop = topSongs(songs);
    if (tab === "overview") {
      const latest = albums[0];
      body = `<div class="two-col"><div>${secHead("", "Popüler şarkılar", `<a class="arrow-link" href="#/artist/${a.id}/songs">Tümü: ${songs.length} ${icon("arrow", "sm")}</a>`)}${trackTable(pop.slice(0, 5), { album: true })}
          <div style="margin-top:var(--s7)">${secHead("", "Son yorumlar", anns.length ? `<a class="arrow-link" href="#/artist/${a.id}/meanings">Tümü: ${anns.length} ${icon("arrow", "sm")}</a>` : "")}${anns.length ? anns.sort((x, y) => y.createdAt.localeCompare(x.createdAt)).slice(0, 3).map((x) => annEntry(x)).join("") : emptyState("Henüz anlam yok", "Bu şarkılardan birini ilk sen yorumla.")}</div></div>
        <aside>${latest ? `${secHead("", "Son çıkan")}<a class="album-card" href="#/album/${latest.id}">${artImg(latest, "cover")}<b>${esc(latest.title)}</b><span><span>${fmtDate(latest.releaseDate)}</span><span>${DB.tracksOf(latest).length} parça</span></span></a>` : `${secHead("", "Tekliler")}${songs.map((s) => `<a class="recent-row" href="#/song/${s.id}">${songArt(s)}<span><b>${esc(s.title)}</b><span>${fmtYear(s.releaseDate)}</span></span><span></span></a>`).join("")}`}
          <div style="margin-top:var(--s6)" class="facts">${a.location ? `<div><span>Yaşadığı yer</span><span>${esc(a.location)}</span></div>` : ""}<div><span>Tür</span><span>${esc(a.genreIds.map(DB.genreName).join(", ") || "—")}</span></div><div><span>Çok okunanlar</span><span>${pop[0] ? `<a class="link" href="#/song/${pop[0].id}">${esc(pop[0].title)}</a>` : "—"}</span></div></div>
        </aside></div>`;
    } else if (tab === "discography") {
      const singles = songs.filter((s) => !s.albumId || !DB.album(s.albumId) || DB.album(s.albumId).status !== "published");
      body = `${albums.length ? `<div class="disco">${albums.map((al) => `<a href="#/album/${al.id}">${artImg(al, "cover", "sq")}<div class="yr">${fmtYear(al.releaseDate)} · Albüm</div><b>${esc(al.title)}</b><span>${DB.tracksOf(al).length} parça · ${DB.tracksOf(al).reduce((n, s) => n + DB.annCount(s.id), 0)} anlam</span></a>`).join("")}</div>` : emptyState("Albüm yok", "Bu sanatçı yalnızca tekli yayımlıyor.")}
        ${singles.length ? `<div style="margin-top:var(--s8)">${secHead("", "Tekliler ve diğer parçalar")}${trackTable(singles, { album: false })}</div>` : ""}`;
    } else if (tab === "songs") {
      const sort = r.query.sort || "popular", dir = r.query.dir || (sort === "title" ? "asc" : "desc");
      const keyF = { popular: (s) => DB.songScore(s), title: (s) => s.title, album: (s) => DB.album(s.albumId)?.title || "", ann: (s) => DB.annCount(s.id), dur: (s) => durToSec(s.duration), genre: (s) => DB.genreName(s.genreId) }[sort] || ((s) => DB.songScore(s));
      body = `<div class="count-line"><span>${songs.length} şarkı</span><span>Sıralama: ${({popular:"popülerlik",title:"ad",album:"albüm",ann:"anlam",dur:"süre",genre:"tür"})[sort] || sort}</span></div>${trackTable(sortBy(songs, keyF, dir), { sortable: true, sort, dir, act: "artistSort" })}`;
    } else if (tab === "meanings") {
      body = anns.length ? anns.sort((x, y) => DB.annScore(y) - DB.annScore(x)).map((x) => annEntry(x)).join("") : emptyState("Henüz anlam yok", "Bir şarkı aç ve ilk yorum için bir dize seç.");
    } else {
      body = `<div class="about-grid"><div class="bio-long">${(a.about || a.bio).split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("")}</div>
        <aside class="facts"><div><span>Ad</span><span>${esc(a.name)}</span></div>${a.location ? `<div><span>Konum</span><span>${esc(a.location)}</span></div>` : ""}<div><span>Türler</span><span>${esc(a.genreIds.map(DB.genreName).join(", ") || "—")}</span></div><div><span>Albüm</span><span>${albums.length}</span></div><div><span>Şarkı</span><span>${songs.length}</span></div><div><span>Yorum</span><span>${anns.length}</span></div><div><span>Arşive eklenme</span><span>${fmtDate(a.createdAt)}</span></div></aside></div>`;
    }
    return `<div class="wrap">
      <section class="profile-head">${artImg(a, "portrait")}
        <div style="min-width:0"><div class="crumbs"><a href="#/artists">Sanatçılar</a>/<span>${esc(a.name)}</span></div>
          <div class="kicker red">${esc(a.genreIds.map(DB.genreName).join(" · "))}${a.location ? " — " + esc(a.location) : ""}</div>
          <h1 class="name">${esc(a.name)}</h1><p class="lede bio">${esc(a.bio)}</p>
          <div class="stat-row"><div><b>${songs.length}</b><span>Şarkı</span></div><div><b>${albums.length}</b><span>Albüm</span></div><div><b>${anns.length}</b><span>Yorum</span></div></div>
        </div></section>
      <nav class="tabs" aria-label="Sanatçı bölümleri">${tabs.map(([k, l, c]) => `<a href="#/artist/${a.id}/${k}" class="${tab === k ? "on" : ""}">${l}${c != null ? `<span class="c">${c}</span>` : ""}</a>`).join("")}</nav>
      <div class="tab-body page-enter">${body}</div></div>`;
  }
  Actions.artistSort = (el) => { const k = el.dataset.k, q = Router.cur.query; Router.setQuery({ sort: k, dir: q.sort === k && q.dir !== "asc" ? "asc" : "desc" }); };

  /* =========================================================
     ALBUMS
     ========================================================= */
  function albums(r) {
    const q = (r.query.q || "").toLowerCase(), year = r.query.year || "", art = r.query.artist || "", sort = r.query.sort || "recent";
    const all = DB.pubAlbums();
    const years = [...new Set(all.map((a) => String(fmtYear(a.releaseDate))))].sort().reverse();
    let list = all.filter((a) => (!q || (a.title + " " + DB.artist(a.artistId).name).toLowerCase().includes(q)) && (!year || String(fmtYear(a.releaseDate)) === year) && (!art || a.artistId === art));
    const sorts = { recent: (a, b) => b.createdAt.localeCompare(a.createdAt), release: (a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || ""), popular: (a, b) => DB.albumScore(b) - DB.albumScore(a), az: (a, b) => a.title.localeCompare(b.title) };
    list.sort(sorts[sort] || sorts.recent);
    const popular = [...all].sort(sorts.popular).slice(0, 2);
    return `${pageHead("Albümler", "Uzunçalarlar", "Parça parça tam albümler. Her albüm şarkılarına ve onların etrafındaki sohbetlere açılır.", `<div class="mono muted">${all.length} albüm</div>`)}
      <div class="wrap">
        <div class="kicker" style="margin-bottom:14px">En çok okunan albümler</div>
        <div class="album-feature">${popular.map((a) => `<a href="#/album/${a.id}">${artImg(a, "cover")}<div><div class="kicker red">${fmtYear(a.releaseDate)}</div><b>${esc(a.title)}</b><div class="meta">${esc(DB.artist(a.artistId).name)} · ${DB.tracksOf(a).length} parça</div><p class="meta" style="margin:10px 0 0;color:var(--ink-2)">${esc((a.description || "").slice(0, 130))}…</p></div></a>`).join("")}</div>
        <div class="filters-inline" style="grid-template-columns:2fr repeat(3,minmax(0,1fr));margin-top:var(--s6)">
          <div class="searchbox" style="width:100%">${icon("search")}<input class="inp" id="albQ" value="${esc(r.query.q || "")}" placeholder="Albüm ara" aria-label="Albüm ara"></div>
          <select class="inp" id="albY" aria-label="Yayın yılı"><option value="">Tüm yıllar</option>${years.map((y) => `<option ${year === y ? "selected" : ""}>${y}</option>`).join("")}</select>
          <select class="inp" id="albA" aria-label="Sanatçı"><option value="">Tüm sanatçılar</option>${DB.pubArtists().filter((x) => DB.albumsOf(x.id).length).map((x) => `<option value="${x.id}" ${art === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>
          <select class="inp" id="albS" aria-label="Sırala"><option value="recent" ${sort === "recent" ? "selected" : ""}>Yeni eklenenler</option><option value="release" ${sort === "release" ? "selected" : ""}>Yayın tarihi</option><option value="popular" ${sort === "popular" ? "selected" : ""}>En popüler</option><option value="az" ${sort === "az" ? "selected" : ""}>A–Z</option></select>
        </div>
        <div class="count-line"><span>${list.length} / ${all.length} albüm</span>${q || year || art ? `<a class="arrow-link" href="#/albums">Süzgeçleri kaldır ${icon("x", "sm")}</a>` : ""}</div>
        <div style="padding-top:var(--s4)">${list.length ? `<div class="album-grid">${list.map((a) => `<a class="album-card" href="#/album/${a.id}">${artImg(a, "cover")}<b>${hl(a.title, r.query.q)}</b><span><span>${esc(DB.artist(a.artistId).name)}</span><span class="mono">${fmtYear(a.releaseDate)}</span></span></a>`).join("")}</div>` : emptyState("Eşleşen albüm yok", "Başka bir yıl ya da sanatçı dene.")}</div>
      </div>`;
  }
  function mountAlbums() {
    const q = $("#albQ"); if (!q) return;
    q.addEventListener("input", debounce(() => { Router.setQuery({ q: q.value }); const n = $("#albQ"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 220));
    $("#albY").addEventListener("change", (e) => Router.setQuery({ year: e.target.value }));
    $("#albA").addEventListener("change", (e) => Router.setQuery({ artist: e.target.value }));
    $("#albS").addEventListener("change", (e) => Router.setQuery({ sort: e.target.value }));
  }
  function albumPage(r) {
    const al = DB.album(r.path[1]);
    if (!al || al.status !== "published" || !DB.isPubArtist(al.artistId)) return notFound("album");
    DB.pushRecent("album", al.id);
    const tr = DB.tracksOf(al);
    const total = tr.reduce((n, s) => n + durToSec(s.duration), 0);
    const anns = DB.pubAnns().filter((a) => tr.some((s) => s.id === a.songId)).sort((a, b) => DB.annScore(b) - DB.annScore(a));
    const pop = topSongs(tr).slice(0, 3);
    return `<div class="wrap">
      <section class="album-head">${artImg(al, "cover")}
        <div style="min-width:0;display:flex;flex-direction:column;justify-content:flex-end">
          <div class="crumbs"><a href="#/albums">Albümler</a>/<a href="#/artist/${al.artistId}">${esc(DB.artist(al.artistId).name)}</a>/<span>${esc(al.title)}</span></div>
          <div class="kicker red">Albüm · ${esc((al.genreIds || []).map(DB.genreName).join(", "))}</div>
          <h1 class="ttl">${esc(al.title)}</h1>
          <div style="font-size:18px">${aLink(al.artistId)}</div>
          <p class="lede" style="max-width:560px">${esc(al.description || "")}</p>
          <div class="stat-row"><div><b>${fmtYear(al.releaseDate)}</b><span>Yayın: ${fmtDate(al.releaseDate)}</span></div><div><b>${tr.length}</b><span>Parça</span></div><div><b>${Math.floor(total / 60)}:${pad2(total % 60)}</b><span>Toplam süre</span></div><div><b>${anns.length}</b><span>Anlam</span></div></div>
        </div></section>
      <div class="two-col" style="padding-top:var(--s7)">
        <div>${secHead("", "Parça listesi")}${trackTable(tr, { album: false })}</div>
        <aside>${secHead("", "Çok okunanlar")}${pop.map((s, i) => `<a class="recent-row" href="#/song/${s.id}" style="grid-template-columns:28px minmax(0,1fr) auto"><span class="serif" style="font-size:24px;color:var(--ink-3)">${i + 1}</span><span style="min-width:0"><b>${esc(s.title)}</b><span>${fmtNum(s.views)} okunma</span></span><span class="ann-pill"><i></i>${DB.annCount(s.id)}</span></a>`).join("") || emptyState("Parça yok", "Bu albümde henüz yayımlanmış parça yok.")}</aside>
      </div>
      <section style="padding-top:var(--s8)">${secHead("", "Bu albümden yorumlar")}${anns.length ? anns.slice(0, 6).map((a) => annEntry(a)).join("") : emptyState("Henüz anlam yok", "Bir parça aç ve söz seçerek başla.")}</section>
    </div>`;
  }

  /* =========================================================
     SONGS DIRECTORY
     ========================================================= */
  function songsPage(r) {
    const q = (r.query.q || "").toLowerCase(), art = r.query.artist || "", alb = r.query.album || "", g = r.query.genre || "";
    const sort = r.query.sort || DB.s.settings.songSort || "popular", page = +r.query.page || 1, per = 10;
    let list = DB.pubSongs().filter((s) => (!q || (s.title + " " + DB.artist(s.artistId).name).toLowerCase().includes(q)) && (!art || s.artistId === art) && (!alb || s.albumId === alb) && (!g || s.genreId === g));
    const sorts = { popular: (a, b) => DB.songScore(b) - DB.songScore(a), recent: (a, b) => b.createdAt.localeCompare(a.createdAt), annotated: (a, b) => DB.annCount(b.id) - DB.annCount(a.id), az: (a, b) => a.title.localeCompare(b.title), release: (a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || "") };
    list.sort(sorts[sort] || sorts.popular);
    const pages = Math.max(1, Math.ceil(list.length / per)), pg = clamp(page, 1, pages);
    const all = DB.pubSongs();
    const most = [...all].sort(sorts.annotated).slice(0, 5), recent = [...all].sort(sorts.recent).slice(0, 5);
    const albumsOpt = DB.pubAlbums().filter((a) => !art || a.artistId === art);
    return `${pageHead("Şarkılar", "Her şarkı,<br>dize dize.", "", `<div class="mono muted">${all.length} şarkı arşivde</div>`)}
      <div class="wrap">
        <div class="filters-inline">
          <div class="searchbox" style="width:100%">${icon("search")}<input class="inp" id="sQ" value="${esc(r.query.q || "")}" placeholder="Şarkı ya da sanatçı ara" aria-label="Şarkı ara"></div>
          <select class="inp" id="sA" aria-label="Sanatçı"><option value="">Tüm sanatçılar</option>${DB.pubArtists().map((x) => `<option value="${x.id}" ${art === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>
          <select class="inp" id="sAl" aria-label="Albüm"><option value="">Tüm albümler</option>${albumsOpt.map((x) => `<option value="${x.id}" ${alb === x.id ? "selected" : ""}>${esc(x.title)}</option>`).join("")}</select>
          <select class="inp" id="sG" aria-label="Tür"><option value="">Tüm türler</option>${DB.s.genres.map((x) => `<option value="${x.id}" ${g === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>
          <select class="inp" id="sS" aria-label="Sırala"><option value="popular" ${sort === "popular" ? "selected" : ""}>Popüler</option><option value="recent" ${sort === "recent" ? "selected" : ""}>Yeni eklenenler</option><option value="annotated" ${sort === "annotated" ? "selected" : ""}>En çok yorumlanan</option><option value="release" ${sort === "release" ? "selected" : ""}>Yayın tarihi</option><option value="az" ${sort === "az" ? "selected" : ""}>A–Z</option></select>
        </div>
        <div class="songs-layout">
          <div><div class="count-line"><span>${list.length} şarkıdan ${list.length ? (pg - 1) * per + 1 : 0}–${Math.min(pg * per, list.length)} arası</span>${q || art || alb || g ? `<a class="arrow-link" href="#/songs">Süzgeçleri kaldır ${icon("x", "sm")}</a>` : ""}</div>
            ${trackTable(list.slice((pg - 1) * per, pg * per), { album: true }).replace(/<td class="no">(\d+)<\/td>/g, (m, n) => `<td class="no">${pad2(+n + (pg - 1) * per)}</td>`)}
            ${pager(list.length, pg, per, "songsPage")}</div>
          <aside>
            <div class="aside-block">${secHead("", "En çok yorumlanan")}${most.map((s, i) => `<a class="recent-row" href="#/song/${s.id}" style="grid-template-columns:28px minmax(0,1fr) auto"><span class="serif" style="font-size:22px;color:var(--ink-3)">${i + 1}</span><span style="min-width:0"><b>${esc(s.title)}</b><span>${esc(DB.artist(s.artistId).name)}</span></span><span class="ann-pill"><i></i>${DB.annCount(s.id)}</span></a>`).join("")}</div>
            <div class="aside-block">${secHead("", "Yeni eklenenler")}${recent.map((s) => `<a class="recent-row" href="#/song/${s.id}">${songArt(s)}<span style="min-width:0"><b>${esc(s.title)}</b><span>${esc(DB.artist(s.artistId).name)}</span></span><span class="mono muted">${relTime(s.createdAt)}</span></a>`).join("")}</div>
          </aside>
        </div>
      </div>`;
  }
  Actions.songsPage = (el) => { Router.setQuery({ page: el.dataset.p }); window.scrollTo({ top: 0 }); };
  function mountSongs() {
    const q = $("#sQ"); if (!q) return;
    q.addEventListener("input", debounce(() => { Router.setQuery({ q: q.value, page: "" }); const n = $("#sQ"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 220));
    $("#sA").addEventListener("change", (e) => Router.setQuery({ artist: e.target.value, album: "", page: "" }));
    $("#sAl").addEventListener("change", (e) => Router.setQuery({ album: e.target.value, page: "" }));
    $("#sG").addEventListener("change", (e) => Router.setQuery({ genre: e.target.value, page: "" }));
    $("#sS").addEventListener("change", (e) => Router.setQuery({ sort: e.target.value, page: "" }));
  }

  /* =========================================================
     LYRICS & MEANINGS ARCHIVE
     ========================================================= */
  const MVIEWS = [["trending", "Yükselen anlamlar"], ["recent", "Yeni eklenenler"], ["appreciated", "En beğenilen"], ["discussed", "En çok tartışılan"], ["featured", "Öne çıkan yorumlar"]];
  function meanings(r) {
    const view = r.query.view || DB.s.settings.meaningSort || "trending";
    const art = r.query.artist || "", song = r.query.song || "", g = r.query.genre || "", date = r.query.date || "", contrib = r.query.contributor || "";
    const sort = r.query.sort || "";
    const base = DB.pubAnns();
    const repN = (a) => DB.repliesOf(a.id).length;
    const viewFilter = { featured: (a) => a.featured };
    let list = base.filter((a) => {
      const s = DB.song(a.songId);
      if (art && s.artistId !== art) return false;
      if (song && s.id !== song) return false;
      if (g && s.genreId !== g) return false;
      if (contrib && a.contributorId !== contrib) return false;
      if (date && daysSince(a.createdAt) > +date) return false;
      if (viewFilter[view] && !viewFilter[view](a)) return false;
      return true;
    });
    const sorters = { trending: (a, b) => DB.annScore(b) - DB.annScore(a), recent: (a, b) => b.createdAt.localeCompare(a.createdAt), appreciated: (a, b) => b.votes - a.votes, discussed: (a, b) => repN(b) - repN(a) || b.votes - a.votes, featured: (a, b) => b.votes - a.votes, popularity: (a, b) => b.votes - a.votes, date: (a, b) => b.createdAt.localeCompare(a.createdAt), oldest: (a, b) => a.createdAt.localeCompare(b.createdAt) };
    list.sort(sorters[sort] || sorters[view] || sorters.trending);
    const page = +r.query.page || 1, per = 8, pages = Math.max(1, Math.ceil(list.length / per)), pg = clamp(page, 1, pages);
    const counts = { trending: base.length, recent: base.filter((a) => daysSince(a.createdAt) < 30).length, appreciated: base.length, discussed: base.filter((a) => repN(a) > 0).length, featured: base.filter((a) => a.featured).length };
    const songsWith = DB.pubSongs().filter((s) => DB.annCount(s.id) && (!art || s.artistId === art));
    const cName = contrib && DB.contributor(contrib)?.name;
    return `${pageHead("Sözler ve Anlamlar", "Yakın okuma<br>arşivi.", "Burada yayımlanan bütün yorumlar; sanatçı, şarkı, tür ve tarihe göre aranabilir. Tek bir doğru okuma yok: bir bölüm çoğu zaman birkaç anlam taşır.", `<div class="mono muted">${base.length} anlam</div>`)}
      <div class="wrap archive">
        <aside>
          <div class="seg-list" role="tablist">${MVIEWS.map(([k, l]) => `<button role="tab" aria-selected="${view === k}" class="${view === k ? "on" : ""}" data-act="mView" data-v="${k}"><span>${l}</span><span class="c">${counts[k]}</span></button>`).join("")}</div>
          <div class="field"><label for="mA">Sanatçı</label><select class="inp sm" id="mA"><option value="">Tüm sanatçılar</option>${DB.pubArtists().map((x) => `<option value="${x.id}" ${art === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></div>
          <div class="field"><label for="mS">Şarkı</label><select class="inp sm" id="mS"><option value="">Tüm şarkılar</option>${songsWith.map((x) => `<option value="${x.id}" ${song === x.id ? "selected" : ""}>${esc(x.title)}</option>`).join("")}</select></div>
          <div class="field"><label for="mG">Tür</label><select class="inp sm" id="mG"><option value="">Tüm türler</option>${DB.s.genres.map((x) => `<option value="${x.id}" ${g === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></div>
          <div class="field"><label for="mD">Yayın zamanı</label><select class="inp sm" id="mD"><option value="">Her zaman</option><option value="7" ${date === "7" ? "selected" : ""}>Son hafta</option><option value="30" ${date === "30" ? "selected" : ""}>Son ay</option><option value="365" ${date === "365" ? "selected" : ""}>Son yıl</option></select></div>
          ${art || song || g || date || contrib ? `<a class="btn quiet sm" href="#/meanings?view=${view}">${icon("x", "sm")} Süzgeçleri kaldır</a>` : ""}
        </aside>
        <div>
          <div class="archive-head"><div><div class="kicker red">${esc(MVIEWS.find((x) => x[0] === view)?.[1] || "")}</div><div class="h3" style="margin-top:6px">${list.length} yorum${cName ? ` · ${esc(cName)}` : ""}</div></div>
            <div style="display:flex;gap:8px;align-items:center"><label class="lbl" for="mSort">Sırala</label><select class="inp sm" id="mSort" style="width:auto"><option value="">Görünüme göre</option><option value="popularity" ${sort === "popularity" ? "selected" : ""}>En çok oy</option><option value="date" ${sort === "date" ? "selected" : ""}>En yeni</option><option value="oldest" ${sort === "oldest" ? "selected" : ""}>En eski</option><option value="discussed" ${sort === "discussed" ? "selected" : ""}>En çok yanıt</option></select></div></div>
          ${list.length ? list.slice((pg - 1) * per, pg * per).map((a) => annEntry(a)).join("") + pager(list.length, pg, per, "mPage") : emptyState("Eşleşen yorum yok", "Bir süzgeci kaldır ya da ilkini sen yaz.")}
        </div>
      </div>`;
  }
  Actions.mView = (el) => Router.setQuery({ view: el.dataset.v, sort: "", page: "" });
  Actions.mPage = (el) => { Router.setQuery({ page: el.dataset.p }); window.scrollTo({ top: 0 }); };
  function mountMeanings() {
    const on = (id, k) => $(id)?.addEventListener("change", (e) => Router.setQuery({ [k]: e.target.value, page: "", ...(k === "artist" ? { song: "" } : {}) }));
    on("#mA", "artist"); on("#mS", "song"); on("#mG", "genre"); on("#mD", "date"); on("#mSort", "sort");
  }

  /* =========================================================
     COMMUNITY
     ========================================================= */
  function community() {
    const anns = DB.pubAnns();
    const events = [
      ...anns.map((a) => ({ at: a.createdAt, kind: "ann", a })),
      ...DB.s.replies.filter((r) => r.status === "visible" && DB.isPubSong(r.songId)).map((r) => ({ at: r.createdAt, kind: "rep", r }))
    ].sort((x, y) => y.at.localeCompare(x.at)).slice(0, 10);
    const leaders = DB.contributorStats().slice(0, 7);
    const popular = [...anns].sort((a, b) => b.votes - a.votes).slice(0, 4);
    const songAct = new Map();
    DB.s.replies.filter((r) => r.status === "visible" && DB.isPubSong(r.songId)).forEach((r) => { const o = songAct.get(r.songId) || { n: 0, last: r.createdAt }; o.n++; if (r.createdAt > o.last) o.last = r.createdAt; songAct.set(r.songId, o); });
    const discussed = [...songAct.entries()].sort((a, b) => b[1].last.localeCompare(a[1].last)).slice(0, 5);
    const feat = [...anns].filter((a) => DB.repliesOf(a.id).length).sort((a, b) => DB.repliesOf(b.id).length - DB.repliesOf(a.id).length)[0];
    return `${pageHead("Topluluk", "Dinleyiciler<br>konuşuyor.", "Yorumlar, yanıtlar ve onları yazanlar. Burada her şey müzikle ilgili.")}
      <div class="wrap">
        ${feat ? (() => { const s = DB.song(feat.songId), reps = DB.repliesOf(feat.id); return `<section class="feature-disc"><div><div class="kicker red">Öne çıkan tartışma</div><a class="q" href="#/song/${s.id}?a=${feat.id}" style="display:block;margin:14px 0">${esc(feat.selectedLyric)}</a><div class="meta">${esc(s.title)} · ${esc(DB.artist(s.artistId).name)}</div><div style="margin-top:14px;font-size:15px;color:var(--ink-2)">${esc(stripHtml(feat.content).slice(0, 240))}…</div><div class="meta" style="margin-top:10px;display:flex;gap:8px;align-items:center">${avatar(contribName(feat), contribColor(feat))}${esc(contribName(feat))}</div></div>
          <div>${reps.slice(0, 3).map((r) => `<div class="thread">${avatar(r.author)}<div><b style="font-size:14px">${esc(r.author)}</b> <span class="meta">· ${relTime(r.createdAt)}</span><p>${esc(r.body)}</p></div></div>`).join("")}<a class="btn ghost sm" style="margin-top:16px" href="#/song/${s.id}?a=${feat.id}">Sohbete katıl ${icon("arrow", "sm")}</a></div></section>`; })() : ""}
        <div class="comm-grid">
          <div>
            ${secHead("01", "Son katkılar")}
            <div class="timeline">${events.map((ev) => { if (ev.kind === "ann") { const a = ev.a, s = DB.song(a.songId); return `<div class="tl-item"><div class="when">${relTime(a.createdAt)}</div><div class="what"><b>${esc(contribName(a))}</b> bir dizeyi açıkladı: <a href="#/song/${s.id}?a=${a.id}">${esc(s.title)}</a><div class="ex">${esc(a.selectedLyric)}</div></div></div>`; } const r = ev.r, s = DB.song(r.songId), an = r.annotationId && DB.ann(r.annotationId); return `<div class="tl-item"><div class="when">${relTime(r.createdAt)}</div><div class="what"><b>${esc(r.author)}</b> ${an ? `bir yoruma yanıt verdi: <a href="#/song/${s.id}?a=${an.id}">${esc(s.title)}</a>` : `tartışmaya yazdı: <a href="#/song/${s.id}/discussions">${esc(s.title)}</a>`}<div style="margin-top:4px;color:var(--ink-2)">${esc(r.body)}</div></div></div>`; }).join("")}</div>
            <div style="margin-top:var(--s7)">${secHead("02", "Popüler yorumlar", `<a class="arrow-link" href="#/meanings?view=appreciated">Daha fazla ${icon("arrow", "sm")}</a>`)}${popular.map((a) => annEntry(a)).join("")}</div>
          </div>
          <aside>
            ${secHead("03", "En aktifler")}
            <div class="leader">${leaders.map((x, i) => `<a href="#/meanings?contributor=${x.c.id}&view=recent"><span class="rk">${i + 1}</span>${avatar(x.c.name, x.c.color, "lg")}<span style="min-width:0"><b>${esc(x.c.name)}</b><span>${esc(({Editor:"Editör",Contributor:"Katkıcı",Visitor:"Ziyaretçi"})[x.c.role] || x.c.role)} ·${x.count} anlam · ${x.replies} yanıt</span></span><span class="sc"><b>${fmtNum(x.votes)}</b><br>oy</span></a>`).join("")}</div>
            <div style="margin-top:var(--s7)">${secHead("04", "Son konuşulanlar")}${discussed.map(([sid, o]) => { const s = DB.song(sid); return `<a class="recent-row" href="#/song/${s.id}/discussions">${songArt(s)}<span style="min-width:0"><b>${esc(s.title)}</b><span>${esc(DB.artist(s.artistId).name)} · ${o.n} yanıt</span></span><span class="mono muted">${relTime(o.last)}</span></a>`; }).join("")}</div>
            <div style="margin-top:var(--s7);padding:var(--s5);background:var(--paper-2)"><div class="h3">Nasıl katkı yapılır?</div><p style="font-size:14px;color:var(--ink-2)">Bir şarkı seç, açıklamak istediğin kelimeleri işaretle ve yaz. ${REMOTE ? "Yazmak GTA World girişiyle açılacak; oy vermek için hesap gerekmez." : "Kayıt yok. İstersen görünen ad ekle."}${DB.s.settings.requireApproval ? " Yeni yorumlar herkese görünmeden önce editör onayından geçer." : ""}</p><button class="btn sm" data-act="contribute">${icon("plus", "sm")} Anlam ekle</button></div>
          </aside>
        </div>
      </div>`;
  }

  /* =========================================================
     SEARCH RESULTS, SAVED, 404
     ========================================================= */
  function searchPage(r) {
    const q = r.query.q || "", type = r.query.type || "all";
    const res = searchAll(q);
    const total = res.songs.length + res.artists.length + res.albums.length + res.lyrics.length + res.annotations.length;
    const tabs = [["all", "Tümü", total], ["songs", "Şarkılar", res.songs.length], ["artists", "Sanatçılar", res.artists.length], ["albums", "Albümler", res.albums.length], ["lyrics", "Sözler", res.lyrics.length], ["annotations", "Anlamlar", res.annotations.length]];
    const show = (k) => type === "all" || type === k;
    const cap = (arr) => type === "all" ? arr.slice(0, 5) : arr;
    return `<section class="wrap page-head"><div class="kicker red">Arama</div>
        <form id="sForm" style="display:flex;gap:10px;margin-top:12px;max-width:760px"><div class="searchbox" style="width:100%;flex:1">${icon("search")}<input class="inp" id="sPageQ" value="${esc(q)}" placeholder="Sanatçı, şarkı, söz ve anlam ara" style="height:48px;font-size:17px"></div><button class="btn" style="height:48px">Ara</button></form>
        ${q ? `<p class="lede">“${esc(q)}” için ${total} sonuç</p>` : ""}</section>
      <div class="wrap results">
        ${q ? `<nav class="tabs">${tabs.map(([k, l, c]) => `<a href="#/search?q=${encodeURIComponent(q)}&type=${k}" class="${type === k ? "on" : ""}">${l}<span class="c">${c}</span></a>`).join("")}</nav>
        <div class="tab-body">
          ${!total ? emptyState("Sonuç yok", "Yazımı kontrol et ya da sözlerden ayırt edici tek bir kelime dene.") : ""}
          ${show("songs") && res.songs.length ? `<div class="res-sec">${type === "all" ? secHead("", "Şarkılar") : ""}${trackTable(cap(res.songs), { num: false })}</div>` : ""}
          ${show("artists") && res.artists.length ? `<div class="res-sec">${type === "all" ? secHead("", "Sanatçılar") : ""}<div class="artist-tiles">${cap(res.artists).map((a) => `<a class="artist-tile" href="#/artist/${a.id}">${artImg(a, "portrait")}<span><b>${hl(a.name, q)}</b><span>${esc(a.location || "")}</span></span></a>`).join("")}</div></div>` : ""}
          ${show("albums") && res.albums.length ? `<div class="res-sec">${type === "all" ? secHead("", "Albümler") : ""}<div class="album-grid">${cap(res.albums).map((a) => `<a class="album-card" href="#/album/${a.id}">${artImg(a, "cover")}<b>${hl(a.title, q)}</b><span><span>${esc(DB.artist(a.artistId).name)}</span><span class="mono">${fmtYear(a.releaseDate)}</span></span></a>`).join("")}</div></div>` : ""}
          ${show("lyrics") && res.lyrics.length ? `<div class="res-sec">${type === "all" ? secHead("", "Sözler") : ""}${cap(res.lyrics).map((l) => `<a class="recent-row" href="#/song/${l.song.id}?line=${l.idx}" style="grid-template-columns:44px minmax(0,1fr) auto">${songArt(l.song)}<span style="min-width:0"><b class="serif" style="font-size:18px;font-style:italic;font-weight:400;white-space:normal">${hl(l.line, q)}</b><span>${esc(Lyr.label(l.label))} · ${esc(l.song.title)} · ${esc(DB.artist(l.song.artistId).name)}</span></span><span>${icon("arrow", "sm")}</span></a>`).join("")}</div>` : ""}
          ${show("annotations") && res.annotations.length ? `<div class="res-sec">${type === "all" ? secHead("", "Anlamlar") : ""}${cap(res.annotations).map((a) => annEntry(a)).join("")}</div>` : ""}
        </div>` : emptyState("Arşivde ara", "Bir şarkı adı, sanatçı, şehir ya da yarım hatırladığın bir dize yaz.")}
      </div>`;
  }
  function mountSearchPage() { $("#sForm")?.addEventListener("submit", (e) => { e.preventDefault(); Router.go("#/search?q=" + encodeURIComponent($("#sPageQ").value.trim())); }); }
  function savedPage() {
    const list = DB.s.local.saved.filter(DB.isPubSong).map(DB.song);
    return `${pageHead("Kaydedilenler", "Rafın", "Bu tarayıcıda kaydettiğin şarkılar. Cihazından dışarı çıkmaz.", "")}
      <div class="wrap">${list.length ? trackTable(list) + `<div style="margin-top:16px"><button class="btn quiet sm" data-act="clearSaved">${icon("trash", "sm")} Listeyi temizle</button></div>` : emptyState("Henüz bir şey yok", "Şarkı sayfasındaki kaydet düğmesiyle buraya ekleyebilirsin.", `<a class="btn sm" href="#/songs">Şarkılara göz at</a>`)}</div>`;
  }
  Actions.clearSaved = async () => { if (await confirmDialog({ title: "Kayıtlar silinsin mi?", text: "Bu tarayıcıdaki kayıtlı şarkı listesinin tamamı silinir.", confirm: "Temizle", danger: true })) { commit((s) => (s.local.saved = [])); toast("Liste temizlendi"); } };
  function profilePage() {
    const me = REMOTE && REMOTE.member();
    if (!me) return `<div class="wrap">${emptyState("Giriş yapmadın", "Profilini görmek için giriş yap.", REMOTE ? `<button class="btn sm" data-act="signIn">Giriş Yap</button>` : "")}</div>`;
    const list = DB.pubAnns().filter((a) => contribName(a) === me.name).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return `<div class="wrap profile-page">
      <div class="profile-me">${avatar(me.name, "", "lg")}<div><h1 class="h3">${esc(me.name)}</h1><div class="meta">Giriş yapan: ${esc(me.email.split("@")[0])}</div></div><button class="btn quiet sm" data-act="signOut">Çıkış yap</button></div>
      <h2 class="h3" lang="tr">Yorumların</h2>${list.length ? list.map((a) => annEntry(a)).join("") : emptyState("Henüz boş", "Yazdığın anlamlar burada görünecek.")}</div>`;
  }
  function notFound(what = "page") {
    return `<section class="wrap" style="padding:var(--s9) 0"><div class="kicker red">404</div><h1 class="h1" style="margin:12px 0 20px">${({artist:"Bu sanatçı",album:"Bu albüm",song:"Bu şarkı",page:"Bu sayfa"})[what] || "Bu sayfa"} arşivde yok.</h1><p class="lede">Yayından kaldırılmış, adı değişmiş ya da silinmiş olabilir.</p><div style="display:flex;gap:10px;margin-top:24px"><a class="btn" href="#/home">Ana sayfaya dön</a><a class="btn ghost" href="#/search?q=">Bunun yerine ara</a></div></section>`;
  }

  /* =========================================================
     Render entry
     ========================================================= */
  function render(r, keepScroll) {
    document.body.classList.remove("is-admin");
    if (!$("#pub")) { $("#root").innerHTML = shell(); mountSearch(); }
    const p0 = r.path[0] || "home";
    paintNav(routeKeyFor(p0));
    /* giriş yoksa "Sign In"; girişte "Contribute" + profil (veritabanı yoksa giriş de yok) */
    const me = REMOTE && REMOTE.member(), signedOut = !!REMOTE && !me;
    const mainBtn = $("#mainBtn");
    mainBtn.dataset.act = signedOut ? "signIn" : "contribute";
    mainBtn.textContent = signedOut ? "Giriş Yap" : "Katkıda Bulun";
    $("#profileBtn").style.display = me ? "" : "none";
    const st = DB.s.settings;
    const pages = {
      home: [home, null, "Ana sayfa"], discover: [discover, mountDiscover, "Keşfet"], artists: [artists, mountArtists, "Sanatçılar"], artist: [artistPage, null, "Sanatçı"],
      albums: [albums, mountAlbums, "Albümler"], album: [albumPage, null, "Albüm"], songs: [songsPage, mountSongs, "Şarkılar"], song: [SongPage.render, SongPage.mount, "Şarkı"],
      meanings: [meanings, mountMeanings, "Sözler ve Anlamlar"], community: [community, null, "Topluluk"], search: [searchPage, mountSearchPage, "Arama"], saved: [savedPage, null, "Kaydedilenler"], profile: [profilePage, null, "Profil"], admin: [home, () => Account.adminEntry(), "Ana sayfa"]
    };
    const [fn, mount, title] = pages[p0] || [() => notFound(), null, "Bulunamadı"];
    const main = $("#main");
    main.innerHTML = `<div class="${keepScroll ? "" : "page-enter"}">${fn(r)}</div>`;
    mount && mount(r);
    let t = title;
    if (p0 === "song" && DB.song(r.path[1])) t = DB.song(r.path[1]).title + " — " + DB.artist(DB.song(r.path[1]).artistId)?.name;
    if (p0 === "artist" && DB.artist(r.path[1])) t = DB.artist(r.path[1]).name;
    if (p0 === "album" && DB.album(r.path[1])) t = DB.album(r.path[1]).title;
    document.title = `${t} · ${st.title}`;
  }
  return { render, trackTable, annEntry, secHead, notFound };
})();
