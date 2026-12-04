'use client';

// Сагсны цонх (баруун талаас гарна): сагс → QPay QR → амжилттай / утсаар захиалах.
// Төлбөр: /api/checkout (QPay нэхэмжлэх) → QR → /api/payment-status-аар 5 секунд тутам шалгана.
// QPay тохируулагдаагүй эсвэл сервер ажиллахгүй үед утас, имэйлээр захиалах сонголт гарна.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { EMAIL_RE, PHONE_RE, getProduct, money } from '@/lib/catalog';
import { useCart } from './CartProvider';

const PHONE = '88116562';
const EMAIL = 'Motakenergy@gmail.com';
const POLL_MS = 5000;
const POLL_LIMIT_MS = 15 * 60 * 1000;
const SUBMIT_LABEL = 'QPay-ээр төлөх';

type View = 'cart' | 'pay' | 'done' | 'offline';
type Customer = { name: string; phone: string; email: string };
type Invoice = {
  invoice_id: string;
  amount: number;
  qr_image: string;
  urls: { name: string; description: string; logo: string; link: string }[];
};

/* Хэв маяг (хуучин cart.css) */
const BODY = 'flex-1 overflow-y-auto px-6 pb-6';
const FOOT = 'grid flex-none gap-[10px] border-t border-line bg-bg px-6 pt-[18px] pb-[max(22px,env(safe-area-inset-bottom))]';
const BTN_BASE = 'flex min-h-[52px] cursor-pointer items-center justify-center rounded-[8px] border border-green px-5 py-3 text-[15px] font-bold transition-[background-color] duration-200 ease-[ease]';
const BTN = `${BTN_BASE} bg-green text-white hover:bg-[#1f3529] disabled:cursor-progress disabled:opacity-70`;
const BTN_OUTLINE = `${BTN_BASE} bg-transparent text-green hover:bg-[rgb(143_174_139/.2)]`;
const LINK = 'cursor-pointer justify-self-center border-0 bg-none p-[6px] text-[13px] text-body underline underline-offset-3';
const MESSAGE = `${BODY} flex flex-col gap-3 pt-10 text-[15px] leading-[1.6] text-body`;
const MESSAGE_TITLE = 'text-[20px] font-bold leading-[1.35] text-ink';
const PAY_AMOUNT = 'text-[14px] text-body [&_strong]:block [&_strong]:text-[28px] [&_strong]:font-bold [&_strong]:tracking-[-.02em] [&_strong]:text-ink';
const FIELD = 'grid gap-[6px] [&>span]:text-[13px] [&>span]:font-semibold [&>span]:text-body';
const INPUT = 'min-h-[46px] w-full rounded-[8px] border border-[#c9d3c5] bg-[#fffef9] px-[14px] py-[10px] text-[16px] text-ink focus-visible:border-green focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green';

