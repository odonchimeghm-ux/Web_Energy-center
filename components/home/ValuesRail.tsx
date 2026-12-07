'use client';

// Үнэ цэнийн картууд ээлжлэн зүүн/баруун, дунд нь scroll дагаж дүүрэх босоо шугам (хуучин script.js §2).
// Mobile дээр шугам зүүн талд. Хөдөлгөөн багасгах үед бүх тэмдэг шууд дүүрсэн.
import { useEffect, useRef, useState } from 'react';
import { clamp, hasIO, motionOK, onScroll } from '@/lib/motion';

const PLACE = [
  'col-start-1 row-[1/span_2] before:left-full',
  'col-start-2 row-[2/span_2] before:right-full',
  'col-start-1 row-[3/span_2] before:left-full',
  'col-start-2 row-[4/span_2] before:right-full'
];

export default function ValuesRail({ items }: { items: { title: string; text: string }[] }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [reached, setReached] = useState<boolean[]>(() => items.map(() => false));

  useEffect(() => {
    const grid = gridRef.current;
    const rail = railRef.current;
    if (!grid || !rail) return;
    if (!motionOK()) { setReached(items.map(() => true)); return; }

    let active = false;
    const update = () => {
      if (!active) return;
      const r = rail.getBoundingClientRect();
      const reach = innerHeight * 0.6 - r.top;
      rail.style.setProperty('--rail', clamp(reach / r.height, 0, 1).toFixed(4));
      const next = itemRefs.current.map((v) => !!v && reach >= v.getBoundingClientRect().top + 39 - r.top);
      setReached((prev) => (prev.every((p, i) => p === next[i]) ? prev : next));
    };
    rail.style.setProperty('--rail', '0');
    const off = onScroll(update);
    let io: IntersectionObserver | null = null;
    if (hasIO()) {
      io = new IntersectionObserver((entries) => { active = entries[0].isIntersecting; update(); });
      io.observe(grid);
    } else {
      active = true;
      update();
    }
    return () => { off(); io?.disconnect(); };
  }, [items]);

  return (
    <div ref={gridRef} className="relative grid grid-cols-2 gap-x-[88px] gap-y-6 pt-7 max-md:grid-cols-1 max-md:gap-y-4 max-md:pl-[30px] max-sm:pl-[22px]">
      <div ref={railRef} className="absolute top-7 bottom-0 left-1/2 w-px -translate-x-1/2 bg-line-soft [--rail:1] max-md:left-1.5 max-md:translate-x-0 max-sm:left-1" aria-hidden="true">
        <span className="absolute inset-0 origin-top scale-y-(--rail) bg-green" />
        <span className="absolute top-[calc(var(--rail)*100%)] left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 bg-green" />
      </div>
      {items.map((v, i) => (
        <article
          key={v.title}
          ref={(el) => { itemRefs.current[i] = el; }}
          className={`relative self-start rounded-xl border border-[#d3dccd] bg-surface-faq px-[26px] pt-6 pb-[26px] before:absolute before:top-[39px] before:h-px before:w-11 before:transition-colors before:duration-250 before:ease-spring before:content-[''] max-md:col-start-1 max-md:row-auto max-md:before:right-full max-md:before:left-auto max-md:before:w-6 max-sm:px-[18px] max-sm:pt-5 max-sm:pb-[22px] max-sm:before:w-[18px] ${PLACE[i]} ${reached[i] ? 'before:bg-green' : 'before:bg-line-soft'}`}
        >
          <span className={`grid h-[30px] w-[30px] place-items-center rounded-full border text-[10px] leading-[16.5px] font-[650] transition-colors duration-250 ease-spring ${reached[i] ? 'border-green bg-green text-white' : 'border-[#aebfaa] text-label'}`}>
            {String(i + 1).padStart(2, '0')}
          </span>
          <h3 className="max-w-[440px] pt-2.5 font-serif text-[27px] leading-[32.4px] font-normal tracking-[-0.945px] text-ink">{v.title}</h3>
          <p className="max-w-[65ch] pt-3 text-[16px] leading-[27px]">{v.text}</p>
        </article>
      ))}
    </div>
  );
}
