'use client';

// «Төлбөр амжилттай» хуудасны агуулга: Byl-ээс буцаж ирэхэд захиалгын төлөвийг
// /api/order-status-аар 3 секунд тутам шалгана (webhook хэдэн секунд хоцорч болно).
// Төлөгдсөн (эсвэл банкны шилжүүлэг шалгагдаж байгаа) бол сагсыг хоослоно.
//
// Дон Норманы «үр дүнг хүлээн авах» алхмууд: алхмын зам бүгд ✓ (харьцуулах), шалгах үеийн
// эргэлддэг дугуй (мэдрэх), баримт хэлбэрийн захиалга + хуулах товч (metaphor, feedback),
// бараа бүрээр «Имэйлээ шалгаарай» / «Дараа нь юу болох вэ» (тайлбарлах).
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { money } from '@/lib/catalog';
import type { OrderStatus } from '@/app/api/order-status/route';
import { useCart } from './CartProvider';
import CheckoutSteps, { Spinner } from './CheckoutSteps';

const PHONE = '88116562';
const POLL_MS = 3000;
const POLL_LIMIT_MS = 2 * 60 * 1000;

type State = 'checking' | 'slow' | 'not_found' | 'error' | OrderStatus;
type Item = { id: string; name: string; variant: string; qty: number };

const BTN = 'inline-flex min-h-[52px] items-center justify-center rounded-[8px] border border-green bg-green px-6 py-3 text-[15px] font-bold text-white transition-[background-color] duration-200 hover:bg-[#1f3529]';
const BTN_OUTLINE = 'inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-[8px] border border-green bg-transparent px-6 py-3 text-[15px] font-bold text-green transition-[background-color] duration-200 hover:bg-[rgb(143_174_139/.2)]';

export default function OrderResult({ orderNo }: { orderNo: string }) {
  const { clear, open, getProduct } = useCart();
  const [state, setState] = useState<State>(orderNo ? 'checking' : 'not_found');
  const [order, setOrder] = useState<{ shortNo: number | null; amount: number; items: Item[] } | null>(null);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const copyTimer = useRef(0);
  const started = useRef(0);
  const cleared = useRef(false);

  const check = useCallback(() => {
    clearTimeout(timer.current);
    fetch('/api/order-status?order=' + encodeURIComponent(orderNo), { cache: 'no-store' })
      .then((res) => res.json().catch(() => ({})).then((data) => ({ code: res.status, data })))
      .then(({ code, data }) => {
        if (code === 404) return setState('not_found');
        if (code !== 200) throw new Error(String(code));
        setOrder({ shortNo: Number.isInteger(data.short_no) ? data.short_no : null, amount: data.amount, items: data.items });
        const status = data.status as OrderStatus;
        if ((status === 'paid' || status === 'verifying') && !cleared.current) {
          cleared.current = true;
          clear();
        }
        if (status === 'pending' || status === 'verifying') {
          if (Date.now() - started.current > POLL_LIMIT_MS) return setState(status === 'pending' ? 'slow' : 'verifying');
          setState(status);
          timer.current = window.setTimeout(check, POLL_MS);
          return;
        }
        setState(status);
      })
      .catch(() => {
        if (Date.now() - started.current > POLL_LIMIT_MS) return setState('error');
        timer.current = window.setTimeout(check, POLL_MS);
      });
  }, [orderNo, clear]);

  const restart = () => {
    started.current = Date.now();
    setState('checking');
    check();
  };

  useEffect(() => {
    if (!orderNo) return;
    started.current = Date.now();
    check();
    return () => { clearTimeout(timer.current); clearTimeout(copyTimer.current); };
  }, [orderNo, check]);

  // Хэрэглэгчид богино дугаар (№ 1024) харагдана; урт order_no нь зөвхөн хаягт (нууц түлхүүр)
  const shownNo = order?.shortNo != null ? String(order.shortNo) : orderNo;
  const copy = () => {
    navigator.clipboard?.writeText(shownNo).then(() => {
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
    }, () => { /* хуулах эрхгүй: дугаар дэлгэц дээр харагдсаар байна */ });
  };

  const view = VIEWS[state];
  const success = state === 'paid' || state === 'verifying';
  const waiting = state === 'checking' || state === 'pending';

  // «Дараа нь юу болох вэ»: бараа бүрийн тайлбар (давхардалгүй)
  const products = (order?.items ?? []).map((i) => getProduct(i.id)).filter((p) => p !== null);
  const afters = [...new Set(products.map((p) => p.after))];
  const byEmail = products.some((p) => p.fulfil === 'email');

  return (
    <div className="grid gap-5">
      <CheckoutSteps current={state === 'paid' ? 4 : STEP[state]} warn={WARN.includes(state)} className="mb-4 max-w-[440px]" />

      {(view.icon || waiting) && (
        <span
          className={`grid h-14 w-14 place-items-center rounded-full text-[26px] text-white ${waiting ? 'bg-[rgb(143_174_139/.3)] text-green' : view.icon === '✓' ? 'bg-green' : 'bg-[#b08a4a]'}`}
          aria-hidden="true"
        >
          {waiting ? <Spinner className="h-7 w-7" /> : view.icon}
        </span>
      )}
      <h1 className="text-[30px] font-bold leading-[1.25] tracking-[-.01em] text-ink max-sm:text-[25px]" aria-live="polite">{view.title}</h1>
      <p className="text-[16px] leading-[1.65]">{view.text}</p>

      {order && order.items.length > 0 && (
        // Баримт: захиалгын дугаар (хуулах товчтой), бараа, нийт дүн
        <div className="rounded-[12px] border border-line bg-[#fffef9] px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-line pb-3">
            <p className="text-[13px] text-label">
              Захиалгын дугаар
              <strong className="block text-[22px] font-bold tracking-[.02em] text-ink tabular-nums">№ {shownNo}</strong>
            </p>
            <button
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-[6px] rounded-full border border-line px-3 text-[13px] font-semibold text-green hover:border-green"
              type="button"
              onClick={copy}
            >
              {copied ? (
                <><svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 7.5 5.5 10.5 11.5 3.5" /></svg>Хуулагдлаа</>
              ) : (
                <><svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.5" /><path d="M10.5 5V3.5A1.5 1.5 0 0 0 9 2H3.5A1.5 1.5 0 0 0 2 3.5V9a1.5 1.5 0 0 0 1.5 1.5H5" /></svg>Хуулах</>
              )}
            </button>
            <span className="sr-only" aria-live="polite">{copied ? 'Захиалгын дугаар хуулагдлаа.' : ''}</span>
          </div>
          <ul className="grid gap-2 pt-3 text-[15px] leading-[1.5] text-ink">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between gap-4">
                <span>{item.name}{item.variant && <span className="block text-[13px] text-muted">{item.variant}</span>}</span>
                <span className="whitespace-nowrap tabular-nums">× {item.qty}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-baseline justify-between border-t border-line pt-3 text-[14px]">
            <span>Нийт дүн</span>
            <strong className="text-[20px] text-ink tabular-nums">{money(order.amount)}</strong>
          </p>
        </div>
      )}

      {success && afters.length > 0 && (
        <section className="rounded-[12px] bg-[rgb(143_174_139/.16)] px-5 py-4" aria-labelledby="after-title">
          <h2 className="text-[15px] font-bold text-ink" id="after-title">{byEmail ? 'Имэйлээ шалгаарай:' : 'Дараа нь юу болох вэ?'}</h2>
          <ol className="mt-2 grid gap-2 text-[15px] leading-[1.55]">
            {afters.map((text) => <Step key={text}>{text}</Step>)}
            {byEmail && <Step>Имэйлээ шалгаарай. Харагдахгүй байвал «Спам» хавтсыг шалгана уу.</Step>}
            <Step>Асуух зүйл байвал <a className="font-semibold text-green underline underline-offset-3" href={'tel:+976' + PHONE}>8811 6562</a> дугаараар холбогдоорой.</Step>
          </ol>
        </section>
      )}

      <div className="flex flex-wrap gap-3 pt-2">
        {(state === 'slow' || state === 'error') && <button className={BTN} type="button" onClick={restart}>Дахин шалгах</button>}
        {(state === 'cancelled' || state === 'expired') && <button className={BTN} type="button" onClick={open}>Сагсаа нээх</button>}
        {view.call && <a className={BTN_OUTLINE} href={'tel:+976' + PHONE}>{PHONE} руу залгах</a>}
        <a className={success ? BTN : BTN_OUTLINE} href="/">Нүүр хуудас руу буцах</a>
      </div>
    </div>
  );
}

