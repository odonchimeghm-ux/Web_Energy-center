// Сагсны захиалгыг шалгаж, үнийг каталогоос дахин тооцно (хөтөчөөс ирсэн үнэд итгэхгүй).
import 'server-only';
import { EMAIL_RE, PHONE_RE, productIn, type Catalog } from './catalog';

export type OrderLine = { id: string; name: string; short: string; variant: string; qty: number; price: number };
export type Customer = { name: string; phone: string; email: string };
export type Order = { lines: OrderLine[]; amount: number; customer: Customer };

function clean(value: unknown, max: number) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Буруу өгөгдөлд { error } буцаана, зөв бол захиалга. catalog: lib/products.ts-ийн getCatalog() */
export function buildOrder(body: unknown, catalog: Catalog): Order | { error: string } {
  const b = (body ?? {}) as { items?: unknown; customer?: Record<string, unknown> };
  if (!Array.isArray(b.items) || !b.items.length) return { error: 'Сагс хоосон байна.' };
  if (b.items.length > 20) return { error: 'Сагсанд хэт олон мөр байна.' };

  const lines: OrderLine[] = [];
  let amount = 0;
  for (const raw of b.items) {
    const item = (raw ?? {}) as { id?: unknown; qty?: unknown; variant?: unknown };
    const product = productIn(catalog, item.id);
    if (!product) return { error: 'Тодорхойгүй бүтээгдэхүүн байна.' };

    const qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > product.max) return { error: 'Тоо ширхэг буруу байна.' };

    let variant = '';
    if (product.variants) {
      if (typeof item.variant !== 'string' || !product.variants.includes(item.variant)) return { error: 'Уулзалтын огноо буруу байна.' };
      variant = item.variant;
    }

    amount += product.price * qty;
    lines.push({ id: item.id as string, name: product.name, short: product.short, variant, qty, price: product.price });
  }

  const c = b.customer ?? {};
  const customer = { name: clean(c.name, 60), phone: clean(c.phone, 20), email: clean(c.email, 80) };
  if (!customer.name) return { error: 'Нэрээ бичнэ үү.' };
  if (!PHONE_RE.test(customer.phone)) return { error: 'Утасны дугаараа зөв бичнэ үү.' };
  if (customer.email && !EMAIL_RE.test(customer.email)) return { error: 'Имэйл хаягаа зөв бичнэ үү.' };

  return { lines, amount, customer };
}

/** Byl-ийн төлбөрийн хуудас, баримтад харагдах барааны нэр: уулзалтын огноо нэрэнд орно */
export function lineTitle(line: OrderLine) {
  return (line.name + (line.variant ? ' — ' + line.variant : '')).slice(0, 255);
}
