-- stamped · profil: fotoğraf, hakkımda, bir kez değiştirilebilen kullanıcı adı
-- 01-05'ten sonra SQL Editor'da bir kez çalıştırın.

begin;

create table public.profiles (
  user_id uuid primary key references auth.users on delete cascade,
  display_name text not null check (length(display_name) between 1 and 40),
  avatar_url text not null default '' check (avatar_url = '' or avatar_url ~ '^https://i\.imgur\.com/[A-Za-z0-9]{5,10}\.(jpg|jpeg|png|gif|webp)$'),
  about text not null default '' check (length(about) <= 300),
  name_changed boolean not null default false
);
create unique index profiles_name on public.profiles (lower(display_name));

-- tabloya doğrudan erişim yok; her şey aşağıdaki fonksiyonlardan geçer
alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;

-- hesabın ilk adı (henüz profil satırı yokken)
create function public.account_name() returns text
language sql stable set search_path = '' as $$
  select coalesce(nullif(trim(left(auth.jwt() -> 'user_metadata' ->> 'display_name', 40)), ''), 'Admin')
$$;

create function public.public_profiles() returns table (display_name text, avatar_url text)
language sql stable security definer set search_path = '' as $$
  select p.display_name, p.avatar_url from public.profiles p where p.avatar_url <> ''
$$;

create function public.my_profile() returns table (display_name text, avatar_url text, about text, name_changed boolean)
language sql stable security definer set search_path = '' as $$
  select coalesce(p.display_name, public.account_name()), coalesce(p.avatar_url, ''),
         coalesce(p.about, ''), coalesce(p.name_changed, false)
  from (select 1) x left join public.profiles p on p.user_id = auth.uid()
  where public.is_member()
$$;

create function public.save_profile(p_avatar text, p_about text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_member() then raise exception 'not_allowed'; end if;
  insert into public.profiles (user_id, display_name, avatar_url, about)
  values (auth.uid(), public.account_name(), coalesce(p_avatar, ''), trim(coalesce(p_about, '')))
  on conflict (user_id) do update set avatar_url = excluded.avatar_url, about = excluded.about;
end $$;

create function public.change_username(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare nm text := trim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
        cur text; used boolean;
begin
  if not public.is_member() then raise exception 'not_allowed'; end if;
  insert into public.profiles (user_id, display_name) values (auth.uid(), public.account_name())
    on conflict (user_id) do nothing;
  -- satır kilidi: aynı anda iki istek hakkı iki kez kullanamasın
  select display_name, name_changed into cur, used from public.profiles where user_id = auth.uid() for update;
  if used then raise exception 'name_used'; end if;
  if nm !~ '^[[:alnum:]][[:alnum:] ._-]{1,28}[[:alnum:]]$' then raise exception 'name_invalid'; end if;
  if nm = cur then raise exception 'name_same'; end if;
  if lower(nm) in ('member', 'isimsiz dinleyici', 'anonymous listener')
     or exists (select 1 from public.contributors where lower(name) = lower(nm))
     or exists (select 1 from public.profiles where lower(display_name) = lower(nm) and user_id <> auth.uid())
     or exists (select 1 from public.annotations where lower(author_name) = lower(nm) and user_id is distinct from auth.uid())
     or exists (select 1 from public.replies where lower(author) = lower(nm) and user_id is distinct from auth.uid())
  then raise exception 'name_taken'; end if;

  update public.profiles set display_name = nm, name_changed = true where user_id = auth.uid();
  -- eski yorum ve yanıtlar da yeni adı gösterir
  update public.annotations set author_name = nm where user_id = auth.uid();
  update public.replies set author = nm where user_id = auth.uid();
end $$;

-- yeni yorum ve yanıtlarda ad artık profilden gelir
create or replace function public.moderate_new() returns trigger
language plpgsql security definer set search_path = '' as $$
declare who text;
begin
  if auth.uid() is null or not public.is_admin() then return new; end if;

  new.user_id := auth.uid();
  who := coalesce((select display_name from public.profiles where user_id = auth.uid()), public.account_name());
  if tg_table_name = 'annotations' then
    new.author_name := who;
    new.status := 'approved';
  else
    new.author := who;
    new.status := 'visible';
  end if;
  return new;
end $$;

revoke execute on function public.my_profile(), public.save_profile(text, text), public.change_username(text) from public, anon;
grant execute on function public.my_profile(), public.save_profile(text, text), public.change_username(text) to authenticated;
grant execute on function public.account_name() to authenticated;
grant execute on function public.public_profiles() to anon, authenticated;

commit;
