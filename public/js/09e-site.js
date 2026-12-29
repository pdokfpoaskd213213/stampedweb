"use strict";
/* =========================================================
   SİTE DÜZENİ · #/admin/home, menu ve settings, canlı önizlemeli
   Taslak kaydedilene kadar yalnızca önizlemede görünür.
   ========================================================= */
const MENU_TARGETS = [["jump:.charts", "Çok okunanlar"], ["jump:.band", "İzle"], ["#/community", "Topluluk"], ["#/discover", "Keşfet"], ["#/artists", "Sanatçılar"], ["#/songs", "Şarkılar"], ["#/albums", "Albümler"], ["#/meanings", "Sözler ve Anlamlar"]];
const MENU_DEFAULT = MENU_TARGETS.slice(0, 3).map(([to, label]) => ({ to, label, visible: true }));

const SiteEditor = (() => {
  const SECTIONS = { hero: "Kapak hikâyesi ve haberler", trending: "Çok okunanlar ve İzle", meanings: "Son sözler ve anlamlar", artists: "Popüler sanatçılar", picks: "Editörün seçtikleri", albums: "Raftakiler", community: "Topluluktan öne çıkanlar" };
  let draft = null, dirty = false, view = "home", phone = false;

  const fresh = () => {
    const hp = structuredClone(DB.s.homepage);
    hp.menu = hp.menu || structuredClone(MENU_DEFAULT);
    hp.videos = hp.videos || [];
    return { homepage: hp, nav: structuredClone(DB.s.nav), settings: structuredClone(DB.s.settings) };
  };
  const songName = (s) => `${s.title} · ${DB.artist(s.artistId)?.name || ""}`;
  const SOURCES = {
    song: () => DB.pubSongs().map((s) => [s.id, songName(s)]),
    album: () => DB.pubAlbums().map((a) => [a.id, a.title]),
    artist: () => DB.pubArtists().map((a) => [a.id, a.name]),
    annotation: () => DB.pubAnns().map((a) => [a.id, `${a.selectedLyric.slice(0, 60)} · ${DB.song(a.songId)?.title || ""}`])
  };
  const options = (list, value, empty) => `<option value="">${empty}</option>` + list.map(([k, l]) => `<option value="${esc(k)}"${k === value ? " selected" : ""}>${esc(l)}</option>`).join("");
  const moves = (path, i) => `<button class="btn quiet sm" data-act="seMove" data-path="${path}" data-i="${i}" data-by="-1" aria-label="Yukarı taşı">↑</button><button class="btn quiet sm" data-act="seMove" data-path="${path}" data-i="${i}" data-by="1" aria-label="Aşağı taşı">↓</button>`;
  const remove = (path, i) => `<button class="btn quiet sm" data-act="seRemove" data-path="${path}" data-i="${i}">Kaldır</button>`;
  const shown = (path, i, on) => `<label class="check"><input type="checkbox" data-se="${path}.${i}.visible"${on ? " checked" : ""}> Göster</label>`;
  const block = (title, body) => `<section class="se-block"><h2 class="h3">${title}</h2>${body}</section>`;

  function picks(key, type, title) {
    const all = SOURCES[type](), names = new Map(all), ids = draft.homepage[key];
    return block(title, `<ul class="adm-list">${ids.map((id, i) => `<li class="se-row"><span>${esc(names.get(id) || "Yayında olmayan kayıt")}</span>${moves("homepage." + key, i)}${remove("homepage." + key, i)}</li>`).join("")}</ul>
      <select class="inp sm" data-add="${key}" aria-label="${title} ekle">${options(all.filter(([k]) => !ids.includes(k)), "", "Ekle…")}</select>`);
  }

  function homeForm() {
    const hp = draft.homepage, hero = hp.hero || {}, type = hero.type || "song";
    return block("Kapak", `<select class="inp sm" data-se="homepage.hero.type" aria-label="Kapak türü">${[["song", "Şarkı"], ["album", "Albüm"], ["artist", "Sanatçı"]].map(([k, l]) => `<option value="${k}"${k === type ? " selected" : ""}>${l}</option>`).join("")}</select>
        <select class="inp sm" data-se="homepage.hero.id" aria-label="Kapakta görünecek">${options(SOURCES[type](), hero.id, "Otomatik (en popüler şarkı)")}</select>`)
      + block("Bölümler", `<ul class="adm-list">${hp.sections.map((s, i) => `<li class="se-row"><span>${SECTIONS[s.key] || esc(s.label)}</span>${shown("homepage.sections", i, s.visible)}${moves("homepage.sections", i)}</li>`).join("")}</ul>`)
      + picks("artistIds", "artist", "Popüler sanatçılar") + picks("songIds", "song", "Editörün seçtikleri")
      + picks("albumIds", "album", "Raftakiler") + picks("annotationIds", "annotation", "Topluluktan öne çıkanlar");
  }

  function menuForm() {
    const items = (path, list, extra) => `<ul class="adm-list">${list.map((n, i) => `<li class="se-row"><input class="inp sm" maxlength="30" data-se="${path}.${i}.label" value="${esc(n.label)}" aria-label="Sekme adı">${shown(path, i, n.visible)}${moves(path, i)}${extra ? remove(path, i) : ""}</li>`).join("")}</ul>`;
    const rest = MENU_TARGETS.filter(([to]) => !draft.homepage.menu.some((m) => m.to === to));
    return block("Üst menü", items("homepage.menu", draft.homepage.menu, true) + `<select class="inp sm" data-add="menu" aria-label="Sekme ekle">${options(rest, "", "Sekme ekle…")}</select>`)
      + block("Alt menü (Keşfet)", items("nav", draft.nav));
  }

  /* [anahtar, etiket, tür, açıklama] */
  const SETTINGS = {
    "Site": [["title", "Site adı", "text"], ["accent", "Vurgu rengi", "color"], ["description", "Alt kısımdaki tanıtım yazısı", "area"], ["showMasthead", "Ana sayfada tarih şeridini göster", "check"]],
    "Arama ve paylaşım": [["seoTitle", "Sayfa başlığı", "text", "Tarayıcı sekmesinde ve paylaşılan bağlantıda görünür."], ["seoDescription", "Meta açıklaması", "area"], ["favicon", "Favicon adresi", "url", "Kare PNG, https:// ile."], ["ogImage", "Paylaşım görseli adresi", "url", "1200×630 görsel, https:// ile."]],
    "Listeler ve yorumlar": [["trendingCount", "Çok okunanlarda kaç sıra olsun?", "number"], ["songSort", "Şarkılar sayfasının sıralaması", [["popular", "Popüler"], ["newest", "En yeni"], ["annotated", "En çok anlam"], ["az", "A-Z"]]], ["meaningSort", "Anlamlar sayfasının açılışı", [["trending", "Öne çıkan"], ["recent", "En yeni"], ["voted", "En çok oy"]]], ["defaultName", "İsimsiz yazar adı", "text"], ["flagWords", "İşaretlenecek kelimeler", "area", "Virgülle ayır."]]
  };
  function field([k, label, type, hint]) {
    const v = draft.settings[k] ?? "", id = "se-" + k, a = `id="${id}" data-se="settings.${k}"`;
    if (type === "check") return `<label class="check"><input type="checkbox" ${a}${v ? " checked" : ""}> ${label}</label>`;
    const input = Array.isArray(type) ? `<select class="inp" ${a}>${type.map(([o, l]) => `<option value="${o}"${o === v ? " selected" : ""}>${l}</option>`).join("")}</select>`
      : type === "area" ? `<textarea class="inp" rows="3" ${a}>${esc(v)}</textarea>`
      : `<input class="inp" type="${type}" ${a} value="${esc(v)}"${type === "number" ? ' min="1" max="20"' : ""}>`;
    return `<div class="field"><label for="${id}">${label}</label>${input}${hint ? `<span class="hint">${hint}</span>` : ""}</div>`;
  }
  const settingsForm = () => Object.entries(SETTINGS).map(([title, list]) => block(title, `<div class="adm-form">${list.map(field).join("")}</div>`)).join("");
  const form = () => ({ menu: menuForm, settings: settingsForm, videos: videoForm, preview: liveForm }[view] || homeForm)();

  /* videolar */
  const videoForm = () => block("İzle videoları", `<p class="meta">YouTube veya Streamable bağlantısı yapıştır. Sıra, ana sayfadaki sıradır.</p>${draft.homepage.videos.map((v, i) => `<div class="se-block adm-form">
      ${[["title", "Başlık"], ["url", "Video bağlantısı"], ["image", "Kapak görseli (isteğe bağlı)"]].map(([k, l]) => `<div class="field"><label for="v${k}${i}">${l}</label><input class="inp" id="v${k}${i}" type="${k === "title" ? "text" : "url"}" data-se="homepage.videos.${i}.${k}" value="${esc(v[k] || "")}"></div>`).join("")}
      <select class="inp" data-se="homepage.videos.${i}.category" aria-label="Tür">${["Interview", "Lyrics & Meanings"].map((c) => `<option${c === v.category ? " selected" : ""}>${c}</option>`).join("")}</select>
      ${v.url && !Watch.parse(v.url) ? `<p class="adm-err">Bu bağlantı YouTube ya da Streamable değil, sitede görünmez.</p>` : ""}
      <div class="adm-actions">${moves("homepage.videos", i)}${remove("homepage.videos", i)}</div></div>`).join("")}<button class="btn" data-act="seVideo">Video ekle</button>`);

  /* önizlemede seçilen öğe */
  let picked = null;
  function liveForm() {
    if (!picked) return block("Düzenle", `<p class="meta">Tek tıkla yazıyı ya da bağlantıyı seç. Çift tık bağlantıya gider. Çerçeve çıkan yerler düzenlenebilir.</p>`);
    const v = draft.homepage.edits?.[picked.key] || {};
    return block("Düzenle", `<div class="adm-form"><div class="field"><label for="leText">Yazı</label><textarea class="inp" id="leText" rows="3" data-live="text">${esc(v.text ?? picked.text)}</textarea></div>
      ${picked.href === null ? "" : `<div class="field"><label for="leHref">Bağlantı</label><input class="inp" id="leHref" data-live="href" value="${esc(v.href ?? picked.href)}"><span class="hint">#/ ya da https:// ile başlar.</span></div>`}
      <button class="btn quiet sm" data-act="seDefault">Varsayılana dön</button></div>`);
  }
  document.addEventListener("change", (e) => {
    const k = e.target.dataset.live; if (!k || !picked) return;
    const value = e.target.value.trim();
    if (k === "href" && value && !LiveEdit.safe(value)) return toast("Bağlantı #/ ya da https:// ile başlamalı.", "err");
    (draft.homepage.edits ||= {})[picked.key] = { ...draft.homepage.edits[picked.key], [k]: value };
    dirty = true; state(); send();
  });
  window.addEventListener("message", (e) => {
    const f = $("#seFrame");
    if (view !== "preview" || !f || e.source !== f.contentWindow || e.origin !== location.origin || !e.data?.stampedPick) return;
    picked = e.data.stampedPick; $("#seForm").innerHTML = form(); state();
  });
  Actions.seDefault = () => { delete draft.homepage.edits?.[picked.key]; picked = null; dirty = true; paint(); };
  Actions.seVideo = () => { draft.homepage.videos.push({ title: "Yeni video", category: "Interview", url: "", image: "" }); dirty = true; paint(); };

  function render(which) {
    view = which;
    draft = draft && dirty ? draft : fresh();
    requestAnimationFrame(mount);
    const solo = view === "settings" || view === "videos";
    return `<div class="se${solo ? " solo" : view === "preview" ? " live" : ""}"><div><div id="seForm">${form()}</div>
        <div class="se-save"><button class="btn" data-act="seSave">Kaydet ve yayınla</button><button class="btn quiet" data-act="seReset">Geri al</button><span class="meta" id="seState" role="status"></span></div></div>
      ${solo ? "" : `<div class="se-preview"><div class="adm-actions"><button class="chip ${phone ? "" : "on"}" data-act="seDevice" data-v="">Masaüstü</button><button class="chip ${phone ? "on" : ""}" data-act="seDevice" data-v="1">Telefon</button></div>
        <div class="se-screen"><iframe id="seFrame" src="${location.pathname}#/home" title="Site önizlemesi"></iframe></div></div>`}</div>`;
  }

  const send = () => $("#seFrame")?.contentWindow.postMessage({ stampedPreview: draft, edit: view === "preview" }, location.origin);
  const state = () => { const el = $("#seState"); if (el) el.textContent = dirty ? "Kaydedilmemiş değişiklik var" : ""; };
  function size() {
    const f = $("#seFrame"); if (!f) return;
    const box = f.parentElement, w = phone ? 390 : 1200, k = Math.min(1, box.clientWidth / w);
    f.style.cssText = `width:${w}px;height:${box.clientHeight / k}px;transform:scale(${k});left:${(box.clientWidth - w * k) / 2}px`;
  }
  function mount() {
    state();
    const f = $("#seFrame"); if (!f) return;
    f.addEventListener("load", send);
    size();
  }
  window.addEventListener("resize", size);

  function paint() {
    $("#seForm").innerHTML = form();
    state(); send();
  }
  const at = (path) => path.split(".").reduce((o, k) => o[k], draft);

  document.addEventListener("change", (e) => {
    const t = e.target, path = t.dataset.se, add = t.dataset.add;
    if (!draft || (!path && !add)) return;
    if (add) {
      if (!t.value) return;
      const hp = draft.homepage;
      if (add === "menu") hp.menu.push({ to: t.value, label: MENU_TARGETS.find(([to]) => to === t.value)[1], visible: true });
      else hp[add].push(add === "videos" ? { songId: t.value, url: "" } : t.value);
    } else {
      const keys = path.split("."), last = keys.pop();
      if (path === "homepage.hero.type") draft.homepage.hero = { type: t.value, id: "" };
      else {
        const value = t.type === "checkbox" ? t.checked : t.value.trim();
        if (t.type === "url" && value && !/^https:\/\/\S+$/i.test(value)) return toast("Adres https:// ile başlamalı.", "err");
        if (last === "label" && !value) { toast("Sekme adı boş olamaz.", "err"); return paint(); }
        if (path === "settings.title" && !value) { toast("Site adı boş olamaz.", "err"); return paint(); }
        at(keys.join("."))[last] = t.type === "number" ? Math.min(20, Math.max(1, Math.round(+value) || 8)) : value;
      }
    }
    dirty = true;
    paint();
  });
  Actions.seMove = (b) => {
    const list = at(b.dataset.path), i = +b.dataset.i, j = i + +b.dataset.by;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    dirty = true; paint();
  };
  Actions.seRemove = (b) => { at(b.dataset.path).splice(+b.dataset.i, 1); dirty = true; paint(); };
  Actions.seReset = () => { draft = fresh(); dirty = false; paint(); };
  Actions.seDevice = (b) => { phone = !!b.dataset.v; $$("[data-act=seDevice]").forEach((x) => x.classList.toggle("on", x === b)); size(); };
  Actions.seSave = async (b) => {
    b.disabled = true;
    try {
      await REMOTE.upsert("site_content", { key: "homepage", value: draft.homepage });
      await REMOTE.upsert("site_content", { key: "nav", value: draft.nav });
      /* yalnızca bu formdaki ayarlar yazılır; onay sınırı gibi diğerleri korunur */
      const settings = { ...DB.s.settings };
      Object.values(SETTINGS).flat().forEach(([k]) => { if (k in draft.settings) settings[k] = draft.settings[k]; });
      await REMOTE.upsert("site_content", { key: "settings", value: settings });
      Object.assign(DB.s, structuredClone({ ...draft, settings }));
      applySettings();
      dirty = false; state(); toast("Yayınlandı");
    } catch (e) { console.error(e); toast("Kaydedilemedi. Tekrar dene.", "err"); }
    b.disabled = false;
  };

  /* önizleme penceresinin içi: taslağı uygula, sayfayı yeniden çiz */
  if (window.parent !== window) window.addEventListener("message", (e) => {
    if (e.source !== window.parent || e.origin !== location.origin || !e.data?.stampedPreview) return;
    const apply = () => {
      if (!DB.ready || !$("#pub")) return setTimeout(apply, 150);
      Object.assign(DB.s, e.data.stampedPreview);
      LiveEdit.mode(!!e.data.edit);
      applySettings();
      $("#pub").remove();
      Router.refresh();
    };
    apply();
  });

  return { render };
})();
