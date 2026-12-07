'use client';

// Styleguide-ийн гарчгийн жагсаалт: том дэлгэцэнд зүүн талд наалдана, утсан дээр
// толгойн доор хэвтээ гүйлгэдэг мөр. Одоо уншиж буй хэсгийг тодруулна.
import { useEffect, useRef, useState } from 'react';

export const TOC = [
  ['principles', 'Зарчим'],
  ['brand', 'Брэнд'],
  ['color', 'Өнгө'],
  ['type', 'Үсэг'],
  ['spacing', 'Зай'],
  ['shape', 'Хэлбэр'],
  ['stroke', 'Шугам'],
  ['shade', 'Сүүдэр, бүрхүүл'],
  ['icons', 'Дүрс'],
  ['components', 'Компонент'],
  ['sections', 'Хэсгүүд'],
  ['motion', 'Хөдөлгөөн']
] as const;

export default function Toc() {
  const [active, setActive] = useState<string>(TOC[0][0]);

  useEffect(() => {
    const els = TOC.map(([id]) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    // Дэлгэцийн дээд 30%-ийг хамгийн сүүлд давсан хэсэг идэвхтэй
    const update = () => {
      const line = innerHeight * 0.3;
      let cur = els[0]?.id;
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) cur = els[els.length - 1]?.id;
      if (cur) setActive(cur);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update); };
  }, []);

  // Утсан дээр (хэвтээ мөр) идэвхтэй шошгыг мөрийн голд гүйлгэнэ; хуудас өөрөө хөдлөхгүй
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = listRef.current;
    const a = ol?.querySelector<HTMLElement>('[aria-current]');
    if (!ol || !a || ol.scrollWidth <= ol.clientWidth) return;
    ol.scrollTo({ left: a.offsetLeft - (ol.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <nav aria-label="Styleguide-ийн хэсгүүд" className="md:sticky md:top-[100px] md:self-start max-md:sticky max-md:top-[64px] max-md:z-10 max-md:-mx-(--gutter) max-md:border-b max-md:border-line max-md:bg-bg max-md:px-(--gutter)">
      <ol ref={listRef} className="relative flex flex-col gap-[2px] max-md:flex-row max-md:gap-1 max-md:overflow-x-auto max-md:py-2">
        {TOC.map(([id, label], i) => (
          <li key={id} className="max-md:flex-none">
            <a
              href={`#${id}`}
              aria-current={active === id ? 'true' : undefined}
              className="flex items-baseline gap-3 rounded-[8px] px-3 py-[7px] text-[14px] leading-[1.4] text-muted transition-colors duration-200 hover:text-ink aria-[current=true]:bg-surface-card aria-[current=true]:font-semibold aria-[current=true]:text-ink max-md:gap-2 max-md:whitespace-nowrap max-md:py-[6px] max-md:text-[13px]"
            >
              <span className="font-mono text-[11px] font-normal">{String(i + 1).padStart(2, '0')}</span>
              {label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
