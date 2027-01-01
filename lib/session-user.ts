// Серверт: хүсэлтийн token-ий эзнийг Supabase Auth-аас асууна (хөтчийн хэлсэн ID-д итгэхгүй).
import 'server-only';
import { SUPABASE_KEY, SUPABASE_URL } from './supabase-config';

const URL = (process.env.SUPABASE_URL || SUPABASE_URL).replace(/\/+$/, '');
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || SUPABASE_KEY;

/** Нэвтэрсэн хэрэглэгчийн ID; token байхгүй, хүчингүй, эсвэл шалгаж чадахгүй бол null */
export async function sessionUserId(token: string): Promise<string | null> {
  if (!token) return null;
  try {
    const res = await fetch(`${URL}/auth/v1/user`, {
      headers: { apikey: KEY, Authorization: 'Bearer ' + token },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000)
    });
    if (!res.ok) return null;
    const id = ((await res.json()) as { id?: unknown }).id;
    return typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id) ? id : null;
  } catch {
    return null;
  }
}
