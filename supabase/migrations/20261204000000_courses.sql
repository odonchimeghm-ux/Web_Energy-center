-- =========================================================
-- Онлайн сургалт: хүснэгтүүд ба Row Level Security
-- Бүх хүснэгтэд RLS асаалттай. Хэрэглэгч зөвхөн өөрийн өгөгдлийг харна.
-- orders/enrollments-д бичих эрх зөвхөн сервер (service role) болон админд.
-- Видеоны ID (lesson_media) хөтчөөс огт уншигдахгүй — зөвхөн сервер.
-- =========================================================

-- ---------- Админ ----------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ---------- Сургалт ----------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  title text not null,
  subtitle text not null default '',
  meta text not null default '',          -- "7 өдөр · 10 хичээл"
  description text not null default '',
  price integer not null check (price >= 0),
  image_url text not null default '',
  published boolean not null default false,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  position integer not null,
  label text not null default '',          -- "Эхлэл"
  title text not null,
  summary text not null default '',
  points text[] not null default '{}',
  unique (course_id, position)
);

-- Нийтэд харагдах хэсэг: цэсэнд нэр, төрөл, хугацаа (видеогүй, агуулгагүй)
create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  module_id uuid not null references public.modules (id) on delete cascade,
  position integer not null,
  kind text not null default 'video' check (kind in ('video', 'practice')),
  title text not null,
  duration_min integer check (duration_min is null or duration_min between 0 and 600),
  is_preview boolean not null default false,  -- үнэгүй үзүүлэх хичээл
  published boolean not null default true,
  created_at timestamptz not null default now(),
  unique (module_id, position)
);

-- Эрхтэй хүнд л харагдах агуулга: тайлбар, асуулт, материалын жагсаалт
create table public.lesson_content (
  lesson_id uuid primary key references public.lessons (id) on delete cascade,
  description text not null default '',
  questions jsonb not null default '[]'::jsonb check (jsonb_typeof(questions) = 'array'),
  attachments jsonb not null default '[]'::jsonb check (jsonb_typeof(attachments) = 'array'),
  updated_at timestamptz not null default now()
);

-- Видео: зөвхөн сервер (service role) уншина; админ засна
create table public.lesson_media (
  lesson_id uuid primary key references public.lessons (id) on delete cascade,
  provider text not null check (provider in ('bunny', 'vimeo')),
  video_id text not null check (length(video_id) between 1 and 200),
  updated_at timestamptz not null default now()
);

