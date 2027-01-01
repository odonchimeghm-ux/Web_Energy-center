// «Өөрчлөлт 2027» багц, Vision Board аппын үнэ, Workshop-ийн өдрүүд — сагс, төлбөр (lib/catalog.ts),
// AI туслахад (lib/chat-knowledge.ts). Үнэ өөрчилбөл хуудасны текст
// (components/energy-2027/shift-content.ts, shift-behavior.js)-ийг хамт засна.
export const BUNDLE_PRICE = 89000;
/** Vision Board 2027 аппыг дангаар нь */
export const VISION_PRICE = 39000;
export const WORKSHOP_PRICE = 49000;

const WORKSHOP_DATES = [
  '2026.12.23 · Лхагва · 20:00–21:00',
  '2026.12.25 · Баасан · 20:00–21:00',
  '2026.12.26 · Бямба · 07:30–08:30',
  '2026.12.27 · Ням · 07:30–08:30',
  '2026.12.28 · Даваа · 20:00–21:00'
];

/** Эхлэх цаг нь болоогүй Workshop-ийн өдрүүд (Улаанбаатарын цаг, UTC+8) */
export function openWorkshopDates(now = Date.now()): string[] {
  return WORKSHOP_DATES.filter((d) => {
    const [, y, m, day, time] = /^(\d{4})\.(\d{2})\.(\d{2}) · .+ · (\d{2}:\d{2})–/.exec(d)!;
    return Date.parse(`${y}-${m}-${day}T${time}:00+08:00`) > now;
  });
}
