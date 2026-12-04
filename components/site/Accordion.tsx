// Нээж хаадаг хэсэг (details/summary). "+" тэмдэг нээгдэхэд 45° эргэнэ.
import type { ReactNode } from 'react';

const SIZES = {
  // Танилцуулга хэсгийн том accordion
  lg: {
    summary: 'py-[15px] text-[16px] font-[650] leading-[26.4px] text-ink',
    plus: 'text-[23px] leading-[23px]',
    body: 'max-w-[65ch] pb-4 pr-[26px] text-[14px] leading-[23.1px]'
  },
  // Үйлчилгээний карт доторх: Lora налуу гарчиг
  sm: {
    summary: 'py-[7px] font-serif text-[15px] font-normal italic leading-[21.45px] text-green',
    plus: 'font-sans text-[18px] not-italic leading-[18px]',
    body: 'max-w-[65ch] pt-2 text-[14px] leading-[24.5px]'
  },
  // Түгээмэл асуулт
  faq: {
    summary: 'py-5 text-[15px] font-[650] leading-[22.5px] text-ink',
    plus: 'text-[23px] leading-[23px]',
    body: 'max-w-[65ch] pb-[22px] pr-[26px] text-[14px] leading-[25.2px] max-sm:pr-0'
  }
} as const;

type Props = {
  size: keyof typeof SIZES;
  summary: ReactNode;
  className?: string;
  /** Биеийг өөрөө бүрдүүлэх бол (жишээ нь боловсролын хүснэгт) */
  raw?: boolean;
  children: ReactNode;
};

export default function Accordion({ size, summary, className, raw, children }: Props) {
  const s = SIZES[size];
  return (
    <details className={className}>
      <summary className={`flex items-center justify-between gap-4 ${s.summary}`}>
        {summary} <span className={`plus flex-none font-normal text-plus ${s.plus}`} aria-hidden="true">+</span>
      </summary>
      {raw ? children : (
        <div className={`${s.body} [&_a]:font-semibold [&_a]:text-green [&_a]:underline [&_a]:underline-offset-2 [&>p+p]:pt-2`}>
          {children}
        </div>
      )}
    </details>
  );
}
