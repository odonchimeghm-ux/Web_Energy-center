// QPay Merchant API v2 клиент (зөвхөн серверт ажиллана).
//
// Vercel → Project → Settings → Environment Variables:
//   QPAY_CLIENT_ID       QPay-ээс өгсөн client id
//   QPAY_CLIENT_SECRET   QPay-ээс өгсөн client secret
//   QPAY_INVOICE_CODE    QPay-ээс өгсөн нэхэмжлэхийн код
//   QPAY_BASE_URL        (заавал биш) туршилтад https://merchant-sandbox.qpay.mn
//   QPAY_RECEIVER_CODE   (заавал биш) өгөгдмөл нь "terminal"
//   QPAY_CALLBACK_URL    (заавал биш) өгөгдмөл нь https://<хост>/api/qpay-callback?ref=<дугаар>
import 'server-only';

const TIMEOUT_MS = 10000;
const baseUrl = () => (process.env.QPAY_BASE_URL || 'https://merchant.qpay.mn').replace(/\/+$/, '');

// Токеныг функцийн санах ойд дахин ашиглана (нэхэмжлэх бүрт шинээр авахгүй).
let cached = { token: '', expiresAt: 0 };

export function isConfigured() {
  return !!(process.env.QPAY_CLIENT_ID && process.env.QPAY_CLIENT_SECRET && process.env.QPAY_INVOICE_CODE);
}

class QPayError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

type Json = Record<string, unknown>;

async function request(path: string, options: RequestInit): Promise<Json> {
  const res = await fetch(baseUrl() + path, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store', ...options });
  const text = await res.text();
  let data: Json | null = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) throw new QPayError('QPay ' + path + ' → ' + res.status, res.status);
  return data || {};
}

async function getToken() {
  const now = Date.now();
  if (cached.token && now < cached.expiresAt - 60000) return cached.token;

  const basic = Buffer.from(process.env.QPAY_CLIENT_ID + ':' + process.env.QPAY_CLIENT_SECRET).toString('base64');
  const data = await request('/v2/auth/token', { method: 'POST', headers: { Authorization: 'Basic ' + basic } });
  if (!data.access_token) throw new QPayError('QPay token хариунд access_token алга', 502);

  // Баримт бичигт expires_in нь Unix секунд гэж заасан; хугацааны урт ирвэл түүнийг ч зөв уншина.
  const exp = Number(data.expires_in) || 0;
  const expiresAt = exp > 1e9 ? exp * 1000 : now + (exp || 3600) * 1000;
  cached = { token: String(data.access_token), expiresAt };
  return cached.token;
}

/** Хамгаалагдсан endpoint дуудна. 401/403 үед токеныг шинэчилж нэг удаа дахин оролдоно. */
export async function call(path: string, body?: unknown, method = 'POST'): Promise<Json> {
  for (let attempt = 0; ; attempt++) {
    const token = await getToken();
    try {
      return await request(path, {
        method,
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (err) {
      if (attempt === 0 && err instanceof QPayError && (err.status === 401 || err.status === 403)) {
        cached = { token: '', expiresAt: 0 };
        continue;
      }
      throw err;
    }
  }
}
