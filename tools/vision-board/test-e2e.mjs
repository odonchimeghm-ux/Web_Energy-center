// Vision Board 2027-ийн бүрэн урсгал: жинхэнэ Chrome + build хийсэн сайт + санах ой дахь Postgres (жинхэнэ migration, RLS).
// Supabase, Byl рүү явах хүсэлт бүрд энд хариулна: жинхэнэ сан, нэвтрэлт, төлбөрт хүрэхгүй.
//   npm run build
//   PGLITE=<...> CHROME=<chrome.exe> OUT=<зураг хадгалах хавтас> node tools/vision-board/test-e2e.mjs
import { spawn } from 'node:child_process';
import { createHmac } from 'node:crypto';
import http from 'node:http';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { makeDb, A, B, ADMIN } from './test-db.mjs';

const OUT = process.env.OUT, PORT = 3977, FAKE = 3979, CDP = 9333, ORIGIN = `http://localhost:${PORT}`, SECRET = 'test-secret';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T0 = Date.now(), step = (s) => console.log(`✓ ${s} (${((Date.now() - T0) / 1000).toFixed(0)}s)`);
const fake = `http://127.0.0.1:${FAKE}`;
const next = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], { stdio: 'ignore', env: { ...process.env,
  SUPABASE_URL: fake, SUPABASE_SECRET_KEY: 'sb_secret_test', SUPABASE_PUBLISHABLE_KEY: 'pk', BYL_BASE_URL: fake + '/byl', BYL_TOKEN: 't', BYL_PROJECT_ID: '1', BYL_WEBHOOK_SECRET: SECRET, SITE_URL: ORIGIN } });
