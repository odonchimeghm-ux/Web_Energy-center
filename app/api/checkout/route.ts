// POST /api/checkout — сагснаас Byl checkout үүсгэж, төлбөрийн хуудасны хаягийг буцаана.
// 1) Үнийг мэдээллийн сангаас дахин тооцно  2) shop_orders-т "pending" мөр хадгална
// 3) Byl-д checkout үүсгэнэ  4) { url } → хөтөч Byl-ийн хуудас руу шилжинэ.
// Төлөгдсөнийг Byl-ийн webhook (/api/byl-webhook) мэдэгдэнэ.
// Нийт дүн 0₮ (зөвхөн үнэгүй бэлэг) бол Byl-гүйгээр шууд хүлээн авч (status: paid) { free: true } буцаана.
import { randomBytes } from 'node:crypto';
import { bearer } from '@/lib/admin';
import { json, methodNotAllowed } from '@/lib/api';
import * as byl from '@/lib/byl';
import { buildOrder, lineTitle } from '@/lib/order';
import { getCatalog } from '@/lib/products';
import { MEETING_CAPACITY, TIMED_APP_ITEMS } from '@/lib/catalog';
import { meetingSeatsTaken } from '@/lib/meeting-seats';
import { sessionUserId } from '@/lib/session-user';
import { hasServiceKey, insertRow, updateRows } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

/** Цуцлахад буцах хуудас: зөвхөн манай сайтын зам ("/delguur" г.м.) */
function returnPath(value: unknown) {
  return typeof value === 'string' && value.length <= 200 && /^\/(?![/\\])[^\s\\]*$/.test(value) ? value : '/';
}

/** Цуцлахад буцах хаягт ?tolbor=tsutsalsan нэмнэ (#hash-ийн өмнө). Сагс (CartDrawer, cart.js)
 *  үүнийг хараад сагсыг нээж «Төлбөр цуцлагдлаа, сагс хадгалагдсан» гэж мэдэгдэнэ.
 *  Бүлгийн уулзалтын маягт сагсгүй шууд төлдөг тул ?burtgel=tsutsalsan (маягт өөрөө мэдэгдэнэ). */
function withCancelFlag(path: string, param = 'tolbor') {
  const [beforeHash, ...hashParts] = path.split('#');
  const [pathname, query = ''] = beforeHash.split('?');
  const params = new URLSearchParams(query);
  params.set(param, 'tsutsalsan');
  return pathname + '?' + params.toString() + (hashParts.length ? '#' + hashParts.join('#') : '');
}

