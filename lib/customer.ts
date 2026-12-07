// Захиалагчийн мэдээллийн шалгалт: сагс (components/cart/CartDrawer.tsx) болон
// сервер (lib/order.ts) хоёулаа ашиглана, тиймээс алдааны бичиг хоёр талд ижил.
// Хуучин хуудсуудын public/cart.js-д ижил дүрэм гараар давтагдсан — өөрчлөхдөө тэндээ ч засна.
import { EMAIL_RE, PHONE_RE, productIn, type Catalog } from './catalog';

export type Customer = { name: string; phone: string; email: string; address: string };
export type CustomerField = keyof Customer;
export type CustomerErrors = Partial<Record<CustomerField, string>>;

/** Сагсны агуулгаас хамаарах шаардлага: ном → хаяг, сургалт/уулзалт/зөвлөгөө → имэйл */
export type Needs = { email: boolean; address: boolean };

export const NAME_MAX = 60;
export const PHONE_MAX = 16;
export const EMAIL_MAX = 80;
export const ADDRESS_MAX = 300;
const ADDRESS_MIN = 8;

/** Алдааг харуулах дараалал (эхний алдаатай талбарт focus очно) */
export const FIELD_ORDER: CustomerField[] = ['name', 'phone', 'email', 'address'];

export function needsOf(catalog: Catalog, ids: unknown[]): Needs {
  const kinds = ids.map((id) => productIn(catalog, id)?.fulfil);
  return { email: kinds.includes('email'), address: kinds.includes('delivery') };
}

/** Талбар бүрийн алдаа. Хоосон объект бол бүх мэдээлэл зөв. */
export function customerErrors(c: Customer, needs: Needs): CustomerErrors {
  const e: CustomerErrors = {};
  if (!c.name) e.name = 'Овог нэрээ бичнэ үү.';

  if (!c.phone) e.phone = 'Утасны дугаараа бичнэ үү.';
  else if (!PHONE_RE.test(c.phone)) e.phone = 'Утасны дугаар 8 оронтой тоо байна.';

  if (!c.email) {
    if (needs.email) e.email = 'Имэйлээ бичнэ үү — мэдээллийг энэ хаягаар илгээнэ.';
  } else if (!EMAIL_RE.test(c.email)) e.email = 'Имэйл хаягаа зөв бичнэ үү (жишээ нь name@gmail.com).';

  if (needs.address) {
    if (!c.address) e.address = 'Хүргэлтийн хаягаа бичнэ үү.';
    else if (c.address.length < ADDRESS_MIN) e.address = 'Хаягаа дэлгэрэнгүй бичнэ үү: дүүрэг, хороо, байр, тоот.';
  }
  return e;
}
