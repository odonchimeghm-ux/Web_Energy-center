// Хуучин Vercel /api функцуудыг (req, res) Next.js-ийн Route Handler дотор ажиллуулах адаптер.
// M3, M4 шатанд эдгээрийг Route Handler болгож шинээр бичнэ; тэр хүртэл хариу нь яг хэвээр.
import 'server-only';

type LegacyReq = {
  method: string;
  url: string;
  headers: Record<string, string>;
  query: Record<string, string>;
  body: unknown;
};

type LegacyRes = {
  setHeader(name: string, value: string): LegacyRes;
  status(code: number): LegacyRes;
  json(data: unknown): LegacyRes;
  send(body: string): LegacyRes;
};

export type LegacyHandler = (req: LegacyReq, res: LegacyRes) => unknown;

export function legacyRoute(handler: LegacyHandler) {
  return async function route(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const headers: Record<string, string> = {};
    request.headers.forEach((value, key) => { headers[key] = value; });

    let body: unknown = undefined;
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const text = await request.text();
      // Vercel Node функц шиг: JSON бол задална, үгүй бол текстээр нь өгнө
      try { body = text ? JSON.parse(text) : undefined; } catch { body = text; }
    }

    const req: LegacyReq = {
      method: request.method,
      url: url.pathname + url.search,
      headers,
      query: Object.fromEntries(url.searchParams),
      body
    };

    const outHeaders = new Headers();
    let statusCode = 200;
    let payload: BodyInit | null = null;
    const res: LegacyRes = {
      setHeader(name, value) { outHeaders.set(name, value); return res; },
      status(code) { statusCode = code; return res; },
      json(data) {
        outHeaders.set('Content-Type', 'application/json; charset=utf-8');
        payload = JSON.stringify(data);
        return res;
      },
      send(text) {
        if (!outHeaders.has('Content-Type')) outHeaders.set('Content-Type', 'text/plain; charset=utf-8');
        payload = text;
        return res;
      }
    };

    await handler(req, res);
    return new Response(payload, { status: statusCode, headers: outHeaders });
  };
}
