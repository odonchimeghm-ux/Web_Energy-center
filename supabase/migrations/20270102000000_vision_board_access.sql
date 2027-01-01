-- =========================================================
-- Vision Board 2027 (/my-courses/vision-board): 1 сарын хугацаатай эрх, хувийн самбар, зураг.
--
-- Эрх: одоо байгаа courses + enrollments-ийг ашиглана. Нэмэгдэх нь:
--   courses.access_months   — эрхийн хугацаа (сараар). null = хугацаагүй (бусад сургалт, апп хэвээр)
--   courses.grant_items     — сагсны аль бараа энэ эрхийг өгөх вэ
--   enrollments.expires_at  — дуусах мөч (UTC). null = хугацаагүй
--   shop_orders.user_id     — нэвтэрсэн хүний захиалга: төлбөр баталгаажмагц эрх нь өөрөө нээгдэнэ
--   access_log              — эрх олгосон, сунгасан, цуцалсан бүртгэл. Нэг захиалга нэг л удаа эрх өгнө
-- Хугацааг зөвхөн энэ сервер (now()) тооцно: хөтчийн цаг нөлөөлөхгүй.
-- =========================================================

alter table public.courses
  add column access_months smallint check (access_months between 1 and 120),
  add column grant_items text[] not null default '{}';

alter table public.enrollments
  add column starts_at timestamptz,
  add column expires_at timestamptz,
  add constraint enrollments_period check (expires_at is null or (starts_at is not null and expires_at >= starts_at));

-- Үнэ 0: сагсны каталогийн үнэ lib/shildeg-jil.ts-ээс хэвээр (lib/products.ts 0 үнэтэй мөрийг алгасдаг)
insert into public.courses (slug, kind, title, meta, price, published, sort, access_months, grant_items)
values ('vision-board-2027', 'app', 'Vision Board 2027', '1 сарын эрх', 0, true, 51, 1, '{vision-board-2027,oorchlolt-2027}')
on conflict (slug) do nothing;

-- Хугацаа дууссан эрх эрхэд тооцогдохгүй. Хугацаагүй (null) эрхүүд өмнөх шигээ.
create or replace function public.is_enrolled(p_course uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.enrollments e
    where e.user_id = (select auth.uid()) and e.course_id = p_course
      and (e.expires_at is null or now() < e.expires_at)
  );
$$;

