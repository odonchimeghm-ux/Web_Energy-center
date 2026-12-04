// Серверт: хүсэлт илгээсэн хэрэглэгч админ эсэхийг шалгана (зөвхөн серверт).
// Хэрэглэгчийн өөрийн token-оор admins хүснэгтээс өөрийн мөрийг уншина (RLS: «admins: өөрийн мөр»),
// тиймээс нууц түлхүүр хэрэггүй. Token хуурамч бол Supabase 401 буцаана.
import 'server-only';
import { SUPABASE_KEY, SUPABASE_URL } from './supabase-config';

const URL = (process.env.SUPABASE_URL || SUPABASE_URL).replace(/\/+$/, '');
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || SUPABASE_KEY;

/** Authorization: Bearer <access token> толгойноос */
export function bearer(request: Request) {
  const m = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') || '');
  return m ? m[1] : '';
}

export async function isAdmin(token: string): Promise<boolean> {
  if (!token) return false;
  try {
    const res = await fetch(`${URL}/rest/v1/admins?select=user_id&limit=1`, {
      headers: { apikey: KEY, Authorization: 'Bearer ' + token },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) return false;
    const rows = await res.json();
    return Array.isArray(rows) && rows.length > 0;
  } catch {
    return false;
  }
}
