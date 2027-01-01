'use client';

// Бүрхүүлийн цонхнууд: нэвтрэх, цэс (суулгах заавар, нөөц, гарах), зөрчил, шинэ хувилбар.
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase-browser';
import type { Data, Value } from './records';
import { conflictFields, type Pick, type Row } from './sync-record';
import type { Failure } from './sync';

export type Counts = { dirty: number; conflicts: number; rejected: number; rows: number };

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className="p90-dialog" aria-label={title} onClose={onClose}>
      <div className="row"><h2>{title}</h2><button type="button" onClick={() => ref.current?.close()}>Хаах</button></div>
      {children}
    </dialog>
  );
}

/* ---------- Нэвтрэх (сайтын бусад хэсэгтэй нэг бүртгэл) ---------- */
export function Login({ notice, onDone }: { notice: string; onDone: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError('');
    const { error } = await supabase().auth.signInWithPassword({ email: String(f.get('email')).trim(), password: String(f.get('password')) });
    setBusy(false);
    if (!error) { onDone(); return; }
    setError(
      error.code === 'invalid_credentials' ? 'Имэйл эсвэл нууц үг буруу байна.'
      : error.code === 'email_not_confirmed' ? 'Имэйл хаягаа баталгаажуулаагүй байна. Имэйлдээ ирсэн холбоос дээр дарна уу.'
      : /rate/.test(error.code ?? '') ? 'Хэт олон удаа оролдлоо. Хэсэг хүлээгээд дахин оролдоно уу.'
      : /fetch|network/i.test(error.message) ? 'Интернэтэд холбогдсонгүй. Холболтоо шалгана уу.'
      : 'Нэвтэрч чадсангүй. Дахин оролдоно уу.'
    );
  }
  return (
    <form className="p90-login" onSubmit={submit}>
      <p>{notice || 'Energyacademy.mn-ийн бүртгэлээрээ нэвтэрнэ үү.'}</p>
      <label htmlFor="p90-email">Имэйл</label>
      <input id="p90-email" name="email" type="email" autoComplete="email" required />
      <label htmlFor="p90-password">Нууц үг</label>
      <input id="p90-password" name="password" type="password" autoComplete="current-password" required />
      {error && <p className="p90-error" role="alert">{error}</p>}
      <button className="big" type="submit" disabled={busy}>{busy ? 'Түр хүлээнэ үү…' : 'Нэвтрэх'}</button>
      <div className="row"><a className="p90-link" href="/nevtreh#burtguuleh">Бүртгүүлэх</a><a className="p90-link" href="/nevtreh#sergeeh">Нууц үгээ мартсан</a></div>
      <p className="note">Бүртгүүлсний дараа энэ хуудсыг дахин нээж нэвтэрнэ үү.</p>
    </form>
  );
}

/* ---------- Нүүр дэлгэцэд нэмэх ---------- */
type InstallEvent = Event & { prompt(): Promise<void> };
let installEvent: InstallEvent | null = null;
if (typeof window !== 'undefined') {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e as InstallEvent; });
  addEventListener('appinstalled', () => { installEvent = null; });
}
function Install() {
  const [installed] = useState(() => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true);
  const [canPrompt, setCanPrompt] = useState(!!installEvent);
  if (installed) return null;
  return (
    <section className="p90-part">
      <h3>Нүүр дэлгэцэд нэмэх</h3>
      {canPrompt && <button className="big" type="button" onClick={async () => { await installEvent?.prompt(); installEvent = null; setCanPrompt(false); }}>Нүүр дэлгэцэд нэмэх</button>}
      <p><strong>iPhone:</strong> Safari-аар нээгээд Share (дээш сумтай дөрвөлжин) товч → «Add to Home Screen» → «Add».</p>
      <p><strong>Android:</strong> Chrome-оор нээгээд ⋮ цэс → «Add to Home screen» эсвэл «Install app».</p>
      <p className="note">Нүүр дэлгэцээс анх нээхэд дахин нэвтрэх шаардлагатай байж болно. Тэмдэглэл бүртгэлээс тань ирнэ. Нэмэхээсээ өмнө синк хийгдсэн эсэхийг шалгаарай.</p>
    </section>
  );
}

