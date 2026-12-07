'use client';

// Захиалгууд: сайтын сагсаар Byl-ээр төлсөн (эсвэл төлөх гэж оролдсон) захиалгууд (shop_orders).
// Уншихыг RLS зөвхөн админд зөвшөөрнө. Төлөв засах шаардлагатай бол «Мэдээллийн сан» хэсэгт.
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-browser';
import { money } from '@/lib/catalog';
import { ADMIN_BTN_GHOST } from './ui';

type Item = { id?: string; name?: string; variant?: string; qty?: number; price?: number };
type Promo = { code?: string; discount_amount?: string | number };
type Order = {
  order_no: string;
  short_no: number;
  items: Item[];
  amount: number;
  amount_paid: number | string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  delivery_address: string;
  note: string;
  status: 'pending' | 'paid' | 'cancelled' | 'expired';
  promo_codes: Promo[];
  paid_at: string | null;
  created_at: string;
};

const LIMIT = 200;
const FILTERS = [
  ['paid', 'Төлөгдсөн'],
  ['pending', 'Төлөөгүй'],
  ['all', 'Бүгд']
] as const;
type Filter = (typeof FILTERS)[number][0];

const STATUS: Record<Order['status'], { label: string; cls: string }> = {
  paid: { label: 'Төлөгдсөн', cls: 'bg-[#e3efe1] text-green' },
  pending: { label: 'Төлөөгүй', cls: 'bg-[#f6eedf] text-[#8a6420]' },
  cancelled: { label: 'Цуцлагдсан', cls: 'bg-[#f1ecea] text-muted' },
  expired: { label: 'Хугацаа дууссан', cls: 'bg-[#f1ecea] text-muted' }
};

const GIFT = { label: 'Бэлэг', cls: 'bg-[#f7eed3] text-[#8a6420]' };

const INPUT =
  'block w-full rounded-[8px] border border-line-soft bg-white px-3 py-2 text-[15px] font-normal text-ink outline-none transition-colors focus:border-green focus:ring-2 focus:ring-[rgb(43_71_56/.15)]';

