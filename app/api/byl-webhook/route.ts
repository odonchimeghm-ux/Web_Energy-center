// POST /api/byl-webhook — Byl төлбөр төлөгдмөгц энд event илгээнэ.
// Byl → Төсөл → Webhooks цэсэд https://<сайт>/api/byl-webhook хаягийг бүртгэнэ.
// Баримт бичиг: https://byl.mn/docs/webhook
//
// Хариу: 5 секундын дотор 2xx бол Byl амжилттайд тооцно; бусад үед 4 хоногийн турш дахин илгээнэ.
//   2xx  — хүлээж авсан (эсвэл бидэнд хамааралгүй event: дахин илгээх хэрэггүй)
//   401  — гарын үсэг буруу (хуурамч хүсэлт)
//   5xx  — манай талд түр алдаа: Byl дахин илгээнэ
import { json, methodNotAllowed } from '@/lib/api';
import * as byl from '@/lib/byl';
import { markOrderPaid } from '@/lib/shop-orders';
import { hasServiceKey } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

type Event = {
  id?: unknown;
  project_id?: unknown;
  type?: unknown;
  data?: { object?: Record<string, unknown> };
};

export async function POST(request: Request) {
  if (!byl.hasWebhookSecret() || !hasServiceKey()) return json({ error: 'not_configured' }, 503);

  // Гарын үсгийг түүхий body-оор шалгана (JSON-ыг задлаад дахин encode хийвэл таарахгүй)
  const raw = await request.text();
  if (!byl.verifySignature(raw, request.headers.get('byl-signature'))) return json({ error: 'invalid_signature' }, 401);

  let event: Event;
  try { event = JSON.parse(raw); } catch { return json({ error: 'invalid_json' }, 400); }

  // Secret нь багийн бүх төсөлд ижил тул өөр төслийн event ирж болно
  if (Number(event.project_id) !== byl.projectIdNumber()) return json({ ok: true, ignored: 'other_project' });
  if (event.type !== 'checkout.completed') return json({ ok: true, ignored: String(event.type) });

  const checkout = event.data?.object ?? {};
  const orderNo = typeof checkout.client_reference_id === 'string' ? checkout.client_reference_id : '';
  const checkoutId = Number(checkout.id);
  if (checkout.status !== 'complete' || !orderNo || !Number.isInteger(checkoutId)) {
    console.error('byl-webhook: checkout.completed бүрэн биш', event.id);
    return json({ ok: true, ignored: 'incomplete' });
  }

  try {
    const result = await markOrderPaid({
      orderNo,
      checkoutId,
      amountSubtotal: byl.toAmount(checkout.amount_subtotal),
      amountTotal: byl.toAmount(checkout.amount_total),
      promoCodes: Array.isArray(checkout.coupon_codes) ? checkout.coupon_codes : [],
      eventId: Number.isInteger(Number(event.id)) ? Number(event.id) : undefined
    });
    // Захиалга олдоогүй (Byl-ийн самбараас үүсгэсэн линк г.м.) эсвэл дүн зөрсөн бол
    // дахин илгээгээд ч өөрчлөгдөхгүй тул 200 буцааж, логт үлдээнэ — админ гараар шалгана.
    if (result === 'not_found' || result === 'mismatch') {
      console.error(`byl-webhook: ${result} — захиалга ${orderNo}, checkout ${checkoutId}, event ${String(event.id)}`);
    }
    return json({ ok: true, result });
  } catch (err) {
    console.error('byl-webhook db', err instanceof Error ? err.message : err);
    return json({ error: 'unavailable' }, 500);
  }
}

export const GET = () => methodNotAllowed('POST');
