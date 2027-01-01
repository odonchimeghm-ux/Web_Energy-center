// Vision Board ↔ Supabase. Эрхийг энд биш сервер (RLS, Storage policy, vb_push) шийднэ: энд зөвхөн хариуг ангилна.
import { supabase } from '@/lib/supabase-browser';
import type { Board, Key } from './sections';

export const SLUG = 'vision-board-2027';
const BUCKET = 'vision-board';
const SIGNED_SECONDS = 120;

export type Access = { state: 'active' | 'expired' | 'none'; admin: boolean; expires_at: string | null; seconds_left: number | null };
export type Row = { key: Key; data: Board; rev: number };
export type PushResult = { key: Key; status: 'ok' | 'conflict' | 'rejected'; rev: number; data?: Board; mid?: string | null };

/** offline: сүлжээ, сервер хариу өгсөнгүй · auth: дахин нэвтрэх · forbidden: эрх дууссан/байхгүй · server: бусад */
export class CloudError extends Error {
  constructor(public kind: 'offline' | 'auth' | 'forbidden' | 'server') { super(kind); }
}
type Failure = { code?: string; message?: string; name?: string; status?: number; statusCode?: string | number } | null;
function fail(error: Failure, status?: number): never {
  const s = status || Number(error?.status) || Number(error?.statusCode) || 0;
  const text = `${error?.name ?? ''} ${error?.message ?? ''}`;
  if (error?.code === '42501' || /row-level security/i.test(text)) throw new CloudError('forbidden');
  if (s === 401 || /^PGRST30/.test(error?.code ?? '') || /jwt|exp" claim/i.test(text)) throw new CloudError('auth');
  if (!s || s >= 500 || s === 429 || /fetch|network/i.test(text)) throw new CloudError('offline');
  if (s === 403) throw new CloudError('forbidden');
  throw new CloudError('server');
}

export async function getAccess(): Promise<Access> {
  const { data, error, status } = await supabase().rpc('app_access', { p_slug: SLUG });
  if (error) fail(error, status);
  return data as Access;
}
export async function pull(uid: string): Promise<Row[]> {
  const { data, error, status } = await supabase().from('vb_sections').select('key,data,rev').eq('user_id', uid);
  if (error) fail(error, status);
  return data as Row[];
}
export async function push(changes: { key: Key; data: Board; base_rev: number; mid: string }[]): Promise<PushResult[]> {
  const { data, error, status } = await supabase().rpc('vb_push', { p_changes: changes });
  if (error) fail(error, status);
  return data as PushResult[];
}

const path = (uid: string, id: string) => `${uid}/${id}.jpg`;

export async function uploadImage(uid: string, id: string, blob: Blob) {
  const { error } = await supabase().storage.from(BUCKET).upload(path(uid, id), blob, { contentType: 'image/jpeg', cacheControl: '0' });
  // Өмнөх илгээлтийн хариу алдагдсан байж болно: id давхцахгүй тул байгаа файл нь яг энэ зураг
  if (error && !/exists|duplicate/i.test(error.message)) fail(error as Failure);
}
export async function removeImages(uid: string, ids: string[]) {
  const { error } = await supabase().storage.from(BUCKET).remove(ids.map((id) => path(uid, id)));
  if (error) fail(error as Failure);
}
/** Богино хугацааны signed URL авч, зургийг татаад blob: хаяг болгоно. Амжилтгүй болсныг missing-д буцаана. */
export async function loadImages(uid: string, ids: string[]): Promise<{ images: Record<string, string>; missing: string[] }> {
  const images: Record<string, string> = {}, missing: string[] = [];
  const fetchOne = async (id: string, url: string | null) => {
    try {
      if (!url) throw new Error('url');
      const res = await fetch(url, { cache: 'no-store', referrerPolicy: 'no-referrer' });
      if (!res.ok) throw new Error(String(res.status));
      images[id] = URL.createObjectURL(await res.blob());
    } catch { missing.push(id); }
  };
  // Хэсэг хэсгээр: удаан холболтод бүх холбоосын хугацаа зэрэг дуусахгүй
  for (let i = 0; i < ids.length; i += 8) {
    const part = ids.slice(i, i + 8);
    const { data, error } = await supabase().storage.from(BUCKET).createSignedUrls(part.map((id) => path(uid, id)), SIGNED_SECONDS);
    if (error) { missing.push(...part); continue; }
    await Promise.all(part.map((id, k) => fetchOne(id, data[k]?.error ? null : data[k]?.signedUrl ?? null)));
  }
  return { images, missing };
}
/** Бүх зураг, бичвэрийг бүрмөсөн устгана (зөвхөн хэрэглэгч өөрөө баталсан үед) */
export async function wipeAll(uid: string) {
  const box = supabase().storage.from(BUCKET);
  for (;;) {
    const { data, error } = await box.list(uid, { limit: 100 });
    if (error) fail(error as Failure);
    if (!data?.length) break;
    const r = await box.remove(data.map((f) => `${uid}/${f.name}`));
    if (r.error) fail(r.error as Failure);
    if (!r.data?.length) throw new CloudError('forbidden');
  }
  const { error, status } = await supabase().from('vb_sections').delete().eq('user_id', uid);
  if (error) fail(error, status);
}
