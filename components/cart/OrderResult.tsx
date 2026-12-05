'use client';

// «Төлбөр амжилттай» хуудасны агуулга: Byl-ээс буцаж ирэхэд захиалгын төлөвийг
// /api/order-status-аар 3 секунд тутам шалгана (webhook хэдэн секунд хоцорч болно).
// Төлөгдсөн (эсвэл банкны шилжүүлэг шалгагдаж байгаа) бол сагсыг хоослоно.
import { useCallback, useEffect, useRef, useState } from 'react';
import { money } from '@/lib/catalog';
import type { OrderStatus } from '@/app/api/order-status/route';
import { useCart } from './CartProvider';

const PHONE = '88116562';
const POLL_MS = 3000;
const POLL_LIMIT_MS = 2 * 60 * 1000;

type State = 'checking' | 'slow' | 'not_found' | 'error' | OrderStatus;
type Item = { name: string; variant: string; qty: number };

const BTN = 'inline-flex min-h-[52px] items-center justify-center rounded-[8px] border border-green bg-green px-6 py-3 text-[15px] font-bold text-white transition-[background-color] duration-200 hover:bg-[#1f3529]';
const BTN_OUTLINE = 'inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-[8px] border border-green bg-transparent px-6 py-3 text-[15px] font-bold text-green transition-[background-color] duration-200 hover:bg-[rgb(143_174_139/.2)]';

export default function OrderResult({ orderNo }: { orderNo: string }) {
  const { clear, open } = useCart();
  const [state, setState] = useState<State>(orderNo ? 'checking' : 'not_found');
  const [order, setOrder] = useState<{ amount: number; items: Item[] } | null>(null);
  const timer = useRef(0);
  const started = useRef(0);
  const cleared = useRef(false);

  const check = useCallback(() => {
    clearTimeout(timer.current);
    fetch('/api/order-status?order=' + encodeURIComponent(orderNo), { cache: 'no-store' })
      .then((res) => res.json().catch(() => ({})).then((data) => ({ code: res.status, data })))
      .then(({ code, data }) => {
        if (code === 404) return setState('not_found');
        if (code !== 200) throw new Error(String(code));
        setOrder({ amount: data.amount, items: data.items });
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
    return () => clearTimeout(timer.current);
  }, [orderNo, check]);

  const view = VIEWS[state];

  return (
    <div className="grid gap-5">
      {view.icon && (
        <span className={`grid h-14 w-14 place-items-center rounded-full text-[26px] text-white ${view.icon === '✓' ? 'bg-green' : 'bg-[#b08a4a]'}`} aria-hidden="true">
          {view.icon}
        </span>
      )}
      <h1 className="text-[30px] font-bold leading-[1.25] tracking-[-.01em] text-ink max-sm:text-[25px]" aria-live="polite">{view.title}</h1>
      <p className="text-[16px] leading-[1.65]">{view.text}</p>

      {order && order.items.length > 0 && (
        <div className="rounded-[12px] border border-line bg-[#fffef9] px-5 py-4">
          <p className="pb-2 text-[13px] font-semibold text-label">Захиалга № {orderNo}</p>
          <ul className="grid gap-2 text-[15px] leading-[1.5] text-ink">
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

      <div className="flex flex-wrap gap-3 pt-2">
        {(state === 'slow' || state === 'error') && <button className={BTN} type="button" onClick={restart}>Дахин шалгах</button>}
        {(state === 'cancelled' || state === 'expired') && <button className={BTN} type="button" onClick={open}>Сагсаа нээх</button>}
        {view.call && <a className={BTN_OUTLINE} href={'tel:+976' + PHONE}>{PHONE} руу залгах</a>}
        <a className={state === 'paid' || state === 'verifying' ? BTN : BTN_OUTLINE} href="/">Нүүр хуудас руу</a>
      </div>
    </div>
  );
}

const VIEWS: Record<State, { title: string; text: string; icon?: string; call?: boolean }> = {
  checking: { title: 'Төлбөрийг шалгаж байна…', text: 'Түр хүлээнэ үү. Хэдэн секунд болно.' },
  pending: { title: 'Төлбөрийг шалгаж байна…', text: 'Түр хүлээнэ үү. Хэдэн секунд болно.' },
  paid: { icon: '✓', title: 'Төлбөр амжилттай төлөгдлөө.', text: 'Захиалгын талаар бид тантай удахгүй холбогдоно.' },
  verifying: {
    icon: '…',
    title: 'Банкны шилжүүлгийг шалгаж байна.',
    text: 'Шилжүүлэг баталгаажмагц бид тантай холбогдоно.',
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
