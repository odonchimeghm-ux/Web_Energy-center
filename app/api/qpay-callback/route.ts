// QPay төлбөр хийгдсэний дараа энэ хаягийг дуудна.
// Төлөв нь /api/payment-status-аар шалгагддаг тул энд зөвхөн хүлээн авснаа мэдэгдэнэ.
export const dynamic = 'force-dynamic';

function ok() {
  return new Response('SUCCESS', { headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' } });
}
export { ok as GET, ok as POST };
