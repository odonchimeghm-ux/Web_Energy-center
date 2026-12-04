// Supabase-ийн REST/Auth руу серверээс хандах жижиг туслах (зөвхөн серверт).
// Vercel-ийн "_" угтвартай файл нь endpoint болохгүй.
//
// Vercel → Project → Settings → Environment Variables:
//   SUPABASE_SECRET_KEY   Supabase → Project Settings → API Keys → Secret key (sb_secret_...)
//                         (хуучин service_role JWT түлхүүр ч ажиллана)
//   SUPABASE_URL          (заавал биш) өгөгдмөл нь learn-config.js дахь хаяг
//   SUPABASE_PUBLISHABLE_KEY (заавал биш) өгөгдмөл нь learn-config.js дахь нийтийн түлхүүр
'use strict';

// Эдгээр хоёр нь нууц биш: хөтчид learn-config.js-ээр аль хэдийн ил байгаа.
var URL_DEFAULT = 'https://woovnsamfmrteeruplpq.supabase.co';
var PUBLISHABLE_DEFAULT = 'sb_publishable_Phkvh1rs5PyDu6nJaQq1hg_hsfWIjvM';
var TIMEOUT_MS = 8000;

function baseUrl() { return (process.env.SUPABASE_URL || URL_DEFAULT).replace(/\/+$/, ''); }
function publishableKey() { return process.env.SUPABASE_PUBLISHABLE_KEY || PUBLISHABLE_DEFAULT; }
function secretKey() { return String(process.env.SUPABASE_SECRET_KEY || '').trim(); }
function hasSecret() { return !!secretKey(); }

// Хэрэглэгчийн нэрийн өмнөөс (RLS үйлчилнэ)
function userHeaders(token) {
  return { apikey: publishableKey(), Authorization: 'Bearer ' + token };
}
// Сервер өөрөө (RLS-ийг алгасна). Шинэ sb_secret_ түлхүүр JWT биш тул зөвхөн apikey-д явна.
function serviceHeaders() {
  var key = secretKey();
  var h = { apikey: key };
  if (/^eyJ/.test(key)) h.Authorization = 'Bearer ' + key;
  return h;
}

async function request(path, options) {
  var res = await fetch(baseUrl() + path, Object.assign({ signal: AbortSignal.timeout(TIMEOUT_MS) }, options));
  var text = await res.text();
  var data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
  return { status: res.status, ok: res.ok, data: data };
}

// "Authorization: Bearer <access_token>" толгойгоос токен авна
function bearer(req) {
  var h = String((req.headers && req.headers.authorization) || '');
  var m = /^Bearer\s+([A-Za-z0-9._-]{20,4096})$/.exec(h);
  return m ? m[1] : '';
}

// Токен хүчинтэй бол хэрэглэгчийг буцаана, үгүй бол null
async function getUser(token) {
  var r = await request('/auth/v1/user', { headers: userHeaders(token) });
  if (r.status === 401 || r.status === 403) return null;
  if (!r.ok) throw new Error('auth/v1/user → ' + r.status);
  return r.data && r.data.id ? r.data : null;
}

// Мэдээллийн сангийн функцийг хэрэглэгчийн эрхээр дуудна
async function rpcAsUser(token, fn, args) {
  var r = await request('/rest/v1/rpc/' + fn, {
    method: 'POST',
    headers: Object.assign({ 'Content-Type': 'application/json' }, userHeaders(token)),
    body: JSON.stringify(args || {})
  });
  if (!r.ok) throw new Error('rpc ' + fn + ' → ' + r.status);
  return r.data;
}

// Хүснэгтээс серверийн эрхээр унших (path нь "/rest/v1/..." хэлбэртэй)
async function selectAsService(path) {
  var r = await request(path, { headers: serviceHeaders() });
  if (!r.ok) throw new Error('select → ' + r.status);
  return Array.isArray(r.data) ? r.data : [];
}

module.exports = {
  hasSecret: hasSecret,
  bearer: bearer,
  getUser: getUser,
  rpcAsUser: rpcAsUser,
  selectAsService: selectAsService
};
