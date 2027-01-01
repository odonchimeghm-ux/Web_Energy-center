'use client';

// Сагсны цонх (баруун талаас гарна): сагс → Byl-ийн төлбөрийн хуудас / утсаар захиалах.
// Төлбөр: /api/checkout (Byl checkout) → хөтөч byl.mn руу шилжинэ → төлсний дараа
// /tolbor/amjilttai хуудас руу буцна, цуцалбал энэ хуудас руу ?tolbor=tsutsalsan-тай буцаж
// сагс автоматаар нээгдэн «Төлбөр цуцлагдлаа» гэж мэдэгдэнэ (сагс, мэдээлэл хадгалагдсан).
// Cal.com дээр зөвлөгөөний цаг захиалсны дараа сагс өөрөө нээгдэж «Уулзалтын цаг захиалагдлаа» гэж
// мэдэгдэнэ: зөвлөгөө цагтайгаа сагсанд орно, төрөл нь тодорхойгүй бол энд сонгуулна (lib/consult-booking.ts).
// Byl тохируулагдаагүй эсвэл сервер ажиллахгүй үед утас, имэйлээр захиалах сонголт гарна.
//
// Дон Норманы зарчмаар: алхмын зам (metaphor, signifier), талбар бүрийн доорх алдаа (feedback),
// сагсны агуулгаас хамаарах заавал талбар ба утасны тоон хязгаар (constraints), дүнтэй,
// гадагш сумтай төлөх товч (affordance, signifier), ачааллын дугуй (feedback).
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { DELIVERY_NAME, GIFT_AFTER, bookingLabel, maxQty, money } from '@/lib/catalog';
import { BOOKING_EVENT, CONSULT_IDS, clearPending, markSeen, readPending } from '@/lib/consult-booking';
import {
  ADDRESS_MAX, EMAIL_MAX, FIELD_ORDER, NAME_MAX, PHONE_MAX,
  customerErrors, type Customer, type CustomerField, type Needs
} from '@/lib/customer';
import { useCart } from './CartProvider';
import CheckoutSteps, { Spinner } from './CheckoutSteps';

/** Нэвтэрсэн бол token: аппын эрхийг тухайн бүртгэлд холбоно. Нэвтрээгүй бол Supabase-ийн кодыг огт ачаалахгүй. */
async function accessToken(): Promise<string> {
  try {
    if (!Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k))) return '';
    const { supabase } = await import('@/lib/supabase-browser');
    return (await supabase().auth.getSession()).data.session?.access_token ?? '';
  } catch { return ''; }
}

const PHONE = '88116562';
const EMAIL = 'Motakenergy@gmail.com';
/** Цуцлаад буцаж ирэхэд дахин бичүүлэхгүйн тулд захиалагчийн мэдээллийг tab хаагдтал хадгална */
const CUSTOMER_KEY = 'energy-cart-customer';
const CANCEL_PARAM = 'tolbor';

type View = 'cart' | 'offline' | 'gift';
const EMPTY: Customer = { name: '', phone: '', email: '', address: '' };

/* Хэв маяг (хуучин cart.css) */
const BODY = 'flex-1 overflow-y-auto px-6 pb-6';
const FOOT = 'grid flex-none gap-[10px] border-t border-line bg-bg px-6 pt-[18px] pb-[max(22px,env(safe-area-inset-bottom))]';
const BTN_BASE = 'flex min-h-[52px] cursor-pointer items-center justify-center gap-[10px] rounded-[8px] border border-green px-5 py-3 text-[15px] font-bold transition-[background-color] duration-200 ease-[ease]';
const BTN = `${BTN_BASE} bg-green text-white hover:bg-[#1f3529] disabled:cursor-progress disabled:opacity-80`;
const BTN_OUTLINE = `${BTN_BASE} bg-transparent text-green hover:bg-[rgb(143_174_139/.2)]`;
const LINK = 'cursor-pointer justify-self-center border-0 bg-none p-[6px] text-[13px] text-body underline underline-offset-3';
const MESSAGE = `${BODY} flex flex-col gap-3 pt-10 text-[15px] leading-[1.6] text-body`;
const MESSAGE_TITLE = 'text-[20px] font-bold leading-[1.35] text-ink';
const PAY_AMOUNT = 'text-[14px] text-body [&_strong]:block [&_strong]:text-[28px] [&_strong]:font-bold [&_strong]:tracking-[-.02em] [&_strong]:text-ink';
const INPUT =
  'min-h-[46px] w-full rounded-[8px] border border-[#c9d3c5] bg-[#fffef9] px-[14px] py-[10px] text-[16px] text-ink ' +
  'focus-visible:border-green focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-green ' +
  'aria-[invalid=true]:border-[#b5452c] aria-[invalid=true]:bg-[#fdf6f3]';
