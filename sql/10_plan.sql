-- Plan/program ve notlar (yalnızca yönetici). 09_yetki.sql'den sonra bir kez çalıştır.
create table public.admin_notes (
  id text primary key,
  kind text not null check (kind in ('plan', 'note')),
  title text not null check (length(title) between 1 and 120),
  body text not null default '' check (length(body) <= 5000),
  due_date date,
  done boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.admin_notes enable row level security;
revoke all on public.admin_notes from anon;
grant select, insert, update, delete on public.admin_notes to authenticated;
create policy admin_all on public.admin_notes for all to authenticated using (public.is_admin()) with check (public.is_admin());
