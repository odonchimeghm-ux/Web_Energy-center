// Сагсанд нэмж болох бүтээгдэхүүн, үйлчилгээ — үнийн цорын ганц эх сурвалж.
// Хөтөчийн сагс (components/cart), захиалгын сервер (lib/order.ts) хоёулаа эндээс уншина.
// Хараахан шилжүүлээгүй хуудсуудад (public/*.html) app/cart-catalog.js/route.ts үүнийг
// хуучин window.CART_CATALOG хэлбэрээр өгдөг.
import { meetingDates } from './meeting-dates';

export type Product = {
  name: string;
  /** Сагсанд нэрийн доор харагдах тайлбар (сонголтгүй бүтээгдэхүүнд) */
  meta: string;
  /** Богино нэр: мэдэгдэл, QPay-ийн нэхэмжлэхийн тайлбар */
  short: string;
  price: number;
  /** Нэг мөрөнд авч болох дээд тоо */
  max: number;
  note?: string;
  /** Сонголт (уулзалтын огноо) — дуудах бүрт шинээр тооцогдоно */
  variants?: string[];
};

const CONSULT_NOTE = 'Уулзах цагийг төлбөр баталгаажсаны дараа утсаар тохирно.';

export const CATALOG: Record<string, Product> = {
  book: {
    name: 'Мэдрэлийн тогтолцоогоо чадавхжуулах нь',
    meta: 'Ном · Б. Болормаа · Хүргэлттэй',
    short: 'Ном',
    price: 39000,
    max: 10
  },
  training: {
    name: 'Амьсгалын хүч — онлайн сургалт',
    meta: 'Тайвшруулах амьсгалын 8 арга · 7 хоног',
    short: 'Сургалт',
    price: 49000,
    max: 1
  },
  meeting: {
    name: 'Номтой терапи — бүлгийн уулзалт',
    meta: '90 минут · Нэг хүний төлбөр',
    short: 'Номтой терапи',
    price: 29000,
    max: 8,
    // Уулзалтын хуудасны #m-date сонголттой ижил (lib/meeting-dates.ts)
    get variants() { return meetingDates().map((d) => d.label); }
  },
  'consult-individual': {
    name: 'Ганцаарчилсан зөвлөгөө',
    meta: 'Нэг уулзалт · 60–90 минут',
    short: 'Ганцаарчилсан зөвлөгөө',
    price: 150000,
    max: 10,
    note: CONSULT_NOTE
  },
  'consult-couple': {
    name: 'Гэр бүл (хосын) зөвлөгөө',
    meta: 'Хоёр хүн хамтдаа · 90–120 минут',
    short: 'Хосын зөвлөгөө',
    price: 250000,
    max: 10,
    note: CONSULT_NOTE
  },
  'consult-teen': {
    name: 'Өсвөр насныханд зориулсан зөвлөгөө (14–17 нас)',
    meta: 'Нэг уулзалт · 60–90 минут',
    short: 'Өсвөр насны зөвлөгөө',
    price: 150000,
    max: 10,
    note: CONSULT_NOTE
  }
};

export function getProduct(id: unknown): Product | null {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(CATALOG, id) ? CATALOG[id] : null;
}

/** 39000 → «39,000₮» */
export const money = (n: number) => n.toLocaleString('en-US') + '₮';

/** Захиалагчийн мэдээллийн шалгалт (сагсны маягт ба сервер хоёулаа) */
export const PHONE_RE = /^\+?[\d\s-]{8,16}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
