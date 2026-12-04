// Жижиг том үсэгтэй гарчиг, өмнөө богино зураастай (хуучин .eyebrow)
import type { ReactNode } from 'react';

export default function Eyebrow({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <p className={`flex items-center gap-[9px] text-[12px] font-[750] leading-[18.15px] tracking-[1.7px] before:h-px before:w-[17px] before:flex-none before:bg-eyebrow-line before:content-[''] ${dark ? 'text-body' : 'text-eyebrow'}`}>
      {children}
    </p>
  );
}