const ALERT = 'rounded-[8px] bg-[#f8e9e4] px-3 py-[10px] text-[13px] leading-[1.5] text-[#8a2f1c]';

function readSaved(): Customer {
  try {
    const c = JSON.parse(sessionStorage.getItem(CUSTOMER_KEY) || 'null');
    if (c && typeof c === 'object') return { ...EMPTY, ...Object.fromEntries(Object.entries(c).filter(([, v]) => typeof v === 'string')) };
  } catch { /* хувийн горим */ }
  return EMPTY;
}

export default function CartDrawer() {
  const { ready, items, count, delivery, total, add, setQty, clear, isOpen, open, close, announce, getProduct, shopOpen } = useCart();
  /** Зөвхөн үнэгүй бэлэг: Byl-гүйгээр шууд хүлээн авна */
  const free = count > 0 && total === 0;
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [view, setView] = useState<View>('cart');
  const [values, setValues] = useState<Customer>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<CustomerField, boolean>>>({});
  const [tried, setTried] = useState(false);
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [offlineTitle, setOfflineTitle] = useState('');
  /** Cal-аар захиалсан цаг: мэдэгдэл (booked), төрлөө сонгоогүй бол сонголт (choose) */
  const [booked, setBooked] = useState<string | null>(null);
  const [choose, setChoose] = useState<string | null>(null);
  const cart = useRef({ add, open });
  cart.current = { add, open };

  // Сагсны агуулгаас хамаарах шаардлага: ном → хүргэлтийн хаяг, бусад → имэйл заавал
  const needs: Needs = {
    email: items.some((l) => getProduct(l.id)?.fulfil === 'email'),
    address: items.some((l) => getProduct(l.id)?.fulfil === 'delivery')
  };
  const errors = customerErrors(trimmed(values), needs);
  /** Алдааг илгээх оролдлогын дараа, эсвэл бөглөөд гарсан талбарт л харуулна (хоосон талбарт эрт загнахгүй) */
  const shown = (f: CustomerField) => (tried || (touched[f] && values[f].trim() !== '') ? errors[f] : undefined);

  /* ---------- Нээх, хаах ---------- */
  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (isOpen && !d.open) {
      setView('cart');
      d.showModal();
      document.documentElement.classList.add('cart-open');
    } else if (!isOpen && d.open) {
      d.close();
    }
  }, [isOpen]);

  const onClose = () => {
    document.documentElement.classList.remove('cart-open');
    setCancelled(false);
    setBooked(null);
    close();
  };

  // Өмнө бөглөсөн мэдээлэл (цуцлаад буцаж ирсэн г.м.)
  useEffect(() => { setValues(readSaved()); }, []);

  // Byl-ийн хуудаснаас «цуцлах»-аар буцаж ирэв: мэдэгдээд сагсыг нээнэ, хаягаас тэмдгийг арилгана
  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get(CANCEL_PARAM) !== 'tsutsalsan') return;
    url.searchParams.delete(CANCEL_PARAM);
    window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
    setCancelled(true);
    open();
  }, [ready, open]);

  // Cal.com дээр зөвлөгөөний цаг захиалагдлаа (энэ хуудсанд эсвэл хуучин хуудаснаас шилжиж ирэв)
  useEffect(() => {
    if (!ready) return;
    const take = (fromEvent: boolean) => {
      const p = readPending();
      const label = p && bookingLabel(p.start);
      if (!p || !label) { clearPending(); setChoose(null); return; }
      const product = p.product && (CONSULT_IDS as readonly string[]).includes(p.product) ? p.product : null;
      if (product) {
        cart.current.add(product, label);
        clearPending();
        setChoose(null);
      } else {
        setChoose(label);
        markSeen(p);
      }
      // Шинэ захиалга бол сагсыг нээж мэдэгдэнэ; өмнө харуулсан сонголт бол зөвхөн сагсанд үлдэнэ
      if (fromEvent || !p.seen) {
        setBooked(label);
        setCancelled(false);
        cart.current.open();
      }
    };
    take(false);
    const onBooked = () => take(true);
    window.addEventListener(BOOKING_EVENT, onBooked);
    return () => window.removeEventListener(BOOKING_EVENT, onBooked);
  }, [ready]);

  /** Төрлөө сонгосон: зөвлөгөөг захиалсан цагтай нь сагсанд нэмнэ */
  const pickConsult = (id: string) => {
    if (!choose) return;
    add(id, choose);
    clearPending();
    setChoose(null);
    announce((getProduct(id)?.short ?? 'Зөвлөгөө') + ' сагсанд нэмэгдлээ.');
  };

  // Byl-ийн хуудаснаас «Буцах»-аар ирэхэд хөтөч хуудсыг санахаас сэргээж болно (bfcache):
  // тэр үед товч «нээгдэж байна…» төлөвтөө гацахгүй.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) setBusy(false); };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, []);

  /* ---------- Талбарууд ---------- */
  const change = (f: CustomerField) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    let v = e.target.value;
    // Утас: зөвхөн тоо, +, зай, зураас (хязгаарлалт — буруу тэмдэгт бичигдэхгүй)
    if (f === 'phone') v = v.replace(/[^\d+\s-]/g, '').slice(0, PHONE_MAX);
    setValues((cur) => ({ ...cur, [f]: v }));
    setServerError('');
  };
  const blur = (f: CustomerField) => () => setTouched((cur) => ({ ...cur, [f]: true }));

  /* ---------- Захиалга ---------- */
  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    setCancelled(false);
    const first = FIELD_ORDER.find((f) => errors[f]);
    if (first) {
      const n = FIELD_ORDER.filter((f) => errors[f]).length;
      announce(n === 1 ? errors[first]! : `${n} талбарыг засна уу. ${errors[first]}`);
      (form.current!.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    const c = trimmed(values);
    if (!needs.address) c.address = '';
    try { sessionStorage.setItem(CUSTOMER_KEY, JSON.stringify(c)); } catch { /* хувийн горим */ }
    setServerError('');
    setBusy(true);
    announce(free ? 'Хүсэлтийг илгээж байна.' : 'Byl-ийн төлбөрийн хуудас нээгдэж байна.');

    accessToken().then((token) => fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify({
        items: items.map((l) => ({ id: l.id, variant: l.variant, qty: l.qty })),
        customer: c,
        // Цуцалбал энэ хуудас руу буцна
        return_path: location.pathname + location.search
      })
    }))
      .then((res) => res.json().catch(() => ({})).then((data) => ({ status: res.status, data })))
      .then((r) => {
        if (r.status === 200 && r.data.free) {
          // Үнэгүй бэлэг хүлээн авагдлаа: сагсыг хоосолж талархлын мэдэгдэл
          setBusy(false);
          clear();
          setView('gift');
          announce(GIFT_AFTER);
          return;
        }
        if (r.status === 200 && typeof r.data.url === 'string') {
          // Byl-ийн төлбөрийн хуудас руу (товч «нээгдэж байна…» төлөвтэй үлдэнэ)
          window.location.assign(r.data.url);
          return;
        }
        setBusy(false);
        if (r.status === 400 && r.data.message) return setServerError(r.data.message);
        showOffline(r.status === 502 ? 'Төлбөрийн систем түр ажиллахгүй байна.' : 'Онлайн төлбөр одоогоор идэвхгүй байна.');
      })
      .catch(() => {
        setBusy(false);
        showOffline('Онлайн төлбөр одоогоор идэвхгүй байна.');
      });
  }

  function showOffline(title: string) {
    setOfflineTitle(title);
    setView('offline');
  }

  // Имэйлээр захиалах: захиалгын жагсаалттай бэлэн захидал
  const mailBody = () => {
    const c = trimmed(values);
    const lines = items.map((l) => {
      const p = getProduct(l.id)!;
      return '- ' + p.name + (l.variant ? ' (' + l.variant + ')' : '') + ' × ' + l.qty + ' — ' + money(p.price * l.qty);
    });
    if (delivery) lines.push('- ' + DELIVERY_NAME + ' — ' + money(delivery));
    const body = ['Сайн байна уу, дараах захиалгыг өгье:', '', ...lines, '', 'Нийт: ' + money(total), '', 'Овог нэр: ' + c.name, 'Утас: ' + c.phone];
    if (c.email) body.push('Имэйл: ' + c.email);
    if (needs.address && c.address) body.push('Хүргэлтийн хаяг: ' + c.address);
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

      {/* 1. Сагс + захиалагчийн мэдээлэл */}
      <div className="flex min-h-0 flex-1 flex-col" hidden={view !== 'cart'}>
        <div className={`${BODY} pt-5`}>
          {count > 0 && <CheckoutSteps current={busy ? 2 : 1} warn={cancelled} className="pb-5" />}

          {cancelled && (
            <div className="mb-2 flex gap-3 rounded-[10px] border border-[#e4d3ad] bg-[#fbf5e6] px-4 py-3 text-[14px] leading-[1.55] text-[#5c4a22]" role="status">
              <span className="pt-[1px] text-[16px]" aria-hidden="true">↩</span>
              <p>
                <strong className="block text-ink">Төлбөр цуцлагдлаа.</strong>
                {count > 0 ? 'Сагс, мэдээлэл тань хадгалагдсан тул доорх товчоор дахин төлж болно.' : 'Сагс хоосон байна.'}
              </p>
            </div>
          )}

          {booked && (
            <div className="mb-2 flex gap-3 rounded-[10px] border border-[#cfdcc8] bg-[#eef4ea] px-4 py-3 text-[14px] leading-[1.55] text-[#2f4a37]" role="status">
              <span className="pt-[1px] text-[16px] text-green" aria-hidden="true">✓</span>
              <p>
                <strong className="block text-ink">Уулзалтын цаг захиалагдлаа.</strong>
                Та төлбөрөө баталгаажуулснаар уулзалтын цаг баталгаажина.
                <span className="block pt-1 font-semibold text-ink">{booked}</span>
              </p>
            </div>
          )}

          {choose && (
            <fieldset className="mt-3 mb-2 grid gap-2">
              <legend className="pb-2 text-[13px] font-bold tracking-[.02em] text-ink">
                Зөвлөгөөний төрлөө сонгоно уу
                {!booked && <span className="block pt-[2px] text-[12px] font-normal tracking-normal text-muted">{choose}</span>}
              </legend>
              {CONSULT_IDS.map((id) => {
                const p = getProduct(id);
                if (!p) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    className="grid cursor-pointer grid-cols-[1fr_auto] items-center gap-3 rounded-[10px] border border-line bg-[#fffef9] px-4 py-3 text-left hover:border-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
                    onClick={() => pickConsult(id)}
                  >
                    <span>
                      <span className="block text-[15px] font-[650] leading-[1.4] text-ink">{p.name}</span>
                      <span className="block pt-[2px] text-[13px] leading-[1.5] text-muted">{p.meta}</span>
                    </span>
                    <span className="text-[15px] font-bold whitespace-nowrap text-ink tabular-nums">{money(p.price)}</span>
                  </button>
                );
              })}
            </fieldset>
          )}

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
                      <QtyButton label={p.short + ': тоог нэмэх'} disabled={line.qty >= maxQty(p, line.variant)} onClick={() => setQty(index, line.qty + 1)}>+</QtyButton>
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

          <div className="py-10 text-[15px] text-body" hidden={count > 0 || !!choose}>
            <p>Сагс хоосон байна.</p>
            <p className="flex flex-wrap gap-2 pt-4 [&_a]:rounded-full [&_a]:border [&_a]:border-line [&_a]:px-[14px] [&_a]:py-[7px] [&_a]:text-[13px] [&_a]:font-semibold [&_a]:text-green [&_a:hover]:border-green">
              {shopOpen && <a href="/delguur">Дэлгүүр</a>}
              <a href="/surgalt">Сургалт</a>
              <a href="/uulzalt">Номтой терапи</a>
              <a href="/#services">Зөвлөгөө</a>
            </p>
          </div>

          <form ref={form} className="grid gap-[16px] pt-6" id="cart-form" noValidate hidden={count === 0} onSubmit={onSubmit}>
            <div>
              <p className="text-[13px] font-bold tracking-[.02em] text-ink">Захиалагчийн мэдээлэл</p>
              <p className="pt-[2px] text-[12px] text-muted"><span aria-hidden="true">*</span> тэмдэгтэй талбарыг заавал бөглөнө.</p>
            </div>
            <Field label="Овог нэр" required error={shown('name')}>
              {(a) => <input {...a} className={INPUT} name="name" type="text" autoComplete="name" maxLength={NAME_MAX} value={values.name} onChange={change('name')} onBlur={blur('name')} />}
            </Field>
            <Field label="Утасны дугаар" required hint="8 оронтой дугаар" error={shown('phone')}>
              {(a) => <input {...a} className={INPUT} name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={PHONE_MAX} value={values.phone} onChange={change('phone')} onBlur={blur('phone')} />}
            </Field>
            {/* Үнэгүй бэлэгт имэйл хэрэггүй (баримт, мэдээлэл илгээхгүй) */}
            {!free && (
              <Field
                label={needs.email ? 'Имэйл' : 'Имэйл (заавал биш)'}
                required={needs.email}
                hint={needs.email ? 'Захиалгын мэдээлэл, материал, линкийг энэ хаягаар илгээнэ.' : 'Бичвэл төлбөрийн баримт имэйлээр ирнэ.'}
                error={shown('email')}
              >
                {(a) => <input {...a} className={INPUT} name="email" type="email" autoComplete="email" inputMode="email" maxLength={EMAIL_MAX} value={values.email} onChange={change('email')} onBlur={blur('email')} />}
              </Field>
            )}
            {needs.address && (
              <Field label="Хүргэлтийн хаяг" required hint="Дүүрэг, хороо, байр, орц, тоот. Энэ хаягаар хүргэнэ." error={shown('address')}>
                {(a) => <textarea {...a} className={`${INPUT} min-h-[84px] resize-y leading-[1.5]`} name="address" rows={3} autoComplete="street-address" maxLength={ADDRESS_MAX} value={values.address} onChange={change('address')} onBlur={blur('address')} />}
              </Field>
            )}
            <p className={ALERT} role="alert" hidden={!serverError}>{serverError}</p>
          </form>
        </div>
        <div className={FOOT} hidden={count === 0}>
          {delivery > 0 && (
            <p className="flex items-baseline justify-between pb-1 text-[14px] text-body">
              <span>{DELIVERY_NAME}</span>
              <span className="font-semibold text-ink tabular-nums">{money(delivery)}</span>
            </p>
          )}
          <p className="flex items-baseline justify-between text-[14px] text-body">
            <span>Нийт дүн</span>
            <strong className="text-[24px] font-bold tracking-[-.02em] text-ink tabular-nums">{money(total)}</strong>
          </p>
          <button className={BTN} type="submit" form="cart-form" disabled={busy} aria-describedby={free ? undefined : 'cart-pay-note'}>
            {busy ? (
              <><Spinner />{free ? 'Илгээж байна…' : 'Төлбөрийн хуудас нээгдэж байна…'}</>
            ) : free ? (
              'Бэлгээ авах'
            ) : (
              <>
                <span className="tabular-nums">{money(total)} төлөх</span>
                {/* Гадагш сум: өөр (Byl-ийн) хуудас руу шилжинэ */}
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
              </>
            )}
          </button>
          <p className="flex items-start justify-center gap-[6px] text-center text-[12px] leading-[1.5] text-muted" id="cart-pay-note" hidden={free}>
            <svg className="mt-[2px] flex-none" width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>
            <span>Byl-ийн аюулгүй төлбөрийн хуудас нээгдэнэ. QPay-ээр төлсний дараа энэ сайт руу автоматаар буцна.</span>
          </p>
        </div>
      </div>

      {/* Үнэгүй бэлэг хүлээн авагдлаа */}
      <div className="flex min-h-0 flex-1 flex-col" hidden={view !== 'gift'}>
        <div className={MESSAGE} role="status">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-green text-white" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7.5 5.5 10.5 11.5 3.5" /></svg>
          </span>
          <p className={MESSAGE_TITLE}>{GIFT_AFTER}</p>
        </div>
        <div className={FOOT}>
          <button className={BTN} type="button" onClick={close}>Хаах</button>
        </div>
      </div>

      {/* 2. Онлайн төлбөр ажиллахгүй — утас, имэйлээр */}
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

