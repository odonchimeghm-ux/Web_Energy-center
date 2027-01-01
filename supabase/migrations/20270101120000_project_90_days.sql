-- =========================================================
-- Project 90 Days апп (/project-90-days): хэрэглэгчийн хувийн тэмдэглэл, синк.
--
-- Эрх: шинэ бүтэц үүсгэхгүй. Апп нь courses-ийн нэг мөр (kind = 'app'), эрх нь enrollments.
-- Админ «Суралцагчид» хэсгээс одоо байгаа RLS-ээр нээж, хаана.
--
-- p90_records: нэг мөр = нэг бичлэг (өдөр, ажил, гүйлгээ, долоо хоног г.м.).
--   rev  — бичлэгийн хувилбар: өөр төхөөрөмж түрүүлж зассаныг илрүүлнэ
--   seq  — хэрэглэгчийн өөрчлөлтийн дараалал: «сүүлд авснаас хойшхыг» татна
--   mid  — үйлдлийн ID: нэг илгээлт давтагдвал дахин бичигдэхгүй
-- Админ ч бусдын тэмдэглэлийг харахгүй (зориуд бодлого нэмээгүй).
-- =========================================================

alter table public.courses drop constraint courses_kind_check;
alter table public.courses add constraint courses_kind_check
  check (kind in ('course', 'book', 'meeting', 'consult', 'app'));

-- Дангаараа зарагдахгүй (багцад багтдаг) тул үнэ 0: сагсны каталогт орохгүй (lib/products.ts)
insert into public.courses (slug, kind, title, meta, price, published, sort)
values ('project-90-days', 'app', 'Project 90 Days апп', 'Өөрчлөлт 2027 багцад багтана', 0, true, 50)
on conflict (slug) do nothing;

-- Аппын эрх: админ эсвэл эрх нь нээгдсэн хэрэглэгч
create function public.has_app(p_slug text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.courses c
    where c.slug = p_slug and c.kind = 'app' and public.is_enrolled(c.id)
  );
$$;
revoke execute on function public.has_app(text) from public, anon;
grant execute on function public.has_app(text) to authenticated;

create sequence public.p90_seq;
revoke all on sequence public.p90_seq from public, anon, authenticated;

create table public.p90_records (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null check (key ~ '^((day|week|review|todo|tx):[A-Za-z0-9-]{1,60}|habits|goal|block|money|settings)$'),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 100000),
  deleted boolean not null default false,
  rev integer not null default 1,
  seq bigint not null default 0,
  mid uuid,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
create index p90_records_seq_idx on public.p90_records (user_id, seq);

-- rev, seq-ийг клиент өөрөө тогтоож чадахгүй. Түгжээ: нэг хэрэглэгчийн seq нь commit-ийн
-- дарааллаар өснө, тиймээс нөгөө төхөөрөмж ямар ч өөрчлөлтийг алгасахгүй.
create function public.p90_touch()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('p90:' || new.user_id::text, 0));
  if tg_op = 'UPDATE' then
    if new.user_id <> old.user_id or new.key <> old.key then
      raise exception 'p90: түлхүүр өөрчлөгдөхгүй' using errcode = '22023';
    end if;
    new.rev := old.rev + 1;
  else
    new.rev := 1;
  end if;
  new.seq := nextval('public.p90_seq');
  new.updated_at := now();
  if new.deleted then new.data := '{}'::jsonb; end if;
  return new;
end;
$$;
revoke execute on function public.p90_touch() from public, anon, authenticated;
create trigger p90_records_touch before insert or update on public.p90_records
  for each row execute function public.p90_touch();

-- ---------- Row Level Security: зөвхөн өөрийн мөр, зөвхөн эрхтэй үед ----------
alter table public.p90_records enable row level security;
create policy "p90: өөрийн унших" on public.p90_records
  for select to authenticated
  using (user_id = (select auth.uid()) and (select public.has_app('project-90-days')));
create policy "p90: өөрийн нэмэх" on public.p90_records
  for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.has_app('project-90-days')));
create policy "p90: өөрийн засах" on public.p90_records
  for update to authenticated
  using (user_id = (select auth.uid()) and (select public.has_app('project-90-days')))
  with check (user_id = (select auth.uid()) and (select public.has_app('project-90-days')));
create policy "p90: өөрийн устгах" on public.p90_records
  for delete to authenticated
  using (user_id = (select auth.uid()) and (select public.has_app('project-90-days')));

revoke all on public.p90_records from public, anon, authenticated;
grant select, insert, update, delete on public.p90_records to authenticated;

-- ---------- Синк: багц өөрчлөлт хадгалах ----------
-- p_changes: [{ key, data, deleted, base_rev, mid }] (200 хүртэл)
-- Хариу: бичлэг бүрд { key, status, rev, data, deleted }
--   ok       — хадгалагдсан (эсвэл өмнө нь яг энэ үйлдэл хадгалагдсан)
--   conflict — өөр төхөөрөмж түрүүлж зассан: юу ч дарж бичээгүй, серверийн хувилбарыг буцаана
--   rejected — хэлбэр буруу эсвэл хэт урт
-- SECURITY INVOKER: дээрх RLS бүгд үйлчилнэ.
create function public.p90_push(p_changes jsonb)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  c jsonb;
  cur public.p90_records;
  found_row boolean;
  out jsonb := '[]'::jsonb;
  v_key text; v_data jsonb; v_del boolean; v_base integer; v_mid uuid;
begin
  if uid is null or not public.has_app('project-90-days') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_changes is null or jsonb_typeof(p_changes) <> 'array' or jsonb_array_length(p_changes) > 200 then
    raise exception 'bad_request' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('p90:' || uid::text, 0));

  for c in select value from jsonb_array_elements(p_changes) loop
    v_key := c ->> 'key';
    begin
      v_del := coalesce((c ->> 'deleted')::boolean, false);
      v_data := case when v_del then '{}'::jsonb else c -> 'data' end;
      v_base := coalesce((c ->> 'base_rev')::integer, 0);
      v_mid := (c ->> 'mid')::uuid;
      if v_mid is null or v_data is null then raise exception 'bad' using errcode = '22023'; end if;

      select * into cur from public.p90_records r where r.user_id = uid and r.key = v_key;
      found_row := found;

      if not found_row then
        insert into public.p90_records (user_id, key, data, deleted, mid)
        values (uid, v_key, v_data, v_del, v_mid) returning * into cur;
      elsif cur.mid = v_mid or (cur.deleted = v_del and cur.data = v_data) then
        null; -- давтан илгээлт, эсвэл агуулга аль хэдийн ижил
      elsif cur.rev = v_base then
        update public.p90_records r set data = v_data, deleted = v_del, mid = v_mid
        where r.user_id = uid and r.key = v_key returning * into cur;
      else
        out := out || jsonb_build_object('key', v_key, 'status', 'conflict', 'rev', cur.rev, 'data', cur.data, 'deleted', cur.deleted);
        continue;
      end if;
      out := out || jsonb_build_object('key', v_key, 'status', 'ok', 'rev', cur.rev);
    exception
      when check_violation or not_null_violation or invalid_text_representation or invalid_parameter_value or numeric_value_out_of_range then
        out := out || jsonb_build_object('key', v_key, 'status', 'rejected');
    end;
  end loop;
  return out;
end;
$$;
revoke execute on function public.p90_push(jsonb) from public, anon;
grant execute on function public.p90_push(jsonb) to authenticated;
