'use client';

// «Таныг сонсъё» (үнэ төлбөргүй) уулзалтын цаг захиалагдмагц Cal-ийн цонх хаагдаж энэ мэдэгдэл гарна.
// CalButton (components/site/CalButton.tsx) FREE_BOOKED_EVENT-ийг window дээр илгээнэ.
// Бүх хуудсанд нэг удаа (app/layout.tsx) байрлана.
import { useEffect, useRef } from 'react';

export const FREE_BOOKED_EVENT = 'energy:free-booked';

export default function CalBookedNotice() {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const open = () => { if (!dialog.current?.open) dialog.current?.showModal(); };
    window.addEventListener(FREE_BOOKED_EVENT, open);
    return () => window.removeEventListener(FREE_BOOKED_EVENT, open);
  }, []);

  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="m-auto w-[min(440px,calc(100vw-32px))] rounded-[18px] border-0 bg-bg p-0 font-sans text-ink shadow-[0_24px_48px_-24px_rgb(19_32_26/.45)] backdrop:bg-[rgb(19_32_26/.42)]"
      aria-labelledby="cal-booked-title"
      aria-describedby="cal-booked-text"
      onClick={(e) => { if (e.target === dialog.current) close(); /* ар талын бүрхүүл */ }}
    >
      <div className="relative px-7 pt-8 pb-8 max-sm:px-5">
        <button
          className="absolute top-3 right-3 grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-ink hover:bg-[rgb(143_174_139/.2)]"
          type="button"
          aria-label="Хаах"
          onClick={close}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15" /></svg>
        </button>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-green text-white" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7.5 5.5 10.5 11.5 3.5" /></svg>
        </span>
        <h2 id="cal-booked-title" className="pt-5 text-[24px] font-semibold leading-[1.25] tracking-[-.01em]">Баярлалаа.</h2>
        <p id="cal-booked-text" className="pt-2 text-[16px] leading-[1.6] text-body">
          Таны цаг баталгаажлаа. Имэйлээр нь уулзалтын линк илгээгдсэн. Та линкээ дараад цагтаа ороод ирээрэй.
        </p>
      </div>
    </dialog>
  );
}
