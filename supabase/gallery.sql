-- NATA SWESWI: customer gallery. Run once in Supabase -> SQL Editor -> Run.
create table if not exists public.gallery (
  id         uuid primary key default gen_random_uuid(),
  image_url  text not null,
  caption    text default '',
  visible    boolean not null default true,
  sort       bigint not null default 0,
  created_at timestamptz not null default now()
);

alter table public.gallery enable row level security;

drop policy if exists "public reads visible gallery" on public.gallery;
create policy "public reads visible gallery" on public.gallery
  for select to anon, authenticated using (visible or public.is_admin());

drop policy if exists "admins manage gallery" on public.gallery;
create policy "admins manage gallery" on public.gallery
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.gallery to anon, authenticated;
grant insert, update, delete on public.gallery to authenticated;
