// Сагсанд нэмж болох бүтээгдэхүүн, үйлчилгээ.
// Нэр, тайлбар (meta), үнийг Supabase-ийн courses хүснэгтээс уншина (lib/products.ts).
// Энд байгаа утгууд нь мэдээллийн сан хариу өгөхгүй үеийн нөөц. Богино нэр, дээд тоо,
// тэмдэглэл, уулзалтын огноо зэрэг ажиллагааны утгууд зөвхөн энд байна.
// Сагс (components/cart), захиалгын сервер (lib/order.ts) хоёулаа buildCatalog()-оор ижил
// каталог үүсгэнэ. Хараахан шилжүүлээгүй хуудсуудад (public/*.html)
// app/cart-catalog.js/route.ts үүнийг хуучин window.CART_CATALOG хэлбэрээр өгдөг.
import { meetingDates } from './meeting-dates';
import { BUNDLE_PRICE, VISION_PRICE, WORKSHOP_PRICE, openWorkshopDates } from './shildeg-jil';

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
  /** Cal.com-оор цаг захиалдаг (зөвлөгөө): сонголт нь захиалсан цаг (bookingLabel), тэр мөрөнд 1 ширхэг.
   *  Цаггүйгээр (шууд «Сагсанд нэмэх») нэмж болно. */
  booking?: boolean;
  /** Үнэ төлбөргүй бэлэг: хүргэлтийн төлбөр тооцохгүй. Ганцаараа бол Byl-ээр төлөхгүй шууд хүлээн авна */
  gift?: boolean;
  /** Дэлгүүр түр хаалттай: шинээр захиалж болохгүй. Каталогоос хасахгүй — өмнөх захиалгын
   *  «Төлбөр амжилттай» хуудсанд нэр, тайлбар нь хэрэгтэй */
  closed?: boolean;
  /** Төлбөрийн дараа хэрхэн хүргэх: 'delivery' — хаягаар хүргэнэ (хүргэлтийн хаяг заавал),
   *  'email' — мэдээллийг имэйлээр илгээнэ (имэйл заавал) */
  fulfil: 'delivery' | 'email';
  /** «Төлбөр амжилттай» хуудасны «Дараа нь юу болох вэ» хэсэгт харагдана */
  after: string;
};

const CONSULT_NOTE = 'Үйлчилгээний карт, онлайн линкийг төлбөр баталгаажсаны дараа имэйлээр илгээнэ.';
const CONSULT_AFTER = 'Зөвлөгөөний үйлчилгээний картыг таны бүртгүүлсэн имэйл хаягаар илгээнэ. Онлайн уулзалт сонгосон бол холбогдох холбоосыг мөн илгээнэ.';

/** Бэлэг хүссэн хүнд (сагсны цонх, «Төлбөр амжилттай» хуудас) */
export const GIFT_AFTER = 'Үргэлж хамт байдагт баярлалаа. Удахгүй хүргэлтээр очино.';

const VISION_AFTER = 'Vision Board аппыг «Миний хичээл» хэсгээс нээнэ. Сайтад нэвтэрч захиалсан бол эрх нь төлбөр баталгаажмагц нээгдэнэ. Нэвтрээгүй захиалсан бол ижил имэйлээрээ бүртгүүлээрэй, бид төлбөрийг шалгаад нээнэ.';

export type Catalog = Record<string, Product>;

/** Мэдээллийн сангаас ирэх хэсэг */
export type CatalogData = {
  /** Каталогийн id → нэр, тайлбар, үнэ */
  products: Record<string, Pick<Product, 'name' | 'meta' | 'price'>>;
  /** Дэлгүүр нээлттэй эсэх (lib/products.ts) */
  shopOpen: boolean;
};

/** Багц авсан хүнд нээх аппын эрх: сагсны id → courses.slug (kind = app). Захиалга нэвтрэлтгүй хийгддэг,
 *  имэйл нь баталгаажаагүй тул эрхийг админ «Суралцагчид» хэсэгт төлбөрийг нь хараад нээнэ. */
export const APP_GRANTS: Record<string, string> = { 'oorchlolt-2027': 'project-90-days' };

