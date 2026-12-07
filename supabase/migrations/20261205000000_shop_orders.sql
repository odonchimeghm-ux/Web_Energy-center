-- =========================================================
-- Сайтын сагсны захиалга (Byl checkout-оор төлнө).
-- Нэвтрээгүй хүн ч захиална, нэг захиалгад олон бараа байна — тиймээс
-- сургалтын эрхэд зориулсан public.orders-оос тусдаа.
--
-- Урсгал: /api/checkout мөр үүсгэнэ (pending) → Byl-ийн төлбөрийн хуудас →
-- /api/byl-webhook (checkout.completed) мөрийг paid болгоно.
-- Бичих эрх зөвхөн сервер (service role) болон админд. anon огт хандахгүй.
-- =========================================================

create table public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  -- Byl-д client_reference_id болж очно (48 тэмдэгт хүртэл)
  order_no text not null unique check (order_no ~ '^[A-Z0-9]{6,48}$'),
  -- [{ id, name, variant, qty, price }] — захиалах үеийн үнэ хадгалагдана
  items jsonb not null check (
    jsonb_typeof(items) = 'array'
    and jsonb_array_length(items) between 1 and 20
    and pg_column_size(items) < 20000
  ),
  -- Манай мэдээллийн сангаас тооцсон нийт дүн (хөнгөлөлтөөс өмнө)
  amount integer not null check (amount > 0),
  -- Byl-ийн amount_total: бодитоор төлсөн дүн (хөнгөлөлтийн кодын дараа)
  amount_paid numeric(12, 2) check (amount_paid >= 0),
  customer_name text not null check (char_length(customer_name) between 1 and 60),
  customer_phone text not null check (char_length(customer_phone) between 1 and 20),
  customer_email text not null default '' check (char_length(customer_email) <= 80),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled', 'expired')),
  byl_checkout_id bigint unique,
  byl_event_id bigint,
  -- Byl-ийн coupon_codes: хэрэглэсэн хөнгөлөлтийн код
  promo_codes jsonb not null default '[]'::jsonb check (jsonb_typeof(promo_codes) = 'array'),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index shop_orders_created_idx on public.shop_orders (created_at desc);
create index shop_orders_status_idx on public.shop_orders (status);

create trigger shop_orders_touch before update on public.shop_orders
  for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------
alter table public.shop_orders enable row level security;

-- Админ харна, засна, устгана. Шинэ мөрийг зөвхөн сервер (RLS-ийг алгасдаг service role) үүсгэнэ.
create policy "shop_orders: админ унших" on public.shop_orders
  for select to authenticated using ((select public.is_admin()));
create policy "shop_orders: админ засах" on public.shop_orders
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "shop_orders: админ устгах" on public.shop_orders
  for delete to authenticated using ((select public.is_admin()));

revoke all on public.shop_orders from anon;
revoke insert, truncate on public.shop_orders from authenticated;
