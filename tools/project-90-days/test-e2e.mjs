// Бүрэн урсгалын тест: жинхэнэ Chrome + build хийсэн сайт + санах ой дахь Postgres (жинхэнэ migration, RLS).
// Supabase руу явах хүсэлт бүрийг энд барьж хариулна: жинхэнэ сан, нэвтрэлтэд хүрэхгүй.
//   npm run build
//   PGLITE=<...> CHROME=<chrome.exe> OUT=<зураг хадгалах хавтас> node tools/project-90-days/test-e2e.mjs
import { spawn } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { makeDb, A, B, ADMIN } from './test-db.mjs';

const OUT = process.env.OUT, NEXT = 3977, PORT = 3978, CDP = 9333, ORIGIN = `http://localhost:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T0 = Date.now(), step = (s) => console.log(`✓ ${s} (${((Date.now() - T0) / 1000).toFixed(0)}s)`);
const next = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(NEXT)], { stdio: 'ignore' });
const chrome = spawn(process.env.CHROME, ['--headless=new', `--remote-debugging-port=${CDP}`, `--user-data-dir=${OUT}/prof-${Date.now()}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const end = (code) => { next.kill(); chrome.kill(); process.exit(code); };
setTimeout(() => { console.log('TIMEOUT'); end(1); }, 100_000);

// Прокси: сервер унтрах, шинэ хувилбар гарахыг дуурайна
let down = false, bump = '';
http.createServer((q, s) => {
  if (down) { q.socket.destroy(); return; }
  const r = http.request({ port: NEXT, path: q.url, method: q.method, headers: { ...q.headers, 'accept-encoding': 'identity' } }, (p) => {
    if (q.url.endsWith('/sw.js') && bump) {
      let b = ''; p.setEncoding('utf8'); p.on('data', (d) => (b += d));
      p.on('end', () => { const h = { ...p.headers }; delete h['content-length']; delete h['transfer-encoding']; delete h.etag; s.writeHead(200, h); s.end(b.replace(/p90-[0-9a-f]{12}/, 'p90-' + bump)); });
    } else { s.writeHead(p.statusCode, p.headers); p.pipe(s); }
  });
  r.on('error', () => s.destroy()); q.pipe(r);
}).listen(PORT);

