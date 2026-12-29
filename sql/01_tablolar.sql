-- stamped · tablolar ve güvenlik kuralları
-- Supabase > SQL Editor'a tamamını yapıştırıp bir kez çalıştırın. Sonra 02_veriler.sql.

begin;

create table public.genres (
  id text primary key,
  name text not null
);

create table public.contributors (
  id text primary key,
  name text not null,
  role text not null default 'Visitor',
  bio text not null default '',
  color text not null default '',
  joined timestamptz not null default now()
);

create table public.artists (
  id text primary key,
  name text not null,
  slug text not null,
  genre_ids text[] not null default '{}',
  location text not null default '',
  featured boolean not null default false,
  status text not null default 'draft',
  image text not null default '',
  bio text not null default '',
  about text not null default '',
  created_at timestamptz not null default now()
);

create table public.albums (
  id text primary key,
  artist_id text not null references public.artists on delete cascade,
  title text not null,
  artwork text not null default '',
  release_date date,
  genre_ids text[] not null default '{}',
  status text not null default 'draft',
  song_ids text[] not null default '{}',
  description text not null default '',
  created_at timestamptz not null default now()
);

create table public.songs (
  id text primary key,
  artist_id text not null references public.artists on delete cascade,
  album_id text references public.albums on delete set null,
  title text not null,
  duration text not null default '',
  release_date date,
  genre_id text not null default '',
  views integer not null default 0,
  artwork text not null default '',
  status text not null default 'draft',
  description text not null default '',
  credits jsonb not null default '[]',
  lyrics_text text not null default '',
  created_at timestamptz not null default now()
);

create function public.ok_refs(refs text[]) returns boolean
language sql immutable set search_path = '' as $$
  select coalesce(array_length(refs, 1), 0) <= 5
     and not exists (select 1 from unnest(refs) r where r is null or r !~* '^https?://' or length(r) > 500)
$$;

