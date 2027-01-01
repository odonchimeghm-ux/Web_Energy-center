'use client';

// Суралцагчид: бүртгэлтэй хэрэглэгчид, тэдний сургалтын эрх. Эрхийг гараар нээж, хааж болно.
// Жагсаалтыг admin_users() функц (зөвхөн админд) өгнө; эрх нээх/хаах нь enrollments-ийн RLS-ээр.
import { useCallback, useEffect, useState } from 'react';
import { APP_GRANTS, money } from '@/lib/catalog';
import { supabase } from '@/lib/supabase-browser';
import TimedAccess, { type TimedOrder } from './TimedAccess';
import { ADMIN_BTN, ADMIN_BTN_GHOST } from './ui';

type Enrollment = { course_id: string; source: 'qpay' | 'manual'; created_at: string; expires_at?: string | null; active?: boolean };
type User = {
  user_id: string;
  email: string;
  name: string;
  created_at: string;
  last_sign_in_at: string | null;
  is_admin: boolean;
  enrollments: Enrollment[];
};
type Course = { id: string; slug: string; kind: string; title: string; access_months: number | null; grant_items: string[] };
type PaidOrder = TimedOrder & { customer_email: string; items: { id: string }[] };

const INPUT =
  'block w-full rounded-[8px] border border-line-soft bg-white px-3 py-2 text-[15px] font-normal text-ink outline-none transition-colors focus:border-green focus:ring-2 focus:ring-[rgb(43_71_56/.15)]';