const { db, as, grant, revoke } = await makeDb();
const USERS = { 'a@test.mn': A, 'b@test.mn': B, 'admin@test.mn': ADMIN };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const session = (uid, email) => {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  return { access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: uid, exp, role: 'authenticated' })}.x`, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: 'r-' + uid, user: { id: uid, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '2027-01-01T00:00:00Z' } };
};
const log = [];
async function backend(method, url, headers, body) {
  const u = new URL(url), p = u.pathname;
  if (p === '/auth/v1/token') {
    const uid = body.refresh_token ? body.refresh_token.slice(2) : body.password === 'zuv-nuuts' ? USERS[body.email] : null;
    return uid ? [200, session(uid, Object.keys(USERS).find((k) => USERS[k] === uid))] : [400, { code: 'invalid_credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }];
  }
  if (p === '/auth/v1/logout') return [204, null];
  const tok = /^Bearer (\S+\.\S+\.\S+)$/.exec(headers.Authorization ?? headers.authorization ?? '')?.[1];
  const uid = tok ? JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub ?? null : null;
  log.push({ p, uid, body });
  try {
    if (p === '/rest/v1/rpc/has_app') return [200, (await as(uid, 'select public.has_app($1) r', [body.p_slug]))[0].r];
    if (p === '/rest/v1/rpc/p90_push') return [200, (await as(uid, 'select public.p90_push($1::jsonb) r', [JSON.stringify(body.p_changes)]))[0].r];
    if (p === '/rest/v1/p90_records' && method === 'GET') {
      return [200, await as(uid, 'select key,data,deleted,rev,seq from public.p90_records where user_id=$1 and seq>$2 order by seq limit $3', [u.searchParams.get('user_id').slice(3), u.searchParams.get('seq').slice(3), u.searchParams.get('limit')])];
    }
    if (p === '/rest/v1/rpc/admin_users') return [200, await as(uid, 'select * from public.admin_users($1)', [body.search ?? ''])];
    if (p === '/rest/v1/admins') return [200, await as(uid, 'select user_id from public.admins where user_id=$1', [uid])];
    if (p === '/rest/v1/courses') return [200, await as(uid, `select id,slug,kind,title from public.courses where kind in ('course','app') order by sort`)];
    if (p === '/rest/v1/shop_orders') return [200, u.searchParams.get('status') ? [{ short_no: 7, order_no: 'T7', customer_email: 'A@test.mn', amount: 89000, amount_paid: 89000, paid_at: '2027-01-01T02:00:00Z', items: [{ id: 'oorchlolt-2027' }] }] : []];
    if (p === '/rest/v1/enrollments' && method === 'POST') { await as(uid, 'insert into public.enrollments (user_id,course_id,source,granted_by) values ($1,$2,$3,$4)', [body.user_id, body.course_id, body.source, body.granted_by]); return [201, null]; }
    if (p === '/rest/v1/enrollments' && method === 'DELETE') return [200, await as(uid, 'delete from public.enrollments where user_id=$1 and course_id=$2 returning user_id', [u.searchParams.get('user_id').slice(3), u.searchParams.get('course_id').slice(3)])];
  } catch (e) { return [e.code === '42501' ? 403 : 400, { code: e.code, message: 'x' }]; }
  return [404, { message: 'unexpected ' + p }];
}

const up = async (u) => { for (let i = 0; i < 80; i++) { try { return await fetch(u); } catch { await sleep(200); } } throw Error('down ' + u); };
await up(ORIGIN);
const ver = await (await up(`http://localhost:${CDP}/json/version`)).json();
const ws = new WebSocket(ver.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let n = 0; const wait = {}, on = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = wait[m.id]; delete wait[m.id]; m.error ? no(Error(m.error.message)) : ok(m.result); } else on[m.sessionId]?.(m); };
const raw = (method, params = {}, sessionId) => new Promise((ok, no) => { wait[++n] = [ok, no]; ws.send(JSON.stringify({ id: n, method, params, sessionId })); });