create table public.annotations (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  song_id text not null references public.songs on delete cascade,
  selected_lyric text not null check (length(selected_lyric) <= 4000),
  start_index integer not null check (start_index >= 0),
  end_index integer not null check (end_index >= start_index),
  content text not null check (length(content) <= 12000),
  contributor_id text references public.contributors on delete set null,
  author_name text not null default '' check (length(author_name) <= 40),
  user_id uuid,
  votes integer not null default 0,
  status text not null default 'pending' check (status in ('pending', 'approved', 'flagged', 'rejected', 'hidden')),
  featured boolean not null default false,
  refs text[] not null default '{}' check (public.ok_refs(refs)),
  detached boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.replies (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{1,40}$'),
  song_id text not null references public.songs on delete cascade,
  annotation_id text references public.annotations on delete cascade,
  author text not null check (length(author) <= 40),
  body text not null check (length(body) between 1 and 800),
  user_id uuid,
  votes integer not null default 0,
  status text not null default 'pending' check (status in ('pending', 'visible', 'flagged', 'rejected', 'hidden')),
  created_at timestamptz not null default now()
);

create table public.collections (
  id text primary key,
  title text not null,
  description text not null default '',
  song_ids text[] not null default '{}'
);

-- ana sayfa düzeni, menü ve site ayarları
create table public.site_content (
  key text primary key,
  value jsonb not null
);

create table public.votes (
  user_id uuid not null,
  annotation_id text not null references public.annotations on delete cascade,
  value smallint not null check (value in (-1, 1)),
  primary key (user_id, annotation_id)
);

-- admin paneli için: buraya eklenen kullanıcı her şeyi yönetebilir
create table public.admins (
  user_id uuid primary key references auth.users on delete cascade
);

create index on public.annotations (song_id);
create index on public.annotations (user_id);
create index on public.replies (song_id);
create index on public.replies (user_id);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

-- Ziyaretçiden gelen her yorum ve yanıt onaya düşer; durum, oy, tarih sunucuda belirlenir.
create function public.moderate_new() returns trigger
language plpgsql security definer set search_path = '' as $$
declare words text; txt text; waiting integer;
begin
  if auth.uid() is null or public.is_admin() then return new; end if;

  select (select count(*) from public.annotations where user_id = auth.uid() and status in ('pending', 'flagged'))
       + (select count(*) from public.replies where user_id = auth.uid() and status in ('pending', 'flagged'))
    into waiting;
  if waiting >= 20 then raise exception 'too many pending submissions'; end if;

  new.user_id := auth.uid();
  new.votes := 0;
  new.created_at := now();

  if tg_table_name = 'annotations' then
    new.contributor_id := null;
    new.featured := false;
    new.detached := false;
    txt := new.content || ' ' || array_to_string(new.refs, ' ');
  else
    txt := new.body;
  end if;

  select value ->> 'flagWords' into words from public.site_content where key = 'settings';
  if exists (
    select 1 from unnest(string_to_array(coalesce(words, ''), ',')) w
    where trim(w) <> '' and position(lower(trim(w)) in lower(txt)) > 0
  ) then new.status := 'flagged';
  else new.status := 'pending';
  end if;
  return new;
end $$;

create trigger moderate_new before insert on public.annotations for each row execute function public.moderate_new();
create trigger moderate_new before insert on public.replies for each row execute function public.moderate_new();

-- oy verme: aynı yöne ikinci kez basmak oyu geri alır (değeri istemci 0 gönderir)
create function public.cast_vote(p_annotation text, p_value integer) returns integer
language plpgsql security definer set search_path = '' as $$
declare old_value integer; total integer;
begin
  if auth.uid() is null then raise exception 'sign in required'; end if;
  if p_value is null or p_value not in (-1, 0, 1) then raise exception 'invalid vote'; end if;
  -- satır kilidi: aynı anda gelen oylar sayacı bozmasın
  perform 1 from public.annotations where id = p_annotation and status = 'approved' for update;
  if not found then raise exception 'not found'; end if;

  select value into old_value from public.votes where user_id = auth.uid() and annotation_id = p_annotation;
  if p_value = 0 then
    delete from public.votes where user_id = auth.uid() and annotation_id = p_annotation;
  else
    insert into public.votes values (auth.uid(), p_annotation, p_value)
    on conflict (user_id, annotation_id) do update set value = excluded.value;
  end if;
  update public.annotations set votes = votes + p_value - coalesce(old_value, 0)
    where id = p_annotation returning votes into total;
  return total;
end $$;

create function public.add_view(p_song text) returns void
language sql security definer set search_path = '' as $$
  update public.songs set views = views + 1 where id = p_song and status = 'published'
$$;

create function public.my_annotation_ids() returns setof text
language sql stable security definer set search_path = '' as $$
  select id from public.annotations where user_id = auth.uid()
$$;

-- Erişim kuralları (RLS)
alter table public.genres enable row level security;
alter table public.contributors enable row level security;
alter table public.artists enable row level security;
alter table public.albums enable row level security;
alter table public.songs enable row level security;
alter table public.annotations enable row level security;
alter table public.replies enable row level security;
alter table public.collections enable row level security;
alter table public.site_content enable row level security;
alter table public.votes enable row level security;
alter table public.admins enable row level security;

create policy read_all on public.genres for select using (true);
create policy read_all on public.contributors for select using (true);
create policy read_all on public.collections for select using (true);
create policy read_all on public.site_content for select using (true);
create policy read_published on public.artists for select using (status = 'published');
create policy read_published on public.albums for select using (status = 'published');
create policy read_published on public.songs for select using (status = 'published');
create policy read_visible on public.annotations for select using (status = 'approved' or user_id = auth.uid());
create policy read_visible on public.replies for select using (status = 'visible' or user_id = auth.uid());
create policy insert_own on public.annotations for insert to authenticated
  with check (user_id = auth.uid() and status in ('pending', 'flagged')
    and exists (select 1 from public.songs s where s.id = song_id and s.status = 'published'));
create policy insert_own on public.replies for insert to authenticated
  with check (user_id = auth.uid() and status in ('pending', 'flagged')
    and exists (select 1 from public.songs s where s.id = song_id and s.status = 'published')
    and (annotation_id is null or exists (select 1 from public.annotations a
         where a.id = annotation_id and a.song_id = replies.song_id and a.status = 'approved')));
create policy read_own on public.votes for select to authenticated using (user_id = auth.uid());
create policy read_self on public.admins for select to authenticated using (user_id = auth.uid());

do $$
declare t text;
begin
  foreach t in array array['genres','contributors','artists','albums','songs','annotations','replies','collections','site_content'] loop
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Data API izinleri
revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.genres, public.contributors, public.artists, public.albums, public.songs,
  public.collections, public.site_content to anon, authenticated;
grant insert, update, delete on public.genres, public.contributors, public.artists, public.albums, public.songs,
  public.collections, public.site_content to authenticated;
-- user_id dışarıya açılmaz
grant select (id, song_id, selected_lyric, start_index, end_index, content, contributor_id, author_name, votes, status, featured, refs, detached, created_at)
  on public.annotations to anon, authenticated;
grant select (id, song_id, annotation_id, author, body, votes, status, created_at) on public.replies to anon, authenticated;
grant insert, update, delete on public.annotations, public.replies to authenticated;
grant select on public.votes, public.admins to authenticated;

revoke execute on function public.cast_vote(text, integer), public.my_annotation_ids() from public, anon;
grant execute on function public.cast_vote(text, integer), public.my_annotation_ids() to authenticated;
grant execute on function public.add_view(text), public.is_admin(), public.ok_refs(text[]) to anon, authenticated;

commit;