/** «2026.12.04» — Улаанбаатарын цагаар */
function day(iso: string | null) {
  if (!iso) return '—';
  const d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}.${p(d.getUTCMonth() + 1)}.${p(d.getUTCDate())}`;
}

export default function Students({ me }: { me: string }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<User[] | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(''); // «userId|courseId» — тухайн товч ажиллаж байна
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  const load = useCallback(async (q: string) => {
    const { data, error } = await supabase().rpc('admin_users', { search: q });
    if (error) { setError('Хэрэглэгчдийг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.'); return; }
    setError('');
    setUsers(data as User[]);
  }, []);

  useEffect(() => {
    supabase().from('courses').select('id,slug,kind,title,access_months,grant_items').in('kind', ['course', 'app']).order('sort')
      .then(({ data }) => setCourses((data as Course[]) ?? []));
  }, []);

  // Апп багтсан багцын төлөгдсөн захиалга: эрх нээхийн өмнө админ төлбөрийг эндээс харна
  const [orders, setOrders] = useState<PaidOrder[]>([]);
  useEffect(() => {
    supabase().from('shop_orders').select('id,user_id,short_no,order_no,customer_email,amount_paid,amount,paid_at,items')
      .eq('status', 'paid').order('paid_at', { ascending: false }).limit(1000)
      .then(({ data }) => setOrders((data as PaidOrder[]) ?? []));
  }, []);
  const paidFor = (u: User, c: Course) => orders.filter((o) =>
    o.customer_email.trim().toLowerCase() === u.email.toLowerCase() && o.items.some((i) => APP_GRANTS[i.id] === c.slug));

  const timedOrders = (u: User, c: Course) => orders.filter((o) =>
    (o.user_id ? o.user_id === u.user_id : o.customer_email.trim().toLowerCase() === u.email.toLowerCase()) && o.items.some((i) => c.grant_items.includes(i.id)));

  // Бичиж дуусахыг хүлээгээд хайна
  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); }, 300);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => { load(query); }, [query, load]);

  async function grant(u: User, c: Course) {
    setBusy(u.user_id + '|' + c.id);
    const { error } = await supabase().from('enrollments').insert({ user_id: u.user_id, course_id: c.id, source: 'manual', granted_by: me });
    setBusy('');
    setNotice(error
      ? { kind: 'error', text: 'Эрх нээж чадсангүй. Дахин оролдоно уу.' }
      : { kind: 'ok', text: `${u.email} хэрэглэгчид «${c.title}» эрх нээгдлээ.` });
    load(query);
  }

  async function revoke(u: User, c: Course, e: Enrollment) {
    const paid = e.source === 'qpay' ? '\n\nАнхаар: энэ хэрэглэгч төлбөр төлж авсан.' : '';
    if (!confirm(`${u.email} хэрэглэгчийн «${c.title}» эрхийг хаах уу?${paid}`)) return;
    setBusy(u.user_id + '|' + c.id);
    const { data, error } = await supabase().from('enrollments').delete().eq('user_id', u.user_id).eq('course_id', c.id).select('user_id');
    setBusy('');
    setNotice(error || !data?.length
      ? { kind: 'error', text: 'Эрх хааж чадсангүй. Дахин оролдоно уу.' }
      : { kind: 'ok', text: `${u.email} хэрэглэгчийн «${c.title}» эрх хаагдлаа.` });
    load(query);
  }

  return (
    <section aria-labelledby="admin-students-title">
      <h1 id="admin-students-title" className="text-[30px] font-semibold leading-[1.2] tracking-[-.02em] text-ink">Суралцагчид</h1>
      <p className="max-w-[68ch] pt-2 text-[15px] leading-[1.6] text-muted">
        Сайтад бүртгүүлсэн хэрэглэгчид, тэдний сургалт, аппын эрх. Төлбөрөө өөр аргаар төлсөн хүнд эрхийг гараар нээж өгнө.
        Эрх нээхийн тулд тухайн хүн эхлээд сайтад бүртгүүлсэн байх ёстой.
      </p>

      <label className="mt-8 block max-w-[420px] text-[13px] font-semibold text-body">
        Имэйл эсвэл нэрээр хайх
        <input className={`${INPUT} mt-1.5`} type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="жишээ нь: gmail.com" />
      </label>

      {notice && (
        <p className={`mt-5 text-[14px] ${notice.kind === 'error' ? 'text-[#9b2c2c]' : 'text-green'}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
          {notice.text}
        </p>
      )}
      {error && <p className="mt-8 text-[15px] text-[#9b2c2c]" role="alert">{error}</p>}
      {!users && !error && <p className="mt-8 text-[15px] text-muted">Ачаалж байна…</p>}
      {users && (
        <p className="mt-6 text-[13px] text-muted" aria-live="polite">
          {users.length ? `${users.length} хэрэглэгч${users.length === 200 ? ' (эхний 200)' : ''}` : 'Хэрэглэгч олдсонгүй.'}
        </p>
      )}

      <ul className="mt-3 grid gap-3">
        {users?.map((u) => (
          <li key={u.user_id} className="rounded-[14px] border border-line bg-white p-5 max-sm:p-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-[16px] font-semibold break-all text-ink">{u.email}</p>
              {u.name && <p className="text-[14px] text-body">{u.name}</p>}
              {u.is_admin && <span className="rounded-full bg-surface-card px-2.5 py-px text-[12px] font-semibold text-green">Админ</span>}
            </div>
            <p className="pt-1 text-[13px] text-muted">
              Бүртгүүлсэн {day(u.created_at)} · Сүүлд нэвтэрсэн {day(u.last_sign_in_at)}
            </p>

            <ul className="mt-4 grid gap-2 border-t border-line pt-4">
              {courses.map((c) => {
                const e = u.enrollments.find((x) => x.course_id === c.id);
                // Хугацаатай апп (Vision Board): нээх, сунгах, цуцлах, түүх тусдаа
                if (c.access_months && !u.is_admin) {
                  return <TimedAccess key={c.id} userId={u.user_id} email={u.email} course={c} enrollment={e} orders={timedOrders(u, c)} onDone={() => load(query)} />;
                }
                const isBusy = busy === u.user_id + '|' + c.id;
                return (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-ink">{c.title}</p>
                      <p className="text-[13px] text-muted">
                        {e
                          ? `Эрхтэй · ${e.source === 'qpay' ? 'Төлбөрөөр (QPay)' : 'Гараар нээсэн'} · ${day(e.created_at)}`
                          : u.is_admin ? 'Админ тул нээлттэй' : 'Эрхгүй'}
                      </p>
                      {c.kind === 'app' && !u.is_admin && (
                        <p className="text-[13px] text-body">
                          {paidFor(u, c).length
                            ? paidFor(u, c).map((o) => `Багц төлсөн: №${o.short_no ?? o.order_no} · ${money(Number(o.amount_paid ?? o.amount))} · ${day(o.paid_at)}`).join(', ')
                            : 'Энэ имэйлээр төлсөн багцын захиалга олдсонгүй. «Захиалгууд» хэсгээс нэр, утсаар шалгаарай.'}
                        </p>
                      )}
                    </div>
                    {e ? (
                      <button className={ADMIN_BTN_GHOST} type="button" disabled={isBusy} onClick={() => revoke(u, c, e)}>
                        {isBusy ? 'Хааж байна…' : 'Эрх хаах'}
                      </button>
                    ) : u.is_admin ? null : (
                      <button className={ADMIN_BTN} type="button" disabled={isBusy} onClick={() => grant(u, c)}>
                        {isBusy ? 'Нээж байна…' : 'Эрх нээх'}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
