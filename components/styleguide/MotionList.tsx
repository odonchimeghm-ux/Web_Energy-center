'use client';

// Сайт дээрх хөдөлгөөний бүртгэл: зориулалт ба хуудсаар шүүнэ.
// Нэг мөрөөс хэд хэдийг сонговол аль нэгд нь, өөр мөрүүдээс сонговол бүгдэд нь таарсныг харуулна.
import { useState } from 'react';
import { MOTIONS, type Motion } from './data';

const KINDS: Motion['kind'][] = ['Reveal', 'Шилжилт', 'Hover', 'Дарах хариу', 'Төлөв', 'Gallery', 'Дэвсгэр'];
const PAGES = ['Нүүр', 'Сургалт', 'Дэлгүүр', 'Уулзалт'];

const MONO = 'font-mono text-[12px] leading-[18px]';

function Chips({ label, options, value, onToggle }: { label: string; options: string[]; value: Set<string>; onToggle: (o: string) => void }) {
  return (
    <div className="grid grid-cols-[96px_1fr] items-start gap-3 max-sm:grid-cols-1 max-sm:gap-2">
      <p className="pt-[7px] text-[13px] text-muted">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value.has(o)}
            onClick={() => onToggle(o)}
            className="rounded-full border border-line-soft px-[14px] py-[5px] text-[14px] leading-[1.4] text-ink transition-colors duration-200 hover:border-green aria-pressed:border-green aria-pressed:bg-green aria-pressed:text-white"
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function Row({ m }: { m: Motion }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-x-8 gap-y-4 border-b border-line py-7 max-md:grid-cols-1">
      <div>
        <p className="text-[17px] leading-[1.35] font-semibold text-ink">{m.name}</p>
        <p className={`${MONO} pt-1 text-muted`}>{m.slug}</p>
        <p className="mt-3 inline-block rounded-full bg-surface-card px-[10px] py-[2px] text-[12px] leading-[1.6] text-green">{m.kind}</p>
        <p className="pt-3 text-[14px] leading-[1.55]">{m.desc}</p>
        {m.href && (
          <a className="mt-3 inline-flex text-[13px] text-ink underline underline-offset-3 hover:text-green" href={m.href}>
            Хуудсан дээр харах ↗
          </a>
        )}
      </div>
      <dl className="grid grid-cols-[92px_1fr] gap-x-4 gap-y-[10px] text-[13px] leading-[1.5]">
        <dt className="text-muted">Үүсгэгч</dt><dd>{m.trigger}</dd>
        <dt className="text-muted">Хуудас</dt><dd>{m.pages.join(', ')}</dd>
        <dt className="text-muted">Хаана</dt>
        <dd className={`${MONO} text-ink`}>{m.where.map((w) => <span key={w} className="block">{w}</span>)}</dd>
        <dt className="text-muted">Тохиргоо</dt><dd className={`${MONO} text-ink`}>{m.config}</dd>
        <dt className="text-muted">Reduced</dt><dd>{m.reduced}</dd>
      </dl>
    </li>
  );
}

export default function MotionList() {
  const [kinds, setKinds] = useState<Set<string>>(new Set());
  const [pages, setPages] = useState<Set<string>>(new Set());
  const toggle = (set: Set<string>, update: (s: Set<string>) => void) => (o: string) => {
    const next = new Set(set);
    if (next.has(o)) next.delete(o); else next.add(o);
    update(next);
  };

  const shown = MOTIONS.filter((m) =>
    (!kinds.size || kinds.has(m.kind)) && (!pages.size || m.pages.some((p) => pages.has(p)))
  );
  const macro = shown.filter((m) => m.scale === 'macro');
  const micro = shown.filter((m) => m.scale === 'micro');

  return (
    <div>
      <div className="grid gap-3">
        <Chips label="Зориулалт" options={KINDS} value={kinds} onToggle={toggle(kinds, setKinds)} />
        <Chips label="Хуудас" options={PAGES} value={pages} onToggle={toggle(pages, setPages)} />
      </div>
      <p className="flex items-center gap-4 pt-5 text-[13px] text-muted" aria-live="polite">
        {shown.length} / {MOTIONS.length} хөдөлгөөн
        {(kinds.size > 0 || pages.size > 0) && (
          <button type="button" className="text-ink underline underline-offset-3 hover:text-green" onClick={() => { setKinds(new Set()); setPages(new Set()); }}>
            Шүүлтүүр арилгах
          </button>
        )}
      </p>
      {macro.length > 0 && (
        <>
          <h3 className="pt-10 text-[15px] font-semibold text-ink">Macro · хуудас, хэсгийн түвшин: reveal, шилжилт, гүйлгэх</h3>
          <ul className="border-t border-line mt-4">{macro.map((m) => <Row key={m.slug} m={m} />)}</ul>
        </>
      )}
      {micro.length > 0 && (
        <>
          <h3 className="pt-10 text-[15px] font-semibold text-ink">Micro · нэг элементийн хариу: hover, дарах, төлөв</h3>
          <ul className="border-t border-line mt-4">{micro.map((m) => <Row key={m.slug} m={m} />)}</ul>
        </>
      )}
    </div>
  );
}