function Step({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-[10px]">
      <svg className="mt-[5px] flex-none text-green" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 3l4 4-4 4" /></svg>
      <span>{children}</span>
    </li>
  );
}

/** Алхмын зам дээрх байрлал: 2 = Төлбөр, 3 = Баталгаа (төлөгдсөн бол 4 — бүгд ✓) */
const STEP: Record<State, number> = {
  checking: 3, pending: 3, paid: 4, verifying: 3, slow: 3, error: 3, not_found: 3, cancelled: 2, expired: 2
};
const WARN: State[] = ['slow', 'error', 'not_found', 'cancelled', 'expired'];

const VIEWS: Record<State, { title: string; text: string; icon?: string; call?: boolean }> = {
  checking: { title: 'Төлбөрийг шалгаж байна…', text: 'Түр хүлээнэ үү. Хэдэн секунд болно — энэ хуудсыг хаалгүй байгаарай.' },
  pending: { title: 'Төлбөрийг шалгаж байна…', text: 'Түр хүлээнэ үү. Хэдэн секунд болно — энэ хуудсыг хаалгүй байгаарай.' },
  paid: { icon: '✓', title: 'Төлбөр амжилттай төлөгдлөө.', text: 'Таны захиалга баталгаажлаа. Захиалгын дугаараа хадгалж аваарай.' },
  verifying: {
    icon: '…',
    title: 'Банкны шилжүүлгийг шалгаж байна.',
    text: 'Шилжүүлэг баталгаажмагц доорх мэдээлэл танд очно.',
    call: true
  },
  slow: {
    icon: '…',
    title: 'Төлбөр хараахан баталгаажаагүй байна.',
    text: 'Төлсөн бол хэдэн минутын дараа дахин шалгана уу. Асуудал гарвал бидэн рүү залгаарай.',
    call: true
  },
  cancelled: { title: 'Энэ захиалгын төлбөр хийгдээгүй байна.', text: 'Сагс тань хадгалагдсан тул дахин захиалж болно.' },
  expired: { title: 'Төлбөрийн хугацаа дууссан байна.', text: 'Сагс тань хадгалагдсан тул дахин захиалж болно.' },
  not_found: { title: 'Захиалга олдсонгүй.', text: 'Төлбөр төлсөн бол бидэн рүү залгаж захиалгаа шалгуулна уу.', call: true },
  error: { title: 'Төлбөрийг шалгаж чадсангүй.', text: 'Түр хүлээгээд дахин шалгана уу. Асуудал гарвал бидэн рүү залгаарай.', call: true }
};
