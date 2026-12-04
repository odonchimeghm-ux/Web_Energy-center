'use client';

// Хэсэг харагдах үед аажмаар тодорно (хуучин script.js §1). .reveal / .is-visible нь globals.css-д.
import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import { revealOn } from '@/lib/motion';

type Props = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  [attr: string]: unknown;
};

export default function Reveal({ as: Tag = 'section', className, children, ...rest }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !revealOn()) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { setVisible(true); io.disconnect(); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={['reveal', className, visible ? 'is-visible' : ''].filter(Boolean).join(' ')} {...rest}>
      {children}
    </Tag>
  );
}
