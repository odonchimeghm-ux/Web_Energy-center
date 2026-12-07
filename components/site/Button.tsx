// Огтолсон булантай товч (CSS нь globals.css .btn). Сум нь hover үед 4px баруун тийш.
import type { AnchorHTMLAttributes, ReactNode } from 'react';

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className' | 'children'> & {
  href: string;
  variant?: 'primary' | 'light' | 'outline';
  /** Сумны өнгө: цайвар дэвсгэр дээр "dark", бараан дээр "light" */
  arrow?: 'light' | 'dark';
  className?: string;
  children: ReactNode;
};

/** Бусад шинж (target, data-* г.м.) <a>-д шууд дамжина */
export default function Button({ href, variant = 'primary', arrow, className, children, ...rest }: Props) {
  const icon = arrow ?? (variant === 'light' ? 'dark' : 'light');
  return (
    <a className={`btn btn-${variant} ${className ?? ''}`} href={href} {...rest}>
      {children}
      <img src={`/assets/icons/arrow-${icon}.svg`} alt="" width={14} height={14} />
    </a>
  );
}

/** Энгийн холбоос + сум (хуучин .text-link) */
export function TextLink({ href, className, children, external }: { href: string; className?: string; children: ReactNode; external?: boolean }) {
  return (
    <a
      className={`inline-flex items-center gap-2 text-[14px] font-[650] leading-[23.1px] text-green hover:underline hover:underline-offset-3 ${className ?? ''}`}
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener' } : {})}
    >
      {children}
      <img src="/assets/icons/arrow-dark.svg" alt="" width={14} height={14} />
    </a>
  );
}
