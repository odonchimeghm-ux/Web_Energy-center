// Аппын нэг том төлөв (S) ↔ жижиг бичлэгүүд. Зөвхөн өөрчлөгдсөн бичлэг синк хийгдэнэ.
// Түлхүүр нь supabase/migrations/20270101120000_project_90_days.sql-ийн шалгалттай ижил байх ёстой.
// Гадны import-гүй: tools/project-90-days/test-records.mjs шууд ажиллуулна.

export type Value = string | number | boolean;
/** Нэг бичлэгийн агуулга: талбар → утга (үргэлж хавтгай). null = бичлэг байхгүй / устгасан */
export type Data = Record<string, Value>;
export type Records = Map<string, Data>;

type Todo = { id?: string; o?: number; t: string; i?: boolean; u?: boolean; done?: boolean };
type Tx = { id?: string; o?: number; m: string; c: string; a: number };
type Day = { step?: string; done?: boolean; mood?: string; note?: string; thanks?: string[] };
type Dict = Record<string, string>;
export type PlannerState = {
  v: 1;
  days: Record<string, Day>;
  marks: Record<string, 1>; marks2?: Record<string, 1>; marks3?: Record<string, 1>;
  habit: string; habit2?: string; habit3?: string;
  goal: Dict;
  weeks: Record<string, Dict>;
  todos?: Record<string, Todo[]>;
  block?: { days: number[]; time: string; min: number };
  money?: { tx: Tx[]; plan: Record<string, number>; goal?: number };
  reviews?: Record<string, Dict>;
  email?: string;
  seen?: number;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MARKS = ['marks', 'marks2', 'marks3'] as const;
const HABITS = ['habit', 'habit2', 'habit3'] as const;
const ID = /^[A-Za-z0-9-]{1,60}$/;

/** Хуучин (ID-гүй) ажил, гүйлгээнд агуулгаас нь ID өгнө: дахин импортлоход давхардахгүй */
function hash(text: string) {
  let a = 0x811c9dc5, b = 0x1b873593;
  for (let i = 0; i < text.length; i++) {
    a = Math.imul(a ^ text.charCodeAt(i), 0x01000193);
    b = Math.imul(b ^ text.charCodeAt(i), 0x85ebca6b) ^ (b >>> 13);
  }
  return 'l' + (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
function ensureId(item: { id?: string; o?: number }, seed: string, index: number) {
  if (!item.id || !ID.test(item.id)) item.id = hash(seed + '|' + index);
  if (typeof item.o !== 'number') item.o = index;
  return item.id;
}

export function toRecords(S: PlannerState): Records {
  const out: Records = new Map();
  /** Хоосон утгыг хадгалахгүй; бүх талбар хоосон бол бичлэг байхгүй */
  const put = (key: string, fields: Record<string, unknown>) => {
    const data: Data = {};
    for (const [k, v] of Object.entries(fields)) {
      if (v === '' || v === false || v === undefined || v === null || v === 0) continue;
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') data[k] = v;
    }
    if (Object.keys(data).length) out.set(key, data);
  };

  const dates = new Set([...Object.keys(S.days ?? {}), ...MARKS.flatMap((m) => Object.keys(S[m] ?? {}))]);
  for (const d of dates) {
    const e = S.days?.[d] ?? {};
    const th = e.thanks ?? [];
    put('day:' + d, {
      step: e.step, done: !!e.done, mood: e.mood, note: e.note, t0: th[0], t1: th[1], t2: th[2],
      m0: !!S.marks?.[d], m1: !!S.marks2?.[d], m2: !!S.marks3?.[d]
    });
  }
  put('habits', { h0: S.habit, h1: S.habit2, h2: S.habit3 });
  put('goal', S.goal ?? {});
  for (const [d, w] of Object.entries(S.weeks ?? {})) put('week:' + d, w);
  for (const [k, r] of Object.entries(S.reviews ?? {})) put('review:' + k, r);
  if (S.block) put('block', { days: S.block.days.join(''), time: S.block.time, min: S.block.min });
  put('settings', { email: S.email, seen: !!S.seen });
  const plan = Object.fromEntries(Object.entries(S.money?.plan ?? {}).map(([k, v]) => ['p_' + k, v]));
  put('money', { goal: S.money?.goal, ...plan });
  (S.money?.tx ?? []).forEach((t, n) => {
    const id = ensureId(t, `tx|${t.m}|${t.c}|${t.a}`, n);
    put('tx:' + id, { m: t.m, c: t.c, a: t.a, o: t.o });
  });
  for (const [d, list] of Object.entries(S.todos ?? {})) {
    list.forEach((t, n) => {
      const id = ensureId(t, `todo|${d}|${t.t}`, n);
      put('todo:' + id, { d, t: t.t, i: !!t.i, u: !!t.u, done: !!t.done, o: t.o });
    });
  }
  return out;
}

export function fromRecords(records: Iterable<[string, Data]>): PlannerState {
  const S: PlannerState = { v: 1, days: {}, marks: {}, habit: '', goal: {}, weeks: {} };
  const str = (v: Value | undefined) => (typeof v === 'string' ? v : '');
  const num = (v: Value | undefined) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const text = (r: Data) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, str(v)]));
  const tx: Tx[] = [];
  const todos: (Todo & { d: string })[] = [];
  const money = () => (S.money ??= { tx: [], plan: {} });
  for (const [key, r] of records) {
    const [type, ...rest] = key.split(':');
    const id = rest.join(':');
    if (type === 'day') {
      const e: Day = {};
      if (r.step) e.step = str(r.step);
      if (r.done) e.done = true;
      if (r.mood) e.mood = str(r.mood);
      if (r.note) e.note = str(r.note);
      if (r.t0 || r.t1 || r.t2) e.thanks = [str(r.t0), str(r.t1), str(r.t2)];
      if (Object.keys(e).length) S.days[id] = e;
      MARKS.forEach((m, n) => { if (r['m' + n]) (S[m] ??= {})[id] = 1; });
    } else if (type === 'habits') HABITS.forEach((h, n) => { if (r['h' + n]) S[h] = str(r['h' + n]); });
    else if (type === 'goal') S.goal = text(r);
    else if (type === 'week') S.weeks[id] = text(r);
    else if (type === 'review') (S.reviews ??= {})[id] = text(r);
    else if (type === 'block') S.block = { days: [...str(r.days)].map(Number).filter((n) => n >= 0 && n < 7), time: /^\d\d:\d\d$/.test(str(r.time)) ? str(r.time) : '07:00', min: num(r.min) || 30 };
    else if (type === 'settings') { if (r.email) S.email = str(r.email); if (r.seen) S.seen = 1; }
    else if (type === 'money') {
      if (r.goal) money().goal = num(r.goal);
      for (const [k, v] of Object.entries(r)) if (k.startsWith('p_')) money().plan[k.slice(2)] = num(v);
    } else if (type === 'tx') tx.push({ id, o: num(r.o), m: str(r.m), c: str(r.c), a: num(r.a) });
    else if (type === 'todo') todos.push({ id, o: num(r.o), d: str(r.d), t: str(r.t), i: !!r.i, u: !!r.u, done: !!r.done });
  }
  const order = (a: { id?: string; o?: number }, b: { id?: string; o?: number }) => (a.o! - b.o!) || (a.id! < b.id! ? -1 : 1);
  if (tx.length) money().tx = tx.sort(order);
  for (const { d, ...t } of todos.sort(order)) ((S.todos ??= {})[d] ??= []).push(t);
  return S;
}

