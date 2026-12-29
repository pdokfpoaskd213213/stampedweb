-- stamped · profil silme
-- 06_profil.sql'den sonra SQL Editor'da bir kez çalıştırın.

begin;

-- true: hesap silindi · false: admin hesabı, yalnızca profil sıfırlandı
create function public.delete_profile() returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); anon_name text;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then raise exception 'not_allowed'; end if;

  -- verilen oylar geri alınır, sayaçlar düzelir
  update public.annotations a set votes = a.votes - v.value
    from public.votes v where v.user_id = me and v.annotation_id = a.id;
  delete from public.votes where user_id = me;

  -- admin girişi silinmez (site yönetilemez kalırdı); ad değiştirme hakkı geri gelmez
  if public.is_admin() then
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

revoke execute on function public.delete_profile() from public, anon;
grant execute on function public.delete_profile() to authenticated;

commit;
