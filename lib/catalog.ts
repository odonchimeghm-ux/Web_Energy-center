// Сагсанд нэмж болох бүтээгдэхүүн, үйлчилгээ.
// Нэр, тайлбар (meta), үнийг Supabase-ийн courses хүснэгтээс уншина (lib/products.ts).
// Энд байгаа утгууд нь мэдээллийн сан хариу өгөхгүй үеийн нөөц. Богино нэр, дээд тоо,
// тэмдэглэл, уулзалтын огноо зэрэг ажиллагааны утгууд зөвхөн энд байна.
// Сагс (components/cart), захиалгын сервер (lib/order.ts) хоёулаа buildCatalog()-оор ижил
// каталог үүсгэнэ. Хараахан шилжүүлээгүй хуудсуудад (public/*.html)
// app/cart-catalog.js/route.ts үүнийг хуучин window.CART_CATALOG хэлбэрээр өгдөг.
import { meetingDates } from './meeting-dates';

export type Product = {
  name: string;
  /** Сагсанд нэрийн доор харагдах тайлбар (сонголтгүй бүтээгдэхүүнд) */
  meta: string;
  /** Богино нэр: сагсны мэдэгдэл (дэлгэц уншигч) */
  short: string;
  price: number;
  /** Нэг мөрөнд авч болох дээд тоо */
  max: number;
  note?: string;
  /** Сонголт (уулзалтын огноо) — дуудах бүрт шинээр тооцогдоно */
  variants?: string[];
  /** Төлбөрийн дараа хэрхэн хүргэх: 'delivery' — хаягаар хүргэнэ (хүргэлтийн хаяг заавал),
   *  'email' — мэдээллийг имэйлээр илгээнэ (имэйл заавал) */
  fulfil: 'delivery' | 'email';
  /** «Төлбөр амжилттай» хуудасны «Дараа нь юу болох вэ» хэсэгт харагдана */
  after: string;
};

const CONSULT_NOTE = 'Үйлчилгээний карт, онлайн линкийг төлбөр баталгаажсаны дараа имэйлээр илгээнэ.';
const CONSULT_AFTER = 'Зөвлөгөөний үйлчилгээний карт, онлайн линкийг имэйлээр илгээнэ.';

export type Catalog = Record<string, Product>;

/** Мэдээллийн сангаас ирэх хэсэг: каталогийн id → нэр, тайлбар, үнэ */
export type CatalogData = Record<string, Pick<Product, 'name' | 'meta' | 'price'>>;

/** Нөөц каталог (мэдээллийн сан хариу өгөхгүй үед) */
const FALLBACK: Catalog = {
  book: {
    name: 'Мэдрэлийн тогтолцоогоо чадавхжуулах нь',
    meta: 'Ном · Б. Болормаа · Хүргэлттэй',
    short: 'Ном',
    price: 39000,
    max: 10,
    fulfil: 'delivery',
    after: 'Номыг таны бичсэн хаяг руу хүргэнэ.'
  },
  training: {
    name: 'Амьсгалын хүч — онлайн сургалт',
    meta: 'Тайвшруулах амьсгалын 8 арга · 7 хоног',
    short: 'Сургалт',
    price: 49000,
    max: 1,
    fulfil: 'email',
    after: 'Сургалтын мэдээллийг имэйлээр илгээнэ.'
  },
  meeting: {
    name: 'Номтой терапи — бүлгийн уулзалт',
    meta: '90 минут · Нэг хүний төлбөр',
    short: 'Номтой терапи',
    price: 29000,
    max: 8,
    fulfil: 'email',
    after: 'Уулзалтын мэдээллийг имэйлээр илгээнэ.',
    // Уулзалтын хуудасны #m-date сонголттой ижил (lib/meeting-dates.ts)
    get variants() { return meetingDates().map((d) => d.label); }
  },
  'consult-individual': {
    name: 'Ганцаарчилсан зөвлөгөө',
    meta: 'Нэг уулзалт · 60–90 минут',
    short: 'Ганцаарчилсан зөвлөгөө',
    price: 150000,
    max: 10,
    note: CONSULT_NOTE,
    fulfil: 'email',
    after: CONSULT_AFTER
  },
  'consult-couple': {
    name: 'Гэр бүл (хосын) зөвлөгөө',
    meta: 'Хоёр хүн хамтдаа · 90–120 минут',
    short: 'Хосын зөвлөгөө',
    price: 250000,
    max: 10,
    note: CONSULT_NOTE,
    fulfil: 'email',
    after: CONSULT_AFTER
  },
  'consult-teen': {
    name: 'Өсвөр насныханд зориулсан зөвлөгөө (14–17 нас)',
    meta: 'Нэг уулзалт · 60–90 минут',
    short: 'Өсвөр насны зөвлөгөө',
    price: 150000,
    max: 10,
    note: CONSULT_NOTE,
    fulfil: 'email',
    after: CONSULT_AFTER
  }
};

/** Нөөц каталог дээр мэдээллийн сангийн нэр, тайлбар, үнийг давхарлана.
 *  Уулзалтын огнооны getter хадгалагдана (JSON.stringify-д тухайн үеийн огноо орно). */
export function buildCatalog(data: CatalogData = {}): Catalog {
  const out: Catalog = {};
  for (const id of Object.keys(FALLBACK)) {
    const p = Object.defineProperties({}, Object.getOwnPropertyDescriptors(FALLBACK[id])) as Product;
    const d = data[id];
    if (d) { p.name = d.name; p.meta = d.meta; p.price = d.price; }
    out[id] = p;
  }
  return out;
}

export function productIn(catalog: Catalog, id: unknown): Product | null {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(catalog, id) ? catalog[id] : null;
}

/** 39000 → «39,000₮» */
export const money = (n: number) => n.toLocaleString('en-US') + '₮';

/** Захиалагчийн мэдээллийн шалгалт (сагсны маягт ба сервер хоёулаа) */
export const PHONE_RE = /^\+?[\d\s-]{8,16}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
