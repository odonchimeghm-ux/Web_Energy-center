// GET /api/payment-status?invoice_id=... — нэхэмжлэх төлөгдсөн эсэхийг QPay-ээс шалгана.
import { json, methodNotAllowed } from '@/lib/api';
import * as qpay from '@/lib/qpay';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!qpay.isConfigured()) return json({ error: 'not_configured' }, 503);

  const invoiceId = new URL(request.url).searchParams.get('invoice_id') || '';
  if (!/^[A-Za-z0-9-]{6,64}$/.test(invoiceId)) return json({ error: 'invalid_invoice' }, 400);

  try {
    const data = await qpay.call('/v2/payment/check', {
      object_type: 'INVOICE',
      object_id: invoiceId,
      offset: { page_number: 1, page_limit: 100 }
    });
    const rows = Array.isArray(data.rows) ? (data.rows as { payment_status?: string }[]) : [];
    return json({ paid: rows.some((r) => r && r.payment_status === 'PAID') });
  } catch (err) {
    console.error('payment-status', err instanceof Error ? err.message : err);
    return json({ error: 'qpay_unavailable' }, 502);
  }
}

export const POST = () => methodNotAllowed('GET');
