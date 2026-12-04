'use client';

// Бүртгэлийн маягт. Сервергүй тул бөглөсөн мэдээллийг имэйлийн програмаар илгээнэ.
// Огноо, сэдэв нь MeetingContext-оос (номын цонх, hero-гийн холбоос өөрчилж болно).
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useMeeting } from './MeetingContext';
import { DATES, M_BR, M_EYEBROW, TOPICS } from './type';

const phoneRe = /^(\+?976)?[\s-]?\d{4}[\s-]?\d{4}$/;
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LABEL = 'block text-[14px] leading-[24.5px] text-[#244a3b]';
const ERROR = 'mt-[6px] text-[13px] leading-5 text-[#a04f36]';

type Key = 'name' | 'contact' | 'consent';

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

export default function RegisterForm() {
  const { date, setDate, topic, setTopic } = useMeeting();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<Key, boolean>>({ name: false, contact: false, consent: false });
  const [status, setStatus] = useState('');
  const refs = {
    name: useRef<HTMLInputElement>(null),
    contact: useRef<HTMLInputElement>(null),
    consent: useRef<HTMLInputElement>(null)
  };

  const ok: Record<Key, boolean> = {
    name: name.trim().length > 0,
    contact: phoneRe.test(contact.trim()) || emailRe.test(contact.trim()),
    consent
  };
  const incomplete = !name.trim() || !contact.trim() || !consent;

  // Алдаа харагдаж байсан талбарыг засахад алдааг арилгана
  const clearIfOk = (key: Key, valid: boolean) => {
    if (valid && errors[key]) setErrors((e) => ({ ...e, [key]: false }));
  };

  const errProps = (key: Key) =>
    errors[key] ? { 'aria-invalid': true as const, 'aria-describedby': `m-${key}-error` } : {};

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next = { name: !ok.name, contact: !ok.contact, consent: !ok.consent };
    setErrors(next);
    const firstBad = (['name', 'contact', 'consent'] as Key[]).find((k) => next[k]);
    if (firstBad) {
      setStatus('');
      refs[firstBad].current?.focus();
      return;
    }
    const body = [
      'Оролцох уулзалт: ' + date,
      'Нэр: ' + name.trim(),
      'Утас / имэйл: ' + contact.trim(),
      'Сонирхож буй сэдэв: ' + topic
    ].join('\n');
    window.location.href =
      'mailto:Motakenergy@gmail.com' +
      '?subject=' + encodeURIComponent('Бүлгийн уулзалтын бүртгэл — ' + date) +
      '&body=' + encodeURIComponent(body);
    setStatus('Имэйл програм тань бэлэн захидалтай нээгдэнэ. Түүнийг илгээснээр бүртгэл бидэнд хүрнэ. Нээгдэхгүй бол +976 8811 6562 дугаарт залгаарай.');
  };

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

      <Field first done={!!date}>
        <label className={LABEL} htmlFor="m-date">Оролцох уулзалт <Req /></label>
        <select id="m-date" name="date" required aria-describedby="m-date-hint" value={date} onChange={(e) => setDate(e.target.value)}>
          {DATES.map((d) => <option key={d}>{d}</option>)}
        </select>
        <p className="mt-[6px] text-[14px] leading-[23.8px] text-[#566658]" id="m-date-hint">
          Бүртгүүлэх боломжтой 8 суудал байна. Нэг бүлэг 6–8 хүнтэй.
        </p>
      </Field>

      <Field done={ok.name}>
        <label className={LABEL} htmlFor="m-name">Таны нэр <Req /></label>
        <input
          ref={refs.name}
          id="m-name"
          name="name"
          type="text"
          placeholder="Нэрээ бичнэ үү"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => { setName(e.target.value); clearIfOk('name', e.target.value.trim().length > 0); }}
          {...errProps('name')}
        />
        <p className={ERROR} id="m-name-error" hidden={!errors.name}>Нэрээ бичнэ үү.</p>
      </Field>

      <Field done={ok.contact}>
        <label className={LABEL} htmlFor="m-contact">Утас эсвэл имэйл <Req /></label>
        <input
          ref={refs.contact}
          id="m-contact"
          name="contact"
          type="text"
          placeholder="88116562 эсвэл name@email.com"
          required
          value={contact}
          onChange={(e) => {
            const v = e.target.value.trim();
            setContact(e.target.value);
            clearIfOk('contact', phoneRe.test(v) || emailRe.test(v));
          }}
          {...errProps('contact')}
        />
        <p className={ERROR} id="m-contact-error" hidden={!errors.contact}>Утасны дугаар эсвэл имэйл хаягаа зөв бичнэ үү.</p>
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
          onChange={(e) => { setConsent(e.target.checked); clearIfOk('consent', e.target.checked); }}
          {...errProps('consent')}
        />
        <label className="cursor-pointer text-[13px] leading-[23.4px] text-[#687460]" htmlFor="m-consent">
          Бүлгийн уулзалтын бүртгэл, төлбөр, зохион байгуулалтын мэдээллээр<br className={M_BR} />{' '}
          надтай холбогдох зорилгоор нэр, холбоо барих мэдээллийг минь<br className={M_BR} />{' '}
          хадгалж, ашиглахыг зөвшөөрч байна.
        </label>
      </div>
      <p className={ERROR} id="m-consent-error" hidden={!errors.consent}>Бүртгүүлэхийн тулд зөвшөөрлөө тэмдэглэнэ үү.</p>

      <button className="m-btn m-submit mt-[23.7px] w-full" type="submit">Уулзалтад бүртгүүлэх</button>
      <p className="text-[13px] leading-[21px] text-[#244a3b] not-empty:mt-3" id="m-status" role="status">{status}</p>

      <p className="mt-[12.7px] text-[12px] leading-[21.6px] text-[#687460]">
        Нэг уулзалтад дээд тал нь 8 бүртгэл авна. Бүртгэлээ өөрчлөх, цуцлах бол дээрх<br className={M_BR} />{' '}
        сувгаар холбогдоорой.
      </p>
    </form>
  );
}
