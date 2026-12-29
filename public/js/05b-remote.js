"use strict";
/* =========================================================
   REMOTE · Supabase (REST + anonim oturum), ek kütüphane yok
   Anahtarlar tanımlı değilse REMOTE null kalır, site örnek veriyle çalışır.
   ========================================================= */
const REMOTE = (() => {
  const env = window.STAMPED_ENV || {};
  const URL_ = String(env.url || "").replace(/\/+$/, ""), KEY = env.key || "";
  if (!URL_ || !KEY) return null;

  const SKEY = "stamped.session.v1";
  let session = null, pending = null, profile = null, role = "user";
  const read = () => { try { session = JSON.parse(localStorage.getItem(SKEY)); } catch (e) {} };
  read();
  window.addEventListener("storage", (e) => { if (e.key === SKEY) read(); }); /* başka sekmede giriş/çıkış */

  async function call(path, { method = "GET", body, token, headers } = {}) {
    const h = { apikey: KEY, ...headers };
    if (token) h.Authorization = "Bearer " + token;
    if (body) h["Content-Type"] = "application/json";
    const res = await fetch(URL_ + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    if (!res.ok) { const err = new Error(text || res.statusText); err.status = res.status; try { err.code = JSON.parse(text).error_code; } catch (e) {} throw err; }
    return text ? JSON.parse(text) : null;
  }

  function keep(d) {
    const u = d.user || {};
    session = { access: d.access_token, refresh: d.refresh_token, expires: Date.now() + (d.expires_in || 3600) * 1000, email: u.email || "", name: (profile && profile.displayName) || (u.user_metadata && u.user_metadata.display_name) || (u.email === "admin@stamped.local" ? "Admin" : (u.email || "").split("@")[0]) };
    try { localStorage.setItem(SKEY, JSON.stringify(session)); } catch (e) {}
    return session.access;
  }

  /* create=false: yalnızca var olan oturum. create=true: gerekirse anonim oturum açar. */
  function token(create) {
    if (session && session.expires - Date.now() > 60000) return Promise.resolve(session.access);
    if (!session && !create) return Promise.resolve(null);
    if (!pending) pending = (async () => {
      if (session) {
        try { return keep(await call("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: session.refresh } })); }
        catch (e) {
          if (!(e.status >= 400 && e.status < 500) || e.status === 429) throw e; /* geçici hata: oturumu koru */
          session = null;
        }
      }
      if (!create) return null;
      return keep(await call("/auth/v1/signup", { method: "POST", body: {} }));
    })().finally(() => { pending = null; });
    return pending.then((t) => (t || !create ? t : token(true)));
  }

  /* şimdilik yalnızca yetkili hesaplar (yönetici, moderatör) oturum açar */
  const roleOf = async (tk) => {
    /* kendi satırı: yönetici başka satırları görmez */
    if ((await call("/rest/v1/admins?select=user_id", { token: tk })).length) return "admin";
    const mod = await call("/rest/v1/rpc/is_mod", { method: "POST", body: {}, token: tk }).catch(() => false);
    return mod === true ? "moderator" : "user";
  };

  const camel = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k.replace(/_(\w)/g, (_, c) => c.toUpperCase()), v]));

  const snake = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k.replace(/[A-Z]/g, (c) => "_" + c.toLowerCase()), v]));

  async function all(table, select, order, tk) {
    const rows = [], size = 1000;
    for (let from = 0; ; from += size) {
      const page = await call(`/rest/v1/${table}?select=${select}&order=${order}&limit=${size}&offset=${from}`, { token: tk });
      rows.push(...page);
      if (page.length < size) return rows.map(camel);
    }
  }

  return {
    /* anonim oturumun e-postası yoktur; hesap sayılmaz */
    member: () => (session && session.email ? { name: session.name || "Admin", email: session.email, profile, role } : null),
    token: () => token(false),
    async rpc(fn, body = {}) {
      return call("/rest/v1/rpc/" + fn, { method: "POST", body, token: await token(false) });
    },
    async list(path) {
      return (await call("/rest/v1/" + path, { token: await token(false) })).map(camel);
    },
    async saveProfile(avatarUrl, about) {
      await call("/rest/v1/rpc/save_profile", { method: "POST", body: { p_avatar: avatarUrl, p_about: about }, token: await token(false) });
    },
    async deleteProfile() {
      const gone = await call("/rest/v1/rpc/delete_profile", { method: "POST", body: {}, token: await token(false) });
      if (gone) await this.signOut();
      return gone;
    },
    async changeUsername(name) {
      await call("/rest/v1/rpc/change_username", { method: "POST", body: { p_name: name }, token: await token(false) });
    },
    async signIn(email, password) {
      const tk = keep(await call("/auth/v1/token?grant_type=password", { method: "POST", body: { email, password } }));
      role = await roleOf(tk);
      if (role === "user") { await this.signOut(); const e = new Error("not admin"); e.code = "not_admin"; throw e; }
    },
    async signOut() {
      const tk = session && session.access;
      session = null;
      profile = null;
      role = "user";
      try { localStorage.removeItem(SKEY); } catch (e) {}
      if (tk) await call("/auth/v1/logout?scope=local", { method: "POST", token: tk }).catch(() => {});
    },
    async load() {
      let tk = null;
      try {
        tk = await token(false);
        if (tk && this.member()) {
          role = await roleOf(tk);
          if (role === "user") { await this.signOut(); tk = null; }
        }
      } catch (e) { /* okuma oturumsuz da çalışır */ }
      /* 06_profil.sql çalıştırılmadıysa site yine açılır */
      const rpc = (fn, t) => call("/rest/v1/rpc/" + fn, { method: "POST", body: {}, token: t }).then((rows) => rows.map(camel)).catch(() => []);
      const [profiles, [own]] = await Promise.all([rpc("public_profiles", tk), tk && this.member() ? rpc("my_profile", tk) : [null]]);
      profile = own || null;
      if (profile && session) {
        session.name = profile.displayName;
        try { localStorage.setItem(SKEY, JSON.stringify(session)); } catch (e) {}
      }
      const [genres, contributors, artists, albums, songs, annotations, replies, collections, content, votes, mine] = await Promise.all([
        all("genres", "*", "name", tk),
        all("contributors", "*", "id", tk),
        all("artists", "*", "created_at,id", tk),
        all("albums", "*", "created_at,id", tk),
        all("songs", "*", "created_at,id", tk),
        all("annotations", "id,song_id,selected_lyric,start_index,end_index,content,contributor_id,author_name,votes,status,featured,refs,detached,created_at", "created_at.desc,id", tk),
        all("replies", "id,song_id,annotation_id,author,body,votes,status,created_at", "created_at,id", tk),
        all("collections", "*", "id", tk),
        call("/rest/v1/site_content?select=*", { token: tk }),
        tk ? all("votes", "annotation_id,value", "annotation_id", tk) : [],
        tk ? call("/rest/v1/rpc/my_annotation_ids", { method: "POST", body: {}, token: tk }) : []
      ]);
      return { profiles, genres, contributors, artists, albums, songs, annotations, replies, collections, content: Object.fromEntries(content.map((c) => [c.key, c.value])), votes, mine };
    },
    async insert(table, row) {
      const tk = await token(false);
      if (!tk || !this.member()) throw new Error("sign in required");
      await call("/rest/v1/" + table, { method: "POST", body: row, token: tk, headers: { Prefer: "return=minimal" } });
    },
    /* yönetim paneli: alan adları veritabanı biçimine (snake_case) çevrilir */
    async upsert(table, row) {
      await call("/rest/v1/" + table, { method: "POST", body: snake(row), token: await token(false), headers: { Prefer: "resolution=merge-duplicates,return=minimal" } });
    },
    async patch(table, id, row) {
      await call(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", body: snake(row), token: await token(false), headers: { Prefer: "return=minimal" } });
    },
    async remove(table, id) {
      await call(`/rest/v1/${table}?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", token: await token(false) });
    },
    async vote(annotationId, value) {
      return call("/rest/v1/rpc/cast_vote", { method: "POST", body: { p_annotation: annotationId, p_value: value }, token: await token(true) });
    },
    view(songId) {
      call("/rest/v1/rpc/add_view", { method: "POST", body: { p_song: songId } }).catch(() => {});
    }
  };
})();
