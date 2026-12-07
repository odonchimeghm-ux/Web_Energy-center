// Сагсны захиалгыг (shop_orders) «төлөгдсөн» болгох — зөвхөн серверт.
// Хоёр газраас дуудагдана, аль нь түрүүлж ирсэн нь тэмдэглэнэ:
//   - /api/byl-webhook  (Byl-ийн checkout.completed event — үндсэн зам)
//   - /api/order-status (webhook хоцорсон үед Byl API-аас шууд асуусан төлөв)
// Нэг захиалгыг хэд дахин дуудсан ч ганц л удаа «paid» болно (status=neq.paid нөхцөлтэй).
import 'server-only';
import { selectRows, updateRows } from './supabase-admin';

export type PaidCheckout = {
  orderNo: string;
  checkoutId: number;
  /** Хөнгөлөлтөөс өмнөх дүн — манай захиалгын дүнтэй таарах ёстой */
  amountSubtotal: number;
  /** Бодитоор төлсөн дүн (хөнгөлөлтийн кодын дараа) */
  amountTotal: number;
  /** Byl-ийн coupon_codes (зөвхөн webhook-д ирнэ) */
  promoCodes?: unknown[];
  /** Webhook event-ийн id */
  eventId?: number;
};

export type MarkResult = 'paid' | 'already_paid' | 'not_found' | 'mismatch';

type Row = { order_no: string; status: string; amount: number; byl_checkout_id: number | null };

export async function markOrderPaid(c: PaidCheckout): Promise<MarkResult> {
  if (!/^EC[A-Z0-9]{6,46}$/.test(c.orderNo)) return 'not_found';

  const [row] = await selectRows<Row>(
    'shop_orders?select=order_no,status,amount,byl_checkout_id&order_no=eq.' + c.orderNo + '&limit=1'
  );
  if (!row) return 'not_found';

  // Өөр checkout эсвэл өөр дүн бол итгэхгүй (гараар шалгана)
  if ((row.byl_checkout_id && row.byl_checkout_id !== c.checkoutId) || Math.round(c.amountSubtotal) !== row.amount) {
    return 'mismatch';
  }

  const extra: Record<string, unknown> = {};
  if (c.promoCodes) extra.promo_codes = c.promoCodes;
  if (c.eventId) extra.byl_event_id = c.eventId;

  if (row.status === 'paid') {
    // order-status түрүүлж тэмдэглэсэн бол webhook-ийн нэмэлт мэдээллийг (код, event) нөхөж бичнэ
    if (Object.keys(extra).length) await updateRows('shop_orders', 'order_no=eq.' + c.orderNo, extra);
    return 'already_paid';
  }
  // Төлбөр орсон нь баримт: cancelled/expired байсан ч paid болгоно
  const updated = await updateRows('shop_orders', 'order_no=eq.' + c.orderNo + '&status=neq.paid', {
    status: 'paid',
    amount_paid: c.amountTotal,
    byl_checkout_id: c.checkoutId,
    paid_at: new Date().toISOString(),
    ...extra
  });
  // Зэрэг ирсэн нөгөө дуудлага түрүүлсэн бол хоосон буцна
  return updated.length ? 'paid' : 'already_paid';
}
