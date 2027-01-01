// Самбарын төлөв ↔ хадгалах хэсгүүд (vb_sections-ийн мөрүүд). Зөвхөн өөрчлөгдсөн хэсэг нь сервер рүү явна.
// clean(): сан, JSON файл, хуучин хувилбараас ирсэн өгөгдлийн төрлийг шалгана (дэлгэц рүү HTML-ээр орох id, тоонууд).
import AL from './core.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Board = Record<string, any>;
export const SECTIONS = {
  profile: ['name', 'avail', 'year', 'v', 'createdAt'],
  wishes: ['wishes'],
  merges: ['merges', 'guarded', '_merged'],
  picks: ['picks'],
  boardCfg: ['boardCfg'],
  collage: ['collage', 'main', 'manual'],
  vision: ['vision'],
  goals: ['goals', 'orphanGoals', 'approved'],
  balance: ['balance']
} as const;
export type Key = keyof typeof SECTIONS;
export type Sections = Record<Key, Board>;
export const KEYS = Object.keys(SECTIONS) as Key[];

const ID = /^[A-Za-z0-9_:-]{1,80}$/;
const isId = (v: unknown): v is string => typeof v === 'string' && ID.test(v) && !(v in Object.prototype);
const obj = (v: unknown): Board => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Board) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const str = (v: unknown) => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const num = (v: unknown, d = 0) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : d);
const ids = (v: unknown) => arr(v).filter(isId);
const tri = (v: unknown) => (typeof v === 'boolean' ? v : null);
const strs = (v: unknown) => arr(v).map(str);

function cleanPlan(v: unknown) {
  const p = obj(v);
  if (!Array.isArray(p.quarters) || !p.quarters.length) return null;
  const y = obj(p.year);
  return {
    year: { focus: str(y.focus), hoursYear: num(y.hoursYear), budgetYear: num(y.budgetYear) },
    quarters: p.quarters.map((x: unknown) => { const q = obj(x); return { q: str(q.q), months: str(q.months), theme: str(q.theme), outcome: str(q.outcome), actions: strs(q.actions), hours: num(q.hours), budget: num(q.budget) }; }),
    month1: arr(p.month1).map((x, i) => { const w = obj(x); return { n: num(w.n, i + 1), focus: str(w.focus), steps: strs(w.steps) }; }),
    week1: strs(p.week1), busy: str(p.busy), ifThen: str(p.ifThen)
  };
}
function cleanGoal(v: unknown) {
  const g = obj(v);
  const text = Object.fromEntries(['why', 'current', 'result', 'duties', 'cue', 'obstacles', 'support'].map((k) => [k, str(g[k])]));
  return { itemId: g.itemId as string, ...text, hours: num(g.hours, 3), budget: num(g.budget), plan: cleanPlan(g.plan), approved: g.approved === true, ...(g.itemText ? { itemText: str(g.itemText) } : {}) };
}

export function clean(input: unknown): Board {
  const S = AL.migrate(obj(input));
  const cats = new Set(AL.CATS.map((c) => c.id));
  const catList = (v: unknown) => strs(v).filter((c) => cats.has(c));
  const seen = new Set<string>();
  const V = obj(S.vision);
  const goals = (v: unknown) => arr(v).filter((g) => isId(obj(g).itemId)).map(cleanGoal);
  return {
    v: 2, year: num(S.year, 2027), name: str(S.name), createdAt: str(S.createdAt), updatedAt: str(S.updatedAt),
    avail: { hours: num(obj(S.avail).hours, 8), budget: num(obj(S.avail).budget) },
    wishes: arr(S.wishes).map(obj).filter((w) => isId(w.id) && !seen.has(w.id) && !!seen.add(w.id) && str(w.text).trim()).slice(0, 100)
      .map((w) => ({ id: w.id, text: str(w.text), cats: catList(w.cats), catsEdited: w.catsEdited === true })),
    merges: arr(S.merges).map(obj).filter((m) => isId(m.id)).map((m) => ({
      id: m.id, title: str(m.title), cat: cats.has(m.cat) ? m.cat : null, wishIds: ids(m.wishIds),
      status: ['accepted', 'rejected'].includes(m.status) ? m.status : 'pending', kind: str(m.kind)
    })),
    guarded: ids(S.guarded), _merged: S._merged === true,
    picks: ids(S.picks).slice(0, 9),
    boardCfg: Object.fromEntries(Object.entries(obj(S.boardCfg)).filter(([k]) => isId(k)).map(([k, x]) => { const c = obj(x); return [k, { title: str(c.title), words: str(c.words), own: tri(c.own), change: str(c.change), room: tri(c.room) }]; })),
    collage: arr(S.collage).map(obj).filter((c) => isId(c.id)).map((c) => ({ id: c.id, x: num(c.x, .5), y: num(c.y, .5), w: num(c.w, .45), r: num(c.r), ar: num(c.ar, 1) || 1, ...(c.ar0 ? { ar0: num(c.ar0, 1) || 1 } : {}) })),
    main: ids(S.main).slice(0, 5), manual: S.manual === true,
    vision: { word: str(V.word), who: str(V.who), goals5: [0, 1, 2, 3, 4].map((i) => str(arr(V.goals5)[i])), slots: [] },
    goals: goals(S.goals).slice(0, 3), orphanGoals: goals(S.orphanGoals), approved: S.approved === true,
    balance: Object.fromEntries(Object.entries(obj(S.balance)).filter(([k]) => cats.has(k)).map(([k, v]) => [k, Math.min(10, Math.max(0, num(v)))]))
  };
}

