'use client';

// Бүлгийн уулзалтын бүртгэл: бөглөөд «Уулзалтад бүртгүүлэх» дарахад сагсгүйгээр шууд Byl-ийн
// төлбөрийн хуудас руу шилжинэ (/api/checkout, id: 'meeting', сонгосон огноо = variant).
// Төлсний дараа /tolbor/amjilttai, цуцалбал энэ хуудас руу ?burtgel=tsutsalsan-тай буцаж маягт
// бөглөсөн мэдээллээ хадгалсан байдлаар «Төлбөр цуцлагдлаа» гэж мэдэгдэнэ.
// Нэг уулзалтад MEETING_CAPACITY хүртэл: дүүрсэн огноо «Дүүрсэн» (/api/meeting-seats), сервер ч татгалзана.
// Огноо, сэдэв нь MeetingContext-оос (номын цонх, hero-гийн холбоос өөрчилж болно).
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Spinner } from '@/components/cart/CheckoutSteps';
import { MEETING_CAPACITY } from '@/lib/catalog';
import { EMAIL_MAX, NAME_MAX, PHONE_MAX, customerErrors, type CustomerErrors } from '@/lib/customer';
import { useMeeting } from './MeetingContext';
import { M_BR, M_EYEBROW, TOPICS } from './type';

const LABEL = 'block text-[14px] leading-[24.5px] text-[#244a3b]';
const ERROR = 'mt-[6px] text-[13px] leading-5 text-[#a04f36]';

/** Сагсны цонхтой хуваалцна: нэг удаа бөглөсөн овог нэр, утас, имэйл дахин бөглөгдөнө */
const CUSTOMER_KEY = 'energy-cart-customer';
/** Цуцлаад буцахад огноо, сэдвийг сэргээнэ */
const FORM_KEY = 'energy-meeting-form';
const CANCEL_PARAM = 'burtgel';
const NEEDS = { email: true, address: false };

type Key = 'name' | 'phone' | 'email' | 'consent';
const ORDER: Key[] = ['name', 'phone', 'email', 'consent'];

