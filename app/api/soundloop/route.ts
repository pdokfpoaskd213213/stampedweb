import { NextResponse } from "next/server";

/* SoundLoop'tan yalnızca veri okur. Yazma işlemi panelde, yönetici oturumuyla yapılır. */
const API = "https://api.soundloop.app/v1/music";
const SITE = "https://soundloop.app";
const UA = { "User-Agent": "StampedBot/1.0 (link preview bot)" };

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const abs = (v: unknown) => (typeof v === "string" && v ? new URL(v, SITE).href : "");
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/* "[00:04.76]satır" biçimindeki zaman damgalarını atar; panel köşeli parantezi bölüm başlığı sayıyor */
const plain = (v: unknown) => text(v).replace(/\r/g, "").replace(/^(?:\[\d{1,3}:\d{2}(?:[.:]\d{1,3})?\][ \t]*)+/gm, "").replace(/^\[[a-z]{2,6}:.*\]$/gim, "").trim();

async function api(path: string): Promise<any> {
  try {
    const res = await fetch(`${API}/${path}`, { headers: { Accept: "application/json", ...UA }, cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch { return null; }
}

async function isAdmin(auth: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apikey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !apikey || !auth) return false;
  const res = await fetch(`${url}/rest/v1/rpc/is_admin`, { method: "POST", headers: { apikey, Authorization: auth, "Content-Type": "application/json" }, body: "{}", cache: "no-store" });
  return res.ok && (await res.json()) === true;
}

async function artist(id: number, link: string) {
  const data = (await api(`artists/${id}`))?.artist;
  if (!data?.name) return null;
  let photo = ["avatar", "avatarUrl", "photo", "image", "picture", "pfp", "profileImage", "cover"].map((k) => data[k]).find((v) => typeof v === "string" && v) ?? "";
  if (!photo && link) {
    const html = await fetch(link, { headers: UA, cache: "no-store" }).then((r) => (r.ok ? r.text() : ""), () => "");
    photo = html.match(/<meta\s[^>]*(?:property|name)="og:image"[^>]*>/i)?.[0].match(/content="([^"]*)"/i)?.[1].replace(/&amp;/g, "&") ?? "";
  }
  return { info: { name: text(data.name), photo: abs(photo), bio: text(data.bio) }, albums: (data.albums ?? []) as any[] };
}

async function album(id: number) {
  const a = (await api(`albums/${id}`))?.album;
  if (!a?.tracks) return null;
  return {
    artist: text(typeof a.artist === "string" ? a.artist : a.artist?.name),
    artistId: Number(a.artistId ?? a.artist_id ?? a.artist?.id) || 0,
    title: text(a.title), single: !/^(album|ep)$/i.test(text(a.type)), cover: abs(a.cover),
    date: /^\d{4}-\d{2}-\d{2}/.exec(text(a.releaseDate ?? a.release_date))?.[0] ?? (a.year ? `${a.year}-01-01` : null),
    tracks: (a.tracks as any[]).map((t) => ({
      id: Number(t.id),
      title: text(t.title), length: text(t.length),
      lyrics: plain(t.lyrics),
      guests: (t.features ?? []).map((f: any) => text(f.name)).filter(Boolean) as string[],
    })),
  };
}

/* Şarkı sayfası: bilgiler paylaşım etiketlerinden, söz ve konuklar yayının kaydından okunur. */
async function song(id: number, link: string) {
  const html = await fetch(link, { headers: UA, cache: "no-store" }).then((r) => (r.ok ? r.text() : ""), () => "");
  const meta: Record<string, string> = {};
  for (const [tag] of html.matchAll(/<meta\s[^>]*>/gi)) {
    const key = tag.match(/(?:property|name)="([^"]*)"/i)?.[1];
    const value = tag.match(/content="([^"]*)"/i)?.[1];
    if (key && value) meta[key] = value.replace(/&quot;/g, '"').replace(/&#0?39;|&#x27;/g, "'").replace(/&amp;/g, "&");
  }
  const heading = meta["og:title"] ?? "";
  const cut = heading.lastIndexOf(" — ");
  if (cut < 0) return null;
  const title = heading.slice(0, cut).replace(/\s*🅴\s*$/u, "").trim();
  const name = heading.slice(cut + 3).trim();
  const idIn = (v = "") => Number(v.match(/-(\d+)\/?$/)?.[1]) || 0;
  const [albumId, artistId] = [idIn(meta["music:album"]), idIn(meta["music:musician"])];
  const who = artistId ? await artist(artistId, meta["music:musician"]) : null;
  const release = albumId ? await album(albumId) : null;
  const track = release?.tracks.find((t) => t.id === id);
  const seconds = Number(meta["music:duration"]) || 0;
  const year = (meta["og:description"] ?? "").match(/\b(19|20)\d{2}\b/)?.[0];
  const found = {
    artist: name, artistId,
    title: release?.title ?? title, single: release?.single ?? true,
    cover: release?.cover || abs(meta["og:image"]),
    date: release?.date ?? (year ? `${year}-01-01` : null),
    tracks: [track ?? { id, title, length: seconds ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : "", lyrics: "", guests: [] as string[] }],
  };
  return { artist: who?.info ?? { name, photo: "", bio: "" }, albums: [found] };
}

export async function GET(req: Request) {
  if (!(await isAdmin(req.headers.get("authorization") ?? ""))) return fail("Bu işlem için yönetici girişi gerekiyor.", 401);
  const q = new URL(req.url).searchParams;
  const mode = q.get("mode") ?? "";
  const kind = mode === "profile" || mode === "all" ? "artist" : "album";
  let link: URL;
  try { link = new URL((q.get("url") ?? "").trim()); } catch { return fail("Geçerli bir link yapıştır."); }
  const idOf = (type: string) => Number(link.pathname.match(new RegExp(`^/${type}/(?:[^/]*-)?(\\d+)/?$`))?.[1]);
  if (mode === "song" && link.protocol === "https:" && link.hostname === "soundloop.app" && idOf("song")) {
    const found = await song(idOf("song"), link.href);
    return found ? NextResponse.json(found) : fail("SoundLoop'tan şarkı bilgisi alınamadı.", 502);
  }
  const id = idOf(kind);
  if (link.protocol !== "https:" || link.hostname !== "soundloop.app" || !id)
    return fail(`Bu seçenek için https://soundloop.app/${mode === "song" ? "song" : kind}/… linki gerekiyor.`);

  if (kind === "album") {
    const found = await album(id);
    if (!found) return fail("SoundLoop'tan yayın bilgisi alınamadı.", 502);
    const who = found.artistId ? await artist(found.artistId, "") : null;
    return NextResponse.json({ artist: who?.info ?? { name: found.artist, photo: "", bio: "" }, albums: [found] });
  }
  const who = await artist(id, link.href);
  if (!who) return fail("SoundLoop'tan sanatçı bilgisi alınamadı.", 502);
  if (mode === "profile") return NextResponse.json({ artist: who.info, albums: [] });
  const live = who.albums.filter((a) => a.status === "live" && !a.preRelease).slice(0, 60);
  const albums = [];
  for (let i = 0; i < live.length; i += 5) albums.push(...(await Promise.all(live.slice(i, i + 5).map((a) => album(a.id)))));
  return NextResponse.json({ artist: who.info, albums: albums.filter(Boolean), missed: albums.filter((a) => !a).length });
}
