// Cal.com дээр зөвлөгөөний цаг захиалсны дараах алхам: төлбөр (Byl).
// Cal-ийн цонх (components/site/CalButton.tsx, хуучин хуудсанд public/cal.js) захиалга амжилттай
// болмогц энд хадгалж, сагсны цонх (components/cart/CartDrawer.tsx) үүнийг уншиж:
//   • төрөл мэдэгдэж байвал (үйлчилгээний картын товч) зөвлөгөөг цагтай нь сагсанд нэмнэ;
//   • үгүй бол (толгой цэс, Hero г.м.) сагсны цонхонд 3 төрлөөс сонгуулна.
// tab хаагдтал хадгалагдана (сонголтоо хийлгүй хаасан ч дахин нээхэд сонголт гарна).
// public/cal.js ижил түлхүүр, хэлбэрийг ашигладаг — өөрчлөхдөө хамт засна.

export const BOOKING_KEY = 'energy-consult-booking';
export const BOOKING_EVENT = 'energy:consult-booked';
/** Төрлийг нь сонгуулах зөвлөгөөнүүд (lib/catalog.ts-ийн id) */
export const CONSULT_IDS = ['consult-individual', 'consult-couple', 'consult-teen'] as const;

/** start: Cal-ийн эхлэх цаг (ISO), product: мэдэгдэж буй зөвлөгөөний id эсвэл null,
 *  seen: сагсны цонх нэг удаа автоматаар нээгдсэн (дараагийн хуудсанд дахин өөрөө нээгдэхгүй) */
export type PendingBooking = { start: string; product: string | null; seen?: boolean };

export function savePending(p: PendingBooking) {
  try { sessionStorage.setItem(BOOKING_KEY, JSON.stringify(p)); } catch { /* хувийн горим */ }
  window.dispatchEvent(new Event(BOOKING_EVENT));
}

export function readPending(): PendingBooking | null {
  try {
    const p = JSON.parse(sessionStorage.getItem(BOOKING_KEY) || 'null');
    if (p && typeof p.start === 'string') return { start: p.start, product: typeof p.product === 'string' ? p.product : null, seen: p.seen === true };
  } catch { /* хувийн горим */ }
  return null;
}

export function markSeen(p: PendingBooking) {
  try { sessionStorage.setItem(BOOKING_KEY, JSON.stringify({ ...p, seen: true })); } catch { /* хувийн горим */ }
}

export function clearPending() {
  try { sessionStorage.removeItem(BOOKING_KEY); } catch { /* хувийн горим */ }
}
