// POST /api/admin/revalidate — админ бүтээгдэхүүн засмагц сайтын каталогийн cache-ийг цэвэрлэнэ.
// Ингэснээр шинэ нэр, үнэ 1 минут хүлээлгүй дараагийн хандалтаас харагдана.
import { revalidateTag } from 'next/cache';
import { json, methodNotAllowed } from '@/lib/api';
import { bearer, isAdmin } from '@/lib/admin';
import { CATALOG_TAG } from '@/lib/products';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!(await isAdmin(bearer(request)))) return json({ error: 'forbidden' }, 403);
  revalidateTag(CATALOG_TAG, { expire: 0 });
  return json({ ok: true });
}

export function GET() {
  return methodNotAllowed('POST');
}
