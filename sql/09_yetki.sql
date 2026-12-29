-- stamped · yetkiler (moderatör, yönetici), hesaplar ve karakterler
-- 08_onay.sql'den sonra SQL Editor'da bir kez çalıştırın.

begin;

create table public.moderators (user_id uuid primary key references auth.users on delete cascade);
create table public.characters (
  id text primary key,
  name text not null check (length(name) between 1 and 60),
  note text not null default '' check (length(note) <= 1000)
);
create table public.character_access (
  character_id text not null references public.characters on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  can_edit boolean not null default false,
  primary key (character_id, user_id)
);

create function public.is_mod() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin() or exists (select 1 from public.moderators where user_id = auth.uid())
$$;

-- moderatörler de yorum yazabilir ve profilini düzenleyebilir
create or replace function public.is_member() returns boolean
language sql stable set search_path = '' as $$
  select public.is_mod()
$$;

create or replace function public.account_name() returns text
language sql stable set search_path = '' as $$
  select coalesce(nullif(trim(left(auth.jwt() -> 'user_metadata' ->> 'display_name', 40)), ''),
    case when public.is_admin() then 'Admin'
         when auth.jwt() ->> 'email' like '%@stamped.local' then split_part(auth.jwt() ->> 'email', '@', 1)
         else 'Member' end)
$$;

create or replace function public.moderate_new() returns trigger
language plpgsql security definer set search_path = '' as $$
declare who text; txt text; words text; trust integer; done integer; waiting integer; flagged boolean; ok boolean;
begin
  if auth.uid() is null then return new; end if;

  new.user_id := auth.uid();
  who := coalesce((select display_name from public.profiles where user_id = auth.uid()), public.account_name());
  if tg_table_name = 'annotations' then
    new.author_name := who;
    txt := new.content || ' ' || array_to_string(new.refs, ' ');
  else
    new.author := who;
    txt := new.body;
  end if;

  if public.is_mod() then
    if tg_table_name = 'annotations' then new.status := 'approved'; else new.status := 'visible'; end if;
    return new;
  end if;

  -- normal kullanıcı: oy, tarih ve öne çıkarma sunucuda belirlenir
  new.votes := 0;
  new.created_at := now();
  if tg_table_name = 'annotations' then
    new.contributor_id := null;
    new.featured := false;
    new.detached := false;
  end if;

  select (select count(*) from public.annotations where user_id = auth.uid() and status in ('pending', 'flagged'))
       + (select count(*) from public.replies where user_id = auth.uid() and status in ('pending', 'flagged'))
    into waiting;
  if waiting >= 20 then raise exception 'too many pending submissions'; end if;

  select value ->> 'flagWords',
         case when value ->> 'trustAfter' ~ '^[0-9]{1,4}$' then (value ->> 'trustAfter')::integer else 5 end
    into words, trust from public.site_content where key = 'settings';
  trust := coalesce(trust, 5);

  flagged := exists (
    select 1 from unnest(string_to_array(coalesce(words, ''), ',')) w
    where trim(w) <> '' and position(lower(trim(w)) in lower(txt)) > 0
  );
  select (select count(*) from public.annotations where user_id = auth.uid() and status = 'approved')
       + (select count(*) from public.replies where user_id = auth.uid() and status = 'visible')
    into done;
  ok := trust > 0 and done >= trust; -- 0: her şey onaydan geçer

  if flagged then new.status := 'flagged';
  elsif not ok then new.status := 'pending';
  elsif tg_table_name = 'annotations' then new.status := 'approved';
  else new.status := 'visible';
  end if;
  return new;
end $$;

-- moderatör bekleyenleri görebilir; değiştirmesi yalnızca aşağıdaki fonksiyonla
create policy mod_read on public.annotations for select to authenticated using (public.is_mod());
create policy mod_read on public.replies for select to authenticated using (public.is_mod());