/** 1 сарын хугацаатай Vision Board эрх өгдөг бараа (мэдээллийн сангийн courses.grant_items-тэй ижил) */
export const TIMED_APP_ITEMS = ['vision-board-2027', 'oorchlolt-2027'];

/** Дэлгүүр (/delguur) хуудасны бүтээгдэхүүн: дэлгүүр хаахад хамт хаагдана */
const SHOP_IDS = ['book', 'gift-journal'];
/** Дэлгүүрийг нээж хаадаг мөр: courses хүснэгтийн энэ slug-ийн «Нийтлэгдсэн» (published) */
export const SHOP_SLUG = 'book';
export const SHOP_CLOSED_TITLE = 'Дэлгүүр түр хаалттай байна.';

/** Нөөц каталог (мэдээллийн сан хариу өгөхгүй үед). oorchlolt-2027, vision-board-2027, year-2027, workshop-2027 нь улирлын бүтээгдэхүүн тул
 *  courses хүснэгтэд байхгүй: үнэ, өдөр нь зөвхөн lib/shildeg-jil.ts-ээс */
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
    max: 10, // нэг уулзалтын дээд тоо (MEETING_CAPACITY)
    fulfil: 'email',
    after: 'Уулзалтын мэдээллийг имэйлээр илгээнэ.',
    // Уулзалтын хуудасны #m-date сонголттой ижил (lib/meeting-dates.ts)
    get variants() { return meetingDates().map((d) => d.label); }
  },
  'gift-journal': {
    name: 'Project 90 days дэвтэр — бэлэг',
    meta: 'A5 хэмжээ · 224 хуудас · Үнэ төлбөргүй',
    short: 'Бэлэг дэвтэр',
    price: 0,
    max: 1,
    gift: true,
    fulfil: 'delivery',
    after: GIFT_AFTER
  },
  'oorchlolt-2027': {
    name: 'Өөрчлөлт 2027 — цахим багц',
    meta: 'Vision Board 2027 апп (1 сарын эрх), Project 90 days 2027 апп · Нэг удаагийн төлбөр',
    short: 'Өөрчлөлт 2027',
    price: BUNDLE_PRICE,
    max: 1,
    fulfil: 'email',
    after: VISION_AFTER + ' Project 90 days аппын ашиглах зааврыг имэйлээр илгээнэ.'
  },
  'vision-board-2027': {
    name: 'Vision Board 2027 — мөрөөдлийн самбарын апп',
    meta: 'Дангаар нь · 1 сарын эрх · Нэг удаагийн төлбөр',
    short: 'Vision Board 2027',
    price: VISION_PRICE,
    max: 1,
    fulfil: 'email',
    after: VISION_AFTER
  },
  // Хуучин багц: шинээр захиалахгүй, өмнөх захиалгын «Төлбөр амжилттай» хуудсанд л хэрэгтэй
  'year-2027': {
    closed: true,
    name: 'Шилдэг жил 2027 — цахим багц',
    meta: 'Бие даан ашиглах цахим багц · Нэг удаагийн төлбөр',
    short: 'Шилдэг жил 2027',
    price: BUNDLE_PRICE,
    max: 1,
    fulfil: 'email',
    after: 'Цахим багцын материал, эхлэх зааврыг имэйлээр илгээнэ.'
  },
  'workshop-2027': {
    name: 'Vision Board 2027 Workshop',
    meta: 'Сонгосон нэг өдрийн 60 минутын уулзалт',
    short: 'Workshop',
    price: WORKSHOP_PRICE,
    max: 1,
    fulfil: 'email',
    after: 'Workshop-ийн уулзалтын хэлбэр, зааврыг имэйлээр илгээнэ.',
    // Эхлэх цаг нь болсон өдөр хасагдана: сагс, сервер хоёулаа хүлээж авахгүй
    get variants() { return openWorkshopDates(); }
  },
  'consult-individual': {
    name: 'Ганцаарчилсан зөвлөгөө',
    meta: 'Нэг уулзалт · 60–90 минут',
    short: 'Ганцаарчилсан зөвлөгөө',
    price: 150000,
    max: 10,
    note: CONSULT_NOTE,
    booking: true,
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
    booking: true,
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
    booking: true,
    fulfil: 'email',
    after: CONSULT_AFTER
  }
};

