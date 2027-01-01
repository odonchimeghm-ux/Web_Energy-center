// Бичлэгийн загвар, нэгтгэл, зөрчлийн тест:  node tools/project-90-days/test-records.mjs
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({ resolve: (s, c, next) => next(/^\.\.?\/.*\/?[a-z-]+$/.test(s) && !/\.\w+$/.test(s) ? s + '.ts' : s, c) });
const R = await import('../../components/project-90-days/records.ts');
const Y = await import('../../components/project-90-days/sync-record.ts');

// Хуучин аппын (ID-гүй) бүх төрлийн өгөгдөл алдагдахгүй
const old = {
  v: 1, seen: 1, email: 'a@b.mn', habit: 'Ус уух', habit2: 'Алхах', marks: { '2027-01-01': 1, '2027-01-02': 1 }, marks2: { '2027-01-03': 1 },
  days: { '2027-01-01': { step: '10 минут', done: true, mood: 'calm', note: 'тайван', thanks: ['найз', '', 'гэр'] } },
  goal: { want: 'ном', why: 'хөгжих', if: 'өглөө', then: 'унших', small: '1 хуудас' }, weeks: { '2026-12-28': { win: 'a', block: 'b', next: 'c' } },
  todos: { '2027-01-01': [{ t: 'эмч', i: true, u: true }, { t: 'эмч', i: true, u: true }, { t: 'дэлгүүр', done: true }] },
  block: { days: [0, 2], time: '07:30', min: 45 }, reviews: { 'm-2027-01-01': { keep: 'x', change: 'y' } },
  money: { goal: 1000000, plan: { food: 50000 }, tx: [{ m: '2027-01', c: 'in', a: 900 }, { m: '2027-01', c: 'food', a: 100 }, { m: '2027-01', c: 'food', a: 100 }] }
};
const S = R.sanitize(old), recs = R.toRecords(S), again = R.fromRecords(recs);
assert.deepEqual(again, S);
const bare = (x) => JSON.parse(JSON.stringify(x, (k, v) => (k === 'id' || k === 'o' || v === false ? undefined : v)));
assert.deepEqual(bare(S), { ...bare(old) });
assert.equal(S.money.tx.length, 3); assert.equal(S.todos['2027-01-01'].length, 3);
const keyRe = /^((day|week|review|todo|tx):[A-Za-z0-9-]{1,60}|habits|goal|block|money|settings)$/;
for (const k of recs.keys()) assert.match(k, keyRe);
// Дахин импорт давхардахгүй; байгаа бичвэрийг дарахгүй
assert.equal(R.importInto(recs, R.toRecords(R.sanitize(old))).added, 0);
const cur = new Map([['goal', { want: 'миний' }]]);
const im = R.importInto(cur, recs);
assert.equal(im.next.get('goal').want, 'миний'); assert.equal(im.next.get('goal').why, 'хөгжих'); assert.equal(im.skipped, 1);
for (const bad of [null, {}, { v: 2 }, [], 'x']) assert.throws(() => R.sanitize(bad));
R.sanitize({ v: 1, days: { bad: 1, '2027-01-01': { thanks: 'x' } }, money: { tx: [null, 5] }, todos: { '2027-01-01': 'x' } });

// Өөр талбар → автоматаар нэгтгэнэ, нэг талбар → зөрчил, хоёулаа хадгалагдана
const row = (o) => ({ key: 'goal', data: null, base: null, rev: 1, dirty: true, mid: 'm', q: 1, sent: [], ...o });
let r = Y.applyRemote(row({ base: { want: 'a' }, data: { want: 'b' } }), 'goal', { data: { want: 'a', why: 'z' }, rev: 2 });
assert.deepEqual(r.data, { want: 'b', why: 'z' }); assert.ok(!r.conflict && r.dirty && r.rev === 2);
r = Y.applyRemote(row({ base: { want: 'a' }, data: { want: 'b' } }), 'goal', { data: { want: 'c', why: 'z' }, rev: 2 });
assert.deepEqual(r.data, { want: 'b', why: 'z' }); assert.deepEqual(r.conflict.data, { want: 'c', why: 'z' }); assert.deepEqual(Y.conflictFields(r), ['want']);
assert.equal(Y.applyRemote(r, 'goal', { data: { want: 'c', why: 'z' }, rev: 2 }), null);
const r3 = Y.applyRemote(r, 'goal', { data: { want: 'c', why: 'zz' }, rev: 3 });
assert.deepEqual(Y.conflictFields(r3), ['want']); assert.equal(r3.data.why, 'zz');
assert.deepEqual(Y.resolve(r, 'local').data, { want: 'b', why: 'z' });
const rem = Y.resolve(r, 'remote'); assert.deepEqual(rem.data, { want: 'c', why: 'z' }); assert.equal(rem.dirty, false);
assert.equal(Y.resolve(r, 'both').data.want, 'b\nc');
// Нэг тал устгасан ажил
r = Y.applyRemote({ ...row({ base: { t: 'x' }, data: { t: 'x', done: true } }), key: 'todo:1' }, 'todo:1', { data: null, rev: 2 });
assert.deepEqual(Y.conflictFields(r), ['*']); assert.equal(Y.resolve(r, 'remote').data, null); assert.equal(Y.resolve(r, 'local').data.done, true);
// Хариу алдагдсан илгээлт өөртэйгөө зөрчилдөхгүй
r = Y.applyRemote(row({ base: { want: 'a' }, data: { want: 'abcd' }, sent: [{ want: 'abc' }] }), 'goal', { data: { want: 'abc' }, rev: 2 });
assert.ok(!r.conflict); assert.equal(r.data.want, 'abcd'); assert.ok(r.dirty);
// Илгээж байх зуур үргэлжлүүлэн бичсэн
const s = row({ base: null, data: { want: 'ab' }, mid: 'new' });
assert.ok(Y.acknowledge(s, 'old', { want: 'a' }, 1).dirty); assert.ok(!Y.acknowledge(s, 'new', { want: 'ab' }, 1).dirty);
// Илгээсний дараа буцаасан засвар алдагдахгүй
assert.ok(Y.edit(row({ base: { want: 'a' }, data: { want: 'b' }, sent: [{ want: 'b' }] }), 'goal', { want: 'b' }, { want: 'a' }).dirty);
console.log('PASS: хувиргалт, импорт, нэгтгэл, зөрчил');
