'use client';

// Бүтээгдэхүүний нэр, тайлбар, үнийг засах (courses хүснэгт).
// Хадгалмагц /api/admin/revalidate-ээр сайтын каталогийн cache-ийг цэвэрлэнэ.
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase-browser';
import { SHOP_SLUG, money } from '@/lib/catalog';
import ShopSwitch from './ShopSwitch';
import { ADMIN_BTN, refreshSite } from './ui';

type Row = { id: string; slug: string; kind: string; title: string; meta: string; price: number; published: boolean };
type Draft = { title: string; meta: string; price: string };
type Status = { kind: 'ok' | 'error' | 'busy'; text: string };

const KIND: Record<string, string> = { course: 'Онлайн сургалт', book: 'Ном', meeting: 'Бүлгийн уулзалт', consult: 'Зөвлөгөө' };

/** Хаана харагддаг: админ юуг өөрчилж байгаагаа мэдэхийн тулд */
const WHERE: Record<string, string> = {
  course: 'Сагс, «Миний хичээл», сургалтын хуудасны үнэ',
  book: 'Сагс, дэлгүүр хуудасны үнэ',
  meeting: 'Сагс, уулзалт хуудасны үнэ',
  consult: 'Сагс, нүүр хуудасны зөвлөгөөний карт (нэр, тайлбар, үнэ)'
};

const INPUT =
  'mt-1.5 block w-full rounded-[8px] border border-line-soft bg-white px-3 py-2 text-[15px] font-normal text-ink outline-none transition-colors focus:border-green focus:ring-2 focus:ring-[rgb(43_71_56/.15)]';
const LABEL = 'block text-[13px] font-semibold text-body';

function validate(d: Draft): string {
  if (!d.title.trim()) return 'Нэрээ бичнэ үү.';
  if (d.title.trim().length > 120) return 'Нэр хэт урт байна (120 тэмдэгтээс бага).';
  if (d.meta.trim().length > 160) return 'Тайлбар хэт урт байна (160 тэмдэгтээс бага).';
  const p = Number(d.price);
  if (!/^\d+$/.test(d.price.trim()) || !Number.isInteger(p) || p < 1 || p > 10_000_000) return 'Үнийг төгрөгөөр, бүхэл тоогоор бичнэ үү.';
  return '';
}

