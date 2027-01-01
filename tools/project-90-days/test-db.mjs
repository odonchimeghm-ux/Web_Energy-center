// Migration, RLS, синкийн тест. Жинхэнэ мэдээллийн санд хүрэхгүй: санах ой дахь Postgres (PGlite).
//   PGLITE=<@electric-sql/pglite-ийн dist/index.js> node tools/project-90-days/test-db.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { randomUUID as uuid } from 'node:crypto';

export const A = '00000000-0000-4000-8000-00000000000a', B = '00000000-0000-4000-8000-00000000000b',
  ADMIN = '00000000-0000-4000-8000-0000000000ad';

export async function makeDb() {
  const { PGlite } = await import(pathToFileURL(process.env.PGLITE).href);
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default now(), last_sign_in_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
    create schema storage; create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$;
    grant usage on schema auth, public to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
    alter default privileges in schema public grant all on functions to anon, authenticated, service_role;`);
  const dir = new URL('../../supabase/migrations/', import.meta.url);
  for (const f of fs.readdirSync(dir).sort()) await db.exec(fs.readFileSync(new URL(f, dir), 'utf8'));
  await db.exec(`insert into auth.users (id, email) values ('${A}', 'a@test.mn'), ('${B}', 'b@test.mn'), ('${ADMIN}', 'admin@test.mn');
    insert into public.admins (user_id) values ('${ADMIN}');`);
  /** uid хэрэглэгчийн эрхээр (RLS-тэй) ажиллуулна; null = нэвтрээгүй */
  const as = (uid, sql, params = []) => db.transaction(async (tx) => {
    await tx.query(`select set_config('request.uid', $1, true)`, [uid ?? '']);
    await tx.exec(`set local role ${uid ? 'authenticated' : 'anon'}`);
    return (await tx.query(sql, params)).rows;
  });
  const push = async (uid, changes) => (await as(uid, 'select public.p90_push($1::jsonb) r', [JSON.stringify(changes)]))[0].r;
  const course = (await db.query(`select id from public.courses where slug = 'project-90-days'`)).rows[0].id;
  const grant = (by, to) => as(by, `insert into public.enrollments (user_id, course_id, source, granted_by) values ($1, $2, 'manual', $3) returning user_id`, [to, course, by]);
  const revoke = (by, to) => as(by, 'delete from public.enrollments where user_id = $1 and course_id = $2 returning user_id', [to, course]);
  return { db, as, push, grant, revoke, course };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const { as, push, grant, revoke, db } = await makeDb();
  const ch = (key, data, base_rev = 0, mid = uuid()) => ({ key, data, base_rev, mid });
  const denied = (p) => assert.rejects(p, (e) => e.code === '42501');
  const all = (u) => as(u, 'select * from public.p90_records order by seq');

  // Эрхгүй / нэвтрээгүй
  await denied(push(A, [ch('goal', { want: 'x' })]));
  await denied(as(A, `insert into public.p90_records (key, data) values ('goal', '{}')`));
  assert.deepEqual(await all(A), []);
  await denied(all(null)); await denied(push(null, []));
  // Өөртөө эрх олгохгүй
  await denied(grant(A, A));
  // Админ олгоно
  assert.equal((await grant(ADMIN, A)).length, 1); await grant(ADMIN, B);
  assert.equal((await as(A, `select public.has_app('project-90-days') h`))[0].h, true);

  // Хадгалах, давтах, зөрчил
  const m = uuid();
  assert.equal((await push(A, [ch('day:2027-01-01', { step: 'алхана' }, 0, m)]))[0].rev, 1);
  assert.deepEqual((await push(A, [ch('day:2027-01-01', { step: 'алхана' }, 0, m)]))[0], { key: 'day:2027-01-01', status: 'ok', rev: 1 });
  assert.equal((await all(A)).length, 1);
  assert.equal((await push(A, [ch('day:2027-01-01', { step: 'B төхөөрөмж' }, 1)]))[0].rev, 2);
  const c = (await push(A, [ch('day:2027-01-01', { step: 'A төхөөрөмж' }, 1)]))[0];
  assert.equal(c.status, 'conflict'); assert.equal(c.data.step, 'B төхөөрөмж');
  assert.equal((await all(A))[0].data.step, 'B төхөөрөмж');
  // Буруу бичлэг бусдыг нь саатуулахгүй
  const mix = await push(A, [ch('hack;', {}), ch('tx:1', { a: 5 }), ch('goal', [1]), ch('week:2027-01-04', { win: 'x'.repeat(20000000) })]);
  assert.deepEqual(mix.map((x) => x.status), ['rejected', 'ok', 'rejected', 'rejected']);
  // Устгалт: агуулга үлдэхгүй, нөгөө төхөөрөмжид мэдэгдэнэ
  assert.equal((await push(A, [{ key: 'tx:1', deleted: true, base_rev: 1, mid: uuid() }]))[0].rev, 2);
  const t = (await all(A)).find((r) => r.key === 'tx:1'); assert.ok(t.deleted); assert.deepEqual(t.data, {});

  // А ↔ Б тусгаарлалт
  assert.deepEqual(await all(B), []);
  assert.deepEqual(await as(B, `update public.p90_records set data = '{}' where user_id = $1 returning key`, [A]), []);
  assert.deepEqual(await as(B, 'delete from public.p90_records where user_id = $1 returning key', [A]), []);
  await denied(as(B, `insert into public.p90_records (user_id, key, data) values ($1, 'goal', '{}')`, [A]));
  await push(B, [ch('goal', { want: 'Б' })]);
  await denied(as(B, `update public.p90_records set user_id = $1 where key = 'goal' returning key`, [A]).catch((e) => { assert.ok(['42501', '22023'].includes(e.code)); throw Object.assign(e, { code: '42501' }); }));
  assert.deepEqual((await all(ADMIN)), [], 'админ бусдын тэмдэглэлийг харахгүй');
  // Хувилбарыг хуурамчаар тогтоохгүй; өөрийн мөрийг шууд устгаж болно
  assert.equal((await as(B, `update public.p90_records set rev = 99, seq = 1 where key = 'goal' returning rev`))[0].rev, 2);
  assert.equal((await as(B, `delete from public.p90_records where key = 'goal' returning key`)).length, 1);
  await denied(as(B, 'truncate public.p90_records'));

  // Эрх цуцлах: А цуцалж чадахгүй, админ чадна; өгөгдөл серверт үлдэнэ
  assert.deepEqual(await revoke(A, A), []);
  assert.equal((await revoke(ADMIN, A)).length, 1);
  assert.deepEqual(await all(A), []); await denied(push(A, [ch('goal', { want: 'y' })]));
  assert.equal((await db.query('select count(*)::int n from public.p90_records where user_id = $1', [A])).rows[0].n, 2);
  await grant(ADMIN, A); assert.equal((await all(A)).length, 2);
  console.log('PASS: эрх, RLS, idempotent хадгалалт, зөрчил, админ олгох/цуцлах');
  process.exit(0);
}