-- ---------- Худалдан авалт ба эрх ----------
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete restrict,
  amount integer not null check (amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  sender_invoice_no text not null unique,
  invoice_id text unique,
  qpay_payment_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.enrollments (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  source text not null check (source in ('qpay', 'manual')),
  order_id uuid references public.orders (id) on delete set null,
  granted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

-- ---------- Явц ба хариулт ----------
create table public.progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz,
  last_seen_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table public.answers (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 20000),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- Гадаад түлхүүрийн индекс
create index on public.modules (course_id);
create index on public.lessons (course_id);
create index on public.lessons (module_id);
create index on public.orders (user_id);
create index on public.orders (course_id);
create index on public.enrollments (course_id);
create index on public.enrollments (order_id);
create index on public.enrollments (granted_by);
create index on public.progress (lesson_id);
create index on public.answers (lesson_id);

-- ---------- Туслах функцууд ----------
create function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;

create function public.is_enrolled(p_course uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.enrollments e
    where e.user_id = (select auth.uid()) and e.course_id = p_course
  );
$$;

-- Хичээлийн агуулгыг үзэх эрх: админ, эрхтэй хэрэглэгч, эсвэл үнэгүй хичээл
create function public.can_view_lesson(p_lesson uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.is_admin() or exists (
    select 1 from public.lessons l
    join public.courses c on c.id = l.course_id
    where l.id = p_lesson
      and c.published and l.published
      and (l.is_preview or public.is_enrolled(l.course_id))
  );
$$;

revoke execute on function public.is_admin(), public.is_enrolled(uuid), public.can_view_lesson(uuid) from public, anon;
grant execute on function public.is_admin(), public.is_enrolled(uuid), public.can_view_lesson(uuid) to authenticated;

create function public.touch_updated_at()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger courses_touch before update on public.courses for each row execute function public.touch_updated_at();
create trigger lesson_content_touch before update on public.lesson_content for each row execute function public.touch_updated_at();
create trigger lesson_media_touch before update on public.lesson_media for each row execute function public.touch_updated_at();
create trigger answers_touch before update on public.answers for each row execute function public.touch_updated_at();

-- Хичээлийн course_id нь модулийнхтэй таарах ёстой
create function public.lessons_check_course()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if not exists (select 1 from public.modules m where m.id = new.module_id and m.course_id = new.course_id) then
    raise exception 'lesson.course_id нь module-ийн course_id-тай таарахгүй байна';
  end if;
  return new;
end;
$$;
create trigger lessons_check_course before insert or update on public.lessons
  for each row execute function public.lessons_check_course();

-- ---------- Row Level Security ----------
alter table public.admins enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_content enable row level security;
alter table public.lesson_media enable row level security;
alter table public.orders enable row level security;
alter table public.enrollments enable row level security;
alter table public.progress enable row level security;
alter table public.answers enable row level security;

-- admins: хэрэглэгч өөрийгөө админ эсэхийг л харна
create policy "admins: өөрийн мөр" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- courses / modules / lessons: нийтлэгдсэнийг бүгд харна, админ бүгдийг засна
create policy "courses: нийтлэгдсэн" on public.courses
  for select to anon, authenticated using (published);
create policy "courses: админ" on public.courses
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "modules: нийтлэгдсэн" on public.modules
  for select to anon, authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and c.published));
create policy "modules: админ" on public.modules
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "lessons: нийтлэгдсэн" on public.lessons
  for select to anon, authenticated
  using (published and exists (select 1 from public.courses c where c.id = course_id and c.published));
create policy "lessons: админ" on public.lessons
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- lesson_content: эрхтэй хүн
create policy "lesson_content: эрхтэй" on public.lesson_content
  for select to authenticated using (public.can_view_lesson(lesson_id));
create policy "lesson_content: админ" on public.lesson_content
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- lesson_media: зөвхөн админ (сервер service role-оор RLS-ийг алгасна)
create policy "lesson_media: админ" on public.lesson_media
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- orders: өөрийн захиалгаа харна; үүсгэх/өөрчлөхийг зөвхөн сервер
create policy "orders: өөрийн" on public.orders
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

-- enrollments: өөрийн эрхээ харна; гараар эрх нээх/хаахыг админ
create policy "enrollments: өөрийн" on public.enrollments
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "enrollments: админ нэмэх" on public.enrollments
  for insert to authenticated
  with check ((select public.is_admin()) and source = 'manual' and granted_by = (select auth.uid()));
create policy "enrollments: админ хасах" on public.enrollments
  for delete to authenticated using ((select public.is_admin()));

-- progress / answers: зөвхөн өөрийн, зөвхөн үзэх эрхтэй хичээлд
create policy "progress: өөрийн унших" on public.progress
  for select to authenticated using (user_id = (select auth.uid()));
create policy "progress: өөрийн нэмэх" on public.progress
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public.can_view_lesson(lesson_id));
create policy "progress: өөрийн засах" on public.progress
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.can_view_lesson(lesson_id));

create policy "answers: өөрийн унших" on public.answers
  for select to authenticated using (user_id = (select auth.uid()));
create policy "answers: өөрийн нэмэх" on public.answers
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public.can_view_lesson(lesson_id));
create policy "answers: өөрийн засах" on public.answers
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.can_view_lesson(lesson_id));

-- anon (нэвтрээгүй) хэрэглэгчид хувийн хүснэгтүүдэд ямар ч эрхгүй
revoke all on public.admins, public.lesson_content, public.lesson_media, public.orders,
  public.enrollments, public.progress, public.answers from anon;
-- Нийтийн хүснэгтэд anon зөвхөн уншина
revoke insert, update, delete, truncate on public.courses, public.modules, public.lessons from anon;
-- Нэвтэрсэн хэрэглэгч orders-т бичихгүй (сервер бичнэ)
revoke insert, update, delete on public.orders from authenticated;
-- TRUNCATE-д RLS үйлчилдэггүй тул хэнд ч өгөхгүй
revoke truncate on public.admins, public.courses, public.modules, public.lessons, public.lesson_content,
  public.lesson_media, public.orders, public.enrollments, public.progress, public.answers from anon, authenticated;
