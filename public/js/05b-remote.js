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
  let session = null, pending = null;
  try { session = JSON.parse(localStorage.getItem(SKEY)); } catch (e) {}

  async function call(path, { method = "GET", body, token, headers } = {}) {
    const h = { apikey: KEY, ...headers };
    if (token) h.Authorization = "Bearer " + token;
    if (body) h["Content-Type"] = "application/json";
    const res = await fetch(URL_ + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    if (!res.ok) { const err = new Error(text || res.statusText); err.status = res.status; throw err; }
    return text ? JSON.parse(text) : null;
  }

  function keep(d) {
    session = { access: d.access_token, refresh: d.refresh_token, expires: Date.now() + (d.expires_in || 3600) * 1000 };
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

  const camel = (row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k.replace(/_(\w)/g, (_, c) => c.toUpperCase()), v]));

  async function all(table, select, order, tk) {
    const rows = [], size = 1000;
    for (let from = 0; ; from += size) {
      const page = await call(`/rest/v1/${table}?select=${select}&order=${order}&limit=${size}&offset=${from}`, { token: tk });
      rows.push(...page);
      if (page.length < size) return rows.map(camel);
    }
  }

  return {
    async load() {
      let tk = null;
      try { tk = await token(false); } catch (e) { /* okuma oturumsuz da çalışır */ }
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
      return { genres, contributors, artists, albums, songs, annotations, replies, collections, content: Object.fromEntries(content.map((c) => [c.key, c.value])), votes, mine };
    },
    async insert(table, row) {
      await call("/rest/v1/" + table, { method: "POST", body: row, token: await token(true), headers: { Prefer: "return=minimal" } });
    },
    async vote(annotationId, value) {
      return call("/rest/v1/rpc/cast_vote", { method: "POST", body: { p_annotation: annotationId, p_value: value }, token: await token(true) });
    },
    view(songId) {
      call("/rest/v1/rpc/add_view", { method: "POST", body: { p_song: songId } }).catch(() => {});
    }
  };
})();
