// Бүтээгдэхүүний нэр, тайлбар, үнийг Supabase-ийн courses хүснэгтээс уншина (зөвхөн серверт).
// Хүснэгтийн slug нь каталогийн id-тэй ижил. Ганц ялгаа: сургалтын slug нь amisgalyn-huch,
// сагсны id нь training (хуучин сагс, хуучин хуудсуудтай тааруулахын тулд).
// Нийтлэгдсэн (published) мөрүүдийг л уншина; RLS үүнийг нийтийн түлхүүрээр зөвшөөрдөг.
// Мэдээллийн сан хариу өгөхгүй, эсвэл мөр байхгүй бол lib/catalog.ts-ийн нөөц утга үлдэнэ.
// Дэлгүүр: номын мөр (SHOP_SLUG) нийтлэгдээгүй бол хаалттай. Админы «Бүтээгдэхүүн» хэсгийн товчоор
// нээж хаана. Мэдээллийн сан хариу өгөхгүй бол нээлттэй гэж үзнэ (захиалга хадгалагдахгүй тул зарагдахгүй).
import 'server-only';
import { SHOP_SLUG, buildCatalog, type Catalog, type CatalogData } from './catalog';
import { SUPABASE_KEY, SUPABASE_URL } from './supabase-config';

// Нийтийн хаяг, түлхүүр (lib/supabase-config.ts); Vercel-ийн env-ээр солих боломжтой
const URL = (process.env.SUPABASE_URL || SUPABASE_URL).replace(/\/+$/, '');
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || SUPABASE_KEY;

/** Мэдээллийн сангийн мэдээлэл хэдэн секунд тутам шинэчлэгдэх */
export const CATALOG_REVALIDATE = 60;

const SLUG_TO_ID: Record<string, string> = { 'amisgalyn-huch': 'training' };

type Row = { slug?: unknown; title?: unknown; meta?: unknown; price?: unknown };

/** Каталогийн cache-ийн tag: админ үнэ засахад /api/admin/revalidate цэвэрлэнэ */
export const CATALOG_TAG = 'catalog';

/** Мэдээллийн сан хариу өгөхгүй үед: бүгд нөөц утгаараа */
const UNAVAILABLE: CatalogData = { products: {}, shopOpen: true };

export async function getCatalogData(): Promise<CatalogData> {
  try {
    const res = await fetch(`${URL}/rest/v1/courses?select=slug,title,meta,price&published=eq.true`, {
      headers: { apikey: KEY },
      next: { revalidate: CATALOG_REVALIDATE, tags: [CATALOG_TAG] },
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) return UNAVAILABLE;
    const rows = (await res.json()) as Row[];
    if (!Array.isArray(rows)) return UNAVAILABLE;
    const products: CatalogData['products'] = {};
    for (const r of rows) {
      if (typeof r.slug !== 'string' || typeof r.title !== 'string' || !r.title.trim()) continue;
      if (typeof r.price !== 'number' || !Number.isInteger(r.price) || r.price <= 0) continue;
      products[SLUG_TO_ID[r.slug] ?? r.slug] = {
        name: r.title.trim(),
        meta: typeof r.meta === 'string' ? r.meta.trim() : '',
        price: r.price
      };
    }
    return { products, shopOpen: rows.some((r) => r.slug === SHOP_SLUG) };
  } catch {
    return UNAVAILABLE;
  }
}

export async function getCatalog(): Promise<Catalog> {
  return buildCatalog(await getCatalogData());
}

/** Дэлгүүр нээлттэй эсэх: цэс, /delguur хуудас, AI туслах */
export async function isShopOpen(): Promise<boolean> {
  return (await getCatalogData()).shopOpen;
}
