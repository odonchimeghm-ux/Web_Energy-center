// GET /api/order-status?order=EC... — «Төлбөр амжилттай» хуудас захиалгын төлөвийг шалгана.
// Мэдээллийн сан дахь төлөвийг уншина. Хүлээгдэж байвал (webhook хараахан ирээгүй)
// Byl-ээс checkout-ийн төлөвийг шууд асууж, төлөгдсөн бол захиалгыг paid болгоно.
// Хувийн мэдээлэл (нэр, утас, имэйл) буцаахгүй.
import { json, methodNotAllowed } from '@/lib/api';
import * as byl from '@/lib/byl';
import { markOrderPaid } from '@/lib/shop-orders';
import { hasServiceKey, selectRows } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

export type OrderStatus = 'paid' | 'verifying' | 'pending' | 'cancelled' | 'expired';

type Row = {
  order_no: string;
  /** Хэрэглэгчид харагдах богино дугаар (№ 1001 …) */
  short_no: number;
  status: 'pending' | 'paid' | 'cancelled' | 'expired';
  amount: number;
  items: { id?: string; name?: string; variant?: string; qty?: number }[];
  byl_checkout_id: number | null;
};

export async function GET(request: Request) {
  if (!hasServiceKey()) return json({ error: 'not_configured' }, 503);

  const orderNo = new URL(request.url).searchParams.get('order') || '';
  if (!/^EC[A-Z0-9]{6,46}$/.test(orderNo)) return json({ error: 'not_found' }, 404);

  let row: Row | undefined;
  try {
    [row] = await selectRows<Row>(
      'shop_orders?select=order_no,short_no,status,amount,items,byl_checkout_id&order_no=eq.' + orderNo + '&limit=1'
    );
  } catch (err) {
    console.error('order-status db', err instanceof Error ? err.message : err);
    return json({ error: 'unavailable' }, 502);
  }
  if (!row) return json({ error: 'not_found' }, 404);

  let status: OrderStatus = row.status;
  if (row.status === 'pending' && row.byl_checkout_id && byl.isConfigured()) {
    try {
      const checkout = await byl.getCheckout(row.byl_checkout_id);
      if (checkout.orderNo === row.order_no) {
        if (checkout.status === 'complete') {
          // Webhook хоцорсон: Byl API-ийн хариугаар (бидний токеноор шууд асуусан тул найдвартай) тэмдэглэнэ
          const result = await markOrderPaid({
            orderNo: row.order_no,
            checkoutId: row.byl_checkout_id,
            amountSubtotal: checkout.amountSubtotal,
            amountTotal: checkout.amountTotal
          });
          if (result === 'paid' || result === 'already_paid') status = 'paid';
          else console.error(`order-status: ${result} — захиалга ${row.order_no}`);
        } else if (checkout.status === 'pending') status = 'verifying';
        else if (checkout.status === 'expired') status = 'expired';
      }
    } catch (err) {
      // Byl хариу өгөхгүй бол мэдээллийн сангийн төлөвөөр үлдэнэ
      console.error('order-status byl', err instanceof Error ? err.message : err);
    }
  }

  return json({
    status,
    short_no: row.short_no,
    amount: row.amount,
    items: (Array.isArray(row.items) ? row.items : []).map((i) => ({
      // Каталогийн id: амжилттай хуудас «дараа нь юу болох»-ыг үүгээр харуулна
      id: String(i.id ?? ''),
      name: String(i.name ?? ''),
      variant: String(i.variant ?? ''),
      qty: Number(i.qty) || 1
    }))
  });
}

export const POST = () => methodNotAllowed('GET');
