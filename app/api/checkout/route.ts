// POST /api/checkout — сагснаас QPay нэхэмжлэх үүсгэнэ.
import { randomBytes } from 'node:crypto';
import { json, methodNotAllowed } from '@/lib/api';
import { buildOrder, describe } from '@/lib/order';
import { getCatalog } from '@/lib/products';
import * as qpay from '@/lib/qpay';

export const dynamic = 'force-dynamic';

type QPayUrl = { name?: string; description?: string; logo?: string; link?: string };

export async function POST(request: Request) {
  if (!qpay.isConfigured()) return json({ error: 'not_configured' }, 503);

  let body: unknown;
  try { body = await request.json(); } catch { body = undefined; }
  // Үнийг мэдээллийн сангаас шууд (force-dynamic тул cache-гүй) дахин тооцно
  const order = buildOrder(body, await getCatalog());
  if ('error' in order) return json({ error: 'invalid_order', message: order.error }, 400);

  const invoiceNo = 'EC' + Date.now().toString(36).toUpperCase() + randomBytes(3).toString('hex').toUpperCase();
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const callbackUrl = process.env.QPAY_CALLBACK_URL || 'https://' + host + '/api/qpay-callback?ref=' + invoiceNo;

  try {
    const invoice = await qpay.call('/v2/invoice', {
      invoice_code: process.env.QPAY_INVOICE_CODE,
      sender_invoice_no: invoiceNo,
      invoice_receiver_code: process.env.QPAY_RECEIVER_CODE || 'terminal',
      invoice_description: describe(order),
      amount: order.amount,
      callback_url: callbackUrl
    });
    if (!invoice.invoice_id) throw new Error('QPay invoice хариунд invoice_id алга');

    const urls = (Array.isArray(invoice.urls) ? (invoice.urls as QPayUrl[]) : [])
      .map((u) => ({ name: u.name || '', description: u.description || '', logo: u.logo || '', link: u.link || '' }))
      // Банкны апп өөрийн scheme-тэй (khanbank:// г.м.), харин скрипт ажиллуулах scheme-ийг хаана.
      .filter((u) => {
        const link = u.link.trim();
        return /^[a-z][a-z0-9+.-]*:/i.test(link) && !/^(javascript|data|vbscript|file):/i.test(link);
      });

    return json({
      invoice_id: invoice.invoice_id,
      amount: order.amount,
      qr_image: invoice.qr_image || '',
      short_url: invoice.qPay_shortUrl || '',
      urls
    });
  } catch (err) {
    console.error('checkout', err instanceof Error ? err.message : err);
    return json({ error: 'qpay_unavailable' }, 502);
  }
}

export const GET = () => methodNotAllowed('POST');
