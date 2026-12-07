# 2-р шат: Нэвтрэлтийн тохиргоо (Supabase самбар)

Төсөл: **Energy_Courses** (`woovnsamfmrteeruplpq`, Сөүл).
Эдгээр тохиргоог кодоор хийх боломжгүй тул Supabase самбараас гараар хийнэ.

## 1. Хаягууд — Authentication → URL Configuration
- **Site URL:** `https://web-energy-center.vercel.app/nevtreh.html`
- **Redirect URLs** (Add URL):
  - `https://web-energy-center.vercel.app/**`
  - `https://web-energy-center-*-motak1.vercel.app/**` (Vercel preview)

## 2. Нууц үг — Authentication → Sign In / Providers → Email
- Confirm email: **асаалттай** (өгөгдмөл)
- Minimum password length: **8**

## 3. Имэйлийн загвар — Authentication → Emails → Templates
| Загвар | Subject | Body |
|---|---|---|
| Confirm sign up | Бүртгэлээ баталгаажуулна уу — Энержи сэтгэл зүйн төв | `supabase/templates/confirm-signup.html` |
| Reset password | Нууц үг шинэчлэх — Энержи сэтгэл зүйн төв | `supabase/templates/reset-password.html` |

Холбоос нь `{{ .RedirectTo }}?token_hash=...` хэлбэртэй тул өөр төхөөрөмж дээр нээсэн ч ажиллана.

## 4. Имэйл илгээгч (SMTP) — Authentication → Emails → SMTP Settings
Supabase-ийн өгөгдмөл илгээгч зөвхөн төслийн гишүүдийн хаяг руу, цагт хэдхэн имэйл илгээнэ.
Жинхэнэ хэрэглэгчдэд заавал өөрийн SMTP хэрэгтэй.

**Resend** (сард 3,000 имэйл үнэгүй) — өөрийн домэйн (жишээ нь `energy.mn`) шаардлагатай:
1. resend.com дээр бүртгүүлж, Domains → домэйнээ нэмж DNS бичлэгүүдийг баталгаажуулна.
2. API Keys → шинэ түлхүүр үүсгэнэ.
3. Supabase SMTP: Host `smtp.resend.com`, Port `465`, Username `resend`, Password = API түлхүүр,
   Sender email `no-reply@<таны-домэйн>`, Sender name `Энержи сэтгэл зүйн төв`.
4. Authentication → Rate Limits → "emails per hour"-ийг 30 орчим болгоно.

API түлхүүрийг зөвхөн Supabase-ийн SMTP талбарт оруулна — код, чат, имэйлд бүү бич.
