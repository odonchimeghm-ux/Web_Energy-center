'use client';

// Header-ийн сагсны товч: барааны тоо, нэмэхэд «үсрэх» хөдөлгөөн. JS ачаалагдтал нуугдмал.
import { useEffect, useRef } from 'react';
import { useCart } from './CartProvider';

export default function CartToggle({ className = '' }: { className?: string }) {
  const { ready, count, bump, open } = useCart();
  const ref = useRef<HTMLButtonElement>(null);

  // Хөдөлгөөнийг дахин эхлүүлэхийн тулд классыг хасаад reflow хийж буцааж нэмнэ
  useEffect(() => {
    const el = ref.current;
    if (!bump || !el) return;
    el.classList.remove('is-bumped');
    void el.offsetWidth;
    el.classList.add('is-bumped');
  }, [bump]);

  return (
    <button
      ref={ref}
      className={`cart-toggle relative inline-grid h-[42px] w-[42px] flex-none cursor-pointer place-items-center rounded-[6px] border-0 bg-green p-0 text-white transition-[background-color] duration-200 ease-[ease] hover:bg-[#1f3529] ${className}`}
      type="button"
      aria-label={count ? `Сагс, ${count} бараа` : 'Сагс хоосон'}
      aria-haspopup="dialog"
      aria-controls="cart-drawer"
      hidden={!ready}
      onClick={open}
    >
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 3.5h2.4l2.5 11a1.5 1.5 0 0 0 1.5 1.2h8.4a1.5 1.5 0 0 0 1.5-1.1L21 7.5H5.8" /><circle cx="9.5" cy="19.5" r="1.4" /><circle cx="17" cy="19.5" r="1.4" /></svg>
      {count > 0 && (
        <span
          className="absolute -top-[5px] -right-[5px] grid h-[19px] min-w-[19px] place-items-center rounded-full border-[1.5px] border-green bg-white px-[5px] text-[10.5px] font-bold leading-none text-green tabular-nums"
          aria-hidden="true"
        >
          {count}
        </span>
      )}
    </button>
  );
}
