// Byl (byl.mn) API клиент — зөвхөн серверт ажиллана.
// Баримт бичиг: https://byl.mn/docs/api/checkouts
//
// Vercel → Project → Settings → Environment Variables:
//   BYL_TOKEN        Byl → Төсөл → Тохиргоо → API токэн (нэг л удаа харагдана)
//   BYL_PROJECT_ID   Byl → Төсөл → Тохиргоо дахь төслийн ID
//   BYL_WEBHOOK_SECRET  Byl → Webhooks → endpoint → Signing secret (/api/byl-webhook)
//   BYL_BASE_URL     (заавал биш) өгөгдмөл нь https://byl.mn/api/v1
// Test ба Live горимд код ижил; зөвхөн токен, төслийн ID солигдоно.
import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

const TIMEOUT_MS = 10000;
const baseUrl = () => (process.env.BYL_BASE_URL || 'https://byl.mn/api/v1').replace(/\/+$/, '');
const token = () => String(process.env.BYL_TOKEN || '').trim();
const projectId = () => String(process.env.BYL_PROJECT_ID || '').trim();

export function isConfigured() {
  return !!token() && /^\d+$/.test(projectId());
}

/** Манай Byl төслийн ID (webhook-ийн project_id-тай тулгана) */
export function projectIdNumber() {
  return /^\d+$/.test(projectId()) ? Number(projectId()) : NaN;
}

/**
 * Webhook-ийн гарын үсгийг шалгана: HMAC-SHA256(түүхий body, secret) === Byl-Signature header.
 * BYL_WEBHOOK_SECRET — Byl → Webhooks → endpoint-ийн хуудасны «Signing secret».
 * Тогтмол хугацааны харьцуулалт (timingSafeEqual) хэрэглэнэ.
 */
export function verifySignature(rawBody: string, header: string | null) {
  const secret = String(process.env.BYL_WEBHOOK_SECRET || '').trim();
  const given = String(header || '').trim().toLowerCase();
  if (!secret || !/^[0-9a-f]{64}$/.test(given)) return false;
  const expected = createHmac('sha256', secret).update(rawBody, 'utf8').digest();
  return timingSafeEqual(expected, Buffer.from(given, 'hex'));
}

export function hasWebhookSecret() {
  return !!String(process.env.BYL_WEBHOOK_SECRET || '').trim();
}

export class BylError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

type Json = Record<string, unknown>;

/** Төслийн endpoint дуудна: path нь "/checkouts" г.м. */
async function call(method: 'GET' | 'POST', path: string, body?: unknown): Promise<Json> {
  const res = await fetch(`${baseUrl()}/projects/${projectId()}${path}`, {
    method,
    headers: {
      Authorization: 'Bearer ' + token(),
      // Үгүй бол алдаа HTML-ээр ирж болно
      Accept: 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  const text = await res.text();
  let data: Json | null = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }

  if (!res.ok) {
    // 422 үед аль талбар буруу болохыг (утгагүйгээр) логт үлдээнэ
    const errors = data && typeof data.errors === 'object' && data.errors ? Object.keys(data.errors).join(', ') : '';
    const message = data && typeof data.message === 'string' ? data.message.slice(0, 200) : '';
    throw new BylError(`Byl ${method} ${path} → ${res.status}${message ? ' ' + message : ''}${errors ? ' [' + errors + ']' : ''}`, res.status);
  }
  return data || {};
}

export type CheckoutItem = {
  /** Төлбөрийн хуудсанд харагдах нэр (255 тэмдэгт хүртэл) */
  name: string;
  unitAmount: number;
  quantity: number;
  /** Манай каталогийн id (book, training г.м.) */
  ref: string;
};

export type CheckoutInput = {
  items: CheckoutItem[];
  /** Манай захиалгын дугаар (48 тэмдэгт хүртэл) */
  orderNo: string;
  customerEmail?: string;
  successUrl: string;
  cancelUrl: string;
};

/** open: хүлээж байна · pending: банкны шилжүүлгийг мерчант шалгаж байна · complete: төлөгдсөн · expired */
export type CheckoutStatus = 'open' | 'pending' | 'complete' | 'expired';

/** Byl дүнг заримдаа тэмдэгт мөрөөр ("27000.000000") өгдөг */
export function toAmount(value: unknown) {
  const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

/** Checkout-ийн одоогийн төлөв, манай захиалгын дугаар, дүн */
export async function getCheckout(id: number): Promise<{
  status: CheckoutStatus | '';
  orderNo: string;
  amountSubtotal: number;
  amountTotal: number;
}> {
  const res = await call('GET', '/checkouts/' + id);
  const data = (res.data ?? {}) as Record<string, unknown>;
  const status = typeof data.status === 'string' && ['open', 'pending', 'complete', 'expired'].includes(data.status)
    ? (data.status as CheckoutStatus)
    : '';
  return {
    status,
    orderNo: typeof data.client_reference_id === 'string' ? data.client_reference_id : '',
    amountSubtotal: toAmount(data.amount_subtotal),
    amountTotal: toAmount(data.amount_total)
  };
}

/** Checkout үүсгэж, төлбөрийн хуудасны хаягийг буцаана. */
export async function createCheckout(input: CheckoutInput): Promise<{ id: number; url: string }> {
  const res = await call('POST', '/checkouts', {
    items: input.items.map((item) => ({
      // Byl-д бүртгэлгүй бараа: үнийг манай мэдээллийн сангаас шууд өгнө
      price_data: {
        unit_amount: item.unitAmount,
        product_data: { name: item.name.slice(0, 255), client_reference_id: item.ref }
      },
      quantity: item.quantity
    })),
    client_reference_id: input.orderNo,
    ...(input.customerEmail ? { customer_email: input.customerEmail } : {}),
    allow_promotion_codes: true,
    success_url: input.successUrl,
    cancel_url: input.cancelUrl
  });

  const data = (res.data ?? {}) as { id?: unknown; url?: unknown };
  const id = Number(data.id);
  const url = typeof data.url === 'string' ? data.url : '';
  // Хэрэглэгчийг зөвхөн https хаяг руу шилжүүлнэ
  if (!Number.isInteger(id) || id <= 0 || !/^https:\/\/[^\s]+$/.test(url)) {
    throw new BylError('Byl checkout хариунд id/url алга', 502);
  }
  return { id, url };
}
