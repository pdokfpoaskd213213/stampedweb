-- stamped · onay kuyruğu: belli sayıda onaylı yorumdan sonra onaysız yayın
-- 06_profil.sql ve 07_profil_silme.sql'den sonra SQL Editor'da bir kez çalıştırın.
-- Şu an yalnızca admin yazabildiği için kural, kullanıcı girişi açılınca işlemeye başlar.

begin;

-- profili olmayan normal kullanıcı "Admin" adını almasın
create or replace function public.account_name() returns text
language sql stable set search_path = '' as $$
  select coalesce(nullif(trim(left(auth.jwt() -> 'user_metadata' ->> 'display_name', 40)), ''),
                  case when public.is_admin() then 'Admin' else 'Member' end)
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

  if public.is_admin() then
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

-- durumu artık her zaman tetikleyici belirliyor; kurallar onaysız yayına da izin vermeli
drop policy insert_own on public.annotations;
drop policy insert_own on public.replies;
create policy insert_own on public.annotations for insert to authenticated
  with check (user_id = auth.uid() and status in ('pending', 'flagged', 'approved')
    and exists (select 1 from public.songs s where s.id = song_id and s.status = 'published'));
create policy insert_own on public.replies for insert to authenticated
  with check (user_id = auth.uid() and status in ('pending', 'flagged', 'visible')
    and exists (select 1 from public.songs s where s.id = song_id and s.status = 'published')
    and (annotation_id is null or exists (select 1 from public.annotations a
         where a.id = annotation_id and a.song_id = replies.song_id and a.status = 'approved')));

commit;