function trimmed(c: Customer): Customer {
  return { name: c.name.trim(), phone: c.phone.trim(), email: c.email.trim(), address: c.address.trim() };
}

type FieldAttrs = { id: string; required?: boolean; 'aria-invalid'?: boolean; 'aria-describedby'?: string };

/** Шошго, тайлбар, алдаа бүхий талбар. Алдаа талбарын доор гарч, улаан хүрээтэй болно. */
function Field({ label, required, hint, error, children }: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: (attrs: FieldAttrs) => ReactNode;
}) {
  const id = useId();
  const describedBy = [hint && id + '-hint', error && id + '-error'].filter(Boolean).join(' ') || undefined;
  return (
    <div className="grid gap-[6px]">
      <label className="text-[13px] font-semibold text-body" htmlFor={id}>
        {label}{required && <span aria-hidden="true"> *</span>}
      </label>
      {children({ id, required, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      {error && (
        <p className="flex items-start gap-[6px] text-[13px] leading-[1.45] text-[#9a3a22]" id={id + '-error'}>
          <svg className="mt-[2px] flex-none" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.5" /><path d="M8 4.8v3.6M8 11.1v.1" /></svg>
          {error}
        </p>
      )}
      {hint && <p className="text-[12px] leading-[1.45] text-muted" id={id + '-hint'}>{hint}</p>}
    </div>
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
