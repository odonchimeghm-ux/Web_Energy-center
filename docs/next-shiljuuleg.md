# Next.js + Tailwind CSS руу шилжүүлэх ажил

Branch: `next-migration`. `main` болон үндсэн сайт өөрчлөгдөөгүй.

## Шатууд

| Шат | Агуулга | Төлөв |
|---|---|---|
| M1 | Суурь (Next.js 16, Tailwind 4), нийтлэг компонентууд, Нүүр хуудас | Хийгдсэн |
| M2 | Сургалт, Дэлгүүр, Уулзалт | Хийгдсэн |
| M3 | Сагс ба QPay (React болгох) | Хийгдсэн |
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
- `app/delguur/`: Дэлгүүр хуудас ба `shop.css` (огтолсон товч, номын нуман дэвсгэр, зураг томруулах цонх).
- `components/shop/`: Дэлгүүрийн хэсгүүд (Intro, Book/About, Gallery, Lightbox, Journal, Closing).
- `app/uulzalt/`: Уулзалт хуудас ба `meeting.css` (огтолсон товч, хөтөлбөрийн шугам, шүүлтүүр,
  номын тавиур, маягтын алхам, номын цонх).
- `components/meeting/`: Уулзалтын хэсгүүд (Hero/Band, Ocean, Library, Join/RegisterForm).
  Маягтын огноо, сэдвийг `MeetingContext` хуваалцана (номын цонх, «Энэ өдөр бүртгүүлэх» холбоос
  өөрчилдөг). Уулзалтын огноог `lib/meeting-dates.ts` «сар бүрийн сүүлийн бямба» дүрмээр
  автоматаар тооцно (хуудас 10 минут тутам шинэчлэгдэнэ).
- `components/cart/`: Сагс (React). `CartProvider` (төлөв, localStorage `energy-cart-v1`), `CartToggle`
  (header-ийн товч), `AddToCart` («Сагсанд нэмэх»), `CartDrawer` (сагс → Byl-ийн төлбөрийн хуудас / утсаар),
  `OrderResult` (`/tolbor/amjilttai` — Byl-ээс буцаж ирэх хуудас).
  Хөдөлгөөн, `[open]` төлөв, «Сагсанд нэмэх» товчны суурь хэв маяг нь `app/styles/cart.css`-д.
- `lib/catalog.ts`: Бүтээгдэхүүн, үнийн цорын ганц эх сурвалж (сагс ба сервер хоёулаа уншина).
  Уулзалтын огноо `lib/meeting-dates.ts`-ээс.
- `app/api/checkout`, `order-status`, `byl-webhook`: Захиалга, Byl төлбөр (`lib/order.ts`, `lib/byl.ts`,
  `lib/shop-orders.ts`). Захиалга Supabase-ийн `shop_orders` хүснэгтэд хадгалагдана.
  `app/api/lesson-video` нь хуучин кодоороо (`server/legacy-api/`) ажилласаар — M4 шатанд шинэчилнэ.
- `app/cart-catalog.js/route.ts`: хараахан шилжүүлээгүй хуудсуудын хуучин сагсанд (`public/cart.js`)
  каталогийг `window.CART_CATALOG` хэлбэрээр өгнө. Хоёр сагс нэг localStorage-ийг хуваалцана.
- `public/`: зураг, мөн хараахан шилжүүлээгүй хуудсууд (`hicheel.html` г.м.).
  `/hicheel` гэх мэт цэвэр хаягаар нээгдэнэ.

## Хуучин хаяг

`/index.html` → `/`, `/surgalt.html` → `/surgalt`, `/delguur.html` → `/delguur`,
`/uulzalt.html` → `/uulzalt` руу шилжинэ. Бусад хуучин `.html` хаяг тухайн хуудсыг шилжүүлэх үед
шинэ хаяг руу шилждэг болно.

## Анхаарах (M4 үед)

- Хуучин хуудсуудыг шилжүүлмэгц `public/cart.js`, `public/cart.css`, `app/cart-catalog.js/`-ийг устгана.
- Supabase → Authentication → URL Configuration: redirect хаягийг `/nevtreh` болгож шинэчилнэ.
- Bunny → Security → Allowed domains: `web-energy-center-git-next-migration-motak1.vercel.app` нэмнэ.

## Компьютер дээр ажиллуулах

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # Vercel дээрхтэй ижил build
```
