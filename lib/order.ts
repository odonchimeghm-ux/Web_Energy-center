// Сагсны захиалгыг шалгаж, үнийг каталогоос дахин тооцно (хөтөчөөс ирсэн үнэд итгэхгүй).
import 'server-only';
import { DELIVERY_NAME, SHOP_CLOSED_TITLE, deliveryFee, maxQty, productIn, variantOk, type Catalog } from './catalog';
import { ADDRESS_MAX, EMAIL_MAX, FIELD_ORDER, NAME_MAX, PHONE_MAX, customerErrors, needsOf, type Customer } from './customer';

export type OrderLine = { id: string; name: string; short: string; variant: string; qty: number; price: number };
export type { Customer };
/** note: захиалагчийн тэмдэглэл (бүлгийн уулзалтын «Сонирхож буй сэдэв» г.м.), 200 тэмдэгт хүртэл */
export type Order = { lines: OrderLine[]; amount: number; customer: Customer; note: string };

export const NOTE_MAX = 200;

function clean(value: unknown, max: number) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

/** Буруу өгөгдөлд { error } буцаана, зөв бол захиалга. catalog: lib/products.ts-ийн getCatalog() */
export function buildOrder(body: unknown, catalog: Catalog): Order | { error: string } {
  const b = (body ?? {}) as { items?: unknown; customer?: Record<string, unknown>; note?: unknown };
  if (!Array.isArray(b.items) || !b.items.length) return { error: 'Сагс хоосон байна.' };
  if (b.items.length > 20) return { error: 'Сагсанд хэт олон мөр байна.' };

  const lines: OrderLine[] = [];
  let amount = 0;
  for (const raw of b.items) {
    const item = (raw ?? {}) as { id?: unknown; qty?: unknown; variant?: unknown };
    const product = productIn(catalog, item.id);
    if (!product) return { error: 'Тодорхойгүй бүтээгдэхүүн байна.' };
    // Дэлгүүр хаагдахаас өмнө нээсэн хуудаснаас ирсэн захиалга
    if (product.closed) return { error: `${SHOP_CLOSED_TITLE} «${product.short}»-г сагснаасаа хасна уу.` };

    // Сонголт: бүлгийн уулзалтын огноо эсвэл зөвлөгөөний захиалсан цаг (lib/catalog.ts variantOk)
    if (!variantOk(product, item.variant)) {
      return { error: product.booking ? 'Захиалсан цаг буруу байна.' : `«${product.short}»: сонгосон өдрийн бүртгэл хаагдсан байна. Сагснаасаа хасаад өөр өдөр сонгоно уу.` };
    }
    const variant = (product.variants || product.booking) && typeof item.variant === 'string' ? item.variant : '';

    const qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > maxQty(product, variant)) return { error: 'Тоо ширхэг буруу байна.' };

    amount += product.price * qty;
    lines.push({ id: item.id as string, name: product.name, short: product.short, variant, qty, price: product.price });
  }

  const c = b.customer ?? {};
  const customer: Customer = {
    name: clean(c.name, NAME_MAX),
    phone: clean(c.phone, PHONE_MAX),
    email: clean(c.email, EMAIL_MAX),
    address: clean(c.address, ADDRESS_MAX)
  };
  const needs = needsOf(catalog, lines.map((l) => l.id));
  const errors = customerErrors(customer, needs);
  const first = FIELD_ORDER.find((f) => errors[f]);
  if (first) return { error: errors[first]! };
  // Хүргэлтгүй захиалгад хаяг хадгалахгүй
  if (!needs.address) customer.address = '';

  // Хүргэлтийн төлбөр захиалгад нэг удаа: тусдаа мөр болж Byl-ийн хуудас, баримт, админд харагдана
  const fee = deliveryFee(catalog, lines.map((l) => l.id));
  if (fee) {
    lines.push({ id: 'delivery', name: DELIVERY_NAME, short: DELIVERY_NAME, variant: '', qty: 1, price: fee });
    amount += fee;
  }

  return { lines, amount, customer, note: clean(b.note, NOTE_MAX) };
}

/** Byl-ийн төлбөрийн хуудас, баримтад харагдах барааны нэр: уулзалтын огноо нэрэнд орно */
export function lineTitle(line: OrderLine) {
  return (line.name + (line.variant ? ' — ' + line.variant : '')).slice(0, 255);
}
