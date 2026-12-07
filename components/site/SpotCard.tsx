'use client';

// Хүрээний гэрэл (spotlight): хулганы ойролцоох картын хүрээ тодорч, дотор нь бүдэг туяа үүснэ.
// Байрлалыг CSS хувьсагчаар (--spot-x, --spot-y, --spot-o) өгнө — React дахин зурахгүй.
// Хэв маяг нь app/globals.css-ийн .spot-card. Мэдрэгчтэй дэлгэц дээр ажиллахгүй.
//
// Хоёр янзаар ашиглана:
//  • <SpotCard className="…">…</SpotCard> — шинэ <article> карт.
//  • Байгаа элемент (Reveal, div): түүнд "spot-card" класс нэмээд дотор нь <SpotLight />.
// Ашиглагдаж буй газар: сургалтын «Өдөр тутмын амьдралд» 3 карт; дэлгүүрийн номын карт,
// «Танд өгөх бэлэг» карт, «Дэвтрийн дотор» 2 карт.
import { useEffect, useRef, type ReactNode } from 'react';

export function SpotLight() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const card = ref.current?.parentElement;
    if (!card || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const place = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const b = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${e.clientX - b.left}px`);
      card.style.setProperty('--spot-y', `${e.clientY - b.top}px`);
      card.style.setProperty('--spot-o', '1');
    };
    const hide = () => card.style.setProperty('--spot-o', '0');

    card.addEventListener('pointerenter', place);
    card.addEventListener('pointermove', place, { passive: true });
    card.addEventListener('pointerleave', hide);
    return () => {
      card.removeEventListener('pointerenter', place);
      card.removeEventListener('pointermove', place);
      card.removeEventListener('pointerleave', hide);
    };
  }, []);

  return (
    <>
      <span ref={ref} className="spot-card-glow" aria-hidden="true" />
      <span className="spot-card-ring" aria-hidden="true" />
    </>
  );
}

export default function SpotCard({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <article className={`spot-card ${className}`}>
      {children}
      <SpotLight />
    </article>
  );
}
