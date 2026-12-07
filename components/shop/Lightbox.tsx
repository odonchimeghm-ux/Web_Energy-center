'use client';

// Томруулж үзэх цонх (хуучин shop.js §3). data-zoom="#зургийн-id" бүхий товч дарахад
// тухайн зургийг <dialog> дотор томоор харуулна. Зургийн гадна дарахад хаагдана.
import { useEffect, useRef } from 'react';

export default function Lightbox() {
  const dialog = useRef<HTMLDialogElement>(null);
  const big = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d || typeof d.showModal !== 'function') return;
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as Element).closest?.<HTMLElement>('[data-zoom]');
      if (!btn) return;
      const img = document.querySelector<HTMLImageElement>(btn.dataset.zoom!);
      if (!img || !big.current) return;
      // Нээгдэх агшинд зураг бэлэн байхын тулд шууд онооно
      big.current.src = img.currentSrc || img.src;
      big.current.alt = img.alt;
      d.showModal();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <dialog
      ref={dialog}
      className="s-lightbox"
      id="s-lightbox"
      aria-label="Томруулсан зураг"
      onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
    >
      <img ref={big} alt="" />
      <button
        className="absolute top-[10px] right-[10px] h-10 w-10 cursor-pointer rounded-full border-0 bg-[rgba(255,254,245,.93)] font-manrope text-[26px] leading-10 font-normal text-[#243f35] hover:bg-white"
        type="button"
        aria-label="Хаах"
        onClick={() => dialog.current?.close()}
      >
        ×
      </button>
    </dialog>
  );
}
