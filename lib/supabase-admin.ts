// Supabase REST руу серверийн эрхээр (RLS-ийг алгасна) хандах туслах — зөвхөн серверт.
// Хөтчөөс хэзээ ч дуудагдахгүй; нууц түлхүүр зөвхөн Vercel-ийн env-д:
//   SUPABASE_SECRET_KEY   Supabase → Project Settings → API Keys → Secret key (sb_secret_...)
import 'server-only';
import { SUPABASE_URL } from './supabase-config';

const TIMEOUT_MS = 8000;
const baseUrl = () => (process.env.SUPABASE_URL || SUPABASE_URL).replace(/\/+$/, '');
const secretKey = () => String(process.env.SUPABASE_SECRET_KEY || '').trim();

export function hasServiceKey() {
  return !!secretKey();
}

// Шинэ sb_secret_ түлхүүр JWT биш тул зөвхөн apikey-д явна; хуучин service_role JWT бол Bearer-т ч.
function headers(): Record<string, string> {
  const key = secretKey();
  const h: Record<string, string> = {
    apikey: key,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  };
  if (/^eyJ/.test(key)) h.Authorization = 'Bearer ' + key;
  return h;
}

async function request<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown): Promise<T[]> {
  const res = await fetch(baseUrl() + '/rest/v1/' + path, {
    method,
    headers: headers(),
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`supabase ${method} ${path.split('?')[0]} → ${res.status}`);
  const data = text ? JSON.parse(text) : [];
  return Array.isArray(data) ? (data as T[]) : [];
}

/** query: PostgREST, ж: "shop_orders?select=status&order_no=eq.EC123" */
export async function selectRows<T>(query: string): Promise<T[]> {
  return request<T>('GET', query);
}

/** Нэг мөр нэмээд буцаана */
export async function insertRow<T>(table: string, row: Record<string, unknown>): Promise<T> {
  const rows = await request<T>('POST', table, row);
  if (!rows[0]) throw new Error(`supabase insert ${table}: хариу хоосон`);
  return rows[0];
}

/** filter: PostgREST шүүлтүүр, ж: "order_no=eq.EC123". Өөрчлөгдсөн мөрүүдийг буцаана. */
export async function updateRows<T>(table: string, filter: string, patch: Record<string, unknown>): Promise<T[]> {
  return request<T>('PATCH', `${table}?${filter}`, patch);
}