async function device(name, width = 390) {
  const { browserContextId } = await raw('Target.createBrowserContext');
  const { targetId } = await raw('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await raw('Target.attachToTarget', { targetId, flatten: true });
  const c = (m, p) => raw(m, p, sessionId);
  const d = { name, errors: [], offline: false, loseResponse: false, ctx: browserContextId };
  on[sessionId] = async (m) => {
    if (m.method === 'Runtime.exceptionThrown') d.errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === 'Page.javascriptDialogOpening') c('Page.handleJavaScriptDialog', { accept: true });
    if (m.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = m.params;
    const failIt = () => c('Fetch.failRequest', { requestId, errorReason: 'InternetDisconnected' }).catch(() => {});
    if (d.offline) return failIt();
    const cors = [['access-control-allow-origin', '*'], ['access-control-allow-headers', '*, authorization, apikey, content-type, x-client-info, x-supabase-api-version, accept-profile, content-profile, prefer, x-retry-count'], ['access-control-allow-methods', '*'], ['content-type', 'application/json']].map(([name, value]) => ({ name, value }));
    if (request.method === 'OPTIONS') return c('Fetch.fulfillRequest', { requestId, responseCode: 204, responseHeaders: cors }).catch(() => {});
    const [code, data] = await backend(request.method, request.url, request.headers, request.postData ? JSON.parse(request.postData) : null);
    if (d.loseResponse && request.url.includes('p90_push')) { d.loseResponse = false; return failIt(); }
    c('Fetch.fulfillRequest', { requestId, responseCode: code, responseHeaders: cors, body: data === null ? '' : Buffer.from(JSON.stringify(data)).toString('base64') }).catch(() => {});
  };
  for (const m of ['Page', 'Runtime', 'Network']) await c(m + '.enable');
  await c('Fetch.enable', { patterns: [{ urlPattern: 'https://*.supabase.co/*' }] });
  await c('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: true });
  Object.assign(d, {
    c,
    ev: async (x) => { const r = await c('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? 'eval'); return r.result.value; },
    go: async (path = '/project-90-days') => { await c('Page.navigate', { url: ORIGIN + path }); await sleep(300); },
    until: async (x, what = x, ms = 12000) => { for (const t = Date.now(); Date.now() - t < ms;) { try { if (await d.ev(x)) return; } catch { /* ачаалж байна */ } await sleep(100); } await d.shot('fail-' + name).catch(() => {}); throw Error(`${name}: хүлээгээд болсонгүй — ${what}\n${await d.ev('document.body.innerText.slice(0,600)').catch(() => '')}`); },
    type: (id, v) => d.ev(`(()=>{const e=document.getElementById(${JSON.stringify(id)});e.focus();Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e),'value').set.call(e,${JSON.stringify(v)});e.dispatchEvent(new Event('input',{bubbles:true}));e.blur()})()`),
    click: (text, scope = 'document') => d.ev(`(()=>{const b=[...${scope}.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)}&&b.offsetParent!==null);if(!b)throw Error('товч алга: '+${JSON.stringify(text)});b.click()})()`),
    ready: () => d.until(`!!document.querySelector('[data-planner]:not([hidden]) #today')`, 'апп нээгдэх'),
    synced: () => d.until(`document.querySelector('.p90-status')?.dataset.status==='ok'`, 'синк'),
    skipTour: () => d.ev(`document.querySelector('#tour:not([hidden]) #tskip')?.click()`),
    login: async (email) => { await d.until(`!!document.getElementById('p90-email')`); await d.type('p90-email', email); await d.type('p90-password', 'zuv-nuuts'); await d.click('Нэвтрэх'); },
    net: async (off) => { d.offline = off; await c('Network.emulateNetworkConditions', { offline: off, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); },
    shot: async (f) => fs.writeFileSync(`${OUT}/${f}.jpg`, Buffer.from((await c('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data, 'base64'))
  });
  return d;
}
const row = async (key, uid = A) => (await db.query('select * from public.p90_records where user_id=$1 and key=$2', [uid, key])).rows[0];
const today = new Date().toLocaleDateString('sv'), DAY = 'day:' + today;

try {
  const d1 = await device('утас1');
  // 1. Эрхгүй хэрэглэгч
  await d1.go(); await d1.login('a@test.mn');
  await d1.until(`document.body.innerText.includes('эрх нээгдээгүй')`); await d1.shot('no-access');
  assert.ok(!(await d1.ev(`!!document.querySelector('#today')`))); assert.ok(!log.some((l) => l.p.endsWith('p90_records')));
  step('эрхгүй хэрэглэгч апп, өгөгдөл рүү орохгүй');
  // 2. Админ эрх олгоно
  await grant(ADMIN, A); await grant(ADMIN, B);
  await d1.click('Эрхээ дахин шалгах'); await d1.ready(); await d1.shot('tour'); await d1.skipTour(); await d1.synced();
  await d1.type('step', '10 минут алхана'); await d1.synced();
  assert.equal((await row(DAY)).data.step, '10 минут алхана');
  await d1.shot('today'); step('эрх олгосны дараа онлайн хадгалалт');

  // 3. Тэмдэгт бүрд хүсэлт явуулахгүй
  let before = log.filter((l) => l.p.endsWith('push')).length;
  for (let i = 1; i <= 25; i++) { await d1.type('mnote', 'үг '.repeat(i)); await sleep(20); }
  await d1.synced(); const pushes = log.filter((l) => l.p.endsWith('push')).length - before;
  assert.ok(pushes <= 2, 'push ' + pushes); step(`25 удаа бичихэд ${pushes} хүсэлт`);

  // 4. Хариу алдагдсан илгээлт: давхардахгүй, хуурамч зөрчил үүсэхгүй
  d1.loseResponse = true;
  await d1.type('tdtext', 'эмчид цаг авах'); await d1.click('Нэмэх');
  await d1.until(`['off','bad'].includes(document.querySelector('.p90-status')?.dataset.status)`, 'алдаа');
  await d1.type('step', '20 минут алхана'); await d1.synced();
  assert.equal((await db.query(`select count(*)::int n from public.p90_records where user_id=$1 and key like 'todo:%'`, [A])).rows[0].n, 1);
  assert.equal(await d1.ev(`document.querySelectorAll('#tdlist .td').length`), 1); step('хариу алдагдаад давтахад давхардаагүй');

  // 5. Хоёр дахь төхөөрөмж
  const d2 = await device('утас2', 360);
  await d2.go(); await d2.login('a@test.mn'); await d2.ready(); await d2.synced();
  assert.equal(await d2.ev(`document.getElementById('step').value`), '20 минут алхана'); assert.ok(await d2.ev(`document.getElementById('tour').hidden`));
  // Service worker
  await d1.until(`navigator.serviceWorker.getRegistration('/project-90-days').then(r=>!!r?.active)`, 'sw');
  const scopes = await d1.ev(`navigator.serviceWorker.getRegistrations().then(l=>l.map(r=>new URL(r.scope).pathname))`);
  assert.deepEqual(scopes, ['/project-90-days']);

  // 6. Offline: сервер унтарсан, дахин ачаалсан ч нээгдэж, бичнэ
  await sleep(500); down = true; await d1.net(true); await d1.go(); await d1.ready();
  await d1.until(`document.querySelector('.p90-status').dataset.status==='off'`);
  await d1.type('step', 'offline утас1'); await d1.click('Хийсэн');
  await d1.ev(`document.querySelector('[data-tab=money]').click()`); await d1.type('amt', '15000'); await d1.click('Хүнс');
  await d1.until(`/Холболтгүй. \\d+ өөрчлөлт/.test(document.querySelector('.p90-status').innerText)`); await d1.shot('offline');
  await d1.go(); await d1.ready(); assert.equal(await d1.ev(`document.getElementById('step').value`), 'offline утас1');
  step('offline нээгдэж, бичсэн нь дахин ачаалахад үлдсэн');

  // 7. Зөрчил: нөгөө утас мөн талбарыг өөрөөр, өөр талбарыг давхар зассан
  down = false; await d2.type('step', 'утас2 зассан'); await d2.type('mnote', 'утас2 тэмдэглэл'); await d2.synced();
  await d1.net(false); await d1.until(`document.querySelector('.p90-status').dataset.status==='bad'`, 'зөрчил');
  assert.equal((await row(DAY)).data.step, 'утас2 зассан', 'серверийг дараагүй');
  assert.equal(await d1.ev(`document.getElementById('step').value`), 'offline утас1', 'локалыг дараагүй');
  assert.equal(await d1.ev(`document.getElementById('mnote').value`), 'утас2 тэмдэглэл', 'өөр талбар нэгдсэн');
  assert.equal((await db.query(`select count(*)::int n from public.p90_records where user_id=$1 and key like 'tx:%'`, [A])).rows[0].n, 1);
  await d1.click('Сонгох'); await sleep(200); await d1.shot('conflict'); await d1.click('Хоёр бичвэрийг нийлүүлэх'); await d1.synced();
  const r = (await row(DAY)).data; assert.equal(r.step, 'offline утас1 / утас2 зассан'); assert.equal(r.done, true); assert.equal(r.note, 'утас2 тэмдэглэл');
  await d2.ev(`dispatchEvent(new Event('online'))`); await d2.until(`document.getElementById('step').value.includes(' / ')`);
  step('offline → online синк, зөрчлийг сонгож шийдсэн, хоёр утас ижил');

  // 8. Шинэ хувилбар: өөрөө refresh хийхгүй
  await d2.ev(`window.__mark=1;document.getElementById('step').focus()`); bump = 'aaaaaaaaaaaa';
  await d2.ev(`navigator.serviceWorker.getRegistration('/project-90-days').then(r=>r.update()).then(()=>1)`);
  await d2.until(`!!document.querySelector('[data-update]')`, 'шинэчлэх мэдэгдэл'); await sleep(700);
  assert.equal(await d2.ev('window.__mark'), 1); await d2.shot('update');
  await d2.type('small', 'шинэчлэхийн өмнөх бичвэр'); await d2.click('Шинэчлэх');
  await d2.until(`!window.__mark&&!!document.querySelector('#today')`, 'дахин ачаалах'); await d2.ready();
  assert.equal(await d2.ev(`document.getElementById('small').value`), 'шинэчлэхийн өмнөх бичвэр');
  const keys = await d2.ev(`caches.keys()`); assert.deepEqual(keys, ['p90-aaaaaaaaaaaa']);
  const cached = await d2.ev(`caches.open('p90-aaaaaaaaaaaa').then(c=>c.keys()).then(l=>l.map(r=>r.url))`);
  assert.ok(cached.length > 5 && cached.every((u) => new URL(u).origin === ORIGIN && /^\/(_next\/static\/|project-90-days)/.test(new URL(u).pathname)), cached.join());
  step('шинэ хувилбар мэдэгдэж, зөвшөөрснөөр шинэчлэгдсэн; кэшэд зөвхөн нийтийн файл');

  // 9. Бусад хуудсанд SW нөлөөгүй, чат хэвээр; 360px халилтгүй
  for (const t of ['today', 'habit', 'goal', 'week', 'money']) {
    await d2.ev(`document.querySelector('[data-tab=${t}]').click()`); await sleep(120);
    assert.ok(await d2.ev('document.documentElement.scrollWidth<=innerWidth'), 'халилт ' + t); await d2.shot('w360-' + t);
  }
  await d2.click('Цэс'); await sleep(200); await d2.shot('menu'); assert.ok(await d2.ev(`document.querySelector('.p90-dialog').scrollWidth<=document.querySelector('.p90-dialog').clientWidth`));
  await d2.go('/uulzalt'); await sleep(800);
  assert.equal(await d2.ev('navigator.serviceWorker.controller'), null); assert.ok(await d2.ev(`!!document.querySelector('.chat-fab')`));
  step('бусад хуудас service worker-гүй, 360px халилтгүй');

  // 10. Синк хийгдээгүй үед гарахыг зогсооно; дараа нь цэвэрлээд Б орно
  await d1.net(true); await d1.ev(`document.querySelector('[data-tab=goal]').click()`); await d1.type('want', 'А-гийн нууц зорилго');
  await d1.click('Цэс'); await d1.click('Гарах'); await d1.until(`document.body.innerText.includes('Серверт хадгалагдаагүй бичвэр')`, 'анхааруулга'); await d1.shot('logout-warn');
  assert.ok((await d1.ev('indexedDB.databases()')).some((x) => x.name === 'p90-' + A));
  await d1.net(false); await d1.until(`[...document.querySelectorAll('button')].some(b=>b.textContent==='Дахин синк хийж гарах')`); await d1.click('Дахин синк хийж гарах');
  await d1.until(`!!document.getElementById('p90-email')`, 'гарсан');
  assert.equal((await row('goal')).data.want, 'А-гийн нууц зорилго');
  assert.ok(!(await d1.ev('indexedDB.databases()')).some((x) => x.name.startsWith('p90-')));
  await d1.ev(`localStorage.setItem('shildeg2027', JSON.stringify({v:1,days:{'2026-12-30':{step:'хуучин апп'}},marks:{},habit:'Ус',goal:{},weeks:{},todos:{'2026-12-30':[{t:'хуучин ажил'}]}}))`);
  await d1.login('b@test.mn'); await d1.ready(); await d1.skipTour();
  assert.ok(!(await d1.ev('document.querySelector("[data-planner]").innerHTML+[...document.querySelectorAll("input,textarea")].map(x=>x.value).join()')).includes('А-гийн'));
  step('гарахын өмнө анхааруулж, цэвэрлэсэн; Б хэрэглэгч А-гийнхыг харахгүй');

  // 11. Хуучин localStorage импорт: зөвшөөрлөөр, нэг удаа
  await d1.until(`document.body.innerText.includes('хуучин аппын тэмдэглэл')`); assert.ok(!(await row('day:2026-12-30', B)));
  await d1.click('Тийм, импортлох'); await d1.synced(); assert.equal((await row('day:2026-12-30', B)).data.step, 'хуучин апп');
  await d1.go(); await d1.ready(); await d1.synced(); assert.ok(!(await d1.ev(`document.body.innerText.includes('хуучин аппын тэмдэглэл')`)));
  assert.ok(!(await row('day:2026-12-30', A))); step('хуучин өгөгдөл зөвшөөрлөөр нэг удаа орсон');

  // 12. Эрх цуцлах: offline бичвэр устахгүй, дараагийн холболтоор хаагдана
  await d1.net(true); await d1.type('step', 'Б илгээгээгүй'); await sleep(400); await revoke(ADMIN, B); await d1.net(false);
  await d1.until(`document.body.innerText.includes('эрх нээгдээгүй')`); await d1.shot('revoked');
  assert.ok(await d1.ev(`document.body.innerText.includes('серверт илгээгдээгүй')`)); assert.notEqual((await row(DAY, B))?.data.step, 'Б илгээгээгүй');
  await d1.net(true); await d1.go(); await sleep(1200); assert.ok(!(await d1.ev(`!!document.querySelector('#today')`)), 'цуцлагдсаны дараа offline нээгдэхгүй');
  await grant(ADMIN, B); await d1.net(false); await d1.go(); await d1.ready(); await d1.synced(); assert.equal((await row(DAY, B)).data.step, 'Б илгээгээгүй');
  step('эрх цуцлахад хаагдаж, бичвэр үлдээд, эрх сэргэхэд илгээгдсэн');

  // 13. Админ дэлгэц: төлсөн багц харагдана, товчоор эрх хааж, нээнэ
  const d3 = await device('админ', 1000);
  await d3.go('/styleguide'); await d3.ev(`localStorage.setItem('sb-woovnsamfmrteeruplpq-auth-token', ${JSON.stringify(JSON.stringify(session(ADMIN, 'admin@test.mn')))})`);
  await d3.go('/admin#students'); await d3.until(`document.body.innerText.includes('Багц төлсөн: №7')`, 'төлсөн багц');
  const has = async () => (await as(A, `select public.has_app('project-90-days') r`))[0].r;
  const card = `[...document.querySelectorAll('li')].find(l=>l.innerText.startsWith('a@test.mn'))`, line = `[...${card}.querySelectorAll('li')].find(l=>l.innerText.includes('Project 90'))`;
  assert.equal(await has(), true); await d3.click('Эрх хаах', line); await d3.until(`${line}.innerText.includes('Эрх нээх')`, 'хаасан'); assert.equal(await has(), false);
  await d3.click('Эрх нээх', line); await d3.until(`${line}.innerText.includes('Эрх хаах')`, 'нээсэн'); assert.equal(await has(), true);
  await d3.shot('admin'); step('админ дэлгэцээс эрх хааж, нээсэн');

  assert.deepEqual([...d1.errors, ...d2.errors, ...d3.errors], []);
  console.log('PASS'); end(0);
} catch (e) { console.log('FAIL', e); end(1); }
