'use client';

// Тоон үзүүлэлт харагдах үед 0-ээс бодит утга хүртэл өснө (хуучин site.js §2).
// HTML-д эцсийн тоо хэвээр; "58.4%", "30<small>мин</small>" мэт бүтэц хадгалагдана.
// Харагдах үед контейнерт .is-counted нэмэгдэнэ (bar-ууд хамт өснө).
import { useEffect, useRef, type ElementType, type ReactNode } from 'react';
import { clamp, onceVisible, revealOn } from '@/lib/motion';

type Props = {
  selector: string;
  /** Контейнерийн элемент (өгөгдмөл div) */
  as?: ElementType;
  className?: string;
  children: ReactNode;
  [attr: string]: unknown;
};

export default function CountUp({ selector, as: Tag = 'div', className, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const group = ref.current;
    if (!group || !revealOn()) return;

    const items: { node: Text; text: string; render: (e: number) => string }[] = [];
    group.querySelectorAll(selector).forEach((el) => {
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
        const text = node.nodeValue || '';
        const parts = text.split(/(\d+(?:\.\d+)?)/);
        if (parts.length < 2) continue;
        const render = (e: number) => parts.map((p, i) => {
          if (i % 2 === 0) return p;
          const dec = (p.split('.')[1] || '').length;
          return (parseFloat(p) * e).toFixed(dec);
        }).join('');
        items.push({ node, text, render });
      }
    });
    items.forEach((n) => { n.node.nodeValue = n.render(0); });

    let raf = 0;
    const stop = onceVisible(group, () => {
      group.classList.add('is-counted');
      const start = performance.now();
      const frame = (now: number) => {
        const t = clamp((now - start) / 700, 0, 1);
        const e = 1 - Math.pow(1 - t, 3);
        items.forEach((n) => { n.node.nodeValue = t < 1 ? n.render(e) : n.text; });
        if (t < 1) raf = requestAnimationFrame(frame);
      };
      frame(start);
    }, { threshold: 0.35 });

    return () => {
      stop();
      cancelAnimationFrame(raf);
      items.forEach((n) => { n.node.nodeValue = n.text; });
    };
  }, [selector]);

  return <Tag ref={ref} className={className} {...rest}>{children}</Tag>;
}
