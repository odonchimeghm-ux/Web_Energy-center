// API хариуны туслах: бүх хариу кэшлэгдэхгүй (no-store).
import 'server-only';

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

/** Зөвшөөрөөгүй method — хуучин API-тай ижил хариу */
export function methodNotAllowed(allow: string) {
  return json({ error: 'method_not_allowed' }, 405, { Allow: allow });
}
