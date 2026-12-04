// Бүтээгдэхүүний нэр, тайлбар, үнийг Supabase-ийн courses хүснэгтээс уншина (зөвхөн серверт).
// Хүснэгтийн slug нь каталогийн id-тэй ижил. Ганц ялгаа: сургалтын slug нь amisgalyn-huch,
// сагсны id нь training (хуучин сагс, хуучин хуудсуудтай тааруулахын тулд).
// Нийтлэгдсэн (published) мөрүүдийг л уншина; RLS үүнийг нийтийн түлхүүрээр зөвшөөрдөг.
// Мэдээллийн сан хариу өгөхгүй, эсвэл мөр байхгүй бол lib/catalog.ts-ийн нөөц утга үлдэнэ.
import 'server-only';
import { buildCatalog, type Catalog, type CatalogData } from './catalog';

// Нууц биш: хөтчид public/learn-config.js-ээр аль хэдийн ил байгаа (server/legacy-api/_supabase.js-тэй ижил)
const URL = (process.env.SUPABASE_URL || 'https://woovnsamfmrteeruplpq.supabase.co').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_Phkvh1rs5PyDu6nJaQq1hg_hsfWIjvM';

/** Мэдээллийн сангийн мэдээлэл хэдэн секунд тутам шинэчлэгдэх */
export const CATALOG_REVALIDATE = 60;

const SLUG_TO_ID: Record<string, string> = { 'amisgalyn-huch': 'training' };

type Row = { slug?: unknown; title?: unknown; meta?: unknown; price?: unknown };

export async function getCatalogData(): Promise<CatalogData> {
  try {
    const res = await fetch(`${URL}/rest/v1/courses?select=slug,title,meta,price&published=eq.true`, {
      headers: { apikey: KEY },
      next: { revalidate: CATALOG_REVALIDATE, tags: ['catalog'] },
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) return {};
    const rows = (await res.json()) as Row[];
    const data: CatalogData = {};
    for (const r of Array.isArray(rows) ? rows : []) {
      if (typeof r.slug !== 'string' || typeof r.title !== 'string' || !r.title.trim()) continue;
      if (typeof r.price !== 'number' || !Number.isInteger(r.price) || r.price <= 0) continue;
      data[SLUG_TO_ID[r.slug] ?? r.slug] = {
        name: r.title.trim(),
        meta: typeof r.meta === 'string' ? r.meta.trim() : '',
        price: r.price
      };
    }
    return data;
  } catch {
    return {};
  }
}

export async function getCatalog(): Promise<Catalog> {
  return buildCatalog(await getCatalogData());
}
