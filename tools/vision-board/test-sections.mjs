// Самбарын хэсэг, цэвэрлэгээ, хуучин өгөгдөл нэгтгэх логикийн тест:  node tools/vision-board/test-sections.mjs
import assert from 'node:assert/strict';
import { KEYS, clean, fromSections, importInto, stable, toSections } from '../../components/vision-board/sections.ts';

// Хадгалаад буцааж уншихад ижил; түлхүүрийн дараалал (jsonb) нөлөөгүй
const S = clean({ wishes: [{ id: 'w1', text: 'Аялах', cats: [] }, { id: 'w2', text: 'Сурах', cats: [] }], picks: ['w1'], collage: [{ id: 'i1', x: .1, y: .2, w: .4, r: 3, ar: 1.2 }], main: ['i1'] });
assert.equal(stable(toSections(fromSections(toSections(S)))), stable(toSections(S)));
assert.equal(stable({ a: 1, b: [{ d: 1, c: 2 }] }), stable({ b: [{ c: 2, d: 1 }], a: 1 }));
// Зөвхөн өөрчлөгдсөн хэсэг ялгарна
const T = structuredClone(S); T.wishes[0].text = 'Япон руу аялах';
const a = toSections(S), b = toSections(T); assert.deepEqual(KEYS.filter((k) => stable(a[k]) !== stable(b[k])), ['wishes']);
// Сервер рүү очоогүй зураг хадгалсан самбарт орохгүй
assert.equal(toSections(S, new Set(['i1'])).collage.collage.length, 0);
// Гэмтсэн, хорлонтой файл: id-аар HTML орохгүй, унахгүй
const bad = clean({ wishes: [{ id: '"><img src=x>', text: 'x' }, { id: '__proto__', text: 'y' }, null, 5], collage: [{ id: 'ok', x: '"><b>' }], goals: 'x', boardCfg: { '<b>': {} }, balance: { body: 999 } });
assert.equal(bad.wishes.length, 0); assert.equal(typeof bad.collage[0].x, 'number'); assert.deepEqual(bad.boardCfg, {});
for (const v of [null, 1, 'x', [], { v: 99 }]) assert.ok(Array.isArray(clean(v).wishes));
// Импорт: одоогийн бичвэр хэвээр, давхар хүсэл нэмэхгүй, id давхцвал шинэ id
const m = importInto(S, { v: 2, wishes: [{ id: 'w1', text: 'Өөр хүсэл' }, { id: 'z', text: 'сурах' }], collage: [{ id: 'old', x: .5, y: .5, w: .4, r: 0, ar: 1 }, { id: 'lost' }] }, { old: 'new1' });
assert.deepEqual(m.wishes.map((w) => w.text), ['Аялах', 'Сурах', 'Өөр хүсэл']); assert.equal(new Set(m.wishes.map((w) => w.id)).size, 3);
assert.deepEqual(m.collage.map((c) => c.id), ['i1', 'new1']); assert.deepEqual(m.picks, ['w1']);
console.log('PASS: хэсэг, цэвэрлэгээ, импорт');