/** Гаднаас ирсэн нөөц хуулбар (хуучин аппын JSON ч) → зөвхөн мэдэгдэх хэсэг. Танигдахгүй бол алдаа. */
export function sanitize(input: unknown): PlannerState {
  const d = input as PlannerState;
  const obj = (v: unknown) => !!v && typeof v === 'object' && !Array.isArray(v);
  if (!obj(d) || d.v !== 1) throw new Error('format');
  const dict = <T>(v: unknown, ok: (k: string, x: unknown) => boolean) =>
    Object.fromEntries(Object.entries(obj(v) ? (v as Record<string, unknown>) : {}).filter(([k, x]) => ok(k, x))) as Record<string, T>;
  const isDay = (k: string, x: unknown) => DATE.test(k) && obj(x);
  const clean: PlannerState = {
    ...d,
    days: dict<Day>(d.days, isDay),
    marks: dict<1>(d.marks, (k) => DATE.test(k)), marks2: dict<1>(d.marks2, (k) => DATE.test(k)), marks3: dict<1>(d.marks3, (k) => DATE.test(k)),
    goal: dict(d.goal, (_, x) => typeof x === 'string'),
    weeks: dict<Dict>(d.weeks, isDay),
    reviews: dict<Dict>(d.reviews, (k, x) => ID.test(k) && obj(x)),
    todos: dict<Todo[]>(d.todos, (k, x) => DATE.test(k) && Array.isArray(x) && x.every((t) => obj(t) && typeof t.t === 'string')),
    block: obj(d.block) && Array.isArray(d.block!.days) ? d.block : undefined,
    money: obj(d.money) ? {
      ...d.money!,
      tx: (Array.isArray(d.money!.tx) ? d.money!.tx : []).filter((t) => obj(t) && typeof t.m === 'string' && typeof t.c === 'string'),
      plan: dict<number>(d.money!.plan, (k) => /^[a-z]+$/.test(k))
    } : undefined
  };
  for (const e of Object.values(clean.days)) if (e.thanks && !Array.isArray(e.thanks)) delete e.thanks;
  return fromRecords(toRecords(structuredClone(clean)));
}