/** Нөөц каталог дээр мэдээллийн сангийн нэр, тайлбар, үнийг давхарлана.
 *  Уулзалтын огнооны getter хадгалагдана (JSON.stringify-д тухайн үеийн огноо орно). */
export function buildCatalog(data: CatalogData): Catalog {
  const out: Catalog = {};
  for (const id of Object.keys(FALLBACK)) {
    const p = Object.defineProperties({}, Object.getOwnPropertyDescriptors(FALLBACK[id])) as Product;
    const d = data.products[id];
    if (d) { p.name = d.name; p.meta = d.meta; p.price = d.price; }
    if (!data.shopOpen && SHOP_IDS.includes(id)) p.closed = true;
    out[id] = p;
  }
  return out;
}

export function productIn(catalog: Catalog, id: unknown): Product | null {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(catalog, id) ? catalog[id] : null;
}

/* ---------- Cal.com-оор захиалсан цаг (зөвлөгөө) ---------- */
const MN_DAYS = ['Ням', 'Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба'];
const EN_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** Сагс, захиалгын нэрэнд орох цагийн бичиглэл: «Цаг: 2026.12.07 (Даваа) 09:00» */
export const BOOKING_RE = /^Цаг: \d{4}\.\d{2}\.\d{2} \((Ням|Даваа|Мягмар|Лхагва|Пүрэв|Баасан|Бямба)\) \d{2}:\d{2}$/;

/** Cal-ийн эхлэх цаг (ISO) → Улаанбаатарын цагаар бичиглэл. Буруу огноонд null */
export function bookingLabel(iso: unknown): string | null {
  const d = new Date(typeof iso === 'string' ? iso : NaN);
  if (Number.isNaN(d.getTime())) return null;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Ulaanbaatar', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short'
    }).formatToParts(d).map((p) => [p.type, p.value])
  );
  const day = MN_DAYS[EN_DAYS.indexOf(parts.weekday)];
  return day ? `Цаг: ${parts.year}.${parts.month}.${parts.day} (${day}) ${parts.hour}:${parts.minute}` : null;
}

/** Сагсны мөрийн сонголт зөв эсэх (сагс, сервер хоёулаа) */
export function variantOk(p: Product, variant: unknown): boolean {
  if (p.variants) return typeof variant === 'string' && p.variants.includes(variant);
  if (p.booking) return variant == null || variant === '' || (typeof variant === 'string' && BOOKING_RE.test(variant));
  return true;
}

/** Нэг мөрөнд авч болох дээд тоо: захиалсан цагтай зөвлөгөө 1 */
export const maxQty = (p: Product, variant: string) => (p.booking && variant ? 1 : p.max);

/** Бүлгийн уулзалт (id: 'meeting'): нэг уулзалтад бүртгэх дээд тоо (төлөгдсөн бүртгэлээр тоолно) */
export const MEETING_CAPACITY = 10;

/* ---------- Хүргэлт ---------- */
/** Хүргэлтийн төлбөр: сагсанд хүргэдэг бараа (ном) байвал захиалгад НЭГ удаа нэмэгдэнэ.
 *  Бэлэг (gift) ганцаараа бол хүргэлт үнэгүй; номтой хамт бол нэг хүргэлтээр очно. */
export const DELIVERY_FEE = 7000;
/** Захиалга, Byl-ийн хуудас, баримтад харагдах хүргэлтийн мөрийн нэр (id: 'delivery') */
export const DELIVERY_NAME = 'Хүргэлт';
/** Сагсны мөрүүдийн id-аас хүргэлтийн төлбөр (сервер, сагс хоёулаа) */
export const deliveryFee = (catalog: Catalog, ids: unknown[]) =>
  ids.some((id) => { const p = productIn(catalog, id); return p?.fulfil === 'delivery' && !p.gift; }) ? DELIVERY_FEE : 0;

/** 39000 → «39,000₮» */
export const money = (n: number) => n.toLocaleString('en-US') + '₮';

/** Захиалагчийн мэдээллийн шалгалт (сагсны маягт ба сервер хоёулаа) */
export const PHONE_RE = /^\+?[\d\s-]{8,16}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
