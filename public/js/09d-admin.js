"use strict";
/* =========================================================
   ADMIN · adres: #/admin/<bölüm>  (yalnızca veritabanı bağlıyken)
   Asıl yetki kontrolü veritabanındadır (admin_all kuralları).
   ========================================================= */
const Admin = (() => {
  const STATUS = [["draft", "Taslak"], ["published", "Yayında"]];
  const byName = (list, key = "name") => sortBy(list, (x) => x[key], "asc");
  const opts = (list, key, empty) => [...(empty ? [["", empty]] : []), ...byName(list, key).map((x) => [x.id, x[key]])];
  const artistName = (id) => (DB.artist(id) || {}).name || "Sanatçı yok";
  const imageField = (k, label) => ({ k, label, type: "url", hint: "https:// ile başlayan resim adresi. Boş bırakılırsa otomatik kapak çizilir." });

  /* bölümler: liste satırı ve form alanları */
  const KINDS = {
    artists: {
      label: "Sanatçılar", one: "sanatçı", table: "artists", prefix: "ar", title: (x) => x.name, sub: (x) => x.location,
      fields: () => [{ k: "name", label: "Ad", required: true }, { k: "location", label: "Konum" }, { k: "genreIds", label: "Türler", type: "many", options: opts(DB.s.genres, "name") },
        imageField("image", "Fotoğraf"), { k: "bio", label: "Kısa tanıtım", type: "area" }, { k: "about", label: "Hakkında", type: "area", rows: 6 },
        { k: "featured", label: "Öne çıkan sanatçı", type: "check" }, { k: "status", label: "Durum", type: "select", options: STATUS }]
    },
    albums: {
      label: "Albümler", one: "albüm", table: "albums", prefix: "al", title: (x) => x.title, sub: (x) => artistName(x.artistId),
      fields: () => [{ k: "title", label: "Albüm adı", required: true }, { k: "artistId", label: "Sanatçı", type: "select", options: opts(DB.s.artists, "name", "Seç"), required: true },
        { k: "releaseDate", label: "Çıkış tarihi", type: "date" }, { k: "genreIds", label: "Türler", type: "many", options: opts(DB.s.genres, "name") },
        imageField("artwork", "Kapak"), { k: "description", label: "Açıklama", type: "area" }, { k: "songIds", label: "Şarkı sırası", type: "order" },
        { k: "status", label: "Durum", type: "select", options: STATUS }]
    },
    songs: {
      label: "Şarkılar", one: "şarkı", table: "songs", prefix: "s", title: (x) => x.title, sub: (x) => artistName(x.artistId),
      fields: () => [{ k: "title", label: "Şarkı adı", required: true }, { k: "artistId", label: "Sanatçı", type: "select", options: opts(DB.s.artists, "name", "Seç"), required: true },
        { k: "albumId", label: "Albüm", type: "select", options: [["", "Tekli (albümsüz)"], ...byName(DB.s.albums, "title").map((a) => [a.id, `${a.title} · ${artistName(a.artistId)}`])] },
        { k: "lyricsText", label: "Sözler", type: "area", rows: 14, hint: "Her dize ayrı satıra. Bölüm başlığı için [Verse], [Chorus] gibi yaz." },
        { k: "genreId", label: "Tür", type: "select", options: opts(DB.s.genres, "name", "Seç") }, { k: "duration", label: "Süre", hint: "3:45" }, { k: "releaseDate", label: "Çıkış tarihi", type: "date" },
        imageField("artwork", "Kapak"), { k: "description", label: "Açıklama", type: "area" }, { k: "credits", label: "Künye", type: "area", hint: "Her satıra bir kayıt, Görev: İsim biçiminde." },
        { k: "status", label: "Durum", type: "select", options: STATUS }]
    },
    collections: {
      label: "Koleksiyonlar", one: "koleksiyon", table: "collections", prefix: "col", title: (x) => x.title, sub: (x) => `${x.songIds.length} şarkı`,
      fields: () => [{ k: "title", label: "Başlık", required: true }, { k: "description", label: "Açıklama", type: "area" },
        { k: "songIds", label: "Şarkılar", type: "many", options: byName(DB.s.songs, "title").map((s) => [s.id, `${s.title} · ${artistName(s.artistId)}`]) }]
    },
    genres: { label: "Türler", one: "tür", table: "genres", prefix: "g", title: (x) => x.name, sub: () => "", fields: () => [{ k: "name", label: "Ad", required: true }] }
  };

  /* ---- onay kuyruğu: #/admin/queue/<süzgeç> ---- */
  const FILTERS = { "": ["Bekleyen", ["pending", "flagged"]], live: ["Yayında", ["approved", "visible"]], off: ["Reddedilen ve gizlenen", ["rejected", "hidden"]] };
  const comments = (statuses) => newestFirst([
    ...DB.s.annotations.map((x) => ({ table: "annotations", x })),
    ...DB.s.replies.map((x) => ({ table: "replies", x }))
  ].filter((i) => statuses.includes(i.x.status)));
  /* işaretlenenler en üstte, sonra en yeni */
  const newestFirst = (list) => list.sort((a, b) => (b.x.status === "flagged") - (a.x.status === "flagged") || b.x.createdAt.localeCompare(a.x.createdAt));
  const waiting = () => comments(FILTERS[""][1]).length;

  function comment({ table, x }, filter) {
    const isAnn = table === "annotations", song = DB.song(x.songId);
    const btn = (to, label, cls = "quiet") => `<button class="btn ${cls} sm" data-act="admStatus" data-table="${table}" data-id="${esc(x.id)}" data-to="${to}">${label}</button>`;
    const del = REMOTE.member().role === "admin" ? btn("delete", "Sil") : "";
    const actions = filter === "" ? btn("ok", "Onayla", "") + btn("rejected", "Reddet") : filter === "live" ? btn("hidden", "Gizle") + del : btn("ok", "Yayınla") + del;
    const name = isAnn ? DB.contributorName(x) : x.author;
    return `<li class="qc${x.status === "flagged" ? " flagged" : ""}">
      <header><i class="qc-av" aria-hidden="true">${esc((name || "?").trim().charAt(0))}</i>
        <div class="qc-who"><b>${esc(name)}</b><span>${song ? `<a class="link" href="#/song/${esc(song.id)}">${esc(song.title)}</a> · ` : ""}${relTime(x.createdAt)}</span></div>
        <span class="pill">${isAnn ? "Anlam" : "Yanıt"}</span>${x.status === "flagged" ? `<span class="pill warn">İşaretli</span>` : ""}</header>
      ${isAnn ? `<blockquote>${esc(x.selectedLyric)}</blockquote><div class="qc-body">${sanitize(x.content)}</div>${(x.refs || []).length ? `<div class="qc-refs">${x.refs.map(esc).join("<br>")}</div>` : ""}` : `<p class="qc-body">${esc(x.body)}</p>`}
      <footer>${actions}</footer></li>`;
  }

  function queue(filter) {
    const list = comments(FILTERS[filter][1]), trust = DB.s.settings.trustAfter ?? 5;
    const settings = `<form id="admTrust" class="adm-trust"><label for="admTrustN">Kaç onaylı yorumdan sonra onaysız yayınlansın?</label>
        <input class="inp sm" id="admTrustN" type="number" min="0" max="9999" step="1" value="${esc(trust)}"><button class="btn quiet sm" type="submit">Kaydet</button>
        <span class="meta">0 yazarsan her yorum onayından geçer.</span></form>`;
    return `${REMOTE.member().role === "admin" ? settings : ""}
      <div class="adm-filters">${Object.entries(FILTERS).map(([k, [label, st]]) => `<a class="chip ${k === filter ? "on" : ""}" href="#/admin/queue${k ? "/" + k : ""}">${label}<span class="c">${comments(st).length}</span></a>`).join("")}</div>
      ${list.length ? `<ul class="qc-list">${list.map((i) => comment(i, filter)).join("")}</ul>` : emptyState("Burası boş", filter ? "Bu süzgeçte yorum yok." : "Onay bekleyen yorum yok.")}`;
  }

  async function setStatus(b) {
    const { table, id, to } = b.dataset;
    if (to === "delete") {
      const ok = await confirmDialog({ title: "Silinsin mi?", text: "Bu işlem geri alınamaz." + (table === "annotations" ? " Altındaki yanıtlar da silinir." : ""), confirm: "Sil", danger: true });
      if (!ok) return;
    }
    b.disabled = true;
    try {
      if (to === "delete") {
        await REMOTE.remove(table, id);
        if (table === "annotations" && DB.s.homepage.annotationIds.includes(id)) {
          DB.deleteAnnotation(id);
          await REMOTE.upsert("site_content", { key: "homepage", value: DB.s.homepage });
        }
      } else if (REMOTE.member().role === "admin") await REMOTE.patch(table, id, { status: to === "ok" ? (table === "annotations" ? "approved" : "visible") : to });
      else await REMOTE.rpc("set_comment_status", { p_kind: table, p_id: id, p_to: to });
      await reload({ ok: "Yayınlandı", rejected: "Reddedildi", hidden: "Gizlendi", delete: "Silindi" }[to]);
    } catch (ex) {
      console.error(ex);
      toast("İşlem yapılamadı. Tekrar dene.", "err");
      b.disabled = false;
    }
  }

  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "admTrust") return;
    e.preventDefault();
    const n = Number($("#admTrustN").value);
    if (!$("#admTrustN").value || !Number.isInteger(n) || n < 0 || n > 9999) return toast("0 ile 9999 arasında bir sayı yaz.", "err");
    try {
      await REMOTE.upsert("site_content", { key: "settings", value: { ...DB.s.settings, trustAfter: n } });
      await reload("Kaydedildi");
    } catch (ex) { toast("Kaydedilemedi. Tekrar dene.", "err"); }
  });

  /* ---- hesaplar ve karakterler (yalnızca yönetici) ---- */
  const ROLES = [["user", "Üye"], ["moderator", "Moderatör"], ["admin", "Yönetici"]];
  let people = null, loading = false; /* { accounts, characters, access } */

  async function loadPeople() {
    loading = true;
    try {
      const [accounts, characters, access] = await Promise.all([
        REMOTE.rpc("list_accounts"), REMOTE.list("characters?select=*&order=name"), REMOTE.list("character_access?select=*")
      ]);
      people = { accounts: accounts.map((a) => ({ id: a.user_id, username: a.username, name: a.display_name, role: a.role })), characters, access };
    } catch (e) {
      console.error(e);
      people = { error: true };
    }
    loading = false;
    Router.refresh();
  }

  const accountText = (a) => `<div><b>${esc(a.username)}</b>${a.name ? `<span class="meta">${esc(a.name)}</span>` : ""}</div>`;
  const searchable = (a) => esc((a.username + " " + a.name).toLocaleLowerCase("tr"));
  const search = (label) => `<input class="inp" id="admSearch" type="search" aria-label="${label}" placeholder="Search">`;

  function accounts() {
    const me = REMOTE.member().email.split("@")[0];
    return `<p class="meta adm-note">Yeni hesap: Supabase &gt; Authentication &gt; Add user, e-posta olarak <span lang="en">username@stamped.local</span>. Sonra buradan yetki ver.</p>
      <div class="adm-bar">${search("Hesap ara")}</div>
      <ul class="adm-list">${people.accounts.map((a) => `<li class="adm-row" data-q="${searchable(a)}">${accountText(a)}
        ${a.username === me ? `<span class="tag">Sen</span>` : `<select class="inp sm adm-role" data-user="${esc(a.id)}" aria-label="${esc(a.username)} yetkisi">${ROLES.map(([k, l]) => `<option value="${k}"${a.role === k ? " selected" : ""}>${l}</option>`).join("")}</select>`}</li>`).join("")}</ul>`;
  }

  function characters() {
    return `<form id="admNewChar" class="adm-bar"><input class="inp" id="admCharName" maxlength="60" aria-label="Karakter adı"><button class="btn" type="submit">Karakter ekle</button></form>
      ${people.characters.length ? `<ul class="adm-list">${people.characters.map((c) => `<li class="adm-row"><div><b>${esc(c.name)}</b><span class="meta">${people.access.filter((x) => x.characterId === c.id).length} hesap yetkili</span></div>
        <a class="btn quiet sm" href="#/admin/characters/${esc(c.id)}">Aç</a></li>`).join("")}</ul>` : emptyState("Henüz karakter yok", "Adını yazıp ekle.")}`;
  }

  function character(c) {
    const grant = (a) => people.access.find((x) => x.characterId === c.id && x.userId === a.id);
    const btn = (a, level, label) => `<button class="btn quiet sm" data-act="admAccess" data-char="${esc(c.id)}" data-user="${esc(a.id)}" data-level="${level}">${label}</button>`;
    const has = people.accounts.filter(grant), rest = people.accounts.filter((a) => !grant(a));
    return `<p class="adm-note"><a class="link" href="#/admin/characters">Tüm karakterler</a></p>
      <form id="admChar" class="adm-form" data-id="${esc(c.id)}">
        <div class="field"><label for="admCharEdit">Karakter adı</label><input class="inp" id="admCharEdit" maxlength="60" value="${esc(c.name)}"></div>
        <div class="field"><label for="admCharNote">Not</label><textarea class="inp" id="admCharNote" rows="3" maxlength="1000">${esc(c.note)}</textarea></div>
        <div class="adm-actions"><button class="btn sm" type="submit">Kaydet</button><button class="btn quiet sm" type="button" data-act="admCharDelete" data-id="${esc(c.id)}">Karakteri sil</button></div></form>
      <h2 class="h3 adm-sub">Yetkili hesaplar</h2>
      ${has.length ? `<ul class="adm-list">${has.map((a) => `<li class="adm-row">${accountText(a)}<span class="tag">${grant(a).canEdit ? "Görür ve düzenler" : "Yalnızca görür"}</span>${btn(a, grant(a).canEdit ? "view" : "edit", grant(a).canEdit ? "Düzenlemeyi kapat" : "Düzenlemeye izin ver")}${btn(a, "none", "Kaldır")}</li>`).join("")}</ul>` : `<p class="meta">Henüz kimse yok.</p>`}
      <h2 class="h3 adm-sub">Hesap ekle</h2><div class="adm-bar">${search("Hesap ara")}</div>
      <ul class="adm-list">${rest.map((a) => `<li class="adm-row" data-q="${searchable(a)}">${accountText(a)}${btn(a, "view", "Görme")}${btn(a, "edit", "Görme ve düzenleme")}</li>`).join("")}</ul>`;
  }

  function peopleView(path) {
    if (!people) { if (!loading) loadPeople(); return `<p class="meta adm-note">Yükleniyor…</p>`; }
    if (people.error) { people = null; return emptyState("Açılamadı", "sql/09_yetki.sql dosyasının çalıştırıldığından emin ol, sonra sayfayı yenile."); }
    if (path[1] === "accounts") return accounts();
    const c = people.characters.find((x) => x.id === path[2]);
    return c ? character(c) : characters();
  }

  /* yetki işlemleri: hata olursa söyle, sonra listeyi yeniden çek */
  async function change(work, message) {
    try { await work(); toast(message); } catch (e) { console.error(e); toast("İşlem yapılamadı. Tekrar dene.", "err"); }
    await loadPeople();
  }

  document.addEventListener("change", (e) => {
    if (e.target.matches(".adm-role")) change(() => REMOTE.rpc("set_role", { p_user: e.target.dataset.user, p_role: e.target.value }), "Yetki güncellendi");
  });
  document.addEventListener("submit", (e) => {
    const id = e.target.id;
    if (id !== "admNewChar" && id !== "admChar") return;
    e.preventDefault();
    const name = $(id === "admChar" ? "#admCharEdit" : "#admCharName").value.trim();
    if (!name) return toast("Karakter adını yaz.", "err");
    change(() => id === "admChar"
      ? REMOTE.patch("characters", e.target.dataset.id, { name, note: $("#admCharNote").value.trim() })
      : REMOTE.upsert("characters", { id: uid("ch"), name }), "Kaydedildi");
  });
  Actions.admAccess = (b) => change(() => REMOTE.rpc("set_character_access", { p_character: b.dataset.char, p_user: b.dataset.user, p_level: b.dataset.level }), "Yetki güncellendi");
  Actions.admCharDelete = async (b) => {
    if (!(await confirmDialog({ title: "Karakter silinsin mi?", text: "Bu işlem geri alınamaz.", confirm: "Sil", danger: true }))) return;
    await change(() => REMOTE.remove("characters", b.dataset.id), "Silindi");
    location.hash = "#/admin/characters";
  };

  /* ---- ekran ---- */
  const row = (kind, x) => {
    const K = KINDS[kind], title = K.title(x), sub = K.sub(x);
    return `<li class="adm-row" data-q="${esc((title + " " + sub).toLocaleLowerCase("tr"))}">
      <div><b>${esc(title)}</b>${sub ? `<span class="meta">${esc(sub)}</span>` : ""}</div>
      ${x.status ? `<span class="tag">${x.status === "published" ? "Yayında" : "Taslak"}</span>` : ""}
      <button class="btn quiet sm" data-act="admEdit" data-kind="${kind}" data-id="${esc(x.id)}">Düzenle</button>
      <button class="btn quiet sm" data-act="admDelete" data-kind="${kind}" data-id="${esc(x.id)}">Sil</button></li>`;
  };

  function overview() {
    return `<ul class="adm-cards"><li><a href="#/admin/queue"><b>${fmtNum(waiting())}</b><span>Onay bekleyen yorum</span></a></li>${Object.entries(KINDS).map(([k, K]) => {
      const list = DB.s[k], drafts = list.filter((x) => x.status === "draft").length;
      return `<li><a href="#/admin/${k}"><b>${fmtNum(list.length)}</b><span>${K.label}</span>${drafts ? `<span class="meta">${drafts} taslak</span>` : ""}</a></li>`;
    }).join("")}</ul>`;
  }

  function render(r) {
    const isMod = REMOTE.member().role === "moderator"; /* moderatör yalnızca onay kuyruğunu görür */
    const section = isMod ? "queue" : r.path[1];
    const kind = KINDS[section] || ["queue", "soundloop", "videos", "preview", "home", "menu", "settings", "plan", "notes", "accounts", "characters"].includes(section) ? section : "", K = KINDS[kind];
    const groups = isMod ? [["", [["queue", "Onay", waiting()]]]] : [
      ["", [["", "Genel bakış"], ["queue", "Onay", waiting()]]],
      ["İçerik", [...Object.entries(KINDS).map(([k, v]) => [k, v.label]), ["videos", "Videolar"], ["soundloop", "Soundloop"]]],
      ["Site", [["preview", "Önizleme"], ["home", "Ana sayfa"], ["menu", "Menü"], ["settings", "Ayarlar"]]],
      ["Ekip", [["plan", "Plan"], ["notes", "Notlar"], ["accounts", "Hesaplar"], ["characters", "Karakterler"]]]];
    const link = ([k, l, c]) => `<a href="#/admin${k ? "/" + k : ""}"${kind === k ? ' class="on" aria-current="page"' : ""}>${l}${c ? `<span class="c">${c}</span>` : ""}</a>`;
    const current = groups.flatMap((g) => g[1]).find((t) => t[0] === kind);
    requestAnimationFrame(() => {
      const nav = $(".adm-nav"), on = nav && $(".on", nav);
      if (on) nav.scrollLeft += on.getBoundingClientRect().right - nav.getBoundingClientRect().right;
    });
    return `<div class="wrap admin-page"><h1 class="h3">Yönetim</h1><div class="adm-shell">
      <nav class="adm-nav" aria-label="Yönetim bölümleri">${groups.map(([title, list]) => `<div>${title ? `<span>${title}</span>` : ""}${list.map(link).join("")}</div>`).join("")}</nav>
      <div class="adm-main"><h2 class="adm-title">${current ? current[1] : ""}</h2>
      ${K ? `<div class="adm-bar"><input class="inp" id="admSearch" type="search" aria-label="${K.label} içinde ara" placeholder="Search"><button class="btn" data-act="admEdit" data-kind="${kind}">Yeni ${K.one} ekle</button></div>
        ${DB.s[kind].length ? `<ul class="adm-list">${byName(DB.s[kind], kind === "artists" || kind === "genres" ? "name" : "title").map((x) => row(kind, x)).join("")}</ul>` : emptyState("Henüz kayıt yok", "İlk kaydı yukarıdaki düğmeyle ekle.")}` : kind === "queue" ? queue(FILTERS[r.path[2]] ? r.path[2] : "") : ["videos", "preview", "home", "menu", "settings"].includes(kind) ? SiteEditor.render(kind) : kind === "soundloop" ? Soundloop.render() : kind === "plan" || kind === "notes" ? AdminNotes.render(kind === "plan" ? "plan" : "note") : kind ? peopleView(r.path) : overview()}</div></div></div>`;
  }

  document.addEventListener("input", (e) => {
    if (e.target.id !== "admSearch") return;
    const q = e.target.value.trim().toLocaleLowerCase("tr");
    $$(".adm-row").forEach((el) => (el.hidden = !el.dataset.q.includes(q)));
  });

  /* ---- form ---- */
  const orderRow = (id) => {
    const s = DB.song(id);
    return s ? `<li data-id="${esc(id)}"><span>${esc(s.title)}</span><button type="button" class="btn quiet sm" data-move="-1" aria-label="Yukarı taşı">↑</button><button type="button" class="btn quiet sm" data-move="1" aria-label="Aşağı taşı">↓</button></li>` : "";
  };

  function control(f, v) {
    const id = "adm-" + f.k;
    if (f.type === "check") return `<label class="check"><input type="checkbox" name="${f.k}"${v ? " checked" : ""}> ${f.label}</label>`;
    if (f.type === "many") return `<fieldset class="adm-many"><legend class="lbl">${f.label}</legend><div>${f.options.map(([k, l]) => `<label class="check"><input type="checkbox" name="${f.k}" value="${esc(k)}"${(v || []).includes(k) ? " checked" : ""}> ${esc(l)}</label>`).join("") || `<span class="meta">Henüz seçenek yok.</span>`}</div></fieldset>`;
    if (f.type === "order") return `<div class="field"><span class="lbl">${f.label}</span><ol class="adm-order">${(v || []).map(orderRow).join("")}</ol><span class="hint">Albüme şarkı eklemek için şarkıyı düzenleyip albümünü seç.</span></div>`;
    const input = f.type === "area" ? `<textarea class="inp" id="${id}" name="${f.k}" rows="${f.rows || 3}">${esc(v || "")}</textarea>`
      : f.type === "select" ? `<select class="inp" id="${id}" name="${f.k}">${f.options.map(([k, l]) => `<option value="${esc(k)}"${k === (v || "") ? " selected" : ""}>${esc(l)}</option>`).join("")}</select>`
      : `<input class="inp" id="${id}" name="${f.k}" type="${f.type || "text"}" value="${esc(v || "")}">`;
    return `<div class="field"><label for="${id}">${f.label}</label>${input}${f.hint ? `<span class="hint">${f.hint}</span>` : ""}</div>`;
  }

  /* forma girerken: şarkı sözleri ve künye düz metne çevrilir */
  const toForm = (kind, x) => kind !== "songs" ? x : { ...x, lyricsText: Lyr.serialize(x.lyrics), credits: (x.credits || []).map((c) => `${c.role}: ${c.name}`).join("\n") };

  function read(form, fields) {
    const out = {};
    fields.forEach((f) => {
      if (f.type === "check") out[f.k] = form.elements[f.k].checked;
      else if (f.type === "many") out[f.k] = $$(`input[name="${f.k}"]:checked`, form).map((i) => i.value);
      else if (f.type === "order") out[f.k] = $$(".adm-order li", form).map((li) => li.dataset.id);
      else out[f.k] = form.elements[f.k].value.trim();
    });
    return out;
  }

  function edit(kind, id) {
    const K = KINDS[kind], old = id ? DB.s[kind].find((x) => x.id === id) : null, fields = K.fields();
    const values = old ? toForm(kind, old) : { status: "draft" };
    openDrawer({
      title: old ? esc(K.title(old)) : `Yeni ${K.one}`,
      body: `<form class="adm-form" id="admForm" novalidate>${fields.map((f) => control(f, values[f.k])).join("")}<p class="adm-err" role="alert"></p></form>`,
      footer: `<button class="btn quiet" data-close>Vazgeç</button><button class="btn" type="submit" form="admForm">Kaydet</button>`,
      onMount: (p, close) => {
        const form = p.querySelector("form"), err = p.querySelector(".adm-err"), send = p.querySelector("[type=submit]");
        /* yanlışlıkla dışarı tıklayınca yazılanlar kaybolmasın */
        p.previousElementSibling.addEventListener("click", (e) => e.stopPropagation());
        form.addEventListener("click", (e) => {
          const b = e.target.closest("[data-move]"); if (!b) return;
          const li = b.closest("li"), other = b.dataset.move === "-1" ? li.previousElementSibling : li.nextElementSibling;
          if (other) b.dataset.move === "-1" ? other.before(li) : other.after(li);
        });
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          const data = read(form, fields);
          const missing = fields.find((f) => f.required && !data[f.k]);
          const badUrl = fields.find((f) => f.type === "url" && data[f.k] && !/^https:\/\/\S+$/i.test(data[f.k]));
          err.textContent = missing ? `${missing.label} boş olamaz.` : badUrl ? `${badUrl.label}: adres https:// ile başlamalı.` : "";
          if (err.textContent) return;
          send.disabled = true;
          try { await save(kind, old, data); close(); await reload("Kaydedildi"); }
          catch (ex) { console.error(ex); err.textContent = "Kaydedilemedi. Bağlantını ve giriş yaptığını kontrol et."; send.disabled = false; }
        });
      }
    });
  }

  /* ---- veritabanı ---- */
  const slug = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

  async function save(kind, old, data) {
    const K = KINDS[kind], id = old ? old.id : uid(K.prefix);
    const rec = { id, ...data };
    if (kind === "artists") rec.slug = (old && old.slug) || slug(data.name);
    if ("releaseDate" in rec) rec.releaseDate = rec.releaseDate || null;
    if (kind === "songs") {
      rec.albumId = rec.albumId || null;
      const album = rec.albumId && DB.album(rec.albumId);
      if (album) rec.artistId = album.artistId;
      rec.credits = data.credits.split("\n").map((l) => l.split(":")).filter((p) => p.length > 1).map(([role, ...name]) => ({ role: role.trim(), name: name.join(":").trim() }));
    }
    await REMOTE.upsert(K.table, rec);
    /* albümün sanatçısı değiştiyse şarkıları da taşınır */
    if (kind === "albums" && old && old.artistId !== rec.artistId)
      for (const s of DB.s.songs) if (s.albumId === id) await REMOTE.patch("songs", s.id, { artistId: rec.artistId });
    if (kind !== "songs") return;
    /* albümlerin şarkı listesi */
    for (const al of DB.s.albums) {
      const has = al.songIds.includes(id), should = al.id === rec.albumId;
      if (has !== should) await REMOTE.patch("albums", al.id, { songIds: should ? [...al.songIds, id] : al.songIds.filter((x) => x !== id) });
    }
    /* sözler değiştiyse yorumların bağlandığı yerler kaydırılır */
    if (!old) return;
    const anns = DB.s.annotations.filter((a) => a.songId === id).map((a) => ({ ...a }));
    Lyr.reanchor({ lyrics: Lyr.parse(data.lyricsText) }, anns);
    for (const a of anns) {
      const b = DB.ann(a.id);
      if (a.startIndex !== b.startIndex || a.endIndex !== b.endIndex || a.detached !== b.detached)
        await REMOTE.patch("annotations", a.id, { startIndex: a.startIndex, endIndex: a.endIndex, selectedLyric: a.selectedLyric, detached: a.detached });
    }
  }

  async function remove(kind, id) {
    const K = KINDS[kind], x = DB.s[kind].find((i) => i.id === id);
    const extra = kind === "artists" ? ` Bu sanatçının ${DB.songsOf(id, true).length} şarkısı ve ${DB.albumsOf(id, true).length} albümü de silinir.`
      : kind === "songs" ? " Şarkının yorumları ve sohbetleri de silinir." : kind === "albums" ? " Şarkıları silinmez, tekli olarak kalır." : "";
    const ok = await confirmDialog({ title: `${K.title(x)} silinsin mi?`, text: "Bu işlem geri alınamaz." + extra, confirm: "Sil", danger: true });
    if (!ok) return;
    try {
      await REMOTE.remove(K.table, id);
      /* veritabanının kendisinin temizlemediği bağlantılar */
      const before = JSON.stringify(DB.s.homepage), lists = DB.s.collections.map((c) => [c, c.songIds.length]);
      const genreUsers = kind === "genres" ? { artists: DB.s.artists.filter((a) => a.genreIds.includes(id)), albums: DB.s.albums.filter((a) => a.genreIds.includes(id)) } : null;
      const albumLists = DB.s.albums.map((a) => [a, a.songIds.length]);
      const local = { artists: DB.deleteArtist, albums: DB.deleteAlbum, songs: DB.deleteSong, genres: DB.deleteGenre }[kind];
      if (local) local(id); else DB.s.collections = DB.s.collections.filter((c) => c.id !== id);
      if (JSON.stringify(DB.s.homepage) !== before) await REMOTE.upsert("site_content", { key: "homepage", value: DB.s.homepage });
      for (const [c, n] of lists) if (c.id !== id && c.songIds.length !== n) await REMOTE.patch("collections", c.id, { songIds: c.songIds });
      for (const [a, n] of albumLists) if (DB.album(a.id) && a.songIds.length !== n) await REMOTE.patch("albums", a.id, { songIds: a.songIds });
      if (genreUsers) for (const table of ["artists", "albums"]) for (const item of genreUsers[table]) await REMOTE.patch(table, item.id, { genreIds: item.genreIds.filter((g) => g !== id) });
      /* songs.genre_id yabancı anahtar değil; ekranda boş görünür */
      await reload("Silindi");
    } catch (ex) {
      console.error(ex);
      await reload("Silme tamamlanamadı", "err");
    }
  }

  async function reload(message, type) {
    toast(message, type);
    try { await DB.init(); Router.refresh(); } catch (e) { location.reload(); }
  }

  Actions.admStatus = setStatus;
  Actions.admEdit = (b) => edit(b.dataset.kind, b.dataset.id);
  Actions.admDelete = (b) => remove(b.dataset.kind, b.dataset.id);

  return { render };
})();
