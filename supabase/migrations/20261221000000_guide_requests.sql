-- =========================================================
-- Үнэгүй дэвтэр татсан хүмүүсийн нэр, имэйл (/shildeg-jil-2027).
-- Бичих эрх зөвхөн сервер (/api/guide-request, service role).
-- Админ харна, засна, устгана. anon огт хандахгүй.
-- =========================================================

create table public.guide_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  email text not null check (char_length(email) between 5 and 80),
  -- Аль дэвтэр: татагдсан файлын нэр
  guide text not null default 'Эргэн дүгнэх нь 2026' check (char_length(guide) between 1 and 80),
  created_at timestamptz not null default now()
);

create index guide_requests_created_idx on public.guide_requests (created_at desc);

alter table public.guide_requests enable row level security;

create policy "guide_requests: админ унших" on public.guide_requests
  for select to authenticated using ((select public.is_admin()));
create policy "guide_requests: админ засах" on public.guide_requests
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "guide_requests: админ устгах" on public.guide_requests
  for delete to authenticated using ((select public.is_admin()));

revoke all on public.guide_requests from anon;
revoke insert, truncate on public.guide_requests from authenticated;
