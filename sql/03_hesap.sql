-- stamped · yorum için hesap şartı (oy vermek hesapsız devam eder)
-- 01 ve 02'den sonra SQL Editor'da bir kez çalıştırın.

begin;

create function public.is_member() returns boolean
language sql stable set search_path = '' as $$
  select auth.uid() is not null and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false
$$;
grant execute on function public.is_member() to anon, authenticated;

-- "restrictive": diğer kurallar ne derse desin, anonim oturum yorum/yanıt ekleyemez
create policy members_only on public.annotations as restrictive for insert to authenticated with check (public.is_member());
create policy members_only on public.replies as restrictive for insert to authenticated with check (public.is_member());

-- görünen ad artık formdan değil hesaptan alınır
create or replace function public.moderate_new() returns trigger
language plpgsql security definer set search_path = '' as $$
declare words text; txt text; waiting integer; who text;
begin
  if auth.uid() is null or public.is_admin() then return new; end if;

  select (select count(*) from public.annotations where user_id = auth.uid() and status in ('pending', 'flagged'))
       + (select count(*) from public.replies where user_id = auth.uid() and status in ('pending', 'flagged'))
    into waiting;
  if waiting >= 20 then raise exception 'too many pending submissions'; end if;

  new.user_id := auth.uid();
  new.votes := 0;
  new.created_at := now();
  who := coalesce(nullif(trim(left(auth.jwt() -> 'user_metadata' ->> 'display_name', 40)), ''), 'Member');

  if tg_table_name = 'annotations' then
    new.author_name := who;
    new.contributor_id := null;
    new.featured := false;
    new.detached := false;
    txt := new.content || ' ' || array_to_string(new.refs, ' ');
  else
    new.author := who;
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

commit;
