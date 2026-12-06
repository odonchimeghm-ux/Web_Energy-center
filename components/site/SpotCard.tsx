'use client';

// Хүрээний гэрэл (spotlight): хулганы ойролцоох картын хүрээ тодорно.
// Байрлалыг CSS хувьсагчаар (--spot-x, --spot-y, --spot-o) өгнө — React дахин зурахгүй.
// Хэв маяг нь app/globals.css-ийн .spot-card. Мэдрэгчтэй дэлгэц дээр ажиллахгүй.
// Ашиглагдаж буй газар: сургалтын «Өдөр тутмын амьдралд» 3 карт, дэлгүүрийн «Дэвтрийн дотор» 2 карт.
import type { PointerEvent, ReactNode } from 'react';

type Props = { className?: string; children: ReactNode };

function place(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const el = e.currentTarget;
  const b = el.getBoundingClientRect();
  el.style.setProperty('--spot-x', `${e.clientX - b.left}px`);
  el.style.setProperty('--spot-y', `${e.clientY - b.top}px`);
  el.style.setProperty('--spot-o', '1');
}

function hide(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.setProperty('--spot-o', '0');
}

export default function SpotCard({ className = '', children }: Props) {
  return (
    <article className={`spot-card ${className}`} onPointerEnter={place} onPointerMove={place} onPointerLeave={hide}>
      <span className="spot-card-glow" aria-hidden="true" />
      {children}
      <span className="spot-card-ring" aria-hidden="true" />
    </article>
  );
}
