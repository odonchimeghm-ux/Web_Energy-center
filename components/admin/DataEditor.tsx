'use client';

// «Мэдээллийн сан»: бүх хүснэгтийн мөрийг харах, нэмэх, засах, устгах.
// Хүснэгт, баганын тайлбар нь schema.ts-д. Хамгаалалт нь мэдээллийн сангийн RLS-д (зөвхөн админ).
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase-browser';
import { TABLES, type Col, type Ref, type Table } from './schema';
import { ADMIN_BTN, ADMIN_BTN_GHOST } from './ui';

type Row = Record<string, unknown>;
type Draft = Record<string, string | boolean>;
type Lookups = {
  courses: Row[];
  modules: Row[];
  lessons: Row[];
  orders: Row[];
  users: Map<string, string>;
};

const INPUT =
  'mt-1.5 block w-full rounded-[8px] border border-line-soft bg-white px-3 py-2 text-[15px] font-normal text-ink outline-none transition-colors focus:border-green focus:ring-2 focus:ring-[rgb(43_71_56/.15)] disabled:bg-surface-card disabled:text-muted';
const LABEL = 'block text-[13px] font-semibold text-body';

const pad = (n: number) => String(n).padStart(2, '0');

/** ISO → datetime-local утга (хөтчийн цагаар) */
function toLocal(iso: unknown) {
  if (typeof iso !== 'string' || !iso) return '';
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function showTime(iso: unknown) {
  if (typeof iso !== 'string' || !iso) return '—';
  return toLocal(iso).replace('T', ' ').replace(/-/g, '.');
}

/** Supabase/Postgres алдааг ойлгомжтой болгоно */
function explain(e: { code?: string; message?: string }) {
  switch (e.code) {
    case '23505': return 'Ийм утгатай мөр аль хэдийн байна (давхардсан).';
    case '23503': return 'Өөр мөр энэ мөртэй холбоотой эсвэл холбосон мөр олдсонгүй.';
    case '23514': return 'Утга зөвшөөрөгдөхгүй байна (хязгаараас гадуур эсвэл буруу хэлбэр).';
    case '23502': return 'Заавал бөглөх талбар хоосон байна.';
    case '42501': return 'Энэ үйлдлийг хийх эрх байхгүй.';
    case '22P02': return 'Утгын хэлбэр буруу байна.';
    default: return 'Хадгалж чадсангүй: ' + (e.message ?? 'тодорхойгүй алдаа');
  }
}

function emptyDraft(t: Table): Draft {
  const d: Draft = {};
  for (const c of t.cols) {
    if (c.auto) continue;
    if (c.type === 'bool') d[c.name] = c.name === 'published';
    else if (c.type === 'enum') d[c.name] = c.options![0].value;
    else if (c.type === 'json') d[c.name] = c.name === 'data' ? '{}' : '[]';
    else d[c.name] = '';
  }
  return d;
}

function toDraft(t: Table, row: Row): Draft {
  const d: Draft = {};
  for (const c of t.cols) {
    const v = row[c.name];
    if (c.type === 'bool') d[c.name] = !!v;
    else if (c.type === 'json') d[c.name] = JSON.stringify(v ?? null, null, 2);
    else if (c.type === 'lines') d[c.name] = Array.isArray(v) ? v.join('\n') : '';
    else if (c.type === 'time') d[c.name] = toLocal(v);
    else d[c.name] = v == null ? '' : String(v);
  }
  return d;
}

/** Ноорогоос мэдээллийн санд илгээх утга. Алдаатай бол { error } */
function payload(t: Table, d: Draft, isNew: boolean): { data: Row } | { error: string } {
  const out: Row = {};
  for (const c of t.cols) {
    if (c.auto || c.readonly || (c.fixed && !isNew)) continue;
    const raw = d[c.name];
    if (c.type === 'bool') { out[c.name] = !!raw; continue; }
    const s = String(raw ?? '').trim();
    if (!s && c.type !== 'longtext' && c.type !== 'lines' && c.type !== 'text') {
      if (c.nullable) { out[c.name] = null; continue; }
      return { error: `«${c.label}» талбарыг бөглөнө үү.` };
    }
    switch (c.type) {
      case 'int': {
        if (!/^-?\d+$/.test(s)) return { error: `«${c.label}» бүхэл тоо байх ёстой.` };
        out[c.name] = Number(s);
        break;
      }
      case 'json': {
        try { out[c.name] = JSON.parse(s); } catch { return { error: `«${c.label}» JSON хэлбэр буруу байна.` }; }
        break;
      }
      case 'lines': out[c.name] = String(raw).split('\n').map((x) => x.trim()).filter(Boolean); break;
      case 'time': {
        const ms = Date.parse(s);
        if (Number.isNaN(ms)) return { error: `«${c.label}» огноо буруу байна.` };
        out[c.name] = new Date(ms).toISOString();
        break;
      }
      case 'text': out[c.name] = c.nullable && !s ? null : s; break;
      case 'longtext': out[c.name] = String(raw ?? ''); break;
      default: out[c.name] = s;
    }
  }
  return { data: out };
}

const keyOf = (t: Table, r: Row) => t.pk.map((k) => String(r[k])).join('|');
const matchOf = (t: Table, r: Row) => Object.fromEntries(t.pk.map((k) => [k, r[k]])) as Record<string, string>;

export default function DataEditor({ me }: { me: string }) {
  const [tableName, setTableName] = useState(TABLES[0].name);
  const table = TABLES.find((t) => t.name === tableName)!;
  const [rows, setRows] = useState<Row[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [look, setLook] = useState<Lookups | null>(null);
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [draft, setDraft] = useState<Draft>({});
  const [status, setStatus] = useState<{ kind: 'ok' | 'error' | 'busy'; text: string } | null>(null);

  const loadLookups = useCallback(async () => {
    const sb = supabase();
    const [c, m, l, o, u] = await Promise.all([
      sb.from('courses').select('id,title').order('sort'),
      sb.from('modules').select('id,title,position,course_id').order('position'),
      sb.from('lessons').select('id,title,position,module_id').order('position'),
      sb.from('orders').select('id,sender_invoice_no').order('created_at', { ascending: false }),
      sb.rpc('admin_users', { search: '' })
    ]);
    setLook({
      courses: c.data ?? [],
      modules: m.data ?? [],
      lessons: l.data ?? [],
      orders: o.data ?? [],
      users: new Map(((u.data as { user_id: string; email: string }[]) ?? []).map((x) => [x.user_id, x.email]))
    });
  }, []);

  const loadRows = useCallback(async (t: Table) => {
    setRows(null);
    setLoadError('');
    let q = supabase().from(t.name).select('*').limit(1000);
    for (const o of t.order) q = q.order(o.col, { ascending: o.asc ?? true });
    const { data, error } = await q;
    if (error) { setLoadError(explain(error)); return; }
    setRows(data);
  }, []);

  useEffect(() => { loadLookups(); }, [loadLookups]);
  useEffect(() => { setEditing(null); setStatus(null); loadRows(table); }, [table, loadRows]);

  /** Холбоосын нэр: өдөр «3-р өдөр · Гарчиг», хичээл «3-р өдөр · Нэр» */
  const refLabel = useCallback((ref: Ref, id: unknown): string => {
    if (!look || id == null || id === '') return '—';
    const find = (list: Row[]) => list.find((x) => x.id === id);
    if (ref === 'courses') return String(find(look.courses)?.title ?? id);
    if (ref === 'orders') return String(find(look.orders)?.sender_invoice_no ?? id);
    if (ref === 'modules') {
      const m = find(look.modules);
      return m ? `${m.position}-р өдөр · ${m.title}` : String(id);
    }
    const l = find(look.lessons);
    if (!l) return String(id);
    const m = look.modules.find((x) => x.id === l.module_id);
    return (m ? `${m.position}-р өдөр · ` : '') + l.title;
  }, [look]);

  const refOptions = useMemo(() => {
    if (!look) return {} as Record<Ref, { value: string; label: string }[]>;
    const of = (ref: Ref, list: Row[]) => list.map((x) => ({ value: String(x.id), label: refLabel(ref, x.id) }));
    const byDay = (a: Row, b: Row) => {
      const ma = look.modules.find((x) => x.id === a.module_id)?.position as number ?? 0;
      const mb = look.modules.find((x) => x.id === b.module_id)?.position as number ?? 0;
      return ma - mb || (a.position as number) - (b.position as number);
    };
    return {
      courses: of('courses', look.courses),
      modules: of('modules', look.modules),
      lessons: of('lessons', [...look.lessons].sort(byDay)),
      orders: of('orders', look.orders)
    };
  }, [look, refLabel]);

  function cell(c: Col, v: unknown) {
    if (v == null || v === '') return '—';
    switch (c.type) {
      case 'bool': return v ? 'Тийм' : 'Үгүй';
      case 'time': return showTime(v);
      case 'ref': return refLabel(c.ref!, v);
      case 'user': return look?.users.get(String(v)) ?? String(v);
      case 'enum': return c.options!.find((o) => o.value === v)?.label ?? String(v);
      case 'json': return JSON.stringify(v).slice(0, 60);
      case 'int': return c.name === 'price' || c.name === 'amount' ? Number(v).toLocaleString('en-US') + '₮' : String(v);
      default: { const s = String(v); return s.length > 70 ? s.slice(0, 70) + '…' : s; }
    }
  }

  function open(row: Row | 'new') {
    setEditing(row);
    setDraft(row === 'new' ? emptyDraft(table) : toDraft(table, row));
    setStatus(null);
    scrollTo({ top: 0 });
  }

  async function afterChange() {
    await loadRows(table);
    if (['courses', 'modules', 'lessons', 'orders'].includes(table.name)) loadLookups();
    // Сайтын каталогийн cache (нэр, үнэ)
    if (table.name === 'courses') {
      const token = (await supabase().auth.getSession()).data.session?.access_token;
      fetch('/api/admin/revalidate', { method: 'POST', headers: { Authorization: 'Bearer ' + token } }).catch(() => {});
    }
  }

  async function save() {
    if (!editing) return;
    const isNew = editing === 'new';
    const p = payload(table, draft, isNew);
    if ('error' in p) { setStatus({ kind: 'error', text: p.error }); return; }
    const data = p.data;
    // Гараар нээсэн эрх: эх сурвалж, нээсэн админ (RLS үүнийг шаарддаг)
    if (isNew && table.name === 'enrollments') { data.source = 'manual'; data.granted_by = me; }
    setStatus({ kind: 'busy', text: 'Хадгалж байна…' });
    const sb = supabase();
    const res = isNew
      ? await sb.from(table.name).insert(data).select()
      : await sb.from(table.name).update(data).match(matchOf(table, editing)).select();
    if (res.error) { setStatus({ kind: 'error', text: explain(res.error) }); return; }
    if (!res.data?.length) { setStatus({ kind: 'error', text: 'Хадгалагдсангүй (эрх эсвэл мөр олдсонгүй).' }); return; }
    const saved = res.data[0] as Row;
    setEditing(saved);
    setDraft(toDraft(table, saved));
    setStatus({ kind: 'ok', text: isNew ? 'Шинэ мөр нэмэгдлээ.' : 'Хадгалагдлаа.' });
    afterChange();
  }

  async function remove() {
    if (!editing || editing === 'new') return;
    if (!confirm(`«${table.label}» хүснэгтээс энэ мөрийг устгах уу? Буцаах боломжгүй.`)) return;
    setStatus({ kind: 'busy', text: 'Устгаж байна…' });
    const { data, error } = await supabase().from(table.name).delete().match(matchOf(table, editing)).select();
    if (error) { setStatus({ kind: 'error', text: explain(error) }); return; }
    if (!data?.length) { setStatus({ kind: 'error', text: 'Устгагдсангүй (эрх байхгүй эсвэл мөр олдсонгүй).' }); return; }
    setEditing(null);
    setStatus({ kind: 'ok', text: 'Мөр устгагдлаа.' });
    afterChange();
  }

  function field(c: Col) {
    const isNew = editing === 'new';
    if (c.auto && isNew) return null;
    const locked = c.auto || c.readonly || (c.fixed && !isNew);
    const v = draft[c.name];
    const set = (val: string | boolean) => { setDraft((d) => ({ ...d, [c.name]: val })); setStatus(null); };
    const id = `f-${c.name}`;

    if (locked) {
      const row = editing as Row;
      return (
        <div key={c.name}>
          <p className={LABEL}>{c.label}</p>
          <p className="mt-1.5 rounded-[8px] bg-surface-card px-3 py-2 text-[15px] break-all text-muted">{cell(c, row?.[c.name])}</p>
        </div>
      );
    }

    let input;
    if (c.type === 'bool') {
      return (
        <label key={c.name} className="flex items-center gap-3 self-end py-2 text-[15px] font-semibold text-ink">
          <input type="checkbox" className="h-5 w-5 accent-[#2b4738]" checked={!!v} onChange={(e) => set(e.target.checked)} />
          {c.label}
        </label>
      );
    } else if (c.type === 'longtext' || c.type === 'json' || c.type === 'lines') {
      input = (
        <textarea
          id={id}
          className={`${INPUT} min-h-[120px] ${c.type === 'json' ? 'font-mono text-[13px]' : ''}`}
          rows={c.type === 'json' ? 8 : 5}
          value={String(v ?? '')}
          spellCheck={c.type !== 'json'}
          onChange={(e) => set(e.target.value)}
        />
      );
    } else if (c.type === 'enum' || c.type === 'ref' || c.type === 'user') {
      const opts = c.type === 'enum'
        ? c.options!
        : c.type === 'ref'
          ? refOptions[c.ref!] ?? []
          : [...(look?.users ?? new Map())].map(([value, label]) => ({ value, label }));
      input = (
        <select id={id} className={INPUT} value={String(v ?? '')} onChange={(e) => set(e.target.value)}>
          {(c.type !== 'enum') && <option value="">{c.nullable ? '— хоосон —' : '— сонгоно уу —'}</option>}
          {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      );
    } else {
      input = (
        <input
          id={id}
          className={INPUT}
          type={c.type === 'time' ? 'datetime-local' : 'text'}
          inputMode={c.type === 'int' ? 'numeric' : undefined}
          value={String(v ?? '')}
          onChange={(e) => set(e.target.value)}
        />
      );
    }
    const wide = c.type === 'longtext' || c.type === 'json' || c.type === 'lines';
    return (
      <div key={c.name} className={wide ? 'col-span-full' : ''}>
        <label htmlFor={id} className={LABEL}>{c.label}{c.nullable ? <span className="font-normal text-muted"> (заавал биш)</span> : null}</label>
        {input}
        {c.hint && <p className="pt-1 text-[12px] text-muted">{c.hint}</p>}
      </div>
    );
  }

  const listCols = table.list.map((n) => table.cols.find((c) => c.name === n)!);

  // Хичээлийг өдрийн (модулийн) дарааллаар, дараа нь өдөр доторх дарааллаар
  const shown = useMemo(() => {
    if (!rows || table.name !== 'lessons' || !look) return rows;
    const day = (r: Row) => (look.modules.find((m) => m.id === r.module_id)?.position as number) ?? 0;
    return [...rows].sort((a, b) => day(a) - day(b) || (a.position as number) - (b.position as number));
  }, [rows, table.name, look]);

  return (
    <section aria-labelledby="admin-data-title" className="grid grid-cols-[220px_minmax(0,1fr)] gap-10 max-lg:grid-cols-1 max-lg:gap-6">
      <nav aria-label="Хүснэгтүүд">
        <p className="pb-2 text-[12px] font-bold tracking-[.08em] text-muted uppercase">Хүснэгтүүд</p>
        <ul className="flex flex-col gap-[2px] max-lg:flex-row max-lg:flex-wrap max-lg:gap-1.5">
          {TABLES.map((t) => (
            <li key={t.name}>
              <button
                type="button"
                aria-current={t.name === tableName ? 'true' : undefined}
                onClick={() => setTableName(t.name)}
                className="w-full rounded-[8px] px-3 py-[7px] text-left text-[14px] text-muted transition-colors hover:text-ink aria-[current=true]:bg-surface-card aria-[current=true]:font-semibold aria-[current=true]:text-ink max-lg:rounded-full max-lg:border max-lg:border-line-soft max-lg:py-[5px]"
              >
                {t.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 id="admin-data-title" className="text-[30px] font-semibold leading-[1.2] tracking-[-.02em] text-ink">{table.label}</h1>
            <p className="max-w-[68ch] pt-2 text-[15px] leading-[1.6] text-muted">{table.note}</p>
            <p className="pt-1 font-mono text-[12px] text-muted">{table.name}</p>
          </div>
          {!editing && table.canInsert && <button className={ADMIN_BTN} type="button" onClick={() => open('new')}>+ Шинэ мөр</button>}
        </div>

        {status && !editing && (
          <p className={`mt-5 text-[14px] ${status.kind === 'error' ? 'text-[#9b2c2c]' : 'text-green'}`} role={status.kind === 'error' ? 'alert' : 'status'}>{status.text}</p>
        )}

        {editing ? (
          <form className="mt-8 rounded-[14px] border border-line bg-white p-6 max-sm:p-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
            <button className="text-[14px] text-ink underline underline-offset-3 hover:text-green" type="button" onClick={() => { setEditing(null); setStatus(null); }}>
              ← Жагсаалт руу буцах
            </button>
            <h2 className="pt-4 text-[20px] font-semibold text-ink">{editing === 'new' ? 'Шинэ мөр' : 'Мөр засах'}</h2>
            <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4 max-md:grid-cols-1">{table.cols.map(field)}</div>
            <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-line pt-5">
              <button className={ADMIN_BTN} type="submit" disabled={status?.kind === 'busy'}>{editing === 'new' ? 'Нэмэх' : 'Хадгалах'}</button>
              {editing !== 'new' && table.canDelete && (
                <button className={`${ADMIN_BTN_GHOST} hover:border-[#9b2c2c] hover:text-[#9b2c2c]`} type="button" disabled={status?.kind === 'busy'} onClick={remove}>Устгах</button>
              )}
              {status && (
                <p className={`text-[14px] ${status.kind === 'error' ? 'text-[#9b2c2c]' : status.kind === 'ok' ? 'text-green' : 'text-muted'}`} role={status.kind === 'error' ? 'alert' : 'status'}>
                  {status.text}
                </p>
              )}
            </div>
          </form>
        ) : (
          <>
            {loadError && <p className="mt-8 text-[15px] text-[#9b2c2c]" role="alert">{loadError}</p>}
            {!rows && !loadError && <p className="mt-8 text-[15px] text-muted">Ачаалж байна…</p>}
            {rows && (
              <>
                <p className="mt-6 text-[13px] text-muted">{rows.length ? `${rows.length} мөр · засах бол мөр дээр дарна уу` : 'Мөр алга.'}</p>
                {rows.length > 0 && (
                  <div className="mt-3 overflow-x-auto rounded-[14px] border border-line bg-white">
                    <table className="w-full border-collapse text-left text-[14px]">
                      <thead>
                        <tr className="border-b border-line bg-surface-card">
                          {listCols.map((c) => <th key={c.name} scope="col" className="px-4 py-3 text-[12px] font-semibold whitespace-nowrap text-body">{c.label}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {shown!.map((r) => (
                          <tr key={keyOf(table, r)} className="cursor-pointer border-b border-line last:border-b-0 hover:bg-[#f7f8f3]" onClick={() => open(r)}>
                            {listCols.map((c, i) => (
                              <td key={c.name} className="px-4 py-3 align-top text-ink">
                                {i === 0
                                  ? <button type="button" className="text-left font-semibold underline-offset-3 hover:underline" onClick={(e) => { e.stopPropagation(); open(r); }}>{cell(c, r[c.name])}</button>
                                  : cell(c, r[c.name])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