/* ---------- Цэс ---------- */
const FAIL: Record<Failure, string> = {
  offline: 'Интернэт холболт алга. Холбогдмогц өөрөө синк хийнэ.',
  auth: 'Нэвтрэлтийн хугацаа дууссан. Гараад дахин нэвтрэхийн өмнө хуудсыг дахин ачаална уу.',
  forbidden: 'Энэ аппын эрх хаагдсан байна.',
  server: 'Сервер түр хариу өгсөнгүй. Дараа дахин оролдоно.'
};
type MenuProps = {
  email: string; counts: Counts; syncedAt: number; failure: Failure | null; hasAccess: boolean;
  onClose(): void; onSync(): Promise<boolean>; onExport(): Promise<void>; onImport(raw: string): Promise<string>; onSignOut(force: boolean): Promise<boolean>;
};
export function Menu({ email, counts, syncedAt, failure, hasAccess, onClose, onSync, onExport, onImport, onSignOut }: MenuProps) {
  const [msg, setMsg] = useState('');
  const [text, setText] = useState('');
  const [step, setStep] = useState<'' | 'busy' | 'warn' | 'exported'>('');

  const leave = async () => { setStep('busy'); if (!(await onSignOut(false))) setStep('warn'); };
  const importText = async (raw: string) => { setMsg(await onImport(raw)); setText(''); };

  return (
    <Dialog title="Цэс" onClose={onClose}>
      <section className="p90-part">
        <p><strong>{email}</strong></p>
        <p className="note">
          {syncedAt ? 'Сүүлд синк хийсэн: ' + new Date(syncedAt).toLocaleString('sv').slice(0, 16) : 'Хараахан синк хийгээгүй.'}
          {counts.dirty > 0 && ` Илгээгдээгүй өөрчлөлт: ${counts.dirty}.`}
        </p>
        {failure && <p className="p90-error">{FAIL[failure]}</p>}
        {hasAccess && <button type="button" onClick={() => void onSync()}>Одоо синк хийх</button>}
      </section>

      {hasAccess && <Install />}

      <section className="p90-part">
        <h3>Нөөц ба сэргээлт</h3>
        <button type="button" onClick={() => void onExport()}>Бүх тэмдэглэлээ файлаар татах</button>
        {hasAccess && (
          <>
            <p>Хуучин аппаас шилжих бол: хуучин аппын «Тайлан» → «Нөөц хуулбар» → «Хуулбар авах» дараад энд буулгана. Татсан файлаа сонгож болно. Одоогийн тэмдэглэл дарагдахгүй.</p>
            <textarea aria-label="Хуучин аппын хуулбар" value={text} onChange={(e) => setText(e.target.value)} placeholder="Хуулбараа энд буулгана" />
            <div className="row">
              <button type="button" disabled={!text.trim()} onClick={() => void importText(text)}>Импортлох</button>
              <label className="p90-file">Файл сонгох
                <input type="file" accept="application/json,.json,.txt" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) await importText(await f.text()); }} />
              </label>
            </div>
          </>
        )}
        {msg && <p role="status">{msg}</p>}
      </section>

      <section className="p90-part">
        {(step === '' || step === 'busy') && <button type="button" disabled={step === 'busy'} onClick={() => void leave()}>{step === 'busy' ? 'Синк шалгаж байна…' : 'Гарах'}</button>}
        {step === 'warn' && (
          <div role="alert">
            <p><strong>Серверт хадгалагдаагүй бичвэр байна{counts.dirty ? ` (${counts.dirty})` : ''}.</strong> Одоо гарвал энэ төхөөрөмжөөс устана. Эхлээд синк хийх, эсвэл файлаар хадгалж аваарай.</p>
            <button type="button" onClick={() => void leave()}>Дахин синк хийж гарах</button>
            <button type="button" onClick={async () => { await onExport(); setStep('exported'); }}>Файлаар хадгалах</button>
            <button type="button" onClick={() => setStep('')}>Болих</button>
          </div>
        )}
        {step === 'exported' && (
          <div role="alert">
            <p>Файл татагдсан эсэхийг «Татсан файл» хэсгээсээ шалгаарай. Файл байгаа бол гарч болно.</p>
            <button type="button" onClick={async () => { setStep('busy'); await onSignOut(true); }}>Файл байгаа, гарах</button>
            <button type="button" onClick={() => setStep('')}>Болих</button>
          </div>
        )}
        <p className="note">Гарахад энэ төхөөрөмж дээрх тэмдэглэл цэвэрлэгдэнэ. Бүртгэлд тань хадгалагдсан нь хэвээр үлдэнэ.</p>
      </section>
    </Dialog>
  );
}

/* ---------- Зөрчил ---------- */
const TYPE: Record<string, string> = { day: 'Өдөр', week: '7 хоног', review: 'Тайлан', todo: 'Ажил', tx: 'Гүйлгээ', habits: 'Дадал', goal: 'Зорилго', block: 'Зорилгын цаг', money: 'Санхүү', settings: 'Тохиргоо' };
const FIELD: Record<string, string> = {
  step: 'Өдрийн зорилго', done: 'Хийсэн', mood: 'Мэдрэмж', note: 'Тэмдэглэл', t0: 'Талархал 1', t1: 'Талархал 2', t2: 'Талархал 3',
  m0: '1-р дадал', m1: '2-р дадал', m2: '3-р дадал', h0: '1-р дадлын нэр', h1: '2-р дадлын нэр', h2: '3-р дадлын нэр',
  want: 'Би юу хүсэж байна', why: 'Яагаад чухал', if: 'Хэрэв', then: 'Тэгвэл', small: 'Жижиг хувилбар',
  win: 'Юу болж байна', block: 'Юу саад болсон', next: 'Дараагийн алхам', keep: 'Үргэлжлүүлэх', change: 'Өөрчлөх',
  days: 'Өдрүүд', time: 'Цаг', min: 'Минут', goal: 'Хуримтлалын зорилго', email: 'Имэйл', d: 'Өдөр', t: 'Ажил', i: 'Чухал', u: 'Яаралтай', a: 'Дүн', m: 'Сар', c: 'Төрөл'
};
const MOOD: Record<string, string> = { calm: 'Тайван', happy: 'Баяртай', hope: 'Урам зоригтой', tired: 'Ядарсан', worry: 'Түгшсэн', sad: 'Гунигтай', angry: 'Уурласан', unsure: 'Мэдэхгүй' };
const show = (f: string, v: Value | undefined) =>
  v === undefined || v === '' ? '(хоосон)' : v === true ? 'Тийм' : f === 'mood' ? MOOD[String(v)] ?? String(v)
  : f === 'days' ? [...String(v)].map((n) => ['Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя', 'Ня'][+n]).join(', ') : typeof v === 'number' ? v.toLocaleString('en-US') : v;

