// POST /api/guide-request — үнэгүй дэвтэр татах маягтын нэр, имэйлийг мэдээллийн санд
// (public.guide_requests) хадгална. Хувийн мэдээлэл логд бичигдэхгүй.
import { json, methodNotAllowed } from '@/lib/api';
import { EMAIL_RE } from '@/lib/catalog';
import { allow, clientIp, sameOrigin } from '@/lib/chat-core';
import { EMAIL_MAX, NAME_MAX } from '@/lib/customer';
import { hasServiceKey, insertRow } from '@/lib/supabase-admin';

export const dynamic = 'force-dynamic';

const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, ' ').trim() : '');

export async function POST(request: Request) {
  if (!sameOrigin(request.headers)) return json({ error: 'forbidden' }, 403);
  if (!allow('guide:ip:' + clientIp(request.headers), 20, 30 * 60 * 1000)) return json({ error: 'rate_limited' }, 429);

  let b: Record<string, unknown>;
  try { b = (await request.json()) as Record<string, unknown>; } catch { return json({ error: 'bad_request' }, 400); }
  if (!b || typeof b !== 'object') return json({ error: 'bad_request' }, 400);

  // Нууц талбар (honeypot): ботууд бөглөдөг. Амжилттай мэт хариулаад хадгалахгүй.
  if (clean(b.website)) return json({ ok: true });

  const name = clean(b.name);
  const email = clean(b.email);
  if (!name || name.length > NAME_MAX) return json({ error: 'bad_name' }, 400);
  if (email.length > EMAIL_MAX || !EMAIL_RE.test(email)) return json({ error: 'bad_email' }, 400);

  if (!hasServiceKey()) return json({ error: 'not_configured' }, 503);
  try {
    await insertRow('guide_requests', { name, email });
  } catch (e) {
    console.error('guide-request', e instanceof Error ? e.message : 'error'); // нэр, имэйл логд орохгүй
    return json({ error: 'unavailable' }, 502);
  }
  return json({ ok: true });
}

export const GET = () => methodNotAllowed('POST');