create function public.set_comment_status(p_kind text, p_id text, p_to text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_mod() then raise exception 'not_allowed'; end if;
  if p_to not in ('ok', 'rejected', 'hidden') then raise exception 'invalid'; end if;
  if p_kind = 'annotations' then
    update public.annotations set status = case when p_to = 'ok' then 'approved' else p_to end where id = p_id;
  elsif p_kind = 'replies' then
    update public.replies set status = case when p_to = 'ok' then 'visible' else p_to end where id = p_id;
  end if;
end $$;

create function public.list_accounts() returns table (user_id uuid, username text, display_name text, role text)
language sql stable security definer set search_path = '' as $$
  select u.id, split_part(u.email, '@', 1)::text, coalesce(p.display_name, ''),
    case when a.user_id is not null then 'admin' when m.user_id is not null then 'moderator' else 'user' end
  from auth.users u
  left join public.profiles p on p.user_id = u.id
  left join public.admins a on a.user_id = u.id
  left join public.moderators m on m.user_id = u.id
  where public.is_admin() and coalesce(u.email, '') <> ''
  order by 2
$$;

-- kendi yetkini değiştiremezsin: site yöneticisiz kalmasın
create function public.set_role(p_user uuid, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() or p_user = auth.uid() then raise exception 'not_allowed'; end if;
  if p_role not in ('user', 'moderator', 'admin') then raise exception 'invalid'; end if;
  delete from public.admins where user_id = p_user;
  delete from public.moderators where user_id = p_user;
  if p_role = 'admin' then insert into public.admins (user_id) values (p_user);
  elsif p_role = 'moderator' then insert into public.moderators (user_id) values (p_user);
  end if;
end $$;

create function public.set_character_access(p_character text, p_user uuid, p_level text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'not_allowed'; end if;
  if p_level not in ('none', 'view', 'edit') then raise exception 'invalid'; end if;
  delete from public.character_access where character_id = p_character and user_id = p_user;
  if p_level <> 'none' then
    insert into public.character_access values (p_character, p_user, p_level = 'edit');
  end if;
end $$;

-- yetkili hesapta "profili sil" yalnızca profili sıfırlar
create or replace function public.delete_profile() returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); anon_name text;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'not_allowed'; end if;

  -- verilen oylar geri alınır, sayaçlar düzelir
  update public.annotations a set votes = a.votes - v.value
    from public.votes v where v.user_id = me and v.annotation_id = a.id;
  delete from public.votes where user_id = me;

  -- yetkili hesapların girişi silinmez; ad değiştirme hakkı geri gelmez
  if public.is_mod() then
    update public.profiles set display_name = public.account_name(), avatar_url = '', about = '' where user_id = me;
    update public.annotations set author_name = public.account_name() where user_id = me;
    update public.replies set author = public.account_name() where user_id = me;
    return false;
  end if;

  select coalesce(nullif(value ->> 'defaultName', ''), 'İsimsiz dinleyici') into anon_name
    from public.site_content where key = 'settings';
  anon_name := coalesce(anon_name, 'İsimsiz dinleyici');

  -- yayınlanmamışlar silinir, yayınlananlar isimsiz kalır
  delete from public.replies where user_id = me and status in ('pending', 'flagged', 'rejected');
  delete from public.annotations where user_id = me and status in ('pending', 'flagged', 'rejected');
  update public.replies set author = anon_name, user_id = null where user_id = me;
  update public.annotations set author_name = anon_name, contributor_id = null, user_id = null where user_id = me;

  delete from auth.users where id = me; -- profiles satırı da birlikte silinir
  return true;
end $$;

alter table public.moderators enable row level security;
alter table public.characters enable row level security;
alter table public.character_access enable row level security;
revoke all on public.moderators, public.characters, public.character_access from anon, authenticated;
grant select, insert, update, delete on public.characters to authenticated;
grant select on public.character_access to authenticated;
create policy admin_all on public.characters for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy read_granted on public.characters for select to authenticated
  using (exists (select 1 from public.character_access x where x.character_id = id and x.user_id = auth.uid()));
create policy read_access on public.character_access for select to authenticated using (public.is_admin() or user_id = auth.uid());

revoke execute on function public.set_comment_status(text, text, text), public.list_accounts(), public.set_role(uuid, text),
  public.set_character_access(text, uuid, text) from public, anon;
grant execute on function public.set_comment_status(text, text, text), public.list_accounts(), public.set_role(uuid, text),
  public.set_character_access(text, uuid, text) to authenticated;
grant execute on function public.is_mod() to anon, authenticated;

commit;
