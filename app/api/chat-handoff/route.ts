// POST /api/chat-handoff — «Сэтгэл зүйчид мессеж үлдээх». Хэрэглэгчийн өөрийн бөглөсөн
// утас, нэр, богино зурвасыг Telegram руу нэг удаа илгээнэ. Мэдээллийн санд хадгалахгүй, логд бичихгүй.
// Env: TELEGRAM_BOT_TOKEN (BotFather), TELEGRAM_CHAT_ID (мэдэгдэл хүлээн авах чат).
import { json, methodNotAllowed } from '@/lib/api';
import { allow, clientIp, sameOrigin } from '@/lib/chat-core';

export const dynamic = 'force-dynamic';

const TG_BASE = (process.env.TELEGRAM_API_BASE || 'https://api.telegram.org').replace(/\/+$/, '');
const PHONE_RE = /^\+?[\d\s-]{8,16}$/;

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max) : '';

export async function POST(request: Request) {
  const token = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(process.env.TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) return json({ error: 'not_configured' }, 503);
  if (!sameOrigin(request.headers)) return json({ error: 'forbidden' }, 403);

  const ip = clientIp(request.headers);
  if (!allow('handoff:ip:' + ip, 5, 30 * 60 * 1000) || !allow('handoff:day', 60, 24 * 3600 * 1000)) {
    return json({ error: 'rate_limited' }, 429);
  }

  let b: Record<string, unknown>;
  try { b = (await request.json()) as Record<string, unknown>; } catch { return json({ error: 'bad_request' }, 400); }
  if (!b || typeof b !== 'object') return json({ error: 'bad_request' }, 400);

  // Нууц талбар (honeypot): ботууд бөглөдөг. Бөглөсөн бол амжилттай мэт хариулаад илгээхгүй.
  if (clean(b.website, 50)) return json({ ok: true });
  if (b.consent !== true) return json({ error: 'consent_required' }, 400);

  const phone = clean(b.phone, 16);
  if (!PHONE_RE.test(phone)) return json({ error: 'bad_phone' }, 400);
  const name = clean(b.name, 60);
  const message = clean(b.message, 300);

  const when = new Date().toLocaleString('mn-MN', { timeZone: 'Asia/Ulaanbaatar', hour12: false });
  const text =
    'Сайтын туслахаас сэтгэл зүйчид хүсэлт ирлээ\n' +
    `Утас: ${phone}\n` +
    (name ? `Нэр: ${name}\n` : '') +
    (message ? `Зурвас: ${message}\n` : '') +
    `Цаг: ${when}`;

  try {
    const res = await fetch(`${TG_BASE}/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000)
    });
    if (!res.ok) {
      console.error('chat-handoff telegram status', res.status); // агуулга логд орохгүй
      return json({ error: 'unavailable' }, 502);
    }
  } catch {
    return json({ error: 'unavailable' }, 502);
  }
  return json({ ok: true });
}

export const GET = () => methodNotAllowed('POST');
