'use client';

// Хулганы заагчийг дагах гэрэлтэлт (хуучин site.js §5). Зөвхөн хулганатай төхөөрөмж дээр.
// Холбоос, товч дээр гэрэл томорч тодорно. Хүрээний гэрэлтэй карт (.spot-card) дээр унтарна.
import { useEffect, useRef } from 'react';
import { motionOK } from '@/lib/motion';

export default function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = ref.current;
    if (!glow || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let gx = -9999, gy = -9999, tx = gx, ty = gy, raf = 0;
    const follow = motionOK() ? 0.2 : 1; // хөдөлгөөн багасгах үед шууд дагана

    const move = () => {
      gx += (tx - gx) * follow;
      gy += (ty - gy) * follow;
      glow.style.transform = `translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0)`;
      raf = (Math.abs(tx - gx) > 0.3 || Math.abs(ty - gy) > 0.3) ? requestAnimationFrame(move) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!glow.classList.contains('is-on')) { gx = tx; gy = ty; glow.classList.add('is-on'); }
      const target = e.target as Element | null;
      glow.classList.toggle('is-active', !!target?.closest?.('a, button, summary, input, select, label'));
      // Хүрээний гэрэлтэй карт (SpotCard) дээр том гэрэл унтарна — хоёр гэрэл давхцахгүй
      glow.classList.toggle('is-muted', !!target?.closest?.('.spot-card'));
      if (!raf) raf = requestAnimationFrame(move);
    };
    const hide = () => glow.classList.remove('is-on');

    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('mouseleave', hide);
      window.removeEventListener('blur', hide);
    };
  }, []);

  return <div ref={ref} className="cursor-glow" aria-hidden="true" />;
}