export default function CartDrawer() {
  const { items, count, total, setQty, clear, isOpen, close, announce } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [view, setView] = useState<View>('cart');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [offlineTitle, setOfflineTitle] = useState('');
  const [status, setStatus] = useState('');
  const [donePhone, setDonePhone] = useState('');

  // Polling-д хамгийн сүүлийн утгыг ашиглана
  const poll = useRef({ timer: 0, start: 0 });
  const live = useRef({ view, isOpen, invoice });
  live.current = { view, isOpen, invoice };
  const customerRef = useRef<Customer | null>(null);
  customerRef.current = customer;

  /* ---------- Нээх, хаах ---------- */
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (isOpen && !d.open) {
      // Төлбөр хүлээж байсан бол QR руу буцна, үгүй бол сагс
      if (invoice && view === 'pay') schedulePoll();
      else setView('cart');
      d.showModal();
      document.documentElement.classList.add('cart-open');
    } else if (!isOpen && d.open) {
      d.close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const onClose = () => {
    document.documentElement.classList.remove('cart-open');
    stopPolling();
    close();
  };

  // Төлбөрийн харагдацаас гарахад шалгалтыг зогсооно
  useEffect(() => { if (view !== 'pay') stopPolling(); }, [view]);

  /* ---------- Төлбөр шалгах ---------- */
  function stopPolling() {
    clearTimeout(poll.current.timer);
    poll.current.timer = 0;
  }
  function schedulePoll() {
    stopPolling();
    if (Date.now() - poll.current.start > POLL_LIMIT_MS) {
      setStatus('Хүлээх хугацаа дууслаа. Төлсөн бол "Төлбөрөө шалгах" дээр дарна уу.');
      return;
    }
    poll.current.timer = window.setTimeout(() => checkPayment(false), POLL_MS);
  }

  function checkPayment(manual: boolean) {
    const inv = live.current.invoice;
    if (!inv) return;
    if (manual) setStatus('Шалгаж байна…');
    fetch('/api/payment-status?invoice_id=' + encodeURIComponent(inv.invoice_id), { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { paid: false, failed: true }))
      .then((data: { paid?: boolean; failed?: boolean }) => {
        if (data.paid) return paid();
        if (manual) setStatus(data.failed ? 'Шалгаж чадсангүй. Дахин оролдоно уу.' : 'Төлбөр хараахан ороогүй байна.');
        if (live.current.isOpen && live.current.view === 'pay') schedulePoll();
      })
      .catch(() => {
        if (manual) setStatus('Шалгаж чадсангүй. Дахин оролдоно уу.');
        if (live.current.isOpen) schedulePoll();
      });
  }

  // Банкны аппаас буцаж ирэхэд шууд шалгана
  useEffect(() => {
    const onVisible = () => {
      const { invoice: inv, isOpen: o, view: v } = live.current;
      if (!document.hidden && inv && o && v === 'pay') checkPayment(false);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function paid() {
    stopPolling();
    setDonePhone(customerRef.current?.phone ?? '');
    setInvoice(null);
    clear();
    form.current?.reset();
    setView('done');
    announce('Төлбөр амжилттай төлөгдлөө.');
  }
  /* ---------- Захиалга ---------- */
  function readCustomer(): Customer | { error: string; field: string } {
    const data = new FormData(form.current!);
    const c = {
      name: String(data.get('name') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      email: String(data.get('email') || '').trim()
    };
    if (!c.name) return { error: 'Нэрээ бичнэ үү.', field: 'name' };
    if (!PHONE_RE.test(c.phone)) return { error: 'Утасны дугаараа зөв бичнэ үү.', field: 'phone' };
    if (c.email && !EMAIL_RE.test(c.email)) return { error: 'Имэйл хаягаа зөв бичнэ үү.', field: 'email' };
    return c;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const c = readCustomer();
    if ('error' in c) {
      setError(c.error);
      (form.current!.elements.namedItem(c.field) as HTMLInputElement).focus();
      return;
    }
    setError('');
    setCustomer(c);
    setBusy(true);

    fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: items.map((l) => ({ id: l.id, variant: l.variant, qty: l.qty })), customer: c })
    })
      .then((res) => res.json().catch(() => ({})).then((data) => ({ status: res.status, data })))
      .then((r) => {
        if (r.status === 200 && r.data.invoice_id) return showInvoice(r.data as Invoice);
        if (r.status === 400 && r.data.message) return setError(r.data.message);
        showOffline(r.status === 502 ? 'Төлбөрийн систем түр ажиллахгүй байна.' : 'Онлайн төлбөр одоогоор идэвхгүй байна.');
      })
      .catch(() => showOffline('Онлайн төлбөр одоогоор идэвхгүй байна.'))
      .then(() => setBusy(false));
  }

  function showInvoice(data: Invoice) {
    setInvoice(data);
    live.current.invoice = data;
    setStatus('Төлбөр хүлээж байна…');
    setView('pay');
    live.current.view = 'pay';
    poll.current.start = Date.now();
    schedulePoll();
  }

  function showOffline(title: string) {
    setOfflineTitle(title);
    setView('offline');
  }

  // Имэйлээр захиалах: захиалгын жагсаалттай бэлэн захидал
  const mailBody = () => {
    const c = customer;
    const lines = items.map((l) => {
      const p = getProduct(l.id)!;
      return '- ' + p.name + (l.variant ? ' (' + l.variant + ')' : '') + ' × ' + l.qty + ' — ' + money(p.price * l.qty);
    });
    const body = ['Сайн байна уу, дараах захиалгыг өгье:', '', ...lines, '', 'Нийт: ' + money(total), '', 'Нэр: ' + (c?.name ?? ''), 'Утас: ' + (c?.phone ?? '')];
    if (c?.email) body.push('Имэйл: ' + c.email);
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Захиалга — Энержи сэтгэл зүйн төв') + '&body=' + encodeURIComponent(body.join('\n'));
  };

  const back = () => setView('cart');

  return (
    <dialog
      ref={dialog}
      className="cart-drawer fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(440px,100vw)] max-w-[100vw] border-0 bg-bg p-0 font-sans text-ink shadow-[-24px_0_48px_-24px_rgb(19_32_26/.35)] backdrop:bg-[rgb(19_32_26/.42)]"
      id="cart-drawer"
      aria-labelledby="cart-title"
      onClose={onClose}
      onClick={(e) => { if (e.target === dialog.current) close(); /* ар талын бүрхүүл */ }}
    >
      <div className="flex flex-none items-center justify-between border-b border-line px-6 py-5">
        <h2 className="font-serif text-[26px] font-normal italic leading-[1.2]" id="cart-title">Сагс</h2>
        <button
          className="-mr-2 grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[28px] leading-none text-ink hover:bg-[rgb(143_174_139/.2)]"
          type="button"
          aria-label="Хаах"
          onClick={close}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15" /></svg>
        </button>
      </div>

      {/* 1. Сагс */}
      <div className="flex min-h-0 flex-1 flex-col" hidden={view !== 'cart'}>
        <div className={`${BODY} pt-2`}>
          <ul>
            {items.map((line, index) => {
              const p = getProduct(line.id)!;
              return (
                <li key={line.id + '|' + line.variant} className="grid grid-cols-[1fr_auto] gap-4 border-b border-line py-[18px]">
                  <div>
                    <p className="text-[15px] font-[650] leading-[1.4] text-ink">{p.name}</p>
                    <p className="pt-[3px] text-[13px] leading-[1.5] text-muted">{line.variant || p.meta}</p>
                    {p.note && <p className="pt-[6px] text-[12px] leading-[1.5] text-label">{p.note}</p>}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="text-[15px] font-bold whitespace-nowrap text-ink tabular-nums">{money(p.price * line.qty)}</p>
                    <div className="inline-flex items-center rounded-full border border-line">
                      <QtyButton label={p.short + ': тоог хасах'} onClick={() => setQty(index, line.qty - 1)}>−</QtyButton>
                      <span className="min-w-[22px] text-center text-[14px] font-[650] text-ink tabular-nums" aria-label={'Тоо ширхэг ' + line.qty}>{line.qty}</span>
                      <QtyButton label={p.short + ': тоог нэмэх'} disabled={line.qty >= p.max} onClick={() => setQty(index, line.qty + 1)}>+</QtyButton>
                    </div>
                    <button
                      className="cursor-pointer border-0 bg-none p-0 text-[12px] text-muted underline underline-offset-3 hover:text-ink"
                      type="button"
                      aria-label={p.short + ': сагснаас хасах'}
                      onClick={() => { setQty(index, 0); announce(p.short + ' сагснаас хасагдлаа.'); }}
                    >
                      Хасах
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="py-10 text-[15px] text-body" hidden={count > 0}>
            <p>Сагс хоосон байна.</p>
            <p className="flex flex-wrap gap-2 pt-4 [&_a]:rounded-full [&_a]:border [&_a]:border-line [&_a]:px-[14px] [&_a]:py-[7px] [&_a]:text-[13px] [&_a]:font-semibold [&_a]:text-green [&_a:hover]:border-green">
              <a href="/delguur">Дэлгүүр</a>
              <a href="/surgalt">Сургалт</a>
              <a href="/uulzalt">Номтой терапи</a>
              <a href="/#services">Зөвлөгөө</a>
            </p>
          </div>

          <form ref={form} className="grid gap-[14px] pt-6" id="cart-form" noValidate hidden={count === 0} onSubmit={onSubmit}>
            <p className="text-[13px] font-bold tracking-[.02em] text-ink">Захиалагчийн мэдээлэл</p>
            <label className={FIELD}>
              <span>Таны нэр <span aria-hidden="true">*</span></span>
              <input className={INPUT} name="name" type="text" autoComplete="name" required />
            </label>
            <label className={FIELD}>
              <span>Утасны дугаар <span aria-hidden="true">*</span></span>
              <input className={INPUT} name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder={PHONE} required />
            </label>
            <label className={FIELD}>
              <span>Имэйл (заавал биш)</span>
              <input className={INPUT} name="email" type="email" autoComplete="email" />
            </label>
            <p className="rounded-[8px] bg-[#f8e9e4] px-3 py-[10px] text-[13px] leading-[1.5] text-[#8a2f1c]" role="alert" hidden={!error}>{error}</p>
          </form>
        </div>
        <div className={FOOT} hidden={count === 0}>
          <p className="flex items-baseline justify-between text-[14px] text-body">
            <span>Нийт дүн</span>
            <strong className="text-[24px] font-bold tracking-[-.02em] text-ink tabular-nums">{money(total)}</strong>
          </p>
          <button className={BTN} type="submit" form="cart-form" disabled={busy}>
            {busy ? 'Нэхэмжлэх үүсгэж байна…' : SUBMIT_LABEL}
          </button>
          <p className="text-center text-[12px] leading-[1.5] text-muted">Төлбөрийг банкны аппаар QPay QR уншуулж төлнө.</p>
        </div>
      </div>

      {/* 2. QPay QR */}
      <div className="flex min-h-0 flex-1 flex-col" hidden={view !== 'pay'}>
        <div className={`${BODY} flex flex-col items-center gap-[14px] pt-6 text-center`}>
          <p className={PAY_AMOUNT}>Төлөх дүн <strong>{invoice ? money(invoice.amount) : ''}</strong></p>
          {invoice?.qr_image && (
            <img
              className="h-[220px] w-[220px] rounded-[12px] border border-line bg-white p-[10px]"
              src={'data:image/png;base64,' + invoice.qr_image}
              alt="QPay төлбөрийн QR код"
              width={220}
              height={220}
            />
          )}
          <p className="text-[13px] leading-[1.6] text-body">Банкны аппаараа QR кодыг уншуулна уу.<br />Утсаараа үзэж байгаа бол доорх банкаа сонгоно уу.</p>
          {invoice && invoice.urls.length > 0 && (
            <ul className="grid w-full grid-cols-[repeat(auto-fill,minmax(118px,1fr))] gap-2">
              {invoice.urls.map((u, i) => (
                <li key={i}>
                  <a
                    className="flex min-h-[46px] items-center gap-2 rounded-[8px] border border-line bg-[#fffef9] px-[10px] py-[7px] text-left text-[12px] font-semibold leading-[1.3] text-ink hover:border-green"
                    href={u.link}
                    rel="noopener"
                  >
                    {u.logo && <img className="h-7 w-7 flex-none rounded-[6px] object-contain" src={u.logo} alt="" width={32} height={32} loading="lazy" />}
                    <span>{u.description || u.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <p className="text-[13px] font-semibold text-label" aria-live="polite">{status}</p>
        </div>
        <div className={FOOT}>
          <button className={BTN} type="button" onClick={() => checkPayment(true)}>Төлбөрөө шалгах</button>
          <button className={LINK} type="button" onClick={back}>Сагс руу буцах</button>
        </div>
      </div>

      {/* 3. Амжилттай */}
      <div className="flex min-h-0 flex-1 flex-col" hidden={view !== 'done'}>
        <div className={MESSAGE}>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-green text-[24px] text-white" aria-hidden="true">✓</span>
          <p className={MESSAGE_TITLE}>Төлбөр амжилттай төлөгдлөө.</p>
          <p>Захиалгын талаар бид тантай {donePhone} дугаараар удахгүй холбогдоно.</p>
        </div>
        <div className={FOOT}><button className={BTN} type="button" onClick={close}>Хаах</button></div>
      </div>

      {/* 4. Онлайн төлбөр ажиллахгүй — утас, имэйлээр */}
      <div className="flex min-h-0 flex-1 flex-col" hidden={view !== 'offline'}>
        <div className={MESSAGE}>
          <p className={MESSAGE_TITLE}>{offlineTitle}</p>
          <p>Захиалгаа утсаар эсвэл имэйлээр илгээнэ үү. Төлбөрийн мэдээллийг бид тантай тохирно.</p>
          <p className={PAY_AMOUNT}>Нийт дүн <strong>{money(total)}</strong></p>
        </div>
        <div className={FOOT}>
          <a className={BTN} href={'tel:+976' + PHONE}>{PHONE} руу залгах</a>
          <a className={BTN_OUTLINE} href={view === 'offline' ? mailBody() : 'mailto:' + EMAIL}>Имэйлээр захиалах</a>
          <button className={LINK} type="button" onClick={back}>Сагс руу буцах</button>
        </div>
      </div>
    </dialog>
  );
}

function QtyButton({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: string }) {
  return (
    <button
      className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[17px] leading-none text-ink enabled:hover:bg-[rgb(143_174_139/.22)] disabled:cursor-default disabled:text-[#b4bdb2]"
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
