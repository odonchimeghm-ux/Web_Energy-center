// Давхарлан наалдах хэсгүүд (хуучин site.js §4). ≥1024px дээр .stack-layer бүр наалдаж,
// дараагийн ах дүү элемент нь дээгүүр нь хавтан болж гулсана. CSS нь globals.css-д.
import type { CSSProperties, ReactNode } from 'react';
export { default as StackController } from './StackController';

type Props = { className?: string; style?: CSSProperties; children: ReactNode; sheet?: boolean };

const cls = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');

/** Наалдаж, дараагийн хэсэгт бүрхэгдэх давхарга */
export function StackLayer({ className, sheet, ...rest }: Props) {
  return <div className={cls('stack-layer', sheet && 'stack-sheet', className)} {...rest} />;
}
/** Үлдсэн бүх хэсгийг агуулж, өмнөх давхаргын дээгүүр гарна */
export function StackRest({ className, ...rest }: Props) {
  return <div className={cls('stack-rest', className)} {...rest} />;
}
/** Сүүлийн, наалддаггүй хавтан */
export function StackCover({ className, sheet, ...rest }: Props) {
  return <div className={cls('stack-cover', sheet && 'stack-sheet', className)} {...rest} />;
}