/** waiting: сервер рүү хараахан очоогүй зургууд — самбарын хадгалсан хувилбарт оруулахгүй (холбоос нь хоосон болно) */
export function toSections(S: Board, waiting?: { has(id: string): boolean }): Sections {
  const c = clean(S);
  if (waiting) {
    c.collage = c.collage.filter((x: Board) => !waiting.has(x.id));
    c.main = c.main.filter((id: string) => !waiting.has(id));
  }
  return Object.fromEntries(KEYS.map((k) => [k, Object.fromEntries(SECTIONS[k].map((f) => [f, c[f]]))])) as Sections;
}
export function fromSections(parts: Partial<Sections>): Board {
  return clean(Object.assign({}, ...KEYS.map((k) => obj(parts[k]))));
}

/** jsonb түлхүүрийн дарааллыг өөрчилдөг тул дарааллаас үл хамаарах харьцуулалт */
export function stable(v: unknown): string {
  if (Array.isArray(v)) return '[' + v.map(stable).join() + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter((k) => (v as Board)[k] !== undefined).map((k) => JSON.stringify(k) + ':' + stable((v as Board)[k])).join() + '}';
  return JSON.stringify(v) ?? 'null';
}

/** Хуучин аппын өгөгдлийг одоогийнх дээр нэмнэ: одоо байгаа зүйлийг дарахгүй, давхар хүсэл нэмэхгүй.
 *  images: хуучин зургийн id → шинэ id (аль хэдийн нэмсэн зургууд) */
export function importInto(current: Board, old: unknown, images: Record<string, string>): Board {
  const S = clean(current), O = clean(old);
  const map = new Map<string, string>();
  for (const w of O.wishes) {
    const same = S.wishes.find((x: Board) => AL.norm(x.text) === AL.norm(w.text));
    if (same) { map.set(w.id, same.id); continue; }
    if (S.wishes.length >= 100) continue;
    const id = S.wishes.some((x: Board) => x.id === w.id) ? AL.uid('w') : w.id;
    map.set(w.id, id); S.wishes.push({ ...w, id });
  }
  const at = (id: string) => (id.startsWith('m:') ? id : map.get(id) ?? '');
  const empty = (k: string) => !(Array.isArray(S[k]) ? S[k].length : Object.keys(S[k]).length);
  // Нэгтгэл, сонголт, зорилго хоорондоо холбоотой: аль нэг нь эхэлсэн бол хуучныг нь холихгүй
  if (empty('picks') && empty('goals') && !S.merges.some((m: Board) => m.status !== 'pending')) {
    S.merges = O.merges.map((m: Board) => ({ ...m, wishIds: m.wishIds.map(at).filter(Boolean) })).filter((m: Board) => m.wishIds.length > 1);
    S._merged = O._merged; S.guarded = O.guarded.map(at).filter(Boolean);
    S.picks = O.picks.map(at).filter(Boolean);
    S.goals = O.goals.map((g: Board) => ({ ...g, itemId: at(g.itemId) })).filter((g: Board) => g.itemId);
    S.approved = O.approved;
    for (const [k, v] of Object.entries(O.boardCfg)) { const id = at(k); if (id && !S.boardCfg[id]) S.boardCfg[id] = v; }
  }
  if (empty('balance')) S.balance = O.balance;
  for (const k of ['word', 'who']) if (!S.vision[k]) S.vision[k] = O.vision[k];
  if (!S.vision.goals5.some(Boolean)) S.vision.goals5 = O.vision.goals5;
  if (!S.name) { S.name = O.name; S.avail = O.avail; }
  const first = !S.collage.length;
  for (const c of O.collage) if (images[c.id]) S.collage.push({ ...c, id: images[c.id] });
  if (first) { S.main = O.main.map((id: string) => images[id]).filter(Boolean); S.manual = O.manual; }
  return clean(S);
}
