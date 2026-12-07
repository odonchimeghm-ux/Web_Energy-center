// Бүлгийн уулзалтын суудал: огноо бүрээр ТӨЛӨГДСӨН бүртгэлийн тоо (shop_orders, id: 'meeting').
// Нэг уулзалтад MEETING_CAPACITY (10) хүртэл. /api/checkout дүүрсэн огноог татгалзана,
// /api/meeting-seats маягтад «Дүүрсэн» гэж харуулахад өгнө.
// Төлөөгүй (pending) захиалгыг тоолохгүй: зэрэг төлсөн цөөн тохиолдолд 10-аас давж болзошгүй.
import 'server-only';
import { selectRows } from './supabase-admin';

/** Уулзалтын огноо (сагсны variant) → төлөгдсөн бүртгэлийн тоо */
export async function meetingSeatsTaken(): Promise<Record<string, number>> {
  const contains = encodeURIComponent(JSON.stringify([{ id: 'meeting' }]));
  const rows = await selectRows<{ items?: unknown }>(`shop_orders?select=items&status=eq.paid&items=cs.${contains}`);
  const taken: Record<string, number> = {};
  for (const row of rows) {
    for (const item of Array.isArray(row.items) ? row.items : []) {
      const i = item as { id?: unknown; variant?: unknown; qty?: unknown };
      if (i.id !== 'meeting' || typeof i.variant !== 'string') continue;
      taken[i.variant] = (taken[i.variant] ?? 0) + (Number(i.qty) || 0);
    }
  }
  return taken;
}
