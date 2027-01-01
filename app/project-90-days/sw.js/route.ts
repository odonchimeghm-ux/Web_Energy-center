// /project-90-days/sw.js — зөвхөн /project-90-days-д үйлчлэх service worker.
// Хувилбар = аппын эх файлуудын hash: сайтын өөр хуудас өөрчлөгдөхөд «шинэ хувилбар» гарахгүй.
// Build үед нэг удаа тооцогдоно (force-static).
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const dynamic = 'force-static';

// Хавтас бүрийн зам тогтмол байх ёстой: эс бөгөөс Next бүх төслийг серверийн багцад оруулна
function version() {
  const h = createHash('sha256');
  const add = (name: string, body: Buffer) => h.update(name).update(body);
  const names = (dir: string) => readdirSync(dir, { withFileTypes: true }).filter((f) => f.isFile()).map((f) => f.name).sort();
  for (const f of names(join(process.cwd(), 'components/project-90-days'))) add(f, readFileSync(join(process.cwd(), 'components/project-90-days', f)));
  for (const f of names(join(process.cwd(), 'public/project-90-days'))) add(f, readFileSync(join(process.cwd(), 'public/project-90-days', f)));
  add('page', readFileSync(join(process.cwd(), 'app/project-90-days/page.tsx')));
  add('sw', readFileSync(join(process.cwd(), 'app/project-90-days/sw.js/route.ts')));
  add('supabase-browser', readFileSync(join(process.cwd(), 'lib/supabase-browser.ts')));
  add('supabase-config', readFileSync(join(process.cwd(), 'lib/supabase-config.ts')));
  add('layout', readFileSync(join(process.cwd(), 'app/layout.tsx')));
  add('lock', readFileSync(join(process.cwd(), 'package-lock.json')));
  return h.digest('hex').slice(0, 12);
}

const SOURCE = `// Project 90 Days service worker. Хувилбар: __VERSION__
const CACHE = 'p90-__VERSION__';
const PAGE = '/project-90-days';
const FILES = ['manifest.webmanifest', 'logo.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'].map((f) => PAGE + '/' + f);
// Зөвхөн нийтийн код, фонт, зураг. API, Supabase, бусад хуудас энд хэзээ ч орохгүй
const isStatic = (url) => url.origin === location.origin && (url.pathname.startsWith('/_next/static/') || FILES.includes(url.pathname));

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  // Хуудас ба түүний код нэг build-ийнх байх ёстой тул хамт авна; аль нэг нь дутвал суухгүй
  const res = await fetch(PAGE, { cache: 'reload', credentials: 'omit' });
  if (!res.ok || res.redirected) throw new Error('page');
  const html = await res.clone().text();
  const assets = new Set(FILES);
  for (const m of html.matchAll(/\\/_next\\/static\\/[^"'\\\\\\s<>)]+/g)) assets.add(m[0].replaceAll('&amp;', '&'));
  await cache.addAll([...assets]);
  await cache.put(PAGE, res);
})()));

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('p90-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// Шинэ хувилбар зөвхөн хэрэглэгч «Шинэчлэх» дарахад идэвхжинэ
self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate') {
    if (url.origin === location.origin && url.pathname === PAGE) {
      e.respondWith(caches.open(CACHE).then((c) => c.match(PAGE)).then((r) => r || fetch(req)));
    }
    return;
  }
  if (!isStatic(url)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') await cache.put(req, res.clone());
    return res;
  })());
});
`;

export function GET() {
  return new Response(SOURCE.replaceAll('__VERSION__', version()), {
    headers: {
      'Content-Type': 'text/javascript; charset=utf-8',
      'Cache-Control': 'no-cache',
      // Файл /project-90-days/ дотор байгаа ч хаяг нь төгсгөлийн зураасгүй тул
      'Service-Worker-Allowed': '/project-90-days'
    }
  });
}
