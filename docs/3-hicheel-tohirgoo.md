# 3-р шат: Видео хичээл тохируулах (Bunny Stream)

Видеог зөвхөн сургалт худалдаж авсан хүн үзнэ. Шалгалтыг сервер (`/api/lesson-video`) хийдэг.
Сервер хүн бүрт **2 цагийн хугацаатай** тусгай холбоос үүсгэнэ. Холбоосыг хуулж өөр хүнд өгсөн ч
хугацаа дуусмагц ажиллахаа больно.

## 1. Bunny Stream-д сан үүсгэх

1. https://dash.bunny.net → **Stream** → **Add Video Library**. Нэр: `Energy`.
   Бүс: Asia (Singapore эсвэл Tokyo).
2. Санг нээгээд **Security** цэс рүү орно:
   - **Enable token authentication** → асаана.
   - **Allowed domains** хэсэгт дараах хаягуудыг нэмнэ. Видео зөвхөн эдгээр сайтад тоглоно:
     - `web-energy-center.vercel.app`
     - `vercel.app` (Preview холбоосоор шалгахад хэрэгтэй. Шалгаж дууссаны дараа хасаж болно.)
   - **Block direct URL file access** → асаана.
   - **Token authentication key** картаас түлхүүрийг хуулна. Энэ нь `BUNNY_TOKEN_KEY` болно.
     Картад "API key" гэж бичсэн байж болох ч энэ нь сангийн API key-ээс **өөр** түлхүүр.
3. **API** цэснээс **Video Library ID**-г (тоо) хуулна. Энэ нь `BUNNY_LIBRARY_ID` болно.

## 2. Vercel-д нууц түлхүүр хадгалах

Vercel → web-energy-center → **Settings → Environment Variables** хэсэгт дараах гурвыг нэмнэ.
Production болон Preview хоёуланг нь сонгоно.

| Нэр | Хаанаас авах |
|---|---|
| `SUPABASE_SECRET_KEY` | Supabase → Energy_Courses → Project Settings → **API Keys** → Secret keys (`sb_secret_…`) |
| `BUNNY_LIBRARY_ID` | Дээрх 1.3 |
| `BUNNY_TOKEN_KEY` | Дээрх 1.2 |

Эдгээр түлхүүрийг кодонд хэзээ ч бичихгүй. Нэмсний дараа **Deployments → Redeploy** хийнэ.

## 3. Видео байршуулж, хичээлд холбох

1. Bunny Stream → сангаа нээгээд → **Upload** хийнэ. Видео бүрийн **Video ID**-г хуулна
   (`xxxxxxxx-xxxx-…` хэлбэртэй).
2. Админ хуудас (5-р шат) хүртэл видеог хичээлд Supabase-ээр холбоно:
   Supabase → **Table Editor** → `lessons` хүснэгтээс хичээлийн `id`-г хуулна.
   Дараа нь `lesson_media` хүснэгтэд **Insert row** хийж дараах утгуудыг оруулна:
   - `lesson_id` = хичээлийн id
   - `provider` = `bunny`
   - `video_id` = Bunny-ийн Video ID

Видео холбогдоогүй хичээл дээр "Энэ хичээлийн видео удахгүй нэмэгдэнэ" гэсэн бичиг гарна.
Vercel-ийн түлхүүрүүд дутуу бол "Видео тоглуулагч одоогоор тохируулагдаагүй байна" гэж гарна.
