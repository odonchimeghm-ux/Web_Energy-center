// Эрхийн хугацаа, төлбөр, RLS, Storage policy-ийн тест. Санах ой дахь Postgres (PGlite) — жинхэнэ санд хүрэхгүй.
//   PGLITE=<...pglite/dist/index.js> node tools/vision-board/test-db.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { randomUUID as uuid } from 'node:crypto';

export const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b', ADMIN = '00000000-0000-4000-8000-0000000000ad';

export async function makeDb() {
  const { PGlite } = await import(pathToFileURL(process.env.PGLITE).href);
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create schema storage;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default now(), last_sign_in_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, unique (bucket_id, name));
    alter table storage.objects enable row level security;
    create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    grant usage on schema auth, public, storage to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated, service_role;
    grant all on storage.objects to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`);
  const dir = new URL('../../supabase/migrations/', import.meta.url);
  for (const f of fs.readdirSync(dir).sort()) await db.exec(fs.readFileSync(new URL(f, dir), 'utf8'));
  await db.exec(`insert into auth.users (id, email) values ('${A}', 'a@test.mn'), ('${B}', 'b@test.mn'), ('${ADMIN}', 'admin@test.mn'); insert into public.admins (user_id) values ('${ADMIN}');`);
  const run = (role, uid, sql, params) => db.transaction(async (tx) => {
    await tx.query(`select set_config('request.uid', $1, true)`, [uid ?? '']);
    await tx.exec(`set local role ${role}`);
    return (await tx.query(sql, params)).rows;
  });
  const as = (uid, sql, params = []) => run(uid ? 'authenticated' : 'anon', uid, sql, params);
  const server = (sql, params = []) => run('service_role', null, sql, params);
  const course = (await db.query(`select id from public.courses where slug = 'vision-board-2027'`)).rows[0].id;
  let n = 0;
  const order = async (uid, item = 'vision-board-2027') => (await server(
    `insert into public.shop_orders (order_no, items, amount, customer_name, customer_phone, customer_email, user_id) values ($1, $2, 39000, 'Т', '99', 'a@test.mn', $3) returning *`,
    ['ECTEST' + ++n, JSON.stringify([{ id: item, qty: 1, price: 39000 }]), uid]))[0];
  const pay = (o) => server(`update public.shop_orders set status = 'paid', paid_at = now() where order_no = $1 and status <> 'paid' returning id`, [o.order_no]);
  const grant = async (by, to, no = null, expected = null) => (await as(by, 'select public.admin_grant_access($1,$2,$3,$4) r', [to, course, no, expected]))[0].r;
  const revoke = async (by, to) => (await as(by, 'select public.admin_revoke_access($1,$2) r', [to, course]))[0].r;
  const access = async (uid) => (await as(uid, `select public.app_access('vision-board-2027') r`))[0].r;
  const row = async (uid) => (await db.query('select * from public.enrollments where user_id=$1 and course_id=$2', [uid, course])).rows[0];
  /** Хугацааг тестэд шилжүүлнэ (жинхэнэ системд ийм зам байхгүй) */
  const shift = (uid, sql) => db.exec(`begin; select set_config('energy.access','on',true); update public.enrollments set ${sql} where user_id='${uid}' and course_id='${course}'; commit;`);
  return { db, as, server, course, order, pay, grant, revoke, access, row, shift };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { db, as, course, order, pay, grant, revoke, access, row, shift } = await makeDb();
  const denied = (p) => assert.rejects(p, (e) => e.code === '42501');
  const push = async (uid, ...ch) => (await as(uid, 'select public.vb_push($1::jsonb) r', [JSON.stringify(ch.map((c) => ({ base_rev: 0, mid: uuid(), ...c })))]))[0].r;
  const log = async (uid) => (await db.query('select * from public.access_log where user_id=$1 order by id', [uid])).rows;
  const addImg = (uid, name) => as(uid, `insert into storage.objects (bucket_id, name) values ('vision-board', $1)`, [name]);
  const imgs = (uid) => as(uid, 'select name from storage.objects');

  // Сар тооцоо: УБ-ын өдрөөр, сарын сүүлийн өдөр
  const m = async (s) => (await db.query(`select to_char(public.add_access_months($1::timestamptz, 1) at time zone 'UTC', 'YYYY-MM-DD HH24:MI') r`, [s])).rows[0].r;
  assert.equal(await m('2027-01-31 04:00+00'), '2027-02-28 04:00');
  assert.equal(await m('2028-01-31 04:00+00'), '2028-02-29 04:00');
  assert.equal(await m('2027-01-15 01:30+00'), '2027-02-15 01:30');
  assert.equal(await m('2027-03-31 10:00+00'), '2027-04-30 10:00');
  assert.equal(await m('2027-01-30 20:00+00'), '2027-02-27 20:00', 'УБ-д 1/31 04:00 → 2/28 04:00');
  assert.equal(await m('2027-12-31 04:00+00'), '2028-01-31 04:00');

  // Эрхгүй, нэвтрээгүй
  assert.equal((await access(A)).state, 'none');
  await denied(push(A, { key: 'wishes', data: {} })); await denied(push(null, { key: 'wishes', data: {} })); await denied(access(null));
  await denied(as(A, `insert into public.vb_sections (key, data) values ('wishes','{}')`));
  await denied(addImg(A, `${A}/x.jpg`)); await denied(grant(A, A)); await denied(revoke(A, B));
  await denied(as(A, 'select public.apply_access($1,$2,null,$3,null)', [A, course, 'manual']));
  await denied(as(A, `insert into public.enrollments (user_id,course_id,source,granted_by) values ($1,$2,'manual',$1)`, [A, course]));
  await denied(as(ADMIN, `insert into public.enrollments (user_id,course_id,source,granted_by) values ($1,$2,'manual',$3)`, [A, course, ADMIN]));

  // Нэвтэрсэн хүний төлбөр → эрх; төлөгдөөгүй бол үгүй; давтан webhook сунгахгүй
  const o1 = await order(A); assert.equal((await access(A)).state, 'none');
  await pay(o1); const r1 = await row(A);
  assert.equal((await access(A)).state, 'active'); assert.equal(r1.source, 'qpay');
  assert.ok(Math.abs(r1.starts_at - Date.now()) < 10_000);
  assert.deepEqual((await db.query('select public.add_access_months($1,1) r', [r1.starts_at])).rows[0].r, r1.expires_at);
  await pay(o1); await db.query(`update public.shop_orders set status='paid' where id=$1`, [o1.id]);
  await db.query(`update public.shop_orders set status='pending' where id=$1`, [o1.id]); await pay(o1);
  assert.deepEqual((await row(A)).expires_at, r1.expires_at); assert.equal((await log(A)).length, 1);

  // Идэвхтэй үед дахин (багц) авбал дуусах мөчөөс сунгана
  const o2 = await order(A, 'oorchlolt-2027'); await pay(o2); const r2 = await row(A);
  assert.deepEqual((await db.query('select public.add_access_months($1,1) r', [r1.expires_at])).rows[0].r, r2.expires_at);
  assert.deepEqual(r2.starts_at, r1.starts_at); assert.deepEqual((await log(A)).map((l) => l.action), ['grant', 'extend']);
  // Өөр бараа эрх өгөхгүй
  await pay(await order(B, 'training')); assert.equal((await access(B)).state, 'none');

  // Хадгалах, зөрчил, давталт
  const mid = uuid();
  assert.equal((await push(A, { key: 'wishes', data: { wishes: [{ id: 'w1', text: 'хүсэл' }] }, mid }))[0].rev, 1);
  assert.equal((await push(A, { key: 'wishes', data: { wishes: [{ id: 'w1', text: 'хүсэл' }] }, mid }))[0].rev, 1);
  assert.equal((await push(A, { key: 'wishes', data: { wishes: [] }, base_rev: 1 }))[0].rev, 2);
  const c = (await push(A, { key: 'wishes', data: { wishes: [1] }, base_rev: 1 }))[0]; assert.equal(c.status, 'conflict'); assert.deepEqual(c.data, { wishes: [] });
  assert.deepEqual((await push(A, { key: 'hack', data: {} }, { key: 'goals', data: [] }, { key: 'picks', data: { picks: [] } })).map((x) => x.status), ['rejected', 'rejected', 'ok']);
  await addImg(A, `${A}/img1.jpg`); await denied(addImg(A, `${B}/img1.jpg`)); await denied(addImg(A, `${A}/../x.jpg`)); await denied(addImg(A, `${A}/x.svg`));

  // А ↔ Б, админ
  await grant(ADMIN, B);
  assert.deepEqual(await as(B, 'select * from public.vb_sections'), []); assert.deepEqual(await imgs(B), []);
  assert.deepEqual(await as(B, `update public.vb_sections set data='{}' where user_id='${A}' returning key`), []);
  assert.deepEqual(await as(B, `delete from storage.objects where name like '${A}/%' returning name`), []);
  assert.deepEqual(await as(ADMIN, 'select * from public.vb_sections'), []); assert.deepEqual(await imgs(ADMIN), []);
  assert.deepEqual(await as(A, 'select * from public.access_log'), []); await denied(as(A, `delete from public.access_log`));
  // Хэрэглэгч хугацаагаа өөрчилж чадахгүй
  assert.deepEqual(await as(A, `update public.enrollments set expires_at = now() + interval '9 years' where user_id='${A}' returning user_id`), []);
  await denied(as(ADMIN, `update public.enrollments set expires_at = null where user_id='${A}'`));

  // Яг expires_at мөчид дуусна (now() = expires_at)
  await db.transaction(async (tx) => {
    await tx.query(`select set_config('request.uid', $1, true), set_config('energy.access','on',true)`, [A]);
    const st = async (d) => { await tx.query(`update public.enrollments set expires_at = now() + $1::interval where user_id=$2 and course_id=$3`, [d, A, course]); return (await tx.query(`select public.app_access('vision-board-2027')->>'state' r`)).rows[0].r; };
    assert.equal(await st('1 microsecond'), 'active'); assert.equal(await st('0'), 'expired');
    await tx.rollback();
  });

  // Дууссан: харна, татна; засахгүй; өгөгдөл устахгүй
  await shift(A, `starts_at = now() - interval '40 days', expires_at = now() - interval '9 days'`);
  assert.equal((await access(A)).state, 'expired'); assert.equal((await as(A, 'select * from public.vb_sections')).length, 2); assert.equal((await imgs(A)).length, 1);
  await denied(push(A, { key: 'picks', data: { picks: ['x'] }, base_rev: 1 })); await denied(addImg(A, `${A}/img2.jpg`));
  assert.deepEqual(await as(A, `update public.vb_sections set data='{}' returning key`), []); assert.deepEqual(await as(A, `delete from public.vb_sections returning key`), []);
  assert.deepEqual(await as(A, `delete from storage.objects returning name`), []);
  // Сунгах: шинэ төлбөрийн мөчөөс, өгөгдөл хэвээр
  await pay(await order(A)); const r3 = await row(A);
  assert.ok(Math.abs(r3.starts_at - Date.now()) < 10_000); assert.deepEqual((await db.query('select public.add_access_months($1,1) r', [r3.starts_at])).rows[0].r, r3.expires_at);
  assert.equal((await as(A, 'select * from public.vb_sections')).length, 2); assert.equal((await push(A, { key: 'picks', data: { picks: ['x'] }, base_rev: 1 }))[0].status, 'ok');

  // Админ: нэвтрэлгүй захиалгыг холбох, давхар товшилт
  const g = await order(null, 'oorchlolt-2027'); const no = Number(g.short_no);
  assert.equal(await grant(ADMIN, B, no), 'order_not_paid'); await pay(g); const b0 = await row(B);
  assert.equal(await grant(ADMIN, B, no), 'extended'); assert.equal(await grant(ADMIN, B, no), 'already'); assert.equal(await grant(ADMIN, A, no), 'order_other_user');
  assert.equal((await log(B)).length, 2); assert.equal(await grant(ADMIN, B, 999999), 'order_not_found');
  assert.equal(await grant(ADMIN, B, null, b0.expires_at), 'stale');
  const b1 = await row(B); const same = (await db.query('select expires_at::text e from public.enrollments where user_id=$1', [B])).rows[0].e;
  assert.equal(await grant(ADMIN, B, null, same), 'extended'); assert.equal(await grant(ADMIN, B, null, same), 'stale'); assert.ok((await row(B)).expires_at > b1.expires_at);
  // Цуцлах: бүртгэл үлдэнэ, харах эрх үлдэнэ
  assert.equal(await revoke(ADMIN, B), 'revoked'); assert.equal(await revoke(ADMIN, B), 'not_active'); assert.equal((await access(B)).state, 'expired');
  const last = (await log(B)).at(-1); assert.equal(last.action, 'revoke'); assert.equal(last.actor, ADMIN);

  // Бусад бүтээгдэхүүний эрх хэвээр, хугацаагүй
  const p90 = (await db.query(`select id from public.courses where slug='project-90-days'`)).rows[0].id;
  await as(ADMIN, `insert into public.enrollments (user_id,course_id,source,granted_by) values ($1,$2,'manual',$3)`, [A, p90, ADMIN]);
  assert.equal((await as(A, `select public.has_app('project-90-days') h`))[0].h, true); assert.equal((await as(A, 'select public.is_enrolled($1) h', [p90]))[0].h, true);
  // Хэрэглэгч устгахад бүртгэл саад болохгүй
  await db.exec(`delete from auth.users where id='${B}'`); assert.ok((await log(B)).length >= 4);
  console.log('PASS: хугацаа, сунгалт, давтан төлбөр, админ, RLS, Storage policy');
}
