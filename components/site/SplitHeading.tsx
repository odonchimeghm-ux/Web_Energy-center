'use client';

// Гарчиг үг үгээр гарч ирнэ (хуучин site.js §1).
// Харагдах хуулбар нь aria-hidden, бүтэн текстийг .sr-only хуулбараар уншина.
// <br> болон өнгөт <span> зэрэг доторх элемент хадгалагдана.
import { Children, cloneElement, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { onceVisible, revealOn } from '@/lib/motion';

type Props = {
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
  children: ReactNode;
};

function splitWords(children: ReactNode, words: string[]): ReactNode {
  return Children.map(children, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      return String(child).split(/(\s+)/).map((part) => {
        if (!part) return null;
        if (/^\s+$/.test(part)) return ' ';
        const i = words.length;
        words.push(part);
        return <span key={i} className="w" style={{ '--i': i } as React.CSSProperties}>{part}</span>;
      });
    }
    if (isValidElement(child)) {
      const el = child as ReactElement<{ id?: string; children?: ReactNode }>;
      if (el.type === 'br') return el;
      return cloneElement(el, { id: undefined }, splitWords(el.props.children, words));
    }
    return child;
  });
}

export default function SplitHeading({ as: Tag = 'h2', id, className, children }: Props) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!ref.current || !revealOn()) return;
    return onceVisible(ref.current, () => setInView(true), { threshold: 0.1 });
  }, []);

  const words: string[] = [];
  const visual = splitWords(children, words);

  return (
    <Tag ref={ref} id={id} className={[className, inView ? 'is-split-in' : ''].filter(Boolean).join(' ')}>
      <span className="sr-only">{words.join(' ')}</span>
      <span className="split" aria-hidden="true">{visual}</span>
    </Tag>
  );
}