/** Сайтын хаяг: SITE_URL (заавал биш) эсвэл хүсэлт ирсэн хост */
function siteOrigin(request: Request) {
  const fixed = String(process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (fixed) return fixed;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') === 'http' || new URL(request.url).protocol === 'http:' ? 'http' : 'https';
  return host ? proto + '://' + host : new URL(request.url).origin;
}

export async function POST(request: Request) {
  if (!hasServiceKey()) return json({ error: 'not_configured' }, 503);

  let body: unknown;
  try { body = await request.json(); } catch { body = undefined; }
  // Үнийг мэдээллийн сангаас шууд (force-dynamic тул cache-гүй) дахин тооцно
  const order = buildOrder(body, await getCatalog());
  if ('error' in order) return json({ error: 'invalid_order', message: order.error }, 400);
  const free = order.amount === 0;

  // Бүлгийн уулзалт: нэг уулзалтад MEETING_CAPACITY хүртэл (төлөгдсөн бүртгэлээр). Тоолж чадахгүй бол саатуулахгүй.
  const meetingLines = order.lines.filter((l) => l.id === 'meeting');
  if (meetingLines.length) {
    try {
      const taken = await meetingSeatsTaken();
      if (meetingLines.some((l) => (taken[l.variant] ?? 0) + l.qty > MEETING_CAPACITY)) {
        return json({ error: 'meeting_full', message: 'Энэ уулзалтын бүртгэл дүүрсэн байна. Өөр огноо сонгоно уу.' }, 400);
      }
    } catch (err) {
      console.error('checkout seats', err instanceof Error ? err.message : err);
    }
  }
  if (!free && !byl.isConfigured()) return json({ error: 'not_configured' }, 503);

  const orderNo = 'EC' + Date.now().toString(36).toUpperCase() + randomBytes(3).toString('hex').toUpperCase();
  const origin = siteOrigin(request);
  const b = (body ?? {}) as { return_path?: unknown; cancel_param?: unknown };
  const back = returnPath(b.return_path);
  const cancelParam = b.cancel_param === 'burtgel' ? 'burtgel' : 'tolbor';

  // Хугацаатай апп: нэвтэрсэн хүнийх бол захиалгыг бүртгэлтэй нь холбоно. Төлбөр баталгаажмагц эрх нь
  // мэдээллийн санд өөрөө нээгдэнэ (shop_orders_grant). Нэвтрээгүй бол админ «Суралцагчид» хэсгээс нээнэ.
  const userId = order.lines.some((l) => TIMED_APP_ITEMS.includes(l.id)) ? await sessionUserId(bearer(request)) : null;

  // 1. Захиалгыг төлбөрөөс өмнө хадгална (төлөөгүй ч хэн юу захиалах гэснийг админ харна)
  let shortNo: number | null = null;
  try {
    const row = await insertRow<{ short_no?: unknown }>('shop_orders', {
      order_no: orderNo,
      items: order.lines.map((l) => ({ id: l.id, name: l.name, variant: l.variant, qty: l.qty, price: l.price })),
      amount: order.amount,
      customer_name: order.customer.name,
      customer_phone: order.customer.phone,
      customer_email: order.customer.email,
      delivery_address: order.customer.address,
      note: order.note,
      ...(userId ? { user_id: userId } : {}),
      // Үнэгүй бэлэг: төлөх зүйлгүй тул шууд хүлээн авсан (админд «Бэлэг» гэж харагдана)
      ...(free ? { status: 'paid', amount_paid: 0, paid_at: new Date().toISOString() } : {})
    });
    shortNo = Number.isInteger(row.short_no) ? (row.short_no as number) : null;
  } catch (err) {
    console.error('checkout db', err instanceof Error ? err.message : err);
    return json({ error: 'payment_unavailable' }, 502);
  }

  if (free) return json({ free: true, order_no: orderNo, short_no: shortNo });

  // 2. Byl checkout. Үнэгүй мөр (бэлэг) Byl-д очихгүй, манай захиалгад л хадгалагдана.
  try {
    const checkout = await byl.createCheckout({
      // Byl-ийн хуудсанд тусдаа тайлбарын талбар байхгүй тул богино дугаарыг эхний барааны нэрийн өмнө харуулна
      items: order.lines.filter((l) => l.price > 0).map((l, i) => ({
        name: (i === 0 && shortNo != null ? `№ ${shortNo} · ` : '') + lineTitle(l),
        unitAmount: l.price,
        quantity: l.qty,
        ref: l.id
      })),
      orderNo,
      customerEmail: order.customer.email || undefined,
      successUrl: origin + '/tolbor/amjilttai?order=' + orderNo,
      cancelUrl: origin + withCancelFlag(back, cancelParam)
    });

    // checkout ID-г хадгална. Амжилтгүй байсан ч webhook захиалгын дугаараар олно.
    await updateRows('shop_orders', 'order_no=eq.' + orderNo, { byl_checkout_id: checkout.id }).catch((err) => {
      console.error('checkout db update', err instanceof Error ? err.message : err);
    });

    return json({ url: checkout.url, order_no: orderNo });
  } catch (err) {
    console.error('checkout byl', err instanceof Error ? err.message : err);
    await updateRows('shop_orders', 'order_no=eq.' + orderNo, { status: 'cancelled' }).catch(() => {});
    return json({ error: 'payment_unavailable' }, 502);
  }
}

export const GET = () => methodNotAllowed('POST');