const chrome = spawn(process.env.CHROME, ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${OUT}/prof-${Date.now()}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const end = (code) => { next.kill(); chrome.kill(); process.exit(code); };
setTimeout(() => { console.log('TIMEOUT'); end(1); }, 110_000);

const { db, as, server, grant, revoke, row, shift, access } = await makeDb();
const USERS = { 'a@test.mn': A, 'b@test.mn': B, 'admin@test.mn': ADMIN };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const session = (uid) => {
  const exp = Math.floor(Date.now() / 1000) + 3600, email = Object.keys(USERS).find((k) => USERS[k] === uid);
  return { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: uid, exp, role: 'authenticated' })}.x`, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'r-' + uid, user: { id: uid, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2027-01-01T00:00:00Z' } };
};
const uidOf = (h) => { const t = /^Bearer (\S+\.\S+\.\S+)$/.exec(h.Authorization ?? h.authorization ?? '')?.[1]; return t ? JSON.parse(Buffer.from(t.split('.')[1], 'base64url')).sub ?? null : null; };

/* ---------- Серверийн талын Supabase, Byl (Next.js-ээс ирэх хүсэлт) ---------- */
const byl = [];
http.createServer((q, s) => {
  let raw = ''; q.on('data', (d) => (raw += d)); q.on('end', async () => {
    const u = new URL(q.url, fake), body = raw ? JSON.parse(raw) : null, out = (c, d) => { s.writeHead(c, { 'content-type': 'application/json' }); s.end(JSON.stringify(d)); };
    try {
      if (u.pathname === '/auth/v1/user') { const uid = uidOf(q.headers); return uid ? out(200, { id: uid }) : out(401, {}); }
      if (u.pathname === '/byl/projects/1/checkouts') { byl.push(body); return out(200, { data: { id: 100 + byl.length, url: 'https://pay.test/' + byl.length } }); }
      if (u.pathname === '/rest/v1/courses') return out(200, await server('select slug,title,meta,price from public.courses where published'));
      if (u.pathname === '/rest/v1/shop_orders') {
        const no = u.searchParams.get('order_no')?.slice(3), val = (v) => (v && typeof v === 'object' ? JSON.stringify(v) : v), keys = body ? Object.keys(body) : [];
        if (q.method === 'GET') return out(200, await server('select * from public.shop_orders where order_no=$1', [no]));
        if (q.method === 'POST') return out(201, await server(`insert into public.shop_orders (${keys}) values (${keys.map((_, i) => '$' + (i + 1))}) returning *`, keys.map((k) => val(body[k]))));
        return out(200, await server(`update public.shop_orders set ${keys.map((k, i) => `${k}=$${i + 2}`)} where order_no=$1 ${u.searchParams.get('status') ? "and status<>'paid'" : ''} returning *`, [no, ...keys.map((k) => val(body[k]))]));
      }
      out(200, []);
    } catch (e) { console.log('fake server', u.pathname, e.message); out(500, {}); }
  });
}).listen(FAKE);

/* ---------- Хөтчөөс ирэх Supabase хүсэлт ---------- */
const log = [], files = new Map(); let jpeg;
async function backend(method, url, headers, body) {
  const u = new URL(url), p = decodeURIComponent(u.pathname), uid = uidOf(headers), eq = (k) => u.searchParams.get(k)?.replace(/^eq\./, '');
  if (p === '/auth/v1/token') {
    const id = body.refresh_token ? body.refresh_token.slice(2) : body.password === 'zuv-nuuts' ? USERS[body.email] : null;
    return id ? [200, session(id)] : [400, { code: 'invalid_credentials', msg: 'Invalid login credentials' }];
  }
  if (p === '/auth/v1/logout') return [204, null];
  if (p === '/auth/v1/user') return [200, session(uid).user];
  log.push({ p, method, uid, body });
  const fn = /^\/rest\/v1\/rpc\/(\w+)$/.exec(p)?.[1];
  try {
    if (fn === 'app_access') return [200, (await as(uid, 'select public.app_access($1) r', [body.p_slug]))[0].r];
    if (fn === 'vb_push') return [200, (await as(uid, 'select public.vb_push($1::jsonb) r', [JSON.stringify(body.p_changes)]))[0].r];
    if (fn === 'admin_users') return [200, await as(uid, 'select * from public.admin_users($1)', [body.search ?? ''])];
    if (fn === 'admin_grant_access') return [200, (await as(uid, 'select public.admin_grant_access($1,$2,$3,$4) r', [body.p_user, body.p_course, body.p_order_no ?? null, body.p_expected ?? null]))[0].r];
    if (fn === 'admin_revoke_access') return [200, (await as(uid, 'select public.admin_revoke_access($1,$2) r', [body.p_user, body.p_course]))[0].r];
    if (p === '/rest/v1/vb_sections') return [200, await as(uid, method === 'DELETE' ? 'delete from public.vb_sections where user_id=$1' : 'select key,data,rev from public.vb_sections where user_id=$1', [eq('user_id')])];
    if (p === '/rest/v1/admins') return [200, await as(uid, 'select user_id from public.admins where user_id=$1', [uid])];
    if (p === '/rest/v1/access_log') return [200, await as(uid, 'select * from public.access_log where user_id=$1 order by id desc', [eq('user_id')])];
    if (p === '/rest/v1/courses' && u.searchParams.get('kind')) return [200, await as(uid, `select * from public.courses where kind in ('course','app') order by sort`)];
    if (p === '/rest/v1/shop_orders' && eq('status') === 'paid') return [200, await as(uid, `select * from public.shop_orders where status='paid'`)];
    const obj = /^\/storage\/v1\/object\/vision-board\/(.+)$/.exec(p)?.[1];
    if (obj && method === 'POST') { await as(uid, `insert into storage.objects (bucket_id,name) values ('vision-board',$1)`, [obj]); files.set(obj, jpeg); return [200, { Key: obj }]; }
    if (p === '/storage/v1/object/vision-board' && method === 'DELETE') return [200, await as(uid, `delete from storage.objects where bucket_id='vision-board' and name = any($1) returning name`, [body.prefixes])];
    if (p === '/storage/v1/object/list/vision-board') return [200, (await as(uid, `select name from storage.objects where name like $1`, [body.prefix + '/%'])).map((x) => ({ name: x.name.split('/')[1] }))];
    if (p === '/storage/v1/object/sign/vision-board') {
      const ok = (await as(uid, 'select name from storage.objects where name = any($1)', [body.paths])).map((x) => x.name);
      assert.ok(body.expiresIn <= 120); return [200, body.paths.map((path) => (ok.includes(path) ? { path, signedURL: `/object/sign/vision-board/${path}?token=x`, error: null } : { path, signedURL: null, error: 'Either the object does not exist or you do not have access to it' }))];
    }
    const signed = /^\/storage\/v1\/object\/sign\/vision-board\/(.+)$/.exec(p)?.[1];
    if (signed) return files.has(signed) ? [200, files.get(signed)] : [404, {}];
  } catch (e) {
    if (p.startsWith('/storage')) return e.code === '23505' ? [409, { statusCode: '409', error: 'Duplicate', message: 'The resource already exists' }] : [400, { statusCode: '403', error: 'Unauthorized', message: 'new row violates row-level security policy' }];
    return [e.code === '42501' ? 403 : 400, { code: e.code, message: 'x' }];
  }
  return [200, []];
}

const up = async (u) => { for (let i = 0; i < 80; i++) { try { return await fetch(u); } catch { await sleep(200); } } throw Error('down ' + u); };
await up(ORIGIN + '/my-courses/vision-board');
const ver = await (await up(`http://localhost:${CDP}/json/version`)).json();
const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let n = 0; const wait = {}, on = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = wait[m.id]; delete wait[m.id]; m.error ? no(Error(m.error.message)) : ok(m.result); } else on[m.sessionId]?.(m); };
const raw = (method, params = {}, sessionId) => new Promise((ok, no) => { wait[++n] = [ok, no]; ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
const J = JSON.stringify, VB = '/my-courses/vision-board';

async function device(name, width = 390) {
  const { browserContextId } = await raw('Target.createBrowserContext');
  const { targetId } = await raw('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await raw('Target.attachToTarget', { targetId, flatten: true });
  const c = (m, p) => raw(m, p, sessionId);
  const d = { name, errors: [], dialogs: [], offline: false, lose: '', outside: new Set() };
  on[sessionId] = async (m) => {
    if (m.method === 'Runtime.exceptionThrown') d.errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === 'Page.javascriptDialogOpening') { d.dialogs.push(m.params.message); c('Page.handleJavaScriptDialog', { accept: true }); }
    if (m.method === 'Network.requestWillBeSent') { const h = new URL(m.params.request.url); if (/^http/.test(h.protocol) && h.hostname !== 'localhost') d.outside.add(h.hostname); }
    if (m.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = m.params, failIt = () => c('Fetch.failRequest', { requestId, errorReason: 'InternetDisconnected' }).catch(() => {});
    if (request.url.startsWith('https://pay.test')) return c('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'text/html' }], body: btoa('<h1>BYL</h1>') });
    if (d.offline) return failIt();
    const h = [['access-control-allow-origin', '*'], ['access-control-allow-headers', '*, authorization, apikey, content-type, x-client-info, x-supabase-api-version, accept-profile, content-profile, prefer, x-retry-count, x-upsert, cache-control'], ['access-control-allow-methods', '*'], ['access-control-allow-methods', 'GET,POST,DELETE,PATCH,PUT']];
    if (request.method === 'OPTIONS') return c('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: h.slice(0, 2).concat([h[3]]).map(([name, value]) => ({ name, value })) }).catch(() => {});
    let body = null; try { body = JSON.parse(request.postData); } catch { /* зураг */ }
    const [code, data] = await backend(request.method, request.url, request.headers, body);
    if (d.lose && request.url.includes(d.lose)) { d.lose = ''; return failIt(); }
    const bin = Buffer.isBuffer(data);
    c('Fetch.fulfillRequest', { requestId, responseCode: code, responseHeaders: [...h.slice(0, 1), ['content-type', bin ? 'image/jpeg' : 'application/json']].map(([name, value]) => ({ name, value })), body: data === null ? '' : (bin ? data : Buffer.from(J(data))).toString('base64') }).catch(() => {});
  };
  for (const m of ['Page', 'Runtime', 'Network', 'DOM']) await c(m + '.enable');
  await c('Fetch.enable', { patterns: [{ urlPattern: 'https://*.supabase.co/*' }, { urlPattern: 'https://pay.test/*' }] });
  await c('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: OUT.replaceAll('/', '\\') + '\\dl', browserContextId });
  await c('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: width < 700 });
  await c('Page.addScriptToEvaluateOnNewDocument', { source: 'window.print=()=>{window.__printed=(window.__printed||0)+1}' });
  Object.assign(d, {
    c,
    ev: async (x) => { const r = await c('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? 'eval'); return r.result.value; },
    go: async (path = VB) => { await c('Page.navigate', { url: ORIGIN + path }); await sleep(250); },
    until: async (x, what = x, ms = 9000) => { for (const t = Date.now(); Date.now() - t < ms;) { try { if (await d.ev(x)) return; } catch { /* ачаалж байна */ } await sleep(80); } await d.shot('fail-' + name).catch(() => {}); throw Error(`${name}: хүлээлт дууссан: ${what}`); },
    text: (t) => d.until(`document.body.innerText.includes(${J(t)})`, t),
    type: (sel, v) => d.ev(`(()=>{const e=document.querySelector(${J(sel)});e.focus();Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'value').set.call(e,${J(v)});e.dispatchEvent(new Event('input',{bubbles:true}));e.blur()})()`),
    click: (text, scope = 'document') => d.ev(`(()=>{const b=[...${scope}.querySelectorAll('button,a')].find(b=>b.textContent.trim().startsWith(${J(text)})&&b.offsetParent!==null);if(!b)throw Error('товч алга: '+${J(text)});b.click()})()`),
    act: (sel) => d.ev(`document.querySelector(${J(sel)}).click()`),
    tab: (i) => d.act(`.vb .steps [data-v="${i}"]`),
    status: () => d.ev(`document.querySelector('.vb #status')?.innerText`),
    saved: () => d.until(`document.querySelector('.vb #status')?.innerText.includes('Хадгалагдлаа')`, 'хадгалагдах'),
    bad: (t) => d.until(`document.querySelector('.vb #status')?.innerText.includes(${J(t)})`, t),
    ready: () => d.until(`!!document.querySelector('.vb #main')&&!!document.querySelector('.vb .steps')`, 'апп нээгдэх'),
    signIn: async (uid) => { await d.go('/styleguide'); await d.ev(`localStorage.setItem('sb-woovnsamfmrteeruplpq-auth-token', ${J(J(session(uid)))})`); },
    addFile: async (f) => { const { root } = await c('DOM.getDocument'); const { nodeId } = await c('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-act="cadd"]' }); await c('DOM.setFileInputFiles', { nodeId, files: f }); },
    fits: async (w) => assert.ok(await d.ev('document.documentElement.scrollWidth<=innerWidth'), 'хажуу тийш халилт: ' + w),
    shot: async (f, full) => { await sleep(350); fs.writeFileSync(`${OUT}/${f}.jpg`, Buffer.from((await c('Page.captureScreenshot', { format: 'jpeg', quality: 65, ...(full ? { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(4000, await d.ev('document.documentElement.scrollHeight')), scale: .6 } } : {}) })).data, 'base64')); }
  });
  return d;
}
const sec = async (key, uid = A) => (await db.query('select * from public.vb_sections where user_id=$1 and key=$2', [uid, key])).rows[0];
const objects = async (uid) => (await db.query('select name from storage.objects where name like $1', [uid + '/%'])).rows.length;
const WISHES = ['Өдөр бүр алхах', 'Англи хэл сурах', 'Гэр бүлээрээ аялах', 'Өөрийн байртай болох', 'Ном унших', 'Сэтгэл зүйгээ арчлах', 'Найзуудтайгаа уулзах', 'Хуримтлал үүсгэх'];
const webhook = (o, id) => { const body = J({ id: 1, project_id: 1, type: 'checkout.completed', data: { object: { id, status: 'complete', client_reference_id: o.order_no, amount_subtotal: o.amount, amount_total: o.amount, coupon_codes: [] } } });
  return fetch(ORIGIN + '/api/byl-webhook', { method: 'POST', headers: { 'byl-signature': createHmac('sha256', SECRET).update(body).digest('hex') }, body }).then((r) => r.json()); };

try {
  fs.mkdirSync(OUT + '/dl', { recursive: true });
  const d1 = await device('утас1'), d2 = await device('утас2', 360);
  // Тестийн зураг: хөтчөөр зурж файл болгоно
  await d1.go('/styleguide');
  const pics = [];
  for (const [i, col] of ['#d9ae4a', '#1f6b4f', '#7b8fc7'].entries()) {
    const data = await d1.ev(`(()=>{const c=document.createElement('canvas');c.width=600;c.height=800;const x=c.getContext('2d');x.fillStyle='${col}';x.fillRect(0,0,600,800);x.fillStyle='#fff';x.font='200px sans-serif';x.fillText('${i + 1}',240,450);return c.toDataURL('image/jpeg',.8).split(',')[1]})()`);
    const f = `${OUT}/pic${i}.jpg`; fs.writeFileSync(f, Buffer.from(data, 'base64')); pics.push(f.replaceAll('/', '\\')); jpeg = Buffer.from(data, 'base64');
  }

  // 1. Нэвтрээгүй → нэвтрэх хуудас → буцаад апп; эрхгүй
  await d1.go(); await d1.text('сайтын бүртгэлээрээ нэвтэрнэ үү'); await d1.shot('01-signed-out'); await d1.click('Нэвтрэх', `document.querySelector('.vb')`);
  await d1.until(`location.pathname.includes('nevtreh')&&!!window.learnAccessToken&&!!document.querySelector('[name=email]')`);
  await d1.ev(`(()=>{const f=document.querySelector('#login-pass').form;f.email.value='a@test.mn';f.password.value='zuv-nuuts';f.requestSubmit()})()`);
  await d1.until(`location.pathname===${J(VB)}`, 'нэвтэрсний дараа апп руу'); await d1.text('эрх нээгдээгүй'); await d1.shot('02-no-access'); await d1.fits('эрхгүй');
  assert.ok(!log.some((l) => l.p.includes('vb_') || l.p.includes('storage')), 'эрхгүй үед өгөгдөл рүү хандаагүй');
  step('нэвтрээгүй, эрхгүй хэрэглэгч самбарт орохгүй; нэвтрээд буцаж ирнэ');

  // 2. Худалдан авалт: сагс → checkout → webhook → эрх. Төлөхөөс өмнө эрхгүй, давтан webhook сунгахгүй
  await d1.click('1 сарын эрх авах'); await d1.until(`!!document.querySelector('#cart-form [name=email]')`, 'сагс'); await sleep(300); await d1.shot('03-cart');
  await d1.type('#cart-form [name=name]', 'Тест'); await d1.type('#cart-form [name=phone]', '99112233'); await d1.type('#cart-form [name=email]', 'a@test.mn');
  await d1.ev(`document.querySelector('[type=submit][form=cart-form]').click()`); await d1.until(`location.host==='pay.test'`, 'Byl рүү шилжих');
  const o1 = (await server('select * from public.shop_orders'))[0]; assert.equal(o1.user_id, A); assert.equal(o1.amount, 39000); assert.equal((await access(A)).state, 'none');
  assert.equal((await webhook(o1, o1.byl_checkout_id)).result, 'paid'); const e1 = (await row(A)).expires_at;
  assert.equal((await webhook(o1, o1.byl_checkout_id)).result, 'already_paid'); assert.deepEqual((await row(A)).expires_at, e1);
  const guest = await fetch(ORIGIN + '/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer hudal' }, body: J({ items: [{ id: 'vision-board-2027', qty: 1 }], customer: { name: 'Зочин', phone: '99112233', email: 'b@test.mn' } }) });
  assert.equal(guest.status, 200, await guest.text()); const o2 = (await server(`select * from public.shop_orders where customer_email='b@test.mn'`))[0]; assert.equal(o2.user_id, null);
  await webhook(o2, o2.byl_checkout_id); assert.equal((await access(B)).state, 'none');
  step('сагс → төлбөр баталгаажсан webhook → эрх; давтан webhook сунгаагүй; зочны төлбөр админыг хүлээнэ');

  // 3. Миний хичээл → апп → самбар бүтээх
  await d1.go('/minii-hicheel'); await d1.text('Эрх дуусах:'); await d1.fits('миний хичээл'); await d1.ev(`document.querySelector('.l-course-app').scrollIntoView({block:'center'})`); await sleep(400); await d1.shot('04-card');
  assert.ok(!(await d1.ev(`document.body.innerText.includes('Танд худалдаж авсан сургалт алга')`)));
  await d1.click('Апп нээх'); await d1.ready(); await d1.saved(); await d1.shot('05-app');
  const before = log.filter((l) => l.p.endsWith('vb_push')).length;
  for (let i = 1; i <= WISHES.length; i++) { await d1.type('#wishText', WISHES.slice(0, i).join('\n')); await sleep(30); }
  await d1.saved(); await d1.until(`1`); await sleep(1300); await d1.saved();
  const pushes = log.filter((l) => l.p.endsWith('vb_push')).slice(before); assert.ok(pushes.length <= 2, 'push ' + pushes.length);
  assert.ok(pushes.every((l) => l.body.p_changes.every((c) => c.key !== 'goals' && c.key !== 'vision')), 'зөвхөн өөрчлөгдсөн хэсэг');
  assert.deepEqual((await sec('wishes')).data.wishes.map((w) => w.text), WISHES);
  await d1.tab(2); await sleep(200); await d1.fits('алхам 2'); await d1.shot('06-step2');
  await d1.ev(`(()=>{const e=document.querySelector('.wlist input[type=range]');e.value=7;e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  assert.ok(await d1.ev(`(()=>{const r=document.querySelector('.vb #status').getBoundingClientRect();return r.width>40&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()`), 'төлөв утсан дээр харагдана');
  await d1.tab(3); for (let i = 0; i < 6; i++) await d1.ev(`document.querySelectorAll('.vb [data-act=pick]')[${i}].click()`);
  await d1.addFile(pics); await d1.until(`document.querySelectorAll('#cboard .ci img').length===3`, '3 зураг'); await sleep(1300); await d1.saved();
  assert.equal(await objects(A), 3); assert.equal((await sec('collage')).data.collage.length, 3); assert.equal((await sec('picks')).data.picks.length, 6);
  assert.ok(!J(await sec('collage')).includes('base64')); await d1.fits('алхам 3');
  await d1.ev(`document.querySelector('#cboard').scrollIntoView({block:'center'})`); await sleep(300); await d1.shot('07-board');
  await d1.tab(4); await sleep(200); await d1.fits('алхам 4'); await d1.shot('08-step4');
  await d1.tab(5); await sleep(900); await d1.fits('алхам 5'); await d1.shot('09-step5', true);
  step(`хүсэл → ангилал → сонголт → самбар → багц; ${WISHES.length} бичилтэд ${pushes.length} хүсэлт`);

  // 4. Зураг, PDF татах (хувийн Storage-ийн зураг canvas-ийг бохирдуулахгүй)
  await d1.tab(3); await d1.act('[data-act=png][data-k=boardPng]'); const dl = () => fs.readdirSync(OUT + '/dl').filter((f) => f.endsWith('.png'));
  for (let i = 0; i < 60 && !dl().length; i++) await sleep(150); assert.ok(dl().length && fs.statSync(`${OUT}/dl/${dl()[0]}`).size > 20_000, 'PNG'); fs.copyFileSync(`${OUT}/dl/${dl()[0]}`, OUT + '/board.png');
  await d1.act('[data-act=printboard]'); await d1.until('window.__printed===1', 'хэвлэх');
  fs.writeFileSync(OUT + '/board.pdf', Buffer.from((await d1.c('Page.printToPDF', { printBackground: true, preferCSSPageSize: true })).data, 'base64')); assert.ok(fs.statSync(OUT + '/board.pdf').size > 10_000);
  await d1.ev(`dispatchEvent(new Event('afterprint'))`); step('PNG, PDF гарсан');

  // 5. Өөр утсан дээр яг тэр самбар; Б нь А-гийнхыг харахгүй
  await d2.signIn(A); await d2.go(); await d2.ready(); await d2.saved();
  assert.ok((await d2.ev(`document.querySelector('#wishText').value`)).includes('Хуримтлал үүсгэх')); await d2.tab(3); assert.equal(await d2.ev(`document.querySelectorAll('#cboard .ci img').length`), 3); await d2.fits('360px');
  const img = (await db.query('select name from storage.objects limit 1')).rows[0].name;
  await grant(ADMIN, B, o2.short_no); assert.equal((await access(B)).state, 'active');
  assert.equal((await as(B, 'select * from public.vb_sections')).length, 0); assert.equal((await as(B, 'select * from storage.objects')).length, 0);
  assert.equal((await as(B, 'select * from public.vb_sections where user_id=$1', [A])).length, 0);
  const signed = await backend('POST', 'https://x.supabase.co/storage/v1/object/sign/vision-board', { authorization: 'Bearer ' + session(B).access_token }, { expiresIn: 60, paths: [img] }); assert.equal(signed[1][0].signedURL, null);
  step('өөр утсан дээр самбар, зураг сэргэсэн; Б нь А-гийн самбар, зургийг авч чадахгүй');

  // 6. Холболт тасрах, хариу алдагдах
  await d1.tab(1); d1.offline = true; await d1.type('#wishText', [...WISHES, 'Офлайн хүсэл'].join('\n')); await d1.bad('Холболт тасарлаа');
  assert.ok(!(await d1.status()).includes('Хадгалагдлаа')); await d1.shot('10-offline');
  await d1.go(); await d1.text('Холболт тасарлаа'); d1.offline = false; await d1.click('Дахин оролдох'); await d1.ready(); await d1.saved();
  assert.equal((await sec('wishes')).data.wishes.length, 9, 'хуудас хаагдсан ч офлайн бичвэр илгээгдсэн');
  d1.lose = 'vb_push'; await d1.type('#wishText', [...WISHES, 'Хариу алдагдсан'].join('\n')); await d1.bad('Холболт тасарлаа'); await d1.type('#wishText', [...WISHES, 'Хариу алдагдсан', 'Дараагийнх'].join('\n')); await d1.saved();
  assert.equal((await sec('wishes')).data.wishes.length, 10); assert.ok(!(await d1.ev(`document.body.innerText.includes('өөр төхөөрөмж дээр')`)));
  step('тасарсан үед «хадгалагдлаа» гэж харуулахгүй; сэргэхэд илгээгдсэн; хариу алдагдсан ч давхардаагүй');

  // 7. Хоёр төхөөрөмж зэрэг зассан: сонгох хүртэл аль нь ч дарагдахгүй
  await d2.tab(1); await d2.type('#wishText', 'Утас2-ын хүсэл'); await d2.text('өөр төхөөрөмж дээр бас зассан'); await d2.ev('scrollTo(0,0)'); await d2.shot('11-conflict'); await d2.fits('зөрчил');
  assert.equal((await sec('wishes')).data.wishes.length, 10); await d2.click('Нөгөө төхөөрөмжийнхийг'); await d2.saved();
  assert.ok((await d2.ev(`document.querySelector('#wishText').value`)).includes('Дараагийнх')); step('зөрчлийг хэрэглэгч өөрөө сонгоно');

  // 8. Эрх дуусах: серверийн цагаар. Төхөөрөмжийн цаг нөлөөгүй. Хадгалагдаагүй бичвэр үлдэнэ
  await shift(A, `starts_at = now() - interval '31 days', expires_at = now() + interval '7 seconds'`);
  await d1.go(); await d1.ready(); await d1.ev(`Date.now=()=>0`); await sleep(1500); d1.lose = 'vb_push';
  await d1.type('#wishText', 'Сүүлийн мөчийн хүсэл'); d1.offline = true; await sleep(6500); d1.offline = false;
  await d1.text('Эрхийн хугацаа дууссан'); await d1.ev(`dispatchEvent(new Event('online'))`); await d1.text('серверт хадгалагдаагүй'); await d1.ev('scrollTo(0,0)'); await d1.shot('12-expired'); await d1.fits('дууссан');
  assert.ok(await d1.ev(`document.querySelector('#wishText').readOnly||document.querySelector('#wishText').disabled`)); assert.ok((await d1.ev(`document.querySelector('#wishText').value`)).includes('Сүүлийн мөчийн'));
  const tok = { authorization: 'Bearer ' + session(A).access_token };
  assert.equal((await backend('POST', 'https://x.supabase.co/rest/v1/rpc/vb_push', tok, { p_changes: [{ key: 'wishes', data: { wishes: [] }, base_rev: 99, mid: crypto.randomUUID() }] }))[0], 403);
  assert.equal((await backend('POST', `https://x.supabase.co/storage/v1/object/vision-board/${A}/new.jpg`, tok))[0], 400);
  const held = (await sec('wishes')).data.wishes.length; await d1.click('Цэс'); await d1.click('Өгөгдлөө JSON'); const js = () => fs.readdirSync(OUT + '/dl').filter((f) => f.endsWith('.json'));
  for (let i = 0; i < 40 && !js().length; i++) await sleep(150); const saved = JSON.parse(fs.readFileSync(`${OUT}/dl/${js()[0]}`, 'utf8'));
  assert.equal(saved.wishes[0].text, 'Сүүлийн мөчийн хүсэл'); assert.equal(Object.keys(saved.images).length, 3); assert.ok(saved.images[Object.keys(saved.images)[0]].startsWith('data:image/jpeg'));
  await d1.tab(3); assert.equal(await d1.ev(`document.querySelectorAll('#cboard .ci img').length`), 3); assert.ok(await d1.ev(`(()=>{const e=document.querySelector('[data-act=cadd]');return !e||e.disabled||e.offsetParent===null&&getComputedStyle(e.parentElement).display==='none'||e.parentElement.matches('[hidden],.off,[aria-disabled=true]')})()`), 'зураг нэмэх хаалттай'); await d1.ev(`document.querySelector('#cboard').scrollIntoView({block:'center'})`); await d1.shot('13-expired-board');
  await d1.go('/minii-hicheel'); await d1.text('Эрх дууссан'); assert.ok(await d1.ev(`!![...document.querySelectorAll('.l-course-app button')].find(b=>b.textContent==='Эрх сунгах'&&!b.hidden)`)); await d1.ev(`document.querySelector('.l-course-app').scrollIntoView({block:'center'})`); await sleep(300); await d1.shot('14-card-expired');
  step('эрх дуусахад бичилт серверт хаагдаж, самбар харагдаж, татагдана; хадгалагдаагүй бичвэр үлдсэн');

  // 9. Сунгах: «Миний хичээл»-ийн сагснаас; шинэ төлбөрөөс тоолно, самбар хэвээр, үлдсэн бичвэр илгээгдэнэ
  await d1.click('Эрх сунгах', `document.querySelector('.l-course-app')`); await d1.until(`!!document.querySelector('#cart-form [name=name]')&&document.querySelector('#cart-form [name=name]').offsetParent!==null`, 'сагс');
  await d1.type('#cart-form [name=name]', 'Тест'); await d1.type('#cart-form [name=phone]', '99112233'); await d1.type('#cart-form [name=email]', 'a@test.mn'); await d1.act('[data-cart-submit]'); await d1.until(`location.host==='pay.test'`, 'Byl');
  const o3 = (await server(`select * from public.shop_orders where status='pending' order by created_at desc`))[0]; assert.equal(o3.user_id, A); await webhook(o3, o3.byl_checkout_id);
  const e3 = await row(A); assert.ok(Math.abs(e3.starts_at - Date.now()) < 20_000); assert.ok(e3.expires_at - Date.now() > 27 * 864e5 && e3.expires_at - Date.now() < 32 * 864e5);
  assert.equal(held, (await sec('wishes')).data.wishes.length); assert.equal(await objects(A), 3);
  await d1.go(); await d1.ready(); await d1.saved(); assert.equal((await sec('wishes')).data.wishes[0].text, 'Сүүлийн мөчийн хүсэл'); await d1.tab(3); assert.equal(await d1.ev(`document.querySelectorAll('#cboard .ci img').length`), 3);
  // Зураг хасах → самбар хадгалагдсаны дараа файл устана
  await d1.ev(`document.querySelector('#cboard .ci').click()`); await d1.act('[data-act=ctool][data-v=del]'); await sleep(1400); await d1.saved(); assert.equal((await sec('collage')).data.collage.length, 2); assert.equal(await objects(A), 2);
  step('сунгасны дараа бүх өгөгдөл хэвээр, үргэлжлүүлж засна');

  // 10. Хуучин аппын өгөгдөл: зөвшөөрлөөр, нэг удаа, Б-ийн бүртгэлд
  await d2.signIn(B); await d2.ev(`localStorage.setItem('alham2_local', JSON.stringify({v:2,wishes:[{id:'w_old',text:'Хуучин хүсэл',cats:[]}],collage:[]}))`);
  await d2.go(); await d2.ready(); await d2.text('өмнөх Vision Board-ийн өгөгдөл'); await d2.shot('15-legacy'); assert.ok(!(await sec('wishes', B))); await d2.click('Тийм, импортлох'); await sleep(1300); await d2.saved();
  assert.equal((await sec('wishes', B)).data.wishes[0].text, 'Хуучин хүсэл'); await d2.go(); await d2.ready(); await d2.saved(); assert.ok(!(await d2.ev(`document.body.innerText.includes('өмнөх Vision Board-ийн')`)));
  // Бүх мэдээллээ устгах: зөвхөн өөрийнх
  await d2.click('Цэс'); await d2.click('Бүх мэдээллээ устгах'); await d2.until(`document.querySelector('#wishText')?.value===''`, 'устсан'); assert.ok(!(await sec('wishes', B))); assert.ok(await sec('wishes', A));
  step('хуучин өгөгдөл зөвшөөрлөөр нэг удаа орсон; устгах нь зөвхөн өөрийнхийг');

  // 11. Админ: төлбөр, цуцлах, түүх
  const d3 = await device('админ', 1000); await d3.signIn(ADMIN); await d3.go('/admin#students'); await d3.text('Төлсөн захиалга: №');
  const card = `[...document.querySelectorAll('li')].find(l=>l.innerText.startsWith('b@test.mn'))`, line = `[...${card}.querySelectorAll('li')].find(l=>l.innerText.startsWith('Vision Board'))`;
  assert.ok(await d3.ev(`${line}.innerText.includes('Эрх олгосон')`)); await d3.click('1 сар сунгах', line); await d3.until(`${line}.innerText.includes('сунгагдлаа')`, 'сунгасан');
  await d3.click('Эрх цуцлах', line); await d3.until(`${line}.innerText.includes('Эрх дууссан')`, 'цуцалсан'); assert.equal((await access(B)).state, 'expired');
  await d3.ev(`${line}.querySelector('summary').click();${line}.scrollIntoView({block:'center'})`); await sleep(200); await d3.shot('16-admin');
  assert.deepEqual((await db.query('select action from public.access_log where user_id=$1 order by id', [B])).rows.map((x) => x.action), ['grant', 'extend', 'revoke']);
  assert.ok(d3.dialogs.length >= 2); step('админ төлбөрийг харж сунгаж, цуцалж, түүх бүртгэгдсэн');

  const hosts = [...new Set([...d1.outside, ...d2.outside])]; console.log('гадны хост:', hosts.join(', '));
  assert.deepEqual([...d1.errors, ...d2.errors, ...d3.errors], []);
  console.log('PASS'); end(0);
} catch (e) { console.log('FAIL', e.stack?.split('\n').slice(0, 6).join('\n') ?? e); end(1); }
