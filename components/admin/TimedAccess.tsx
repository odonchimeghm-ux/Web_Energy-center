'use client';

// Хугацаатай эрх (Vision Board 2027: 1 сар): төлбөрийг нь харж нээх, сунгах, цуцлах, түүх.
// Хугацааг, нэг төлбөр нэг л удаа эрх өгөхийг мэдээллийн сан (admin_grant_access) шийднэ — энд зөвхөн товч.
import { useCallback, useEffect, useState } from 'react';
import { money } from '@/lib/catalog';
import { supabase } from '@/lib/supabase-browser';
import { ADMIN_BTN, ADMIN_BTN_GHOST } from './ui';

export type TimedOrder = { id: string; short_no: number | null; order_no: string; user_id: string | null; amount_paid: number | null; amount: number; paid_at: string | null };
type Log = { id: number; action: 'grant' | 'extend' | 'revoke'; shop_order_id: string | null; actor: string | null; expires_at: string | null; created_at: string };

const RESULT: Record<string, string> = {
  granted: 'Эрх нээгдлээ.', extended: 'Эрх 1 сараар сунгагдлаа.', revoked: 'Эрх цуцлагдлаа. Өмнөх самбараа харах боломж хэвээр.',
  already: 'Энэ захиалгаар эрх аль хэдийн олгосон байна. Өөрчлөлт хийгээгүй.', stale: 'Эрхийн мэдээлэл өөрчлөгдсөн байсан тул юу ч хийгээгүй. Шинэчилсэн хугацааг хараад дахин оролдоно уу.',
  order_not_found: 'Ийм дугаартай захиалга алга.', order_not_paid: 'Энэ захиалгын төлбөр баталгаажаагүй байна.', order_other_item: 'Энэ захиалгад Vision Board эсвэл багц алга.',
  order_other_user: 'Энэ захиалга өөр хэрэглэгчийн бүртгэлтэй холбогдсон байна.', not_active: 'Идэвхтэй эрх алга.', no_user: 'Хэрэглэгч олдсонгүй.'
};
const OK = ['granted', 'extended', 'revoked'];
const ACTION = { grant: 'Нээсэн', extend: 'Сунгасан', revoke: 'Цуцалсан' };

function when(iso: string | null) {
  if (!iso) return '—';
  const d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000), p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}.${p(d.getUTCMonth() + 1)}.${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

export default function TimedAccess({ userId, email, course, enrollment, orders, onDone }: {
  userId: string;
  email: string;
  course: { id: string; title: string };
  enrollment?: { expires_at?: string | null; active?: boolean };
  /** Энэ имэйлээр төлсөн, эсвэл энэ бүртгэлд холбогдсон захиалгууд */
  orders: TimedOrder[];
  onDone: () => void;
}) {
  const [log, setLog] = useState<Log[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [no, setNo] = useState('');
  const active = !!enrollment?.active;

  const load = useCallback(async () => {
    const { data } = await supabase().from('access_log').select('id,action,shop_order_id,actor,expires_at,created_at').eq('user_id', userId).eq('course_id', course.id).order('id', { ascending: false }).limit(20);
    setLog((data as Log[]) ?? []);
  }, [userId, course.id]);
  useEffect(() => { void load(); }, [load]);

  async function run(fn: string, args: Record<string, unknown>) {
    setBusy(true); setMsg(null);
    const { data, error } = await supabase().rpc(fn, { p_user: userId, p_course: course.id, ...args });
    const code = String(data);
    setMsg(error ? { ok: false, text: 'Үйлдэл амжилтгүй. Интернэтээ шалгаад дахин оролдоно уу.' } : { ok: OK.includes(code), text: RESULT[code] ?? code });
    await load(); onDone(); setBusy(false);
  }
  const byOrder = (n: number) => run('admin_grant_access', { p_order_no: n });
  const byHand = () => {
    if (!confirm(`${email} хэрэглэгчид төлбөрийн захиалгагүйгээр «${course.title}» эрхийг 1 сараар ${active ? 'сунгах' : 'нээх'} үү?\n\nӨөр аргаар төлсөн нь тодорхой үед л ашиглана.`)) return;
    void run('admin_grant_access', { p_expected: enrollment?.expires_at ?? null });
  };
  const revoke = () => { if (confirm(`${email} хэрэглэгчийн «${course.title}» эрхийг одоо цуцлах уу? Үлдсэн хугацаа хүчингүй болно.`)) void run('admin_revoke_access', {}); };

  const used = new Set(log.map((l) => l.shop_order_id).filter(Boolean));
  return (
    <li className="grid gap-2 rounded-[10px] bg-surface-card/40 py-1">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="text-[15px] font-semibold text-ink">{course.title}</p>
          <p className="text-[13px] text-muted">{active ? `Эрхтэй · дуусах ${when(enrollment?.expires_at ?? null)}` : enrollment ? `Эрх дууссан · ${when(enrollment.expires_at ?? null)}` : 'Эрхгүй'}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={ADMIN_BTN_GHOST} type="button" disabled={busy} onClick={byHand}>{active ? '1 сар сунгах' : '1 сар нээх'}</button>
          {active && <button className={ADMIN_BTN_GHOST} type="button" disabled={busy} onClick={revoke}>Эрх цуцлах</button>}
        </div>
      </div>
      {orders.map((o) => (
        <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-body">
          <span>Төлсөн захиалга: №{o.short_no ?? o.order_no} · {money(Number(o.amount_paid ?? o.amount))} · {when(o.paid_at)}</span>
          {used.has(o.id) ? <span className="text-muted">Эрх олгосон</span>
            : o.short_no != null && <button className={ADMIN_BTN} type="button" disabled={busy} onClick={() => void byOrder(o.short_no!)}>Энэ төлбөрөөр 1 сар {active ? 'сунгах' : 'нээх'}</button>}
        </div>
      ))}
      <form className="flex flex-wrap items-center gap-2 text-[13px] text-body" onSubmit={(e) => { e.preventDefault(); const n = Number(no.replace(/\D/g, '')); if (n) void byOrder(n).then(() => setNo('')); }}>
        <label className="flex items-center gap-2">Өөр имэйлээр төлсөн бол захиалгын №
          <input className="w-24 rounded-[8px] border border-line-soft bg-white px-2 py-1.5 text-ink" inputMode="numeric" value={no} onChange={(e) => setNo(e.target.value)} />
        </label>
        <button className={ADMIN_BTN_GHOST} type="submit" disabled={busy || !/\d/.test(no)}>Шалгаж нээх</button>
      </form>
      {msg && <p className={`text-[13px] ${msg.ok ? 'text-green' : 'text-[#9b2c2c]'}`} role="status">{msg.text}</p>}
      {log.length > 0 && (
        <details className="text-[13px] text-muted">
          <summary className="cursor-pointer">Эрхийн түүх ({log.length})</summary>
          <ul className="pt-1">{log.map((l) => <li key={l.id}>{when(l.created_at)} · {ACTION[l.action]} · {l.actor ? 'админ' : 'төлбөрөөр'} · дуусах {when(l.expires_at)}</li>)}</ul>
        </details>
      )}
    </li>
  );
}
