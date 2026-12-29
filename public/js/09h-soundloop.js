"use strict";
/* SOUNDLOOP · #/admin/soundloop: linkten veri çek, önizle, siteye ekle */
const Soundloop = (() => {
  const MODES = [["profile", "Sanatçı profili", "artist"], ["album", "Albüm", "album"], ["song", "Şarkı", "song"], ["all", "Tüm diskografi", "artist"]];
  let mode = "profile", url = "", data = null, busy = false, error = "", status = "draft";
  const key = (s) => String(s).toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "");
  const slugOf = (s) => String(s).toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

  function preview() {
    const a = data.artist;
    return `<div class="sl-card">${a.photo ? `<img class="sl-pp" src="${esc(a.photo)}" alt="">` : ""}<div><b>${esc(a.name)}</b><span class="meta">Sanatçı</span></div></div>
      ${data.albums.map((al, i) => `<div class="sl-card sl-album">${al.cover ? `<img src="${esc(al.cover)}" alt="">` : ""}<div><b>${esc(al.title)}</b><span class="meta">${al.single ? "Tekli" : "Albüm / EP"}</span>
        ${al.tracks.map((t, j) => `<label class="check"><input type="checkbox" data-track="${i}.${j}" checked${mode === "song" ? "" : " disabled"}> ${esc(t.title)} <span class="meta">${t.lyrics ? "sözlü" : "söz henüz eklenmedi"}</span></label>`).join("")}</div></div>`).join("")}
      ${data.missed ? `<p class="adm-err">${data.missed} yayın okunamadı, sonra tekrar çekebilirsin.</p>` : ""}
      <div class="adm-bar"><select class="inp" id="slStatus" aria-label="Durum"><option value="draft">Taslak olarak ekle</option><option value="published"${status === "published" ? " selected" : ""}>Yayında olarak ekle</option></select><button class="btn" data-act="slSave"${busy ? " disabled" : ""}>Siteye ekle</button></div>`;
  }

  const render = () => `<div class="sl">
    <div class="adm-actions sl-modes">${MODES.map(([k, l]) => `<button class="chip${k === mode ? " on" : ""}" data-act="slMode" data-k="${k}">${l}</button>`).join("")}</div>
    <form id="slForm" class="adm-bar"><input class="inp" id="slUrl" type="url" value="${esc(url)}" aria-label="SoundLoop linki" placeholder="https://soundloop.app/${MODES.find((m) => m[0] === mode)[2]}/…"><button class="btn" type="submit"${busy ? " disabled" : ""}>${busy ? "Bekle…" : "Çek"}</button></form>
    ${mode === "song" ? `<p class="meta">Şarkı linkini yapıştır. Albüm linki de olur, o zaman istediğin şarkıları seçersin.</p>` : ""}
    ${error ? `<p class="adm-err">${esc(error)}</p>` : ""}${data ? preview() : ""}</div>`;

  async function pull() {
    busy = true; error = ""; data = null; Router.refresh();
    try {
      const res = await fetch(`/api/soundloop?mode=${mode}&url=${encodeURIComponent(url)}`, { headers: { Authorization: "Bearer " + (await REMOTE.token()) } });
      const json = await res.json();
      if (res.ok) data = json; else error = json.error;
    } catch (e) { console.error(e); error = "Veri çekilemedi. Tekrar dene."; }
    busy = false; Router.refresh();
  }

  /* aynı isimli kayıt varsa tekrar oluşturmaz, yalnızca boş alanlarını doldurur */
  async function ensure(table, old, fresh, fill) {
    if (!old) { await REMOTE.upsert(table, fresh); DB.s[table].push(fresh); return { rec: fresh, added: 1 }; }
    const patch = Object.fromEntries(Object.entries(fill).filter(([k, v]) => v && !old[k === "lyricsText" ? "lyrics" : k]?.length));
    if (Object.keys(patch).length) await REMOTE.patch(table, old.id, patch);
    return { rec: old, added: 0 };
  }

  async function save() {
    const picked = new Set($$("[data-track]:checked").map((i) => i.dataset.track));
    if (mode === "song" && !picked.size) return toast("En az bir şarkı seç.", "err");
    const info = data.artist;
    if (!info.name) return toast("Sanatçı adı bulunamadı.", "err");
    busy = true; Router.refresh();
    let added = 0;
    try {
      const who = await ensure("artists", DB.s.artists.find((a) => key(a.name) === key(info.name)),
        { id: uid("ar"), name: info.name, slug: slugOf(info.name), image: info.photo, bio: info.bio, about: "", location: "", genreIds: [], featured: false, status },
        { image: info.photo, bio: info.bio });
      added += who.added;
      const artistId = who.rec.id;
      for (const [i, al] of data.albums.entries()) {
        let album = DB.s.albums.find((a) => a.artistId === artistId && key(a.title) === key(al.title));
        if (!al.single && mode !== "song") {
          const r = await ensure("albums", album, { id: uid("al"), artistId, title: al.title, artwork: al.cover, releaseDate: al.date, genreIds: [], songIds: [], description: "", status }, { artwork: al.cover });
          album = r.rec; added += r.added;
        }
        const ids = [];
        for (const [j, t] of al.tracks.entries()) {
          if (mode === "song" && !picked.has(`${i}.${j}`)) continue;
          const albumId = album ? album.id : null;
          const old = DB.s.songs.find((s) => s.artistId === artistId && key(s.title) === key(t.title) && (s.albumId || null) === albumId);
          const r = await ensure("songs", old, { id: uid("s"), artistId, albumId, title: t.title, duration: t.length, releaseDate: al.date, artwork: al.cover, genreId: "", description: "", credits: t.guests.map((name) => ({ role: "Konuk", name })), lyricsText: t.lyrics, status }, { artwork: al.cover, duration: t.length, lyricsText: t.lyrics });
          added += r.added; ids.push(r.rec.id);
        }
        if (album) {
          const songIds = [...new Set([...album.songIds, ...ids])];
          if (songIds.length !== album.songIds.length) { await REMOTE.patch("albums", album.id, { songIds }); album.songIds = songIds; }
        }
      }
      data = null; url = "";
      toast(added ? `${added} yeni kayıt eklendi` : "Hepsi zaten sitede vardı");
    } catch (e) { console.error(e); toast("Yarıda kaldı. Tekrar “Siteye ekle” de, eklenenler çoğalmaz.", "err"); }
    try { await DB.init(); } catch (e) { console.error(e); }
    busy = false; Router.refresh();
  }

  document.addEventListener("submit", (e) => {
    if (e.target.id !== "slForm") return;
    e.preventDefault();
    url = $("#slUrl").value.trim();
    if (url && !busy) pull();
  });
  document.addEventListener("change", (e) => { if (e.target.id === "slStatus") status = e.target.value; });
  Actions.slMode = (b) => { if (busy) return; url = $("#slUrl").value; mode = b.dataset.k; data = null; error = ""; Router.refresh(); };
  Actions.slSave = () => { if (!busy) save(); };

  return { render };
})();
