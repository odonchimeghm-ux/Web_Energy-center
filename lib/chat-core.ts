// Чатботын цэвэр (серверийн орчноос үл хамаарах) функцууд: оролт цэвэрлэх, хямралын дохио,
// Anthropic SSE урсгалаас текст гаргах, хүсэлтийн хязгаар. Тусад нь шалгах боломжтой байхаар
// 'server-only', Next-ийн хамаарал оруулаагүй.

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

/** Нэг хүсэлтэд дамжуулах хамгийн сүүлийн мессежийн тоо: өгөгдлийн хэмжээ, зардлыг хязгаарлана */
export const MAX_MESSAGES = 6;
/** Нэг мессежийн дээд урт (тэмдэгт) */
export const MAX_CHARS = 400;

/** Клиентээс ирсэн мессежийг шалгаж цэвэрлэнэ. Буруу бол null. Хамгийн сүүлийнх нь хэрэглэгчийнх байна. */
export function sanitizeMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;
  const out: ChatMessage[] = [];
  for (const m of input.slice(-MAX_MESSAGES)) {
    if (!m || typeof m !== 'object') return null;
    const { role, content } = m as Record<string, unknown>;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return null;
    // Удирдах тэмдэгтийг хасаж, уртыг хязгаарлана
    const text = content.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, MAX_CHARS * (role === 'assistant' ? 3 : 1));
    if (!text) return null;
    out.push({ role, content: text });
  }
  // Anthropic: эхний мессеж user, user/assistant ээлжлэн байх ёстой
  while (out.length && out[0].role !== 'user') out.shift();
  for (let i = 1; i < out.length; i++) if (out[i].role === out[i - 1].role) return null;
  if (!out.length || out[out.length - 1].role !== 'user') return null;
  return out;
}

// Өөрийгөө гэмтээх, амиа хорлох талаарх үгсийн язгуур. Энэ нь анхны шүүлтүүр: таарвал загварыг
// дуудахгүй, тогтсон дулаан хариу өгч тусламжийн утас зааж өгнө. Системийн заавар нь нэмэлт хамгаалалт.
const CRISIS_STEMS = [
  'амиа хорл', 'амиа егөөд', 'амиа бүт', 'амиа дуусг', 'амиа алах', 'амиа таслах',
  'өөрийгөө хорл', 'өөрийгөө гэмт', 'өөрийгөө алах', 'өөрийгөө устг', 'өөрийгөө дуусг',
  'үхмээр', 'үхчихмээр', 'үхэхийг хүс', 'үхэх нь дээр', 'үхэхээс өөр',
  'амьдрахыг хүсэхгүй', 'амьдрахаа больё', 'амьдрах хүсэл алга', 'амьдарч чадахгүй нь',
  'suicid', 'kill myself', 'end my life'
];

export function isCrisis(text: string): boolean {
  const t = text.toLowerCase().replace(/\s+/g, ' ');
  return CRISIS_STEMS.some((s) => t.includes(s));
}

/** Хямралын үед загваргүйгээр өгөх хариу. Утасны дугаарууд баталгаажсан: 1800-2000 (сэтгэцийн эрүүл
 *  мэндийн мэдээлэл өгөх утас, 24/7, үнэгүй, нууцлалтай), төвийн утас 88116562. */
export const CRISIS_REPLY =
  'Таны бичсэнийг анхааралтай уншлаа. Ийм хүнд мэдрэмжийг ганцаараа даах шаардлагагүй, одоо ярилцах хүн олдох нь чухал.\n\n' +
  'Одоо өөрийгөө гэмтээх аюул тулгараад байвал яаралтай тусламжид залгаж, хажууд байгаа найдвартай хүнээ дууд.\n\n' +
  'Сэтгэцийн эрүүл мэндийн мэдээллийн утас 1800-2000 нь 24 цагийн турш, үнэ төлбөргүй, нууцлалтай ажилладаг.\n\n' +
  'Манай сэтгэл зүйчтэй 88116562 дугаараар холбогдож болно. Хүсвэл доорх товчоор утасны дугаараа үлдээгээрэй, бид эргэн холбогдоно.\n\n[[HANDOFF]]';

/** Anthropic-ийн SSE урсгалыг задалж, text_delta хэсгүүдийг дамжуулна. */
export async function* sseTextDeltas(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      let idx: number;
      while ((idx = buf.indexOf('\n\n')) !== -1) {
        const block = buf.slice(0, idx);
        buf = buf.slice(idx + 2);
        for (const line of block.split('\n')) {
          if (!line.startsWith('data:')) continue;
          let ev: { type?: string; delta?: { type?: string; text?: string } };
          try { ev = JSON.parse(line.slice(5).trim()); } catch { continue; }
          if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta' && ev.delta.text) yield ev.delta.text;
          else if (ev.type === 'error') throw new Error('upstream_error');
          else if (ev.type === 'message_stop') return;
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

// ── Хүсэлтийн хязгаар (нэг серверийн санах ойд; өгөгдөл хадгалахгүй) ─────────────────
type Bucket = { n: number; reset: number };
const buckets = new Map<string, Bucket>();

/** key-д windowMs дотор limit хүртэл хандахыг зөвшөөрнө. Хэтэрвэл false. */
export function allow(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  if (buckets.size > 4000) for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.reset < now) { buckets.set(key, { n: 1, reset: now + windowMs }); return true; }
  b.n += 1;
  return b.n <= limit;
}

export function clientIp(headers: Headers): string {
  const fwd = headers.get('x-forwarded-for');
  return (fwd ? fwd.split(',')[0] : headers.get('x-real-ip') || 'unknown').trim().slice(0, 64);
}

/** Зөвхөн манай сайтаас ирсэн хүсэлтийг зөвшөөрнө (Origin нь хост-той таарна) */
export function sameOrigin(headers: Headers): boolean {
  const origin = headers.get('origin');
  const host = headers.get('x-forwarded-host') || headers.get('host');
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}