-- ---------- Эрхийн бүртгэл ----------
create table public.access_log (
  id bigint generated always as identity primary key,
  user_id uuid not null,       -- FK биш: хэрэглэгч устсан ч бүртгэл үлдэнэ
  course_id uuid not null references public.courses (id) on delete cascade,
  action text not null check (action in ('grant', 'extend', 'revoke')),
  shop_order_id uuid references public.shop_orders (id) on delete set null,
  actor uuid,                  -- үйлдэл хийсэн админ; null = төлбөр өөрөө (сервер)
  prev_expires_at timestamptz,
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
-- Нэг төлбөр → нэг удаагийн эрх. Давтан webhook, давтан товшилтыг мэдээллийн сан өөрөө хаана.
create unique index access_log_order_once on public.access_log (shop_order_id, course_id) where shop_order_id is not null;
create index access_log_user_idx on public.access_log (user_id, course_id, created_at desc);

alter table public.access_log enable row level security;
create policy "access_log: админ унших" on public.access_log
  for select to authenticated using ((select public.is_admin()));
revoke all on public.access_log from public, anon, authenticated;
grant select on public.access_log to authenticated;

-- ---------- Захиалга ↔ хэрэглэгч ----------
alter table public.shop_orders add column user_id uuid references auth.users (id) on delete set null;
create index shop_orders_user_idx on public.shop_orders (user_id) where user_id is not null;

-- ---------- Эрх олгох, сунгах ----------
-- Хуанлийн 1 сар, Улаанбаатарын өдрөөр. Ижил өдөр байхгүй бол тухайн сарын сүүлийн өдөр (1-р сарын 31 → 2-р сарын 28).
create function public.add_access_months(p_from timestamptz, p_months integer)
returns timestamptz
language sql stable set search_path = ''
as $$
  select (p_from at time zone 'Asia/Ulaanbaatar' + make_interval(months => p_months)) at time zone 'Asia/Ulaanbaatar';
$$;

-- Дотоод функц: хэн ч шууд дуудахгүй. Буцаах нь: 'granted' | 'extended' | 'already'
create function public.apply_access(p_user uuid, p_course uuid, p_order uuid, p_source text, p_actor uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  months integer;
  cur public.enrollments;
  v_start timestamptz; v_end timestamptz; v_active boolean;
begin
  select access_months into months from public.courses where id = p_course;
  if months is null then raise exception 'not_timed' using errcode = '22023'; end if;

  perform pg_advisory_xact_lock(hashtextextended('access:' || p_user::text || p_course::text, 0));
  if p_order is not null and exists (select 1 from public.access_log l where l.shop_order_id = p_order and l.course_id = p_course) then
    return 'already';
  end if;

  select * into cur from public.enrollments e where e.user_id = p_user and e.course_id = p_course for update;
  v_active := found and cur.expires_at > now();
  v_start := case when v_active then cur.starts_at else now() end;
  v_end := public.add_access_months(case when v_active then cur.expires_at else now() end, months);

  perform set_config('energy.access', 'on', true);
  insert into public.enrollments (user_id, course_id, source, granted_by, starts_at, expires_at)
  values (p_user, p_course, p_source, p_actor, v_start, v_end)
  on conflict (user_id, course_id) do update
    set source = excluded.source, granted_by = excluded.granted_by, starts_at = excluded.starts_at, expires_at = excluded.expires_at;
  perform set_config('energy.access', 'off', true);

  insert into public.access_log (user_id, course_id, action, shop_order_id, actor, prev_expires_at, starts_at, expires_at)
  values (p_user, p_course, case when v_active then 'extend' else 'grant' end, p_order, p_actor, cur.expires_at, v_start, v_end);
  return case when v_active then 'extended' else 'granted' end;
end;
$$;
revoke execute on function public.apply_access(uuid, uuid, uuid, text, uuid), public.add_access_months(timestamptz, integer) from public, anon, authenticated;

-- Хугацаатай эрхийг зөвхөн дээрх функцээр өөрчилнө («Мэдээллийн сан» хэсгээс хугацаагүй эрх санамсаргүй нээхээс сэргийлнэ)
create function public.enrollments_guard()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if coalesce(current_setting('energy.access', true), '') <> 'on' and (
    exists (select 1 from public.courses c where c.id = new.course_id and c.access_months is not null)
    or new.expires_at is not null
  ) then
    raise exception 'timed_access: «Суралцагчид» хэсгээс нээнэ' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger enrollments_guard before insert or update on public.enrollments
  for each row execute function public.enrollments_guard();

-- Хугацаатай эрхийн мөрийг шууд устгасан ч бүртгэлд үлдэнэ
create function public.enrollments_log_delete()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if old.expires_at is not null then
    insert into public.access_log (user_id, course_id, action, actor, prev_expires_at, starts_at, expires_at)
    select old.user_id, old.course_id, 'revoke', auth.uid(), old.expires_at, old.starts_at, now()
    where exists (select 1 from public.courses c where c.id = old.course_id);
  end if;
  return old;
end;
$$;
create trigger enrollments_log_delete after delete on public.enrollments
  for each row execute function public.enrollments_log_delete();
revoke execute on function public.enrollments_guard(), public.enrollments_log_delete() from public, anon, authenticated;

-- Төлбөр баталгаажмагц (webhook, order-status, эсвэл админ төлөв зассан) нэг transaction-д эрх олгоно.
-- Эрх олгох явцад алдаа гарвал төлөв ч хадгалагдахгүй, Byl webhook-оо дахин илгээнэ.
create function public.shop_orders_grant()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare c record;
begin
  if new.status = 'paid' and new.user_id is not null then
    for c in
      select id from public.courses
      where access_months is not null
        and exists (select 1 from jsonb_array_elements(new.items) i where i ->> 'id' = any (grant_items))
    loop
      perform public.apply_access(new.user_id, c.id, new.id, 'qpay', null);
    end loop;
  end if;
  return null;
end;
$$;
revoke execute on function public.shop_orders_grant() from public, anon, authenticated;
create trigger shop_orders_grant after insert or update of status on public.shop_orders
  for each row execute function public.shop_orders_grant();

-- ---------- Админ ----------
-- p_order_no: нэвтрэлгүй төлсөн захиалгыг хэрэглэгчид холбож эрх нээнэ. null = өөр аргаар төлсөн.
-- p_expected: админы дэлгэцэд харагдаж байсан дуусах мөч. Давхар товшилтын хоёр дахь нь таарахгүй тул юу ч хийхгүй.
create function public.admin_grant_access(p_user uuid, p_course uuid, p_order_no bigint default null, p_expected timestamptz default null)
returns text
language plpgsql security definer set search_path = ''
as $$
declare o public.shop_orders; cur timestamptz; items text[];
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  if not exists (select 1 from auth.users where id = p_user) then return 'no_user'; end if;

  if p_order_no is not null then
    select * into o from public.shop_orders where short_no = p_order_no for update;
    if not found then return 'order_not_found'; end if;
    if o.status <> 'paid' then return 'order_not_paid'; end if;
    select grant_items into items from public.courses where id = p_course;
    if not exists (select 1 from jsonb_array_elements(o.items) i where i ->> 'id' = any (items)) then return 'order_other_item'; end if;
    if o.user_id is not null and o.user_id <> p_user then return 'order_other_user'; end if;
    if exists (select 1 from public.access_log l where l.shop_order_id = o.id and l.course_id = p_course) then return 'already'; end if;
    update public.shop_orders set user_id = p_user where id = o.id;
    return public.apply_access(p_user, p_course, o.id, 'manual', auth.uid());
  end if;

  perform pg_advisory_xact_lock(hashtextextended('access:' || p_user::text || p_course::text, 0));
  select expires_at into cur from public.enrollments where user_id = p_user and course_id = p_course;
  if cur is distinct from p_expected then return 'stale'; end if;
  return public.apply_access(p_user, p_course, null, 'manual', auth.uid());
end;
$$;

-- Цуцлах: мөрийг устгахгүй, хугацааг нь одоо дуусгана. Хэрэглэгч өмнөх самбараа харж, татаж чадна.
create function public.admin_revoke_access(p_user uuid, p_course uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare cur public.enrollments;
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('access:' || p_user::text || p_course::text, 0));
  select * into cur from public.enrollments where user_id = p_user and course_id = p_course for update;
  if not found or cur.expires_at is null or cur.expires_at <= now() then return 'not_active'; end if;
  perform set_config('energy.access', 'on', true);
  update public.enrollments set expires_at = now() where user_id = p_user and course_id = p_course;
  perform set_config('energy.access', 'off', true);
  insert into public.access_log (user_id, course_id, action, actor, prev_expires_at, starts_at, expires_at)
  values (p_user, p_course, 'revoke', auth.uid(), cur.expires_at, cur.starts_at, now());
  return 'revoked';
end;
$$;
revoke execute on function public.admin_grant_access(uuid, uuid, bigint, timestamptz), public.admin_revoke_access(uuid, uuid) from public, anon;
grant execute on function public.admin_grant_access(uuid, uuid, bigint, timestamptz), public.admin_revoke_access(uuid, uuid) to authenticated;

-- «Суралцагчид» хэсэгт эрхийн хугацаа бас харагдана (бусад нь 20261204000500-тай ижил)
create or replace function public.admin_users(search text default '')
returns table (user_id uuid, email text, name text, created_at timestamptz, last_sign_in_at timestamptz, is_admin boolean, enrollments jsonb)
language plpgsql stable security definer set search_path = ''
as $$
#variable_conflict use_column
declare
  q text := coalesce(trim(search), '');
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return query
  select
    u.id, u.email::text, coalesce(u.raw_user_meta_data ->> 'name', ''), u.created_at, u.last_sign_in_at,
    exists (select 1 from public.admins a where a.user_id = u.id),
    coalesce(
      (select jsonb_agg(jsonb_build_object('course_id', e.course_id, 'source', e.source, 'created_at', e.created_at,
                          'starts_at', e.starts_at, 'expires_at', e.expires_at,
                          'active', e.expires_at is null or now() < e.expires_at)
                        order by e.created_at)
         from public.enrollments e
        where e.user_id = u.id),
      '[]'::jsonb)
  from auth.users u
  where q = ''
     or u.email ilike '%' || q || '%'
     or (u.raw_user_meta_data ->> 'name') ilike '%' || q || '%'
  order by u.created_at desc
  limit 200;
end;
$$;

-- ---------- Үзэх, засах эрх тусдаа ----------
-- state: active (засна) | expired (зөвхөн харна, татна) | none. Үлдсэн хугацааг ч сервер тооцно.
create function public.app_access(p_slug text)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'state', case when public.is_admin() or (e.user_id is not null and (e.expires_at is null or now() < e.expires_at)) then 'active'
                  when e.user_id is not null then 'expired' else 'none' end,
    'admin', public.is_admin(),
    'starts_at', e.starts_at,
    'expires_at', e.expires_at,
    'seconds_left', case when e.expires_at is null then null else greatest(0, extract(epoch from e.expires_at - now())) end)
  from (select 1) one
  left join public.enrollments e
    on e.user_id = (select auth.uid()) and e.course_id = (select c.id from public.courses c where c.slug = p_slug and c.kind = 'app');
$$;

create function public.can_edit_app(p_slug text)
returns boolean
language sql stable security definer set search_path = ''
as $$ select public.app_access(p_slug) ->> 'state' = 'active'; $$;

create function public.can_view_app(p_slug text)
returns boolean
language sql stable security definer set search_path = ''
as $$ select public.app_access(p_slug) ->> 'state' in ('active', 'expired'); $$;

revoke execute on function public.app_access(text), public.can_edit_app(text), public.can_view_app(text) from public, anon;
grant execute on function public.app_access(text), public.can_edit_app(text), public.can_view_app(text) to authenticated;

-- ---------- Самбарын өгөгдөл: хэсэг бүр нэг мөр, зөвхөн өөрчлөгдсөн нь хадгалагдана ----------
create table public.vb_sections (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null check (key in ('profile', 'wishes', 'merges', 'picks', 'boardCfg', 'collage', 'vision', 'goals', 'balance')),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 500000),
  rev integer not null default 1,
  mid uuid,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

create function public.vb_touch()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id; new.key := old.key; new.rev := old.rev + 1;
  else
    new.rev := 1;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
create trigger vb_sections_touch before insert or update on public.vb_sections
  for each row execute function public.vb_touch();

alter table public.vb_sections enable row level security;
create policy "vb: өөрийн унших" on public.vb_sections
  for select to authenticated using (user_id = (select auth.uid()) and (select public.can_view_app('vision-board-2027')));
create policy "vb: өөрийн нэмэх" on public.vb_sections
  for insert to authenticated with check (user_id = (select auth.uid()) and (select public.can_edit_app('vision-board-2027')));
create policy "vb: өөрийн засах" on public.vb_sections
  for update to authenticated
  using (user_id = (select auth.uid()) and (select public.can_edit_app('vision-board-2027')))
  with check (user_id = (select auth.uid()) and (select public.can_edit_app('vision-board-2027')));
create policy "vb: өөрийн устгах" on public.vb_sections
  for delete to authenticated using (user_id = (select auth.uid()) and (select public.can_edit_app('vision-board-2027')));
revoke all on public.vb_sections from public, anon, authenticated;
grant select, insert, update, delete on public.vb_sections to authenticated;

-- p_changes: [{ key, data, base_rev, mid }]. Хариу: [{ key, status: ok|conflict|rejected, rev, data?, mid? }]
-- conflict: өөр төхөөрөмж түрүүлж зассан — дарж бичихгүй, серверийн хувилбарыг буцаана.
create function public.vb_push(p_changes jsonb)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  c jsonb; cur public.vb_sections; out jsonb := '[]'::jsonb; v_key text; v_mid uuid; v_base integer;
begin
  if uid is null or not public.can_edit_app('vision-board-2027') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_changes is null or jsonb_typeof(p_changes) <> 'array' or jsonb_array_length(p_changes) > 20 then
    raise exception 'bad_request' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('vb:' || uid::text, 0));
  for c in select value from jsonb_array_elements(p_changes) loop
    v_key := c ->> 'key';
    begin
      v_mid := (c ->> 'mid')::uuid; v_base := coalesce((c ->> 'base_rev')::integer, 0);
      select * into cur from public.vb_sections s where s.user_id = uid and s.key = v_key;
      if not found then
        insert into public.vb_sections (user_id, key, data, mid) values (uid, v_key, c -> 'data', v_mid) returning * into cur;
      elsif cur.mid = v_mid or cur.data = c -> 'data' then
        null;
      elsif cur.rev = v_base then
        update public.vb_sections s set data = c -> 'data', mid = v_mid where s.user_id = uid and s.key = v_key returning * into cur;
      else
        out := out || jsonb_build_object('key', v_key, 'status', 'conflict', 'rev', cur.rev, 'data', cur.data, 'mid', cur.mid);
        continue;
      end if;
      out := out || jsonb_build_object('key', v_key, 'status', 'ok', 'rev', cur.rev);
    exception
      when check_violation or not_null_violation or invalid_text_representation or numeric_value_out_of_range then
        out := out || jsonb_build_object('key', v_key, 'status', 'rejected');
    end;
  end loop;
  return out;
