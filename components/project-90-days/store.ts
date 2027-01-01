// Төхөөрөмж дээрх түр хадгалалт: хэрэглэгч бүрд тусдаа IndexedDB (p90-<хэрэглэгчийн ID>).
// Хувийн бичвэр зөвхөн энд байна: localStorage, Cache Storage-д хэзээ ч ороогүй.
import type { Data, Records } from './records';
import { edit, type Row } from './sync-record';

const USERS = 'p90-users'; // зөвхөн ID-ууд: аль сан байгааг мэдэхэд
const dbName = (uid: string) => 'p90-' + uid;

export type Meta = { verifiedAt?: number; cursor?: number; syncedAt?: number; pulled?: boolean };

const done = <T,>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const finished = (t: IDBTransaction) => new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onabort = t.onerror = () => no(t.error); });

export function knownUsers(): string[] {
  try { const l = JSON.parse(localStorage.getItem(USERS) || '[]'); return Array.isArray(l) ? l.filter((x) => typeof x === 'string') : []; } catch { return []; }
}
const setUsers = (l: string[]) => { try { localStorage.setItem(USERS, JSON.stringify([...new Set(l)])); } catch { /* хувийн горим */ } };

export class PlannerStore {
  private constructor(readonly uid: string, private db: IDBDatabase) {}

  static async open(uid: string): Promise<PlannerStore> {
    const req = indexedDB.open(dbName(uid), 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('rows', { keyPath: 'key' });
      req.result.createObjectStore('meta');
    };
    const db = await done(req);
    db.onversionchange = () => db.close(); // өөр таб гарч, санг устгах үед саад болохгүй
    setUsers([...knownUsers(), uid]);
    return new PlannerStore(uid, db);
  }

  close() { this.db.close(); }

  async rows(): Promise<Row[]> { return done(this.db.transaction('rows').objectStore('rows').getAll()); }

  async meta(): Promise<Meta> { return (await done(this.db.transaction('meta').objectStore('meta').get('m'))) ?? {}; }
  async setMeta(patch: Meta) {
    const t = this.db.transaction('meta', 'readwrite'), s = t.objectStore('meta'), end = finished(t);
    s.put({ ...(await done(s.get('m'))), ...patch }, 'm');
    await end;
  }

  /** Бичлэгүүдийг нэг гүйлгээгээр уншиж, өөрчилнө. fn null буцаавал хөндөхгүй */
  async update(keys: string[], fn: (key: string, row: Row | undefined) => Row | null): Promise<number> {
    if (!keys.length) return 0;
    const t = this.db.transaction('rows', 'readwrite'), s = t.objectStore('rows'), end = finished(t);
    let n = 0;
    await Promise.all(keys.map(async (key) => {
      const next = fn(key, await done(s.get(key)));
      if (next) { s.put(next); n++; }
    }));
    await end;
    return n;
  }

  /** Аппын төлөвийн өөрчлөлтийг (prev → next) хадгална */
  commit(prev: Records, next: Records) {
    const keys = new Set<string>();
    const get = (m: Records, k: string): Data | null => m.get(k) ?? null;
    for (const k of new Set([...prev.keys(), ...next.keys()])) if (!shallow(get(prev, k), get(next, k))) keys.add(k);
    return this.update([...keys], (k, row) => edit(row, k, get(prev, k), get(next, k)));
  }
}
function shallow(a: Data | null, b: Data | null) {
  if (!a || !b) return a === b;
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k]);
}

export async function removeUser(uid: string) {
  await new Promise<void>((ok, no) => {
    const r = indexedDB.deleteDatabase(dbName(uid));
    r.onsuccess = () => ok(); r.onerror = () => no(r.error);
  });
  setUsers(knownUsers().filter((u) => u !== uid));
}

/** Энэ төхөөрөмж дээр өмнө нэвтэрсэн бусад хүний бүрэн синк хийгдсэн өгөгдлийг цэвэрлэнэ.
 *  Синк хийгдээгүй бичвэртэй бол устгахгүй (тухайн хүн дахин нэвтрэхэд илгээгдэнэ); хэнд ч харагдахгүй. */
export async function cleanOthers(current: string | null) {
  for (const uid of knownUsers()) {
    if (uid === current) continue;
    try {
      const s = await PlannerStore.open(uid);
      const dirty = (await s.rows()).some((r) => r.dirty);
      s.close();
      if (!dirty) await removeUser(uid);
    } catch { /* дараагийн удаа */ }
  }
}
