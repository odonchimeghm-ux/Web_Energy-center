// Styleguide-ийн жижиг туслах компонентууд: хэсгийн гарчиг, өнгөний дээж, токены мөр.
import type { ReactNode } from 'react';
import { contrast, type Swatch } from './data';

export const MONO = 'font-mono text-[12px] leading-[18px]';
/** Тайлбар: Lora (сайтын serif), туслах өнгө */
export const LEAD = 'max-w-[68ch] font-serif text-[15px] leading-[1.6] text-muted';

export function Section({ id, n, title, children }: { id: string; n: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-[110px] pt-[120px] max-md:pt-20" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="flex items-baseline gap-4 border-b border-line pb-6 text-[32px] leading-[1.2] font-semibold tracking-[-.02em] text-ink">
        <span className={`${MONO} font-normal text-muted`}>{n}</span>
        {title}
      </h2>
      <div className="pt-8 [&>h3:first-child]:pt-0">{children}</div>
    </section>
  );
}

export function Sub({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return (
    <h3 className="pt-12 pb-5 text-[19px] leading-[1.4] font-semibold tracking-[-.01em] text-ink">
      {children}
      {note && <span className={`${MONO} ml-2 font-semibold text-body`}>· {note}</span>}
    </h3>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-[4px] bg-surface-card px-1 py-px font-mono text-[.86em] text-ink">{children}</code>;
}

/** Өнгөний дээж: хайрцаг, токен, hex · харьцаа, хэрэглээ */
export function SwatchCard({ s, bg }: { s: Swatch; bg: string }) {
  return (
    <li className="min-w-0">
      <span className="block h-[72px] rounded-[8px] border border-[rgb(38_56_45/.1)]" style={{ background: s.hex }} />
      <p className={`${MONO} truncate pt-3 text-ink`} title={s.token}>{s.token}</p>
      <p className={`${MONO} text-body`}>
        {s.hex} · {contrast(s.hex, s.on ?? bg)}
      </p>
      <p className="pt-1 text-[13px] leading-[1.45] text-muted">{s.use}</p>
    </li>
  );
}

export function SwatchGrid({ items, bg, panel }: { items: Swatch[]; bg: string; panel?: string }) {
  return (
    <ul
      className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-6 rounded-[14px] border border-line p-6 max-sm:grid-cols-2 max-sm:p-4"
      style={{ background: panel ?? '#fff' }}
    >
      {items.map((s) => <SwatchCard key={s.token + s.hex} s={s} bg={bg} />)}
    </ul>
  );
}

/** Токены хүснэгтийн мөр: нэр | утга | хэрэглээ */
export function TokenRows({ rows }: { rows: { token: string; value: string; use: string }[] }) {
  return (
    <dl className="border-t border-line">
      {rows.map((r) => (
        <div key={r.token} className="grid grid-cols-[200px_1fr] gap-x-6 gap-y-1 border-b border-line py-4 max-sm:grid-cols-1">
          <dt className={`${MONO} text-ink`}>{r.token}</dt>
          <dd>
            <span className={`${MONO} text-ink`}>{r.value}</span>
            <span className="block pt-1 text-[14px] leading-[1.5] text-muted">{r.use}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Жишээ + тайлбар бүхий жижиг карт (шугам, сүүдэр) */
export function Tile({ title, spec, text, stage, stageClass }: { title: string; spec: ReactNode; text: string; stage: ReactNode; stageClass?: string }) {
  return (
    <li>
      <div className={`grid h-[132px] place-items-center overflow-hidden rounded-[12px] ${stageClass ?? 'bg-surface-card'}`}>{stage}</div>
      <p className="pt-4 text-[15px] leading-[1.4] font-semibold text-ink">{title}</p>
      <p className={`${MONO} pt-1 text-body`}>{spec}</p>
      <p className="pt-1 text-[13px] leading-[1.45] text-muted">{text}</p>
    </li>
  );
}