function Side({ title, data, fields }: { title: string; data: Data | null; fields: string[] }) {
  const list = fields[0] === '*' ? Object.keys(data ?? {}).filter((f) => f !== 'o') : fields;
  return (
    <div className="c">
      <strong>{title}</strong>
      {!data && fields[0] === '*' ? <p>Устгасан</p> : list.map((f) => <p key={f}><small>{FIELD[f] ?? (f.startsWith('p_') ? 'Төсөв' : f)}</small><br />{show(f, data?.[f])}</p>)}
    </div>
  );
}
export function Conflicts({ rows, onPick, onClose }: { rows: Row[]; onPick(key: string, p: Pick): Promise<void>; onClose(): void }) {
  return (
    <Dialog title="Аль хувилбарыг үлдээх вэ?" onClose={onClose}>
      <p>Нэг бичлэгийг хоёр төхөөрөмж дээр өөрөөр зассан байна. Сонгох хүртэл хоёулаа хадгалагдана.</p>
      {rows.map((r) => {
        const [type, ...id] = r.key.split(':');
        const fields = conflictFields(r);
        const both = fields.some((f) => typeof r.data?.[f] === 'string' && typeof r.conflict?.data?.[f] === 'string' && !['mood', 'days', 'time', 'd', 'm', 'c'].includes(f));
        return (
          <section className="p90-part" key={r.key} data-conflict={r.key}>
            <h3>{TYPE[type] ?? type}{type === 'day' || type === 'week' ? ' ' + id.join(':') : ''}</h3>
            <Side title="Энэ төхөөрөмж" data={r.data} fields={fields} />
            <Side title="Нөгөө төхөөрөмж" data={r.conflict!.data} fields={fields} />
            <button type="button" onClick={() => void onPick(r.key, 'local')}>Энэ төхөөрөмжийнхийг үлдээх</button>
            <button type="button" onClick={() => void onPick(r.key, 'remote')}>Нөгөөгийнхийг үлдээх</button>
            {both && <button type="button" onClick={() => void onPick(r.key, 'both')}>Хоёр бичвэрийг нийлүүлэх</button>}
          </section>
        );
      })}
    </Dialog>
  );
}

/* ---------- Service worker, шинэ хувилбар ---------- */
/** Хүчээр дахин ачаалахгүй: хэрэглэгч дарсны дараа, бичвэрийг хадгалаад л шинэчилнэ */
export function UpdateBanner({ beforeReload }: { beforeReload: () => Promise<void> }) {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [later, setLater] = useState(false);
  const asked = useRef(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return;
    const sw = navigator.serviceWorker;
    let reg: ServiceWorkerRegistration | undefined;
    const changed = () => { if (asked.current) { asked.current = false; location.reload(); } };
    const check = () => { if (document.visibilityState === 'visible') reg?.update().catch(() => {}); };
    sw.addEventListener('controllerchange', changed);
    document.addEventListener('visibilitychange', check);
    sw.register('/project-90-days/sw.js', { scope: '/project-90-days', updateViaCache: 'none' }).then((r) => {
      reg = r;
      if (r.waiting && sw.controller) setWaiting(r.waiting);
      r.addEventListener('updatefound', () => {
        const next = r.installing;
        next?.addEventListener('statechange', () => { if (next.state === 'installed' && sw.controller) { setLater(false); setWaiting(next); } });
      });
    }).catch(() => { /* Offline нээх боломжгүй ч апп ажиллана */ });
    return () => { sw.removeEventListener('controllerchange', changed); document.removeEventListener('visibilitychange', check); };
  }, []);

  if (!waiting || later) return null;
  return (
    <div className="p90-note" role="status" data-update>
      <p>Аппын шинэ хувилбар бэлэн. Бичвэрийг тань хадгалаад шинэчилнэ.</p>
      <div className="row">
        <button type="button" onClick={async () => { await beforeReload(); asked.current = true; waiting.postMessage('SKIP_WAITING'); }}>Шинэчлэх</button>
        <button type="button" onClick={() => setLater(true)}>Дараа</button>
      </div>
    </div>
  );
}