end;
$$;
revoke execute on function public.vb_push(jsonb), public.vb_touch() from public, anon;
grant execute on function public.vb_push(jsonb) to authenticated;

-- ---------- Хувийн зураг: private bucket, <user_id>/<зураг>.jpg ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vision-board', 'vision-board', false, 3145728, '{image/jpeg}')
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Нэг хэрэглэгчийн зургийн тоо (сангийн багтаамжийг хамгаална)
create function public.vb_image_count()
returns bigint
language sql stable security definer set search_path = ''
as $$
  select count(*) from storage.objects o
  where o.bucket_id = 'vision-board' and o.name like (select auth.uid())::text || '/%';
$$;
revoke execute on function public.vb_image_count() from public, anon;
grant execute on function public.vb_image_count() to authenticated;

-- Signed URL-ийг Storage зөвхөн select бодлогоор зөвшөөрөгдсөн файлд олгоно
create policy "vb зураг: өөрийн унших" on storage.objects
  for select to authenticated
  using (bucket_id = 'vision-board' and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.can_view_app('vision-board-2027')));
create policy "vb зураг: өөрийн нэмэх" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'vision-board' and name ~ ('^' || (select auth.uid())::text || '/[A-Za-z0-9_-]{1,60}\.jpg$')
    and (select public.can_edit_app('vision-board-2027')) and (select public.vb_image_count()) < 300);
create policy "vb зураг: өөрийн устгах" on storage.objects
  for delete to authenticated
  using (bucket_id = 'vision-board' and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select public.can_edit_app('vision-board-2027')));