/** «2026.12.04 14:05» — Улаанбаатарын цагаар */
function when(iso: string | null) {
  if (!iso) return '—';
  const d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}.${p(d.getUTCMonth() + 1)}.${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

export default function Orders() {
  const [filter, setFilter] = useState<Filter>('paid');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async (f: Filter, q: string) => {
    let req = supabase()
      .from('shop_orders')
      .select('order_no,short_no,items,amount,amount_paid,customer_name,customer_phone,customer_email,delivery_address,note,status,promo_codes,paid_at,created_at')
      .order('created_at', { ascending: false })
      .limit(LIMIT);
    if (f !== 'all') req = req.eq('status', f);
    // PostgREST-ийн or() шүүлтүүрийг эвдэх тэмдэгтүүдийг хасна
    const safe = q.replace(/[,()*%\\]/g, ' ').trim();
    // «1024» эсвэл «№ 1024» → богино дугаараар яг таарсныг ч олно
    const no = safe.replace(/^№\s*/, '');
    const byNo = /^\d{1,12}$/.test(no) ? `,short_no.eq.${no}` : '';
    if (safe) req = req.or(`order_no.ilike.*${safe}*${byNo},customer_name.ilike.*${safe}*,customer_phone.ilike.*${safe}*,customer_email.ilike.*${safe}*,delivery_address.ilike.*${safe}*`);
    const { data, error } = await req;
    if (error) { setError('Захиалгуудыг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.'); return; }
    setError('');
    setOrders(data as Order[]);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => { setOrders(null); load(filter, query); }, [filter, query, load]);

  const paid = orders?.filter((o) => o.status === 'paid') ?? [];
  const paidSum = paid.reduce((s, o) => s + (Number(o.amount_paid ?? o.amount) || 0), 0);

  return (
    <section aria-labelledby="admin-orders-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="admin-orders-title" className="text-[30px] font-semibold leading-[1.2] tracking-[-.02em] text-ink">Захиалгууд</h1>
          <p className="max-w-[68ch] pt-2 text-[15px] leading-[1.6] text-muted">
            Сайтын сагсаар Byl-ээр төлсөн захиалгууд. «Төлөөгүй» нь төлбөрийн хуудсанд орсон ч төлөөгүй (эсвэл банкны
            шилжүүлэг баталгаажаагүй) захиалга. Төлөв засах бол «Мэдээллийн сан» → «Сайтын захиалга».
          </p>
        </div>
        <button className={ADMIN_BTN_GHOST} type="button" onClick={() => { setOrders(null); load(filter, query); }}>Шинэчлэх</button>
      </div>

      <div className="mt-8 flex flex-wrap items-end gap-x-6 gap-y-4">
        <div className="flex gap-1 rounded-full border border-line-soft bg-white p-1" role="group" aria-label="Төлөвөөр шүүх">
          {FILTERS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className="min-h-9 rounded-full px-4 text-[14px] font-semibold text-muted transition-colors hover:text-ink aria-pressed:bg-green aria-pressed:text-white"
            >
              {label}
            </button>
          ))}
        </div>
        <label className="block w-full max-w-[360px] text-[13px] font-semibold text-body">
          Нэр, утас, имэйл, хаяг, дугаараар хайх
          <input className={`${INPUT} mt-1.5`} type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        </label>
      </div>

      {error && <p className="mt-8 text-[15px] text-[#9b2c2c]" role="alert">{error}</p>}
      {!orders && !error && <p className="mt-8 text-[15px] text-muted">Ачаалж байна…</p>}
      {orders && (
        <p className="mt-6 text-[13px] text-muted" aria-live="polite">
          {orders.length
            ? `${orders.length} захиалга${orders.length === LIMIT ? ` (сүүлийн ${LIMIT})` : ''}` +
              (paid.length ? ` · төлөгдсөн ${paid.length}, нийт ${money(paidSum)}` : '')
            : 'Захиалга олдсонгүй.'}
        </p>
      )}

      <ul className="mt-3 grid gap-3">
        {orders?.map((o) => {
          // Үнэгүй бэлэг (0₮, төлбөргүй хүлээн авсан)
          const st = o.status === 'paid' && o.amount === 0 ? GIFT : STATUS[o.status] ?? STATUS.pending;
          const paidAmount = o.amount_paid == null ? null : Number(o.amount_paid);
          return (
            <li key={o.order_no} className="rounded-[14px] border border-line bg-white p-5 max-sm:p-4">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="text-[16px] font-semibold text-ink">{o.customer_name}</p>
                    <span className={`rounded-full px-2.5 py-px text-[12px] font-semibold ${st.cls}`}>{st.label}</span>
                  </div>
                  <p className="pt-1 text-[14px] text-body">
                    <a className="underline-offset-3 hover:underline" href={'tel:' + o.customer_phone.replace(/[^\d+]/g, '')}>{o.customer_phone}</a>
                    {o.customer_email && <> · <a className="break-all underline-offset-3 hover:underline" href={'mailto:' + o.customer_email}>{o.customer_email}</a></>}
                  </p>
                  {o.note && <p className="pt-1 text-[14px] text-body">{o.note}</p>}
                  {o.delivery_address && (
                    <p className="pt-1 text-[14px] text-body"><span className="font-semibold text-ink">Хүргэлтийн хаяг:</span> {o.delivery_address}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-[18px] font-semibold text-ink tabular-nums">{money(paidAmount ?? o.amount)}</p>
                  {paidAmount != null && paidAmount !== o.amount && (
                    <p className="text-[12px] text-muted tabular-nums">Үнэ {money(o.amount)}</p>
                  )}
                </div>
              </div>

              <ul className="mt-4 grid gap-1.5 border-t border-line pt-4 text-[14px] text-ink">
                {(Array.isArray(o.items) ? o.items : []).map((item, i) => (
                  <li key={i} className="flex justify-between gap-4">
                    <span>
                      {item.name}
                      {item.variant && <span className="block text-[13px] text-muted">{item.variant}</span>}
                    </span>
                    <span className="whitespace-nowrap text-body tabular-nums">× {item.qty}</span>
                  </li>
                ))}
              </ul>

              <p className="pt-3 text-[12px] text-muted">
                <span className="font-semibold text-ink">№ {o.short_no}</span> · Үүсгэсэн {when(o.created_at)}
                {o.paid_at && <> · Төлсөн {when(o.paid_at)}</>}
                {Array.isArray(o.promo_codes) && o.promo_codes.length > 0 && (
                  <> · Код: {o.promo_codes.map((p) => p.code).filter(Boolean).join(', ')}</>
                )}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
