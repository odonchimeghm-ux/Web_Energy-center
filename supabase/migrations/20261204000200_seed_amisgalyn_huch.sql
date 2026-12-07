-- =========================================================
-- "Амьсгалын хүч" сургалтын анхны агуулга (хэрэглэгчийн баталсан хуваарь)
-- Өдөр бүр: 1 сэдэв (видео) + 1 дадал (видео). 6-р өдөр сэдэвгүй, 2 дадалтай.
-- 2, 4, 6-р өдрийн төгсгөлд богино асуулт (асуултуудыг багш дараа оруулна).
-- Сэдвийн хичээлүүдийн хугацаа, тайлбар одоогоор тодорхойгүй тул хоосон.
-- Видео (lesson_media) нь Bunny Stream-д байршуулсны дараа админаас нэмэгдэнэ.
-- =========================================================

insert into public.courses (slug, title, subtitle, meta, description, price, image_url, published, sort)
values ('amisgalyn-huch', 'Амьсгалын хүч', 'Тайвшруулах амьсгалын 8 арга', '7 өдөр · 14 хичээл', '',
        49000, 'assets/training/hero-lake.jpg', true, 1);

-- Өдрүүд (модуль). Гарчиг нь тухайн өдрийн сэдэв; 6-р өдөр сэдэвгүй тул дадлуудын нэр.
insert into public.modules (course_id, position, label, title)
select c.id, d.position, '', d.title
from public.courses c,
  (values
    (1, 'Бид яагаад амьсгалдаг вэ?'),
    (2, 'Амьсгалын дадал гэж юу вэ, ямар ач тустай вэ?'),
    (3, 'Амьсгалын дадлын түүх, үүсэл гарал'),
    (4, 'Амьсгалын дадлыг аюулгүй хийх зарчим'),
    (5, 'Анхан шатны 8 төрлийн амьсгалын дадал'),
    (6, 'Анзаарч амьсгалах, уруулаа жимийж амьсгалах'),
    (7, 'Эдгээр дадлыг өдөр тутмын амьдралдаа хэвшүүлэх арга зам')
  ) as d(position, title)
where c.slug = 'amisgalyn-huch';

-- Хичээлүүд: (өдөр, дараалал, төрөл, нэр, хугацаа минутаар)
insert into public.lessons (course_id, module_id, position, kind, title, duration_min)
select m.course_id, m.id, l.position, l.kind, l.title, l.duration_min
from public.modules m
join public.courses c on c.id = m.course_id and c.slug = 'amisgalyn-huch'
join (values
    (1, 1, 'video',    'Бид яагаад амьсгалдаг вэ?', null::integer),
    (1, 2, 'video',    'Хайрцган амьсгал', 20),
    (2, 1, 'video',    'Амьсгалын дадал гэж юу вэ, ямар ач тустай вэ?', null),
    (2, 2, 'video',    'Жигд амьсгал', 11),
    (2, 3, 'practice', 'Богино асуулт', null),
    (3, 1, 'video',    'Амьсгалын дадлын түүх, үүсэл гарал', null),
    (3, 2, 'video',    'Хэвлийн (диафрагмын) амьсгал', 10),
    (4, 1, 'video',    'Амьсгалын дадлыг аюулгүй хийх зарчим', null),
    (4, 2, 'video',    '4-7-8 амьсгал', 11),
    (4, 3, 'practice', 'Богино асуулт', null),
    (5, 1, 'video',    'Анхан шатны 8 төрлийн амьсгалын дадал', null),
    (5, 2, 'video',    'Резонансын амьсгал', 11),
    (6, 1, 'video',    'Анзаарч амьсгалах', 11),
    (6, 2, 'video',    'Уруулаа жимийж амьсгалах', 9),
    (6, 3, 'practice', 'Богино асуулт', null),
    (7, 1, 'video',    'Эдгээр дадлыг өдөр тутмын амьдралдаа хэвшүүлэх арга зам', null),
    (7, 2, 'video',    'Хамрын нүхээр ээлжлэн амьсгалах', 7)
  ) as l(day, position, kind, title, duration_min)
  on l.day = m.position;

-- Агуулга: дадал бүрийн доор "Юу мэдэрсэн бэ?" тэмдэглэл; асуултын хэсэг одоогоор хоосон.
insert into public.lesson_content (lesson_id, questions)
select l.id,
  case
    when l.kind = 'video' and l.duration_min is not null
      then '[{"id":"note","type":"text","label":"Юу мэдэрсэн бэ?"}]'::jsonb
    else '[]'::jsonb
  end
from public.lessons l
join public.courses c on c.id = l.course_id and c.slug = 'amisgalyn-huch';
