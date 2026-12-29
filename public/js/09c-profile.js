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

  function render(r) {
    const me = REMOTE && REMOTE.member();
    if (!me) return `<div class="wrap profile-page">${emptyState("Giriş yapmadın", "Profilini görmek için giriş yap.", REMOTE ? `<button class="btn sm" data-act="signIn">Giriş Yap</button>` : "")}</div>`;
    const d = data(me), tab = VIEWS[r.path[1]] ? r.path[1] : "";
    const tabs = [["", "Genel bakış"], ["meanings", "Anlamlarım", d.anns.length], ["replies", "Yanıtlarım", d.replies.length], ["votes", "Oylarım", d.votes.length], ["saved", "Kaydedilenler", d.saved.length]];
    return `<div class="wrap profile-page">
      <header class="profile-me">${avatar(me.name, "", "lg")}<div><h1 class="h3">${esc(me.name)}</h1><div class="meta">@<span lang="en">${esc(me.email.split("@")[0])}</span> · Yönetici</div></div><button class="btn quiet sm" data-act="signOut">Çıkış yap</button></header>
      <nav class="tabs" aria-label="Profil bölümleri">${tabs.map(([k, l, c]) => `<a href="#/profile${k ? "/" + k : ""}" class="${tab === k ? "on" : ""}"${tab === k ? ' aria-current="page"' : ""}>${l}${c != null ? `<span class="c">${c}</span>` : ""}</a>`).join("")}</nav>
      <div class="pf-body">${VIEWS[tab](d)}</div></div>`;
  }
  return { render };
})();