export default function Products() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [status, setStatus] = useState<Record<string, Status>>({});

  useEffect(() => {
    supabase()
      .from('courses')
      .select('id,slug,kind,title,meta,price,published')
      .neq('kind', 'app') // апп дангаараа зарагдахгүй: эрхийг «Суралцагчид» хэсгээс нээнэ
      .order('sort')
      .order('created_at')
      .then(({ data, error }) => {
        if (error || !data) { setLoadError(true); return; }
        setRows(data as Row[]);
        setDrafts(Object.fromEntries(data.map((r) => [r.id, { title: r.title, meta: r.meta, price: String(r.price) }])));
      });
  }, []);

  const edit = (id: string, field: keyof Draft, value: string) => {
    setDrafts((d) => ({ ...d, [id]: { ...d[id], [field]: value } }));
    setStatus((s) => { const n = { ...s }; delete n[id]; return n; });
  };

  async function save(row: Row) {
    const d = drafts[row.id];
    const err = validate(d);
    if (err) { setStatus((s) => ({ ...s, [row.id]: { kind: 'error', text: err } })); return; }
    setStatus((s) => ({ ...s, [row.id]: { kind: 'busy', text: 'Хадгалж байна…' } }));

    const patch = { title: d.title.trim(), meta: d.meta.trim(), price: Number(d.price) };
    const { data, error } = await supabase().from('courses').update(patch).eq('id', row.id).select('id,slug,kind,title,meta,price,published');
    if (error || !data?.length) {
      setStatus((s) => ({ ...s, [row.id]: { kind: 'error', text: 'Хадгалж чадсангүй. Дахин оролдоно уу.' } }));
      return;
    }
    const saved = data[0] as Row;
    setRows((rs) => rs!.map((r) => (r.id === saved.id ? saved : r)));
    setDrafts((ds) => ({ ...ds, [saved.id]: { title: saved.title, meta: saved.meta, price: String(saved.price) } }));

    // Сайтын cache-ийг цэвэрлэнэ (бүтэлгүйтвэл 1 минутын дотор өөрөө шинэчлэгдэнэ)
    const fresh = await refreshSite();
    setStatus((s) => ({
      ...s,
      [row.id]: { kind: 'ok', text: fresh ? 'Хадгалагдлаа. Сайт дээр шинэчлэгдлээ.' : 'Хадгалагдлаа. Сайт дээр 1 минутын дотор шинэчлэгдэнэ.' }
    }));
  }

  const shopRow = rows?.find((r) => r.slug === SHOP_SLUG);

  return (
    <section aria-labelledby="admin-products-title">
      <h1 id="admin-products-title" className="text-[30px] font-semibold leading-[1.2] tracking-[-.02em] text-ink">Бүтээгдэхүүн</h1>
      <p className="max-w-[68ch] pt-2 text-[15px] leading-[1.6] text-muted">
        Нэр, тайлбар, үнийг засаад «Хадгалах» дарна. Хадгалмагц сагс болон сайтын хуудсууд дээр шинэ утга харагдана.
        Төлбөр үүсгэх үед үнийг энд байгаагаар нь тооцно.
      </p>

      {loadError && <p className="mt-8 text-[15px] text-[#9b2c2c]" role="alert">Бүтээгдэхүүнийг ачаалж чадсангүй. Хуудсаа дахин ачаална уу.</p>}
      {!rows && !loadError && <p className="mt-8 text-[15px] text-muted">Ачаалж байна…</p>}

      {shopRow && <ShopSwitch initialOpen={shopRow.published} />}

      <ul className="mt-8 grid gap-4">
        {rows?.map((r) => {
          const d = drafts[r.id];
          const st = status[r.id];
          const dirty = d.title !== r.title || d.meta !== r.meta || d.price !== String(r.price);
          return (
            <li key={r.id} className="rounded-[14px] border border-line bg-white p-6 max-sm:p-4">
              <form onSubmit={(e) => { e.preventDefault(); save(r); }}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className="text-[12px] font-bold tracking-[.08em] text-green uppercase">{KIND[r.kind] ?? r.kind}</p>
                  <p className="font-mono text-[12px] text-muted">{r.slug} · одоо {money(r.price)}</p>
                </div>
                <p className="pt-1 text-[13px] text-muted">{WHERE[r.kind]}</p>

                <div className="mt-4 grid grid-cols-[minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,.6fr)] gap-4 max-md:grid-cols-1">
                  <label className={LABEL}>
                    Нэр
                    <input className={INPUT} value={d.title} maxLength={120} required onChange={(e) => edit(r.id, 'title', e.target.value)} />
                  </label>
                  <label className={LABEL}>
                    Тайлбар
                    <input className={INPUT} value={d.meta} maxLength={160} onChange={(e) => edit(r.id, 'meta', e.target.value)} />
                  </label>
                  <label className={LABEL}>
                    Үнэ (₮)
                    <input className={INPUT} value={d.price} inputMode="numeric" pattern="[0-9]*" required onChange={(e) => edit(r.id, 'price', e.target.value.replace(/[^\d]/g, ''))} />
                  </label>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <button className={ADMIN_BTN} type="submit" disabled={!dirty || st?.kind === 'busy'}>Хадгалах</button>
                  {dirty && st?.kind !== 'busy' && (
                    <button
                      className="text-[14px] text-ink underline underline-offset-3 hover:text-green"
                      type="button"
                      onClick={() => setDrafts((ds) => ({ ...ds, [r.id]: { title: r.title, meta: r.meta, price: String(r.price) } }))}
                    >
                      Буцаах
                    </button>
                  )}
                  {st && (
                    <p className={`text-[14px] ${st.kind === 'error' ? 'text-[#9b2c2c]' : st.kind === 'ok' ? 'text-green' : 'text-muted'}`} role={st.kind === 'error' ? 'alert' : 'status'}>
                      {st.text}
                    </p>
                  )}
                </div>
              </form>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
