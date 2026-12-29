import { NextResponse } from "next/server";

/* SoundLoop'tan yalnızca veri okur. Yazma işlemi panelde, yönetici oturumuyla yapılır. */
const API = "https://api.soundloop.app/v1/music";
const SITE = "https://soundloop.app";
const UA = { "User-Agent": "StampedBot/1.0 (link preview bot)" };

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const abs = (v: unknown) => (typeof v === "string" && v ? new URL(v, SITE).href : "");
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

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
      title: text(t.title), length: text(t.length),
      lyrics: text(t.lyrics?.text ?? t.lyrics),
      guests: (t.features ?? []).map((f: any) => text(f.name)).filter(Boolean) as string[],
    })),
  };
}

export async function GET(req: Request) {
  if (!(await isAdmin(req.headers.get("authorization") ?? ""))) return fail("Bu işlem için yönetici girişi gerekiyor.", 401);
  const q = new URL(req.url).searchParams;
  const mode = q.get("mode") ?? "";
  const kind = mode === "profile" || mode === "all" ? "artist" : "album";
  let link: URL;
  try { link = new URL((q.get("url") ?? "").trim()); } catch { return fail("Geçerli bir link yapıştır."); }
  const id = Number(link.pathname.match(new RegExp(`^/${kind}/(?:[^/]*-)?(\\d+)/?$`))?.[1]);
  if (link.protocol !== "https:" || link.hostname !== "soundloop.app" || !id)
    return fail(`Bu seçenek için https://soundloop.app/${kind}/… linki gerekiyor.`);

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
