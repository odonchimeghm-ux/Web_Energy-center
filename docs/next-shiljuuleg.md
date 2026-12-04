# Next.js + Tailwind CSS руу шилжүүлэх ажил

Branch: `next-migration`. `main` болон үндсэн сайт өөрчлөгдөөгүй.

## Шатууд

| Шат | Агуулга | Төлөв |
|---|---|---|
| M1 | Суурь (Next.js 16, Tailwind 4), нийтлэг компонентууд, Нүүр хуудас | Хийгдсэн |
| M2 | Сургалт, Дэлгүүр, Уулзалт | Хийгдэж байна: Сургалт бэлэн |
| M3 | Сагс ба QPay (React болгох) | |
| M4 | Миний хичээл: нэвтрэлт, хичээл, видео | |

## Бүтэц

- `app/page.tsx`: Нүүр хуудас.
- `app/layout.tsx`: html/body, фонт (Inter, Lora — сайт өөрөө host хийнэ), заагчийн гэрэл, сагс.
- `app/globals.css`: Tailwind-ийн өнгө, фонт, хуваах цэгүүд, мөн pseudo элемент шаардсан цөөн
  дүрэм (огтолсон товч, давхарлалт, үгээр гарах гарчиг).
- `components/site/`: бүх хуудсанд хэрэглэгдэх хэсгүүд.
  - SiteHeader, MenuToggle (mobile цэс), SiteFooter.
  - Button, Eyebrow, Accordion.
  - SplitHeading, Reveal, CountUp, Contour.
  - Stack (давхарлан наалдах хэсэг), CursorGlow.
- `components/home/`: Нүүр хуудасны хэсгүүд.
- `app/surgalt/`: Сургалт хуудас (`page.tsx`) ба зөвхөн энэ хуудасны CSS (`training.css`: огтолсон товч,
  амьсгалын дасгал, өдрийн таб, картын хээ).
- `components/training/`: Сургалт хуудасны хэсгүүд (Hero, Intro, BreathPractice, Daily, Program/DayTabs,
  Teacher, Enroll).
- `app/api/*/route.ts`: хуучин `/api` функцууд хаяг нь хэвээр ажиллана (код нь `server/legacy-api/`-д).
- `public/`: зураг, мөн хараахан шилжүүлээгүй хуудсууд (`delguur.html` г.м.).
  `/delguur` гэх мэт цэвэр хаягаар нээгдэнэ.

## Хуучин хаяг

`/index.html` → `/`, `/surgalt.html` → `/surgalt` руу шилжинэ. Бусад хуучин `.html` хаяг тухайн хуудсыг
шилжүүлэх үед `/delguur` гэх мэт шинэ хаяг руу шилждэг болно.

## Анхаарах (M4 үед)

- Supabase → Authentication → URL Configuration: redirect хаягийг `/nevtreh` болгож шинэчилнэ.
- Bunny → Security → Allowed domains: `web-energy-center-git-next-migration-motak1.vercel.app` нэмнэ.

## Компьютер дээр ажиллуулах

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # Vercel дээрхтэй ижил build
```