/* ---------- Харьцуулах, нэгтгэх ---------- */
export function same(a: Data | null | undefined, b: Data | null | undefined): boolean {
  if (!a || !b) return !a && !b;
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
}

/** Ажил, гүйлгээ: нэг тал нь устгасан, нөгөө нь зассан бол хэсэгчлэн нэгтгэхгүй */
const isItem = (key: string) => key.startsWith('todo:') || key.startsWith('tx:');
export const WHOLE = '*';

export type Merge = { data: Data | null; conflicts: string[] };
/** Гурван талт нэгтгэл. Хоёр тал өөр талбар зассан бол хоёуланг авна; нэг талбарыг өөрөөр зассан бол
 *  зөрчил гэж тэмдэглээд энэ төхөөрөмжийнхийг (local) түр үлдээнэ — хэзээ ч чимээгүй дарахгүй. */
export function merge3(key: string, base: Data | null, local: Data | null, remote: Data | null): Merge {
  if (same(local, remote) || same(remote, base)) return { data: local, conflicts: [] };
  if (same(local, base)) return { data: remote, conflicts: [] };
  if (isItem(key) && (!local || !remote)) return { data: local, conflicts: [WHOLE] };
  const b = base ?? {}, l = local ?? {}, r = remote ?? {};
  const data: Data = {};
  const conflicts: string[] = [];
  for (const k of new Set([...Object.keys(b), ...Object.keys(l), ...Object.keys(r)])) {
    let v = l[k];
    if (l[k] === b[k]) v = r[k];
    else if (r[k] !== b[k] && r[k] !== l[k]) conflicts.push(k);
    if (v !== undefined) data[k] = v;
  }
  return { data: Object.keys(data).length ? data : null, conflicts };
}

/** Импорт: байгаа бичлэгийг дарахгүй, хоосон хэсгийг нөхнө. skipped = зөрсөн тул хэвээр үлдсэн талбар */
export function importInto(current: Records, incoming: Records): { next: Records; added: number; skipped: number } {
  const next: Records = new Map(current);
  let added = 0, skipped = 0;
  for (const [key, inc] of incoming) {
    const cur = current.get(key) ?? null;
    const m = cur ? merge3(key, null, cur, inc) : { data: inc, conflicts: [] };
    if (!same(m.data, cur)) { next.set(key, m.data!); added++; }
    if (key !== 'settings') skipped += m.conflicts.filter((f) => f !== 'o').length;
  }
  return { next, added, skipped };
}
