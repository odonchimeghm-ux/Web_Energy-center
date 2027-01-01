// Синк: эрх шалгах → өөрчлөлт татах → өөрийн өөрчлөлтийг илгээх. Зөвхөн өөрчлөгдсөн бичлэг явна.
// Алдааны мэдээлэлд хэрэглэгчийн бичвэр ордоггүй, хаашаа ч бүртгэгдэхгүй.
import { supabase } from '@/lib/supabase-browser';
import { SUPABASE_URL } from '@/lib/supabase-config';
import type { Data } from './records';
import { acknowledge, applyRemote, type Row } from './sync-record';
import type { PlannerStore } from './store';

export const APP_SLUG = 'project-90-days';
const PULL = 500, PUSH = 100;

/** offline — холбогдсонгүй; auth — дахин нэвтрэх; forbidden — эрхгүй; server — түр алдаа */
export type Failure = 'offline' | 'auth' | 'forbidden' | 'server';
export class SyncError extends Error { constructor(readonly kind: Failure) { super(kind); } }

type PgError = { code?: string; message?: string } | null;
function fail(error: PgError, status: number): never {
  if (status === 0 || /fetch|network|load failed/i.test(error?.message ?? '')) throw new SyncError('offline');
  if (status === 401 || error?.code === 'PGRST301' || error?.code === 'PGRST303') throw new SyncError('auth');
  if (error?.code === '42501' || status === 403) throw new SyncError('forbidden');
  throw new SyncError('server');
}

/** Хадгалагдсан нэвтрэлтийн хэрэглэгч — сүлжээгүйгээр. (getSession нь хугацаа дууссан token-ийг
 *  интернэтгүй үед удаан шинэчлэх гэж оролддог.) Энэ нь зөвхөн локал санг сонгоно; эрхийг сервер шалгана. */
export function storedUser(): { id: string; email: string } | null {
  try {
    const ref = new URL(SUPABASE_URL).hostname.split('.')[0];
    const u = JSON.parse(localStorage.getItem(`sb-${ref}-auth-token`) || 'null')?.user;
    return u && /^[0-9a-f-]{36}$/i.test(u.id) ? { id: u.id, email: String(u.email ?? '') } : null;
  } catch { return null; }
}

export async function checkAccess(uid: string): Promise<boolean> {
  if (!navigator.onLine) throw new SyncError('offline');
  const { data: s, error: e } = await supabase().auth.getSession();
  if (e && /fetch|network/i.test(e.message)) throw new SyncError('offline');
  if (s.session?.user.id !== uid) throw new SyncError(storedUser()?.id === uid && !navigator.onLine ? 'offline' : 'auth');
  const { data, error, status } = await supabase().rpc('has_app', { p_slug: APP_SLUG });
  if (error) fail(error, status);
  return data === true;
}

type RemoteRow = { key: string; data: Data; deleted: boolean; rev: number; seq: number };
type PushResult = { key: string; status: 'ok' | 'conflict' | 'rejected'; rev: number; data?: Data; deleted?: boolean };

/** Буцаах утга: төхөөрөмж дээрх агуулга өөрчлөгдсөн эсэх */
async function pull(store: PlannerStore): Promise<boolean> {
  let changed = 0;
  for (;;) {
    const cursor = (await store.meta()).cursor ?? 0;
    const { data, error, status } = await supabase().from('p90_records').select('key,data,deleted,rev,seq')
      .eq('user_id', store.uid).gt('seq', cursor).order('seq').limit(PULL);
    if (error) fail(error, status);
    const rows = data as RemoteRow[];
    const byKey = new Map(rows.map((r) => [r.key, r]));
    changed += await store.update([...byKey.keys()], (k, row) => {
      const r = byKey.get(k)!;
      return applyRemote(row, k, { data: r.deleted ? null : r.data, rev: r.rev });
    });
    // Бичлэгүүд хадгалагдсаны ДАРАА заагчийг урагшлуулна: дундуур тасарвал дахин татна, алгасахгүй
    if (rows.length) await store.setMeta({ cursor: rows[rows.length - 1].seq });
    if (rows.length < PULL) { await store.setMeta({ pulled: true }); return changed > 0; }
  }
}

export const sendable = (r: Row) => r.dirty && !r.conflict && !r.rejected;

async function push(store: PlannerStore): Promise<boolean> {
  let changed = false;
  for (let round = 0; round < 200; round++) {
    const batch = (await store.rows()).filter(sendable).sort((a, b) => a.q - b.q).slice(0, PUSH);
    if (!batch.length) return changed;
    // Илгээхээс ӨМНӨ тэмдэглэнэ: хариу алдагдвал өөрийн бичвэрээ таньж чадна
    const sent = new Map<string, Row>();
    await store.update(batch.map((r) => r.key), (k, row) => {
      if (!row || !sendable(row)) return null;
      sent.set(k, row);
      return { ...row, sent: [...row.sent, row.data].slice(-20) };
    });
    if (!sent.size) continue;
    const { data, error, status } = await supabase().rpc('p90_push', {
      p_changes: [...sent.values()].map((r) => ({ key: r.key, data: r.data ?? {}, deleted: !r.data, base_rev: r.rev, mid: r.mid }))
    });
    if (error) fail(error, status);
    const results = new Map((data as PushResult[]).map((r) => [r.key, r]));
    await store.update([...sent.keys()], (k, row) => {
      const res = results.get(k), was = sent.get(k)!;
      if (!row || !res) return null;
      if (res.status === 'ok') return acknowledge(row, was.mid, was.data, res.rev);
      if (res.status === 'rejected') return row.mid === was.mid ? { ...row, rejected: true, sent: [] } : { ...row, sent: [] };
      changed = true;
      return applyRemote(row, k, { data: res.deleted ? null : res.data!, rev: res.rev });
    });
  }
  return changed;
}

/** Олон таб зэрэг синк хийхгүй */
function exclusive<T>(uid: string, fn: () => Promise<T>): Promise<T> {
  return navigator.locks ? (navigator.locks.request('p90-sync-' + uid, fn) as Promise<T>) : fn();
}

/** Эрхгүй бол SyncError('forbidden'): төхөөрөмж дээрх бичвэр хэвээр үлдэнэ */
export function syncNow(store: PlannerStore): Promise<boolean> {
  return exclusive(store.uid, async () => {
    if (!(await checkAccess(store.uid))) throw new SyncError('forbidden');
    await store.setMeta({ verifiedAt: Date.now() });
    const a = await pull(store);
    const b = await push(store);
    await store.setMeta({ syncedAt: Date.now() });
    return a || b;
  });
}