function Field({ first, done, children }: { first?: boolean; done: boolean; children: ReactNode }) {
  return (
    <div className={['m-field relative pl-[34px]', first ? 'mt-5' : 'mt-6', done && 'is-done'].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}

function Req() {
  return <span className="text-[#a78d62]" aria-hidden="true">*</span>;
}

function read<T>(key: string): Partial<T> {
  try { return JSON.parse(sessionStorage.getItem(key) || 'null') ?? {}; } catch { return {}; }
}

export default function RegisterForm() {
  const { dates, date, setDate, topic, setTopic } = useMeeting();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);
  const [taken, setTaken] = useState<Record<string, number>>({});
  const refs = {
    name: useRef<HTMLInputElement>(null),
    phone: useRef<HTMLInputElement>(null),
    email: useRef<HTMLInputElement>(null),
    consent: useRef<HTMLInputElement>(null)
  };

  const customer = { name: name.trim(), phone: phone.trim(), email: email.trim(), address: '' };
  const fieldErrors: CustomerErrors = customerErrors(customer, NEEDS);
  const errors: Partial<Record<Key, string>> = {
    ...fieldErrors,
    consent: consent ? undefined : 'Бүртгүүлэхийн тулд зөвшөөрлөө тэмдэглэнэ үү.'
  };
  const shown = (k: Key) => (tried ? errors[k] : undefined);
  const full = (d: string) => (taken[d] ?? 0) >= MEETING_CAPACITY;
  const incomplete = ORDER.some((k) => errors[k]) || full(date);

  const loadSeats = useCallback(() => {
    fetch('/api/meeting-seats', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => { if (d && typeof d.taken === 'object') setTaken(d.taken); })
      .catch(() => { /* тоолж чадахгүй бол сервер шалгана */ });
  }, []);

  // Өмнө бөглөсөн мэдээлэл, цуцлаад буцаж ирсэн бол мэдэгдэл; суудлын тоо
  useEffect(() => {
    const c = read<{ name: string; phone: string; email: string }>(CUSTOMER_KEY);
    if (c.name) setName(c.name);
    if (c.phone) setPhone(c.phone);
    if (c.email) setEmail(c.email);
    const url = new URL(window.location.href);
    if (url.searchParams.get(CANCEL_PARAM) === 'tsutsalsan') {
      url.searchParams.delete(CANCEL_PARAM);
      window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      const f = read<{ date: string; topic: string }>(FORM_KEY);
      if (f.date && dates.includes(f.date)) setDate(f.date);
      if (f.topic) setTopic(f.topic);
      setConsent(true);
      setStatus({ text: 'Төлбөр цуцлагдлаа. Мэдээлэл тань хадгалагдсан тул доорх товчоор дахин бүртгүүлж болно.', error: true });
    }
    loadSeats();
    // Byl-ийн хуудаснаас «буцах»-аар ирэхэд товчийг сэргээнэ
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setBusy(false); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setTried(true);
    const firstBad = ORDER.find((k) => errors[k]);
    if (firstBad) {
      setStatus(null);
      refs[firstBad].current?.focus();
      return;
    }
    if (full(date)) {
      setStatus({ text: 'Энэ уулзалтын бүртгэл дүүрсэн байна. Өөр огноо сонгоно уу.', error: true });
      return;
    }
    try {
      sessionStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer));
      sessionStorage.setItem(FORM_KEY, JSON.stringify({ date, topic }));
    } catch { /* хувийн горим */ }
    setStatus({ text: 'Byl-ийн төлбөрийн хуудас нээгдэж байна.' });
    setBusy(true);

    fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: [{ id: 'meeting', variant: date, qty: 1 }],
        customer,
        note: 'Сонирхож буй сэдэв: ' + topic,
        // Цуцалбал энэ маягт руу буцна
        return_path: window.location.pathname + '#register',
        cancel_param: CANCEL_PARAM
      })
    })
      .then((res) => res.json().catch(() => ({})).then((data) => ({ status: res.status, data })))
      .then((r) => {
        if (r.status === 200 && typeof r.data.url === 'string') {
          window.location.assign(r.data.url);
          return;
        }
        setBusy(false);
        if (r.status === 400 && r.data.message) {
          if (r.data.error === 'meeting_full') loadSeats();
          setStatus({ text: r.data.message, error: true });
          return;
        }
        setStatus({ text: 'Онлайн төлбөр одоогоор идэвхгүй байна. +976 8811 6562 дугаарт залгаарай.', error: true });
      })
      .catch(() => {
        setBusy(false);
        setStatus({ text: 'Онлайн төлбөр одоогоор идэвхгүй байна. +976 8811 6562 дугаарт залгаарай.', error: true });
      });
  };

  const errProps = (k: Key) => (shown(k) ? { 'aria-invalid': true as const, 'aria-describedby': `m-${k}-error` } : {});

  return (
    <form
      className={[
        'm-form relative self-start rounded-[14px] border border-[#e2e4d8] bg-[#fffefa] px-[35px] pt-[34px] pb-[35px] shadow-[0_24px_48px_-32px_rgba(36,74,59,.35)] max-sm:px-5 max-sm:py-7',
        incomplete && 'is-incomplete'
      ].filter(Boolean).join(' ')}
      id="m-form"
      noValidate
      onSubmit={onSubmit}
    >
      <p className={M_EYEBROW}>БҮЛГИЙН УУЛЗАЛТЫН БҮРТГЭЛ</p>

      <Field first done={!!date && !full(date)}>
        <label className={LABEL} htmlFor="m-date">Оролцох уулзалт <Req /></label>
        <select id="m-date" name="date" required aria-describedby="m-date-hint" value={date} onChange={(e) => { setDate(e.target.value); setStatus(null); }}>
          {dates.map((d) => (
            <option key={d} value={d} disabled={full(d) && d !== date}>{full(d) ? `${d} — Дүүрсэн` : d}</option>
          ))}
        </select>
        <p className="mt-[6px] text-[14px] leading-[23.8px] text-[#566658]" id="m-date-hint">
          {full(date) ? 'Энэ уулзалтын бүртгэл дүүрсэн байна. Өөр огноо сонгоно уу.' : `Бүртгүүлэх боломжтой ${MEETING_CAPACITY} суудал байна.`}
        </p>
      </Field>

      <Field done={!errors.name}>
        <label className={LABEL} htmlFor="m-name">Овог нэр <Req /></label>
        <input
          ref={refs.name}
          id="m-name"
          name="name"
          type="text"
          placeholder="Овог нэрээ бичнэ үү"
          autoComplete="name"
          maxLength={NAME_MAX}
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          {...errProps('name')}
        />
        <p className={ERROR} id="m-name-error" hidden={!shown('name')}>{shown('name')}</p>
      </Field>

      <Field done={!errors.phone}>
        <label className={LABEL} htmlFor="m-phone">Утасны дугаар <Req /></label>
        <input
          ref={refs.phone}
          id="m-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          placeholder="88116562"
          autoComplete="tel"
          maxLength={PHONE_MAX}
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          {...errProps('phone')}
        />
        <p className={ERROR} id="m-phone-error" hidden={!shown('phone')}>{shown('phone')}</p>
      </Field>

      <Field done={!errors.email}>
        <label className={LABEL} htmlFor="m-email">Имэйл <Req /></label>
        <input
          ref={refs.email}
          id="m-email"
          name="email"
          type="email"
          inputMode="email"
          placeholder="name@email.com"
          autoComplete="email"
          maxLength={EMAIL_MAX}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          {...errProps('email')}
        />
        <p className={ERROR} id="m-email-error" hidden={!shown('email')}>{shown('email')}</p>
      </Field>

      <Field done={!!topic}>
        <label className={LABEL} htmlFor="m-topic">Сонирхож буй сэдэв</label>
        <select id="m-topic" name="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
          {['Бүх сэдэв', ...TOPICS].map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>

      <div className="mt-7 grid grid-cols-[13px_1fr] gap-4 pl-1 min-[1181px]:-mr-4">
        <input
          ref={refs.consent}
          className="mt-[4.7px] h-[13px] w-[13px] cursor-pointer accent-[#244a3b]"
          id="m-consent"
          name="consent"
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          {...errProps('consent')}
        />
        <label className="cursor-pointer text-[13px] leading-[23.4px] text-[#687460]" htmlFor="m-consent">
          Бүлгийн уулзалтын бүртгэл, төлбөр, зохион байгуулалтын мэдээллээр<br className={M_BR} />{' '}
          надтай холбогдох зорилгоор нэр, холбоо барих мэдээллийг минь<br className={M_BR} />{' '}
          хадгалж, ашиглахыг зөвшөөрч байна.
        </label>
      </div>
      <p className={ERROR} id="m-consent-error" hidden={!shown('consent')}>{shown('consent')}</p>

      <button className="m-btn m-submit mt-[23.7px] inline-flex w-full items-center justify-center gap-2" type="submit" disabled={busy} aria-describedby="m-note">
        {busy ? <><Spinner />Төлбөрийн хуудас нээгдэж байна…</> : 'Уулзалтад бүртгүүлэх'}
      </button>
      <p
        className={`text-[13px] leading-[21px] not-empty:mt-3 ${status?.error ? 'text-[#a04f36]' : 'text-[#244a3b]'}`}
        id="m-status"
        role="status"
      >
        {status?.text}
      </p>

      <p className="mt-3 text-[13px] leading-[21px] text-[#244a3b]" id="m-note">
        Уулзалтын линк имэйлээр нь илгээгдэх тул имэйлээ шалгаарай.
      </p>
      <p className="mt-[12.7px] text-[12px] leading-[21.6px] text-[#687460]">
        Нэг уулзалтад {MEETING_CAPACITY} хүртэл хүн бүртгэнэ. Бүртгэлээ өөрчлөх, цуцлах бол имэйл эсвэл чатаар мэдэгдэнэ үү.
      </p>
    </form>
  );
}
