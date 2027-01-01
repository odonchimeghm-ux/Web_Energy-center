// Төхөөрөмж дээрх нэг бичлэгийн төлөв ба түүний шилжилтүүд (цэвэр функц, санд хүрэхгүй).
import { merge3, same, WHOLE, type Data } from './records';

export type Row = {
  key: string;
  /** Одоогийн агуулга; null = устгасан */
  data: Data | null;
  /** Серверийн сүүлд мэдэгдсэн агуулга, хувилбар */
  base: Data | null;
  rev: number;
  /** Серверт хараахан хүрээгүй өөрчлөлттэй */
  dirty: boolean;
  /** Одоогийн агуулгын үйлдлийн ID: давтан илгээхэд хэвээр, агуулга өөрчлөгдвөл шинэ */
  mid: string;
  /** Өөрчилсөн дараалал */
  q: number;
  /** Илгээсэн ч хариу нь ирээгүй агуулгууд (холболт тасарсан үед өөрийн бичвэртэй «зөрчилдөхгүй») */
  sent: (Data | null)[];
  /** Өөр төхөөрөмжийн хувилбар: хэрэглэгч сонгох хүртэл хадгална */
  conflict?: { data: Data | null; rev: number };
  /** Сервер хүлээж аваагүй (хэт урт г.м.): засах хүртэл дахин илгээхгүй */
  rejected?: boolean;
};
export type Remote = { data: Data | null; rev: number };

const fresh = (key: string): Row => ({ key, data: null, base: null, rev: 0, dirty: false, mid: '', q: 0, sent: [] });
const newId = () => crypto.randomUUID();

/** Хэрэглэгчийн өөрчлөлт: prev → next. Өөр таб зэрэг зассан бол талбараар нь нэгтгэнэ. null = өөрчлөлтгүй */
export function edit(row: Row | undefined, key: string, prev: Data | null, next: Data | null): Row | null {
  const cur = row ?? fresh(key);
  const data = same(cur.data, prev) ? next : merge3(key, prev, next, cur.data).data;
  if (same(data, cur.data)) return null;
  const dirty = !same(data, cur.base) || cur.sent.length > 0 || !!cur.conflict;
  return { ...cur, data, dirty, mid: newId(), q: Date.now(), rejected: false };
}

/** Серверээс ирсэн хувилбар */
export function applyRemote(row: Row | undefined, key: string, remote: Remote): Row | null {
  const cur = row ?? fresh(key);
  if (remote.rev <= Math.max(cur.rev, cur.conflict?.rev ?? 0)) return null;
  if (!cur.dirty) return { ...fresh(key), data: remote.data, base: remote.data, rev: remote.rev };
  // Өмнө илгээсэн, хариуг нь аваагүй агуулга минь байвал зөрчил биш
  const base = cur.sent.some((s) => same(s, remote.data)) ? remote.data : cur.base;
  const m = merge3(key, base, cur.data, remote.data);
  if (!m.conflicts.length) {
    return { ...cur, data: m.data, base: remote.data, rev: remote.rev, dirty: !same(m.data, remote.data), mid: newId(), sent: [], conflict: undefined };
  }
  // Зөрөөгүй талбаруудын суурийг шинэчилнэ; зөрсөн талбарынх хэвээр
  let nextBase = base;
  if (m.conflicts[0] !== WHOLE) {
    nextBase = { ...remote.data };
    for (const f of m.conflicts) { if (base && f in base) nextBase[f] = base[f]; else delete nextBase[f]; }
  }
  return { ...cur, data: m.data, base: nextBase, dirty: true, sent: [], conflict: { data: remote.data, rev: remote.rev } };
}

/** Сервер хадгалсан */
export function acknowledge(row: Row, sentMid: string, sentData: Data | null, rev: number): Row {
  if (row.mid === sentMid) return { ...row, base: sentData, rev, dirty: false, sent: [] };
  return { ...row, base: sentData, rev, dirty: !same(row.data, sentData), sent: [] };
}

export function conflictFields(row: Row): string[] {
  return row.conflict ? merge3(row.key, row.base, row.data, row.conflict.data).conflicts : [];
}

export type Pick = 'local' | 'remote' | 'both';
export function resolve(row: Row, pick: Pick): Row {
  if (!row.conflict) return row;
  const remote = row.conflict.data;
  const m = merge3(row.key, row.base, row.data, remote);
  let data = m.data;
  if (m.conflicts[0] === WHOLE) data = pick === 'remote' ? remote : row.data;
  else if (pick !== 'local') {
    const out: Data = { ...m.data };
    for (const f of m.conflicts) {
      const l = row.data?.[f], r = remote?.[f];
      if (pick === 'both' && typeof l === 'string' && typeof r === 'string') out[f] = l + joiner(row.key, f) + r;
      else if (pick === 'both' && l !== undefined) out[f] = l;
      else if (r === undefined) delete out[f];
      else out[f] = r;
    }
    data = Object.keys(out).length ? out : null;
  }
  return { ...row, data, base: remote, rev: row.conflict.rev, dirty: !same(data, remote), mid: newId(), q: Date.now(), sent: [], conflict: undefined, rejected: false };
}
/** Олон мөрт талбарт шинэ мөрөөр, нэг мөртөд зураасаар холбоно */
const joiner = (key: string, f: string) => (/^(week|review):/.test(key) || (key === 'goal' && (f === 'want' || f === 'why')) ? '\n' : ' / ');
