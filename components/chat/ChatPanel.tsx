'use client';

// AI туслахын цонх. Яриа зөвхөн React state-д (санах ойд) байна: localStorage, cookie, сервер дээр
// хадгалахгүй. Хуудас шинэчилбэл арилна. Хариуг /api/chat-ээс урсгалаар хүлээн авна.
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';

type Msg = { role: 'user' | 'assistant'; content: string };

const MAX_CHARS = 400;
const PHONE = '88116562';
const GREETING =
  'Сайн байна уу. Би Энержи сэтгэл зүйн төвийн AI туслах, хүн биш шүү. Үйлчилгээ, үнэ, цаг товлох, сургалт, номын талаар асууж болно. ' +
  'Энд бичсэн яриа хадгалагддаггүй. Хувийн нууц, оношийн мэдээллээ бичихгүй байхыг хүсье. Сэтгэл зүйчтэй шууд ярилцах бол доорх товчийг ашиглаарай.';
const QUICK = ['Үнэ хэд вэ?', 'Үнэгүй 30 минутын яриа гэж юу вэ?', 'Онлайн уулзалт хэрхэн явагдах вэ?', 'Ямар сургалт, ном байдаг вэ?'];
const ERRORS: Record<string, string> = {
  rate_limited: 'Түр хугацаанд олон хүсэлт ирлээ. Хэсэг хүлээгээд дахин оролдоно уу.',
  default: `Одоогоор хариулах боломжгүй байна. Та ${PHONE} дугаараар холбогдоно уу.`
};

