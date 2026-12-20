// POST /api/chat — сайтын AI туслах. Хүсэлт: { messages: [{ role, content }] }.
// Хариу: загварын хариуг текстээр урсгана (text/plain). Яриаг хэзээ ч хадгалахгүй, логд бичихгүй.
//
// Зардлыг хязгаарлах давхаргууд:
//   1. Хямралын үгс загваргүйгээр тогтсон хариугаар шийдэгдэнэ (lib/chat-core.ts)
//   2. Зөвхөн манай сайтаас ирсэн (Origin) хүсэлт; мессеж 6, мессеж бүр 400 тэмдэгтээс ихгүй
//   3. IP тутамд 10 минутад 12, өдөрт 40 хүсэлт; нийт өдөрт CHAT_DAILY_LIMIT (анхдагч 300) хүсэлт
//   4. Бодолт, хариу нийлээд 1500 token-оос ихгүй, хямд Haiku загвар
//   5. Anthropic Console дээрх сарын зардлын дээд хязгаар (хатуу хамгаалалт: docs/chatbot-tohirgoo.md)
import { json, methodNotAllowed } from '@/lib/api';
import {
  CRISIS_REPLY, allow, clientIp, isCrisis, sameOrigin, sanitizeMessages, sseTextDeltas
} from '@/lib/chat-core';
import { buildSystemPrompt } from '@/lib/chat-knowledge';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const API_URL = (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/+$/, '') + '/v1/messages';
const MODEL = process.env.CHAT_MODEL || 'claude-haiku-5-5';
const DAILY_LIMIT = Math.max(1, Number(process.env.CHAT_DAILY_LIMIT) || 300);
const DAY_MS = 24 * 3600 * 1000;

const TEXT_HEADERS = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'no-store, no-transform',
  'X-Content-Type-Options': 'nosniff'
};

function textResponse(text: string) {
  return new Response(text, { headers: TEXT_HEADERS });
}

export async function POST(request: Request) {
  const apiKey = String(process.env.ANTHROPIC_API_KEY || '').trim();
  if (!apiKey) return json({ error: 'not_configured' }, 503);
  if (!sameOrigin(request.headers)) return json({ error: 'forbidden' }, 403);

  const ip = clientIp(request.headers);
  if (
    !allow('chat:ip10m:' + ip, 12, 10 * 60 * 1000) ||
    !allow('chat:ipday:' + ip, 40, DAY_MS) ||
    !allow('chat:day', DAILY_LIMIT, DAY_MS)
  ) return json({ error: 'rate_limited' }, 429);

  let body: unknown;
  try { body = await request.json(); } catch { return json({ error: 'bad_request' }, 400); }
  const messages = sanitizeMessages((body as { messages?: unknown } | null)?.messages);
  if (!messages) return json({ error: 'bad_request' }, 400);

  if (isCrisis(messages[messages.length - 1].content)) return textResponse(CRISIS_REPLY);

  let upstream: Response;
  try {
    upstream = await fetch(API_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({
        model: MODEL,
        // Haiku 5.5 хариулахаасаа өмнө боддог бөгөөд бодолт нь max_tokens-д ордог: хязгаар бага бол хариу хоосон,
        // эсвэл дундаасаа тасарна. Тиймээс бага бодуулж, хариунд хангалттай зай үлдээнэ.
        max_tokens: 1500,
        output_config: { effort: 'low' },
        stream: true,
        system: [{ type: 'text', text: await buildSystemPrompt(), cache_control: { type: 'ephemeral' } }],
        messages
      }),
      signal: request.signal
    });
  } catch {
    return json({ error: 'unavailable' }, 502);
  }
  if (!upstream.ok || !upstream.body) {
    console.error('chat upstream status', upstream.status); // зөвхөн төлөв: яриа, түлхүүр логд орохгүй
    return json({ error: 'unavailable' }, 502);
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const delta of sseTextDeltas(upstream.body!)) controller.enqueue(encoder.encode(delta));
      } catch {
        // Урсгал таслагдсан: клиент хүлээн авсан хэсгээрээ үлдэнэ
      } finally {
        try { controller.close(); } catch { /* аль хэдийн хаагдсан */ }
      }
    },
    cancel() { upstream.body?.cancel().catch(() => {}); }
  });
  return new Response(stream, { headers: TEXT_HEADERS });
}

export const GET = () => methodNotAllowed('POST');
