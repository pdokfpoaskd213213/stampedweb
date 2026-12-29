"use strict";
/* =========================================================
   PROFILE · adres: #/profile/<sekme>
   ========================================================= */
const Profile = (() => {
  const newest = (list) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const STATUS = { pending: "Onay bekliyor", flagged: "Denetimde", rejected: "Reddedildi", hidden: "Gizlendi" };

  function data(me) {
    const anns = newest(DB.s.annotations.filter((a) => DB.isMine(a.id) && DB.isPubSong(a.songId)));
    /* yanıtlarda kullanıcı kimliği dışarı açılmadığı için görünen adla eşleşir */
    const replies = newest(DB.s.replies.filter((r) => r.author === me.name && DB.isPubSong(r.songId)));
    const votes = Object.entries(DB.s.local.votes).map(([id, value]) => ({ a: DB.ann(id), value })).filter((v) => v.a && DB.isPubSong(v.a.songId));
    const saved = DB.s.local.saved.filter(DB.isPubSong).map(DB.song);
    return { anns, replies, votes, saved };
  }

  const entry = (a, note) => `<div class="pf-item">${note ? `<span class="tag">${note}</span>` : ""}${Public.annEntry(a)}</div>`;

  const replyRow = (r) => {
    const song = DB.song(r.songId);
    return `<a class="pf-reply" href="#/song/${song.id}${r.annotationId ? "?a=" + r.annotationId : "/discussions"}">
      <p>${esc(r.body)}</p><span class="meta"><span lang="en">${esc(song.title)}</span> · ${relTime(r.createdAt)}${STATUS[r.status] ? " · " + STATUS[r.status] : ""}</span></a>`;
  };

  const none = (title, text) => emptyState(title, text, `<a class="btn sm" href="#/songs">Şarkılara göz at</a>`);

  const VIEWS = {
    "": (d) => {
      const stats = [[d.anns.length, "Anlam"], [d.replies.length, "Yanıt"], [d.anns.reduce((n, a) => n + a.votes, 0), "Aldığın oy"], [d.votes.length, "Verdiğin oy"]];
      const recent = newest([...d.anns.map((a) => ({ createdAt: a.createdAt, a })), ...d.replies.map((r) => ({ createdAt: r.createdAt, r }))]).slice(0, 5);
      return `<dl class="pf-stats">${stats.map(([n, l]) => `<div><dt>${l}</dt><dd>${fmtNum(n)}</dd></div>`).join("")}</dl>
        <h2 class="h3">Son hareketler</h2>${recent.length ? recent.map((x) => x.a ? entry(x.a, STATUS[x.a.status]) : replyRow(x.r)).join("") : none("Henüz hareket yok", "Bir dizeyi yorumla ya da sohbete katıl.")}`;
    },
    meanings: (d) => d.anns.length ? d.anns.map((a) => entry(a, STATUS[a.status])).join("") : none("Henüz anlam yok", "Yazdığın anlamlar burada görünecek."),
    replies: (d) => d.replies.length ? d.replies.map(replyRow).join("") : none("Henüz yanıt yok", "Katıldığın sohbetler burada görünecek."),
    votes: (d) => d.votes.length ? d.votes.map((v) => entry(v.a, v.value > 0 ? "Artı oy verdin" : "Eksi oy verdin")).join("") : none("Henüz oy vermedin", "Oy verdiğin yorumlar burada görünecek."),
    saved: (d) => d.saved.length ? Public.trackTable(d.saved) : none("Kayıtlı şarkı yok", "Şarkı sayfasındaki Kaydet düğmesini kullan.")
  };

  const MESSAGES = {
    name_used: "Kullanıcı adını daha önce değiştirdin.",
    name_invalid: "3-30 karakter olmalı. Harf, rakam, boşluk, nokta, alt çizgi ve tire kullanılabilir.",
    name_same: "Bu zaten senin adın.",
    name_taken: "Bu ad kullanılıyor.",
    profiles_name: "Bu ad kullanılıyor."
  };

  /* i.imgur.com/kimlik.jpg ya da imgur.com/kimlik; albüm linkleri kabul edilmez */
  function imgur(value) {
    const v = value.trim();
    if (!v) return "";
    const m = v.match(/^(?:https?:\/\/)?(?:i\.|www\.|m\.)?imgur\.com\/([a-z0-9]{5,10})(?:\.(jpe?g|png|gif|webp))?(?:\?.*)?$/i);
    return m ? `https://i.imgur.com/${m[1]}.${(m[2] || "jpg").toLowerCase()}` : null;
  }

  const loads = (src) => new Promise((ok) => {
    const i = new Image();
    i.referrerPolicy = "no-referrer";
    i.onload = () => ok(true);
    i.onerror = () => ok(false);
    i.src = src;
  });

  function settings(me) {
    const p = me.profile;
    if (!p) return emptyState("Ayarlar şu an açılamıyor", "Bağlantını kontrol edip sayfayı yenile. Sürerse sql/06_profil.sql dosyasının çalıştırıldığından emin ol.", "");
    return `<div class="pf-settings">
      <form id="pfForm" novalidate>
        <h2 class="h3">Profil</h2>
        <div class="field"><label for="pfAvatar">Fotoğraf (Imgur linki)</label>
          <input class="inp" id="pfAvatar" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://i.imgur.com/xxxxxxx.jpg" value="${esc(p.avatarUrl)}">
          <span class="hint">Resme sağ tıklayıp adresini kopyala. Albüm linki çalışmaz.</span></div>
        <div class="field"><label for="pfAbout">Hakkımda</label>
          <textarea class="inp" id="pfAbout" rows="3" maxlength="300">${esc(p.about)}</textarea>
          <span class="hint">En fazla 300 karakter.</span></div>
        <p class="pf-err" role="alert"></p>
        <div class="pf-actions"><button class="btn" type="submit">Kaydet</button>${p.avatarUrl ? `<button class="btn quiet" type="button" data-act="removePhoto">Fotoğrafı kaldır</button>` : ""}</div>
      </form>
      <form id="pfNameForm" novalidate>
        <h2 class="h3">Kullanıcı adı</h2>
        <div class="field"><label for="pfName">Yorumlarda görünen ad</label>
          <input class="inp" id="pfName" maxlength="30" autocomplete="off" spellcheck="false" value="${esc(p.displayName)}"${p.nameChanged ? " disabled" : ""}>
          <span class="hint">${p.nameChanged ? "Değiştirme hakkını kullandın." : "Yalnızca bir kez değiştirebilirsin. Giriş yaparken yazdığın ad aynı kalır."}</span></div>
        <p class="pf-err" role="alert"></p>
        ${p.nameChanged ? "" : `<div class="pf-actions"><button class="btn" type="submit">Adı değiştir</button></div>`}
      </form>
      <section class="pf-danger">
        <h2 class="h3">Profili sil</h2>
        <p>Fotoğrafın, hakkımda yazın, özel adın, oyların ve bu cihazdaki kaydedilenler silinir. Yorumların ve giriş hesabın kalır.</p>
        <p class="pf-err" role="alert"></p>
        <div class="pf-actions"><button class="btn quiet" type="button" data-act="deleteProfile">Profilimi sil</button></div>
      </section></div>`;
  }

  async function refresh(message) {
    toast(message);
    try { await DB.init(); Router.refresh(); } catch (e) { location.reload(); }
  }

  async function save(form, avatarUrl, about, message) {
    const err = form.querySelector(".pf-err"), buttons = form.querySelectorAll("button");
    buttons.forEach((b) => (b.disabled = true));
    err.textContent = "";
    try {
      if (avatarUrl && !(await loads(avatarUrl))) err.textContent = "Bu linkte resim açılamadı.";
      else { await REMOTE.saveProfile(avatarUrl, about); return refresh(message); }
    } catch (e) { err.textContent = "Kaydedilemedi. Tekrar dene."; }
    buttons.forEach((b) => (b.disabled = false));
  }

  async function rename(form) {
    const err = form.querySelector(".pf-err"), btn = form.querySelector("[type=submit]");
    const name = $("#pfName", form).value.trim().replace(/\s+/g, " ");
    err.textContent = !/^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,28}[\p{L}\p{N}]$/u.test(name) ? MESSAGES.name_invalid
      : name === REMOTE.member().name ? MESSAGES.name_same : "";
    if (err.textContent) return;
    const ok = await confirmDialog({ title: "Kullanıcı adın değişsin mi?", text: `Yeni adın <b>${esc(name)}</b> olacak. Bunu bir daha değiştiremezsin.`, confirm: "Değiştir" });
    if (!ok) return;
    btn.disabled = true;
    try {
      await REMOTE.changeUsername(name);
      refresh("Kullanıcı adın değişti");
    } catch (e) {
      const code = Object.keys(MESSAGES).find((k) => e.message.includes(k));
      err.textContent = MESSAGES[code] || "Kaydedilemedi. Tekrar dene.";
      btn.disabled = false;
    }
  }

  document.addEventListener("submit", (e) => {
    if (e.target.id === "pfNameForm") { e.preventDefault(); rename(e.target); }
    if (e.target.id !== "pfForm") return;
    e.preventDefault();
    const url = imgur($("#pfAvatar", e.target).value);
    if (url === null) { e.target.querySelector(".pf-err").textContent = "Geçerli bir Imgur resim linki yapıştır."; return; }
    save(e.target, url, $("#pfAbout", e.target).value, "Profil kaydedildi");
  });
  Actions.removePhoto = (btn) => {
    const p = REMOTE.member().profile;
    save(btn.closest("form"), "", p.about, "Fotoğraf kaldırıldı");
  };

  Actions.deleteProfile = async (btn) => {
    const ok = await confirmDialog({ title: "Profilin silinsin mi?", text: "Bu işlem geri alınamaz. Ad değiştirme hakkını kullandıysan geri gelmez.", confirm: "Sil", danger: true });
    if (!ok) return;
    const err = btn.closest("section").querySelector(".pf-err");
    btn.disabled = true;
    err.textContent = "";
    try {
      const gone = await REMOTE.deleteProfile();
      try { localStorage.removeItem("stamped.local.v1"); } catch (e) {}
      if (gone) location.hash = "#/home";
      refresh("Profil silindi");
    } catch (e) {
      err.textContent = "Silinemedi. Tekrar dene.";
      btn.disabled = false;
    }
  };

  function render(r) {
    const me = REMOTE && REMOTE.member();
    if (!me) return `<div class="wrap profile-page">${emptyState("Giriş yapmadın", "Profilini görmek için giriş yap.", REMOTE ? `<button class="btn sm" data-act="signIn">Giriş Yap</button>` : "")}</div>`;
    const d = data(me), tab = r.path[1] === "settings" || VIEWS[r.path[1]] ? r.path[1] || "" : "";
    const about = me.profile && me.profile.about;
    const tabs = [["", "Genel bakış"], ["meanings", "Anlamlarım", d.anns.length], ["replies", "Yanıtlarım", d.replies.length], ["votes", "Oylarım", d.votes.length], ["saved", "Kaydedilenler", d.saved.length], ["settings", "Ayarlar"]];
    /* telefonda seçili sekme ekranın dışında kalmasın */
    requestAnimationFrame(() => {
      const nav = $(".profile-page .tabs"), on = nav && $(".on", nav);
      if (on) nav.scrollLeft += on.getBoundingClientRect().right - nav.getBoundingClientRect().right;
    });
    return `<div class="wrap profile-page">
      <header class="profile-me">${avatar(me.name, "", "lg")}<div><h1 class="h3">${esc(me.name)}</h1><div class="meta">@<span lang="en">${esc(me.email.split("@")[0])}</span> · ${me.role === "moderator" ? "Moderatör" : "Yönetici"}</div>${about ? `<p class="pf-about">${esc(about)}</p>` : ""}</div><div class="pf-head-actions"><a class="btn sm" href="#/admin">Yönetim</a><button class="btn quiet sm" data-act="signOut">Çıkış yap</button></div></header>
      <nav class="tabs" aria-label="Profil bölümleri">${tabs.map(([k, l, c]) => `<a href="#/profile${k ? "/" + k : ""}" class="${tab === k ? "on" : ""}"${tab === k ? ' aria-current="page"' : ""}>${l}${c != null ? `<span class="c">${c}</span>` : ""}</a>`).join("")}</nav>
      <div class="pf-body">${tab === "settings" ? settings(me) : VIEWS[tab](d)}</div></div>`;
  }
  return { render };
})();
