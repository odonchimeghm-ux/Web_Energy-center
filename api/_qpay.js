// QPay Merchant API v2 клиент (зөвхөн серверт ажиллана).
// Vercel-ийн "_" угтвартай файл нь endpoint болохгүй.
//
// Vercel → Project → Settings → Environment Variables:
//   QPAY_CLIENT_ID       QPay-ээс өгсөн client id
//   QPAY_CLIENT_SECRET   QPay-ээс өгсөн client secret
//   QPAY_INVOICE_CODE    QPay-ээс өгсөн нэхэмжлэхийн код
//   QPAY_BASE_URL        (заавал биш) туршилтад https://merchant-sandbox.qpay.mn
//   QPAY_RECEIVER_CODE   (заавал биш) өгөгдмөл нь "terminal"
'use strict';

var BASE_URL = (process.env.QPAY_BASE_URL || 'https://merchant.qpay.mn').replace(/\/+$/, '');
var TIMEOUT_MS = 10000;

// Токеныг функцийн санах ойд дахин ашиглана (нэхэмжлэх бүрт шинээр авахгүй).
var cached = { token: '', expiresAt: 0 };

function isConfigured() {
  return !!(process.env.QPAY_CLIENT_ID && process.env.QPAY_CLIENT_SECRET && process.env.QPAY_INVOICE_CODE);
}

function QPayError(message, status) {
  var err = new Error(message);
  err.status = status;
  return err;
}

async function request(path, options) {
  var res = await fetch(BASE_URL + path, Object.assign({ signal: AbortSignal.timeout(TIMEOUT_MS) }, options));
  var text = await res.text();
  var data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
  if (!res.ok) throw QPayError('QPay ' + path + ' → ' + res.status, res.status);
  return data || {};
}

async function getToken() {
  var now = Date.now();
  if (cached.token && now < cached.expiresAt - 60000) return cached.token;

  var basic = Buffer.from(process.env.QPAY_CLIENT_ID + ':' + process.env.QPAY_CLIENT_SECRET).toString('base64');
  var data = await request('/v2/auth/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + basic }
  });
  if (!data.access_token) throw QPayError('QPay token хариунд access_token алга', 502);

  // Баримт бичигт expires_in нь Unix секунд гэж заасан; хугацааны урт ирвэл түүнийг ч зөв уншина.
  var exp = Number(data.expires_in) || 0;
  var expiresAt = exp > 1e9 ? exp * 1000 : now + (exp || 3600) * 1000;
  cached = { token: data.access_token, expiresAt: expiresAt };
  return cached.token;
}

// Хамгаалагдсан endpoint дуудна. 401/403 үед токеныг шинэчилж нэг удаа дахин оролдоно.
async function call(path, body, method) {
  for (var attempt = 0; attempt < 2; attempt++) {
    var token = await getToken();
    try {
      return await request(path, {
        method: method || 'POST',
        headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (err) {
      if (attempt === 0 && (err.status === 401 || err.status === 403)) {
        cached = { token: '', expiresAt: 0 };
        continue;
      }
      throw err;
    }
  }
}

module.exports = { isConfigured: isConfigured, call: call };