/** Загварын хариунаас [[HANDOFF]], тодруулгын ** тэмдэг ба урсгалын дундах хагас тэмдгийг арилгана */
function stripMarks(text: string) {
  return text.replace(/\[\[HANDOFF\]\]/g, '').replace(/\*\*/g, '').replace(/\*$/, '').replace(/\s*\[{1,2}[A-Z]*$/, '').trimEnd();
}

/** [текст](/зам) хэлбэрийн дотоод холбоосыг л холбоос болгоно; бусад нь энгийн текст */
function renderText(text: string, onNavigate: () => void): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]\n]{1,80})\]\((\/(?!\/)[^)\s]{0,120})\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(<Link key={i++} href={m[2]} onClick={onNavigate}>{m[1]}</Link>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [handoff, setHandoff] = useState<'closed' | 'form' | 'sending' | 'done'>('closed');
  const [handoffError, setHandoffError] = useState('');
  const [offered, setOffered] = useState(false); // загвар «сэтгэл зүйчтэй холбогдох»-ыг санал болгосон
  const abort = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const panel = useRef<HTMLElement>(null);

  // Нээгдэх үед бичих талбарт фокус; Esc-ээр хаана
  useEffect(() => { if (open) field.current?.focus(); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [msgs, handoff, error]);
  useEffect(() => () => abort.current?.abort(), []);

  const send = useCallback(async (raw: string) => {
    const text = raw.trim().slice(0, MAX_CHARS);
    if (!text || busy) return;
    setError('');
    const next: Msg[] = [...msgs, { role: 'user', content: text }];
    setMsgs([...next, { role: 'assistant', content: '' }]);
    setInput('');
    setBusy(true);
    const ctrl = new AbortController();
    abort.current = ctrl;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-6).map((m) => ({ role: m.role, content: m.content.slice(0, 1200) })) }),
        signal: ctrl.signal
      });
      if (!res.ok || !res.body) {
        const code = (await res.json().catch(() => ({})))?.error as string | undefined;
        throw new Error(code && ERRORS[code] ? code : 'default');
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = '';
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMsgs((cur) => [...cur.slice(0, -1), { role: 'assistant', content: acc }]);
      }
      if (!acc.trim()) throw new Error('default');
      if (/\[\[HANDOFF\]\]/.test(acc)) setOffered(true);
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setMsgs((cur) => (cur[cur.length - 1]?.role === 'assistant' && !cur[cur.length - 1].content ? cur.slice(0, -1) : cur));
      setError(ERRORS[e instanceof Error ? e.message : 'default'] || ERRORS.default);
    } finally {
      setBusy(false);
      abort.current = null;
    }
  }, [busy, msgs]);

  const stop = () => abort.current?.abort();
  const reset = () => {
    abort.current?.abort();
    setMsgs([]); setInput(''); setError(''); setHandoff('closed'); setHandoffError(''); setOffered(false); setBusy(false);
    field.current?.focus();
  };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); void send(input); };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(input); }
  };

  async function submitHandoff(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setHandoffError('');
    setHandoff('sending');
    try {
      const res = await fetch('/api/chat-handoff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: String(fd.get('phone') || ''),
          name: String(fd.get('name') || ''),
          message: String(fd.get('message') || ''),
          website: String(fd.get('website') || ''),
          consent: fd.get('consent') === 'on'
        })
      });
      if (!res.ok) {
        const code = (await res.json().catch(() => ({})))?.error;
        setHandoffError(
          code === 'bad_phone' ? 'Утасны дугаараа зөв оруулна уу (8 ба түүнээс дээш цифр).'
          : code === 'rate_limited' ? 'Хэт олон удаа илгээлээ. Түр хүлээгээд дахин оролдоно уу.'
          : `Илгээж чадсангүй. Та ${PHONE} дугаараар холбогдоно уу.`
        );
        setHandoff('form');
        return;
      }
      setHandoff('done');
    } catch {
      setHandoffError(`Илгээж чадсангүй. Та ${PHONE} дугаараар холбогдоно уу.`);
      setHandoff('form');
    }
  }

  if (!open) return null;
  const empty = msgs.length === 0;

  return (
    <section ref={panel} id="chat-panel" className="chat-panel" role="dialog" aria-label="Энержи туслах, AI туслах">
      <header className="chat-head">
        <div>
          <strong>Энержи туслах</strong>
          <small>AI туслах · яриа хадгалагдахгүй</small>
        </div>
        <div className="chat-head-actions">
          <button type="button" onClick={reset} aria-label="Яриаг шинээр эхлүүлэх" title="Шинээр эхлэх" disabled={empty && !error}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
          </button>
          <button type="button" onClick={onClose} aria-label="Хаах" title="Хаах">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15" /></svg>
          </button>
        </div>
      </header>

      <div className="chat-log" ref={log} role="log" aria-live="polite" aria-relevant="additions text">
        <div className="chat-msg chat-bot"><p>{GREETING}</p></div>
        {empty && (
          <div className="chat-quick" aria-label="Түгээмэл асуулт">
            {QUICK.map((q) => <button key={q} type="button" onClick={() => void send(q)}>{q}</button>)}
          </div>
        )}
        {msgs.map((m, i) => {
          const isLast = i === msgs.length - 1;
          const body = m.role === 'assistant' ? stripMarks(m.content) : m.content;
          return (
            <div key={i} className={`chat-msg ${m.role === 'user' ? 'chat-me' : 'chat-bot'}`}>
              {body ? <p>{m.role === 'assistant' ? renderText(body, onClose) : body}</p> : (isLast && busy ? <p className="chat-typing" aria-label="Туслах бичиж байна"><i /><i /><i /></p> : null)}
            </div>
          );
        })}
        {error && <div className="chat-msg chat-bot chat-err" role="alert"><p>{error}</p></div>}

        {handoff === 'closed' && !empty && (
          <button type="button" className={`chat-handoff-link${offered ? ' is-offered' : ''}`} onClick={() => setHandoff('form')}>Сэтгэл зүйчид мессеж үлдээх</button>
        )}
        {(handoff === 'form' || handoff === 'sending') && (
          <form className="chat-handoff" onSubmit={submitHandoff}>
            <h3>Сэтгэл зүйчид мессеж үлдээх</h3>
            <p>Утасны дугаараа үлдээвэл бид эргэн холбогдоно. Энэ мэдээлэл зөвхөн сэтгэл зүйчид очно, энд хадгалагдахгүй.</p>
            <label>Утасны дугаар<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={16} /></label>
            <label>Нэр (заавал биш)<input name="name" type="text" autoComplete="given-name" maxLength={60} /></label>
            <label>Товч зурвас (заавал биш, дэлгэрэнгүй бичих шаардлагагүй)<textarea name="message" rows={2} maxLength={300} /></label>
            <input name="website" type="text" tabIndex={-1} autoComplete="off" className="chat-hp" aria-hidden="true" />
            <label className="chat-consent"><input name="consent" type="checkbox" required /> Миний үлдээсэн мэдээллийг надтай холбогдоход ашиглахыг зөвшөөрч байна.</label>
            {handoffError && <p className="chat-form-err" role="alert">{handoffError}</p>}
            <div className="chat-handoff-actions">
              <button type="submit" disabled={handoff === 'sending'}>{handoff === 'sending' ? 'Илгээж байна' : 'Илгээх'}</button>
              <button type="button" className="chat-ghost" onClick={() => setHandoff('closed')}>Болих</button>
            </div>
          </form>
        )}
        {handoff === 'done' && (
          <div className="chat-msg chat-bot"><p>Баярлалаа, хүсэлтийг тань хүлээн авлаа. Сэтгэл зүйч тантай удахгүй холбогдоно. Яаралтай бол {PHONE} дугаараар залгаж болно.</p></div>
        )}
      </div>

      <form className="chat-input" onSubmit={onSubmit}>
        <textarea
          ref={field}
          value={input}
          onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
          onKeyDown={onKey}
          rows={1}
          maxLength={MAX_CHARS}
          placeholder="Асуултаа бичнэ үү"
          aria-label="Асуултаа бичнэ үү"
        />
        {busy
          ? <button type="button" onClick={stop} aria-label="Зогсоох" className="chat-stop"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="2" /></svg></button>
          : <button type="submit" aria-label="Илгээх" disabled={!input.trim()}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg></button>}
      </form>
      <p className="chat-foot">AI алдаж болно. Чухал шийдвэрийг сэтгэл зүйчтэй баталгаажуулаарай.</p>
    </section>
  );
}
