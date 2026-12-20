// Бүлгийн уулзалтын огноо: сар бүрийн сүүлийн бямба, 07:00–08:30 (Улаанбаатарын цаг, UTC+8).
// Уулзалт дуусмагц (08:30) жагсаалтаас гарч, дараагийн сарынх нэмэгдэнэ.
// Сагс, захиалгын сервер огноог lib/catalog.ts-ээр дамжуулан эндээс авна.

export type MeetingDate = {
  /** Маягт, сагсанд харагдах бичиглэл: «2026.12.26 · Бямба · 07:00–08:30» */
  label: string;
  /** <time dateTime>-д: «2026-12-26T07:00+08:00» */
  iso: string;
};

/** Болохгүй өдрүүд («2026.12.26» хэлбэрээр): жагсаалт, сагс, захиалгаас хасагдаж, дараагийн сарынх гарна */
const CANCELLED = new Set(['2026.12.26']);

const pad = (n: number) => String(n).padStart(2, '0');

export function meetingDates(now = Date.now(), count = 3): MeetingDate[] {
  const ub = new Date(now + 8 * 3600 * 1000); // Улаанбаатарын цагийн огноо (UTC getter-ээр уншина)
  let y = ub.getUTCFullYear();
  let m = ub.getUTCMonth();
  const list: MeetingDate[] = [];
  while (list.length < count) {
    // Сарын сүүлийн өдрөөс бямба хүртэл ухрана
    const last = new Date(Date.UTC(y, m + 1, 0));
    const d = last.getUTCDate() - ((last.getUTCDay() + 1) % 7);
    const date = `${y}.${pad(m + 1)}.${pad(d)}`;
    // 08:30 UB = 00:30 UTC
    if (Date.UTC(y, m, d, 0, 30) > now && !CANCELLED.has(date)) {
      list.push({
        label: `${date} · Бямба · 07:00–08:30`,
        iso: `${y}-${pad(m + 1)}-${pad(d)}T07:00+08:00`
      });
    }
    m += 1;
    if (m > 11) { m = 0; y += 1; }
  }
  return list;
}
