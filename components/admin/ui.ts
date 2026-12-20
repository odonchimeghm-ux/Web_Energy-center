import { supabase } from '@/lib/supabase-browser';

/** Сайтын каталогийн cache-ийг цэвэрлэнэ. Бүтэлгүйтвэл (false) 1 минутын дотор өөрөө шинэчлэгдэнэ. */
export async function refreshSite(): Promise<boolean> {
  const token = (await supabase().auth.getSession()).data.session?.access_token;
  return fetch('/api/admin/revalidate', { method: 'POST', headers: { Authorization: 'Bearer ' + token } })
    .then((r) => r.ok)
    .catch(() => false);
}

// Админ хэсгийн товчны загвар
export const ADMIN_BTN =
  'inline-flex min-h-10 items-center justify-center rounded-full bg-green px-5 text-[14px] font-semibold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-45';
export const ADMIN_BTN_GHOST =
  'inline-flex min-h-10 items-center justify-center rounded-full border border-line-soft px-5 text-[14px] font-semibold text-ink transition-colors hover:border-green';
