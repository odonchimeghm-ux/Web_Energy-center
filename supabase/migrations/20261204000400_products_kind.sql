-- =========================================================
-- Сайтын бүх бүтээгдэхүүний нэр, тайлбар, үнийг courses хүснэгтээс уншина (lib/products.ts).
-- kind: course = онлайн сургалт («Миний хичээл»-д харагдана), бусад нь зөвхөн сагсанд.
-- Шинэ мөрүүдийн утга нь lib/catalog.ts-д байсан утгууд (slug = сагсны id).
-- =========================================================

alter table public.courses
  add column kind text not null default 'course'
  check (kind in ('course', 'book', 'meeting', 'consult'));

insert into public.courses (slug, kind, title, meta, price, published, sort)
values
  ('book', 'book', 'Мэдрэлийн тогтолцоогоо чадавхжуулах нь', 'Ном · Б. Болормаа · Хүргэлттэй', 39000, true, 10),
  ('meeting', 'meeting', 'Номтой терапи — бүлгийн уулзалт', '90 минут · Нэг хүний төлбөр', 29000, true, 20),
  ('consult-individual', 'consult', 'Ганцаарчилсан зөвлөгөө', 'Нэг уулзалт · 60–90 минут', 150000, true, 30),
  ('consult-couple', 'consult', 'Гэр бүл (хосын) зөвлөгөө', 'Хоёр хүн хамтдаа · 90–120 минут', 250000, true, 31),
  ('consult-teen', 'consult', 'Өсвөр насныханд зориулсан зөвлөгөө (14–17 нас)', 'Нэг уулзалт · 60–90 минут', 150000, true, 32);
