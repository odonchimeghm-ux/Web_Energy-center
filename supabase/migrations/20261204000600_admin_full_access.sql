-- =========================================================
-- Админ хуудаснаас мэдээллийн сангийн бүх хүснэгтийг засах эрх (зөвхөн админд).
-- Агуулгын хүснэгтүүд (courses, modules, lessons, lesson_content, lesson_media) аль хэдийн
-- «админ: бүгд» бодлоготой. Энд үлдсэн хүснэгтүүдэд нэмнэ. Энгийн хэрэглэгчийн эрх хэвээр.
-- =========================================================

-- Админууд: бусад админыг харах, нэмэх, хасах (өөрийгөө хасаж түгжигдэхгүй)
create policy "admins: админ унших" on public.admins
  for select to authenticated using ((select public.is_admin()));
create policy "admins: админ нэмэх" on public.admins
  for insert to authenticated with check ((select public.is_admin()));
create policy "admins: админ хасах" on public.admins
  for delete to authenticated using ((select public.is_admin()) and user_id <> (select auth.uid()));

-- Сургалтын эрх: засах (нэмэх, хасах бодлого өмнө нь бий)
create policy "enrollments: админ засах" on public.enrollments
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Суралцагчдын явц, хариулт
create policy "progress: админ" on public.progress
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "answers: админ" on public.answers
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Төлбөрийн захиалга: админ засах, устгах (шинээр үүсгэхийг сервер хийнэ)
grant update, delete on public.orders to authenticated;
create policy "orders: админ засах" on public.orders
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "orders: админ устгах" on public.orders
  for delete to authenticated using ((select public.is_admin()));
