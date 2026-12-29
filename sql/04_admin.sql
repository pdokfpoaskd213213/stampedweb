-- stamped · tek admin hesabı
-- ÖNCE: Supabase > Authentication > Users > Add user:
--   Email: admin@stamped.local   (sitede kullanıcı adı "admin" olur)
--   Password: belirlediğiniz şifre, "Auto Confirm User" işaretli
-- SONRA: bu dosyayı SQL Editor'da çalıştırın.

begin;

do $$
declare admin_email text := 'admin@stamped.local';
begin
  insert into public.admins (user_id)
    select id from auth.users where lower(email) = lower(admin_email)
    on conflict do nothing;
  if not exists (select 1 from public.admins a join auth.users u on u.id = a.user_id where lower(u.email) = lower(admin_email)) then
    raise exception 'Bu e-postayla kullanıcı bulunamadı: %', admin_email;
  end if;
end $$;

-- GTA World girişi bağlanana kadar yorum ve yanıtı yalnızca admin ekleyebilir.
-- Biri API üzerinden kendine hesap açsa bile yazamaz.
create or replace function public.is_member() returns boolean
language sql stable set search_path = '' as $$
  select public.is_admin()
$$;

-- adminin yazdıkları onay beklemeden yayınlanır
create or replace function public.moderate_new() returns trigger
language plpgsql security definer set search_path = '' as $$
declare who text;
begin
  if auth.uid() is null or not public.is_admin() then return new; end if;

  new.user_id := auth.uid();
  who := coalesce(nullif(trim(left(auth.jwt() -> 'user_metadata' ->> 'display_name', 40)), ''), 'Admin');
  if tg_table_name = 'annotations' then
    new.author_name := who;
    new.status := 'approved';
  else
    new.author := who;
    new.status := 'visible';
  end if;
  return new;
end $$;

commit;
