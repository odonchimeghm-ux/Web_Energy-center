import { StackLayer } from '@/components/site/Stack';

const FACTS = [
  { icon: '◷', title: '60–90 минут', text: 'Уулзалтын хугацаа' },
  { icon: '◇', title: 'Зөвлөгөөний төрөл', text: 'Ганцаарчилсан, хосын, өсвөр насны' },
  { icon: '◎', title: 'Онлайн · Танхим', text: 'Өөрт тохирох сонголт' }
];

export default function Facts() {
  return (
    <StackLayer className="lg:stack:origin-top lg:stack:pb-2 lg:stack:shadow-[0_-18px_32px_-28px_rgb(38_56_45/.45)]">
      <div className="wrap">
        <ul className="grid grid-cols-[373.5fr_418.33fr_336.17fr] rounded-[10px] bg-surface-facts px-7 py-[22px] max-md:grid-cols-1 max-md:gap-[14px] max-md:p-5">
          {FACTS.map((f) => (
            <li key={f.title} className="flex items-center gap-[13px] px-[22px] first:pl-0 not-first:border-l not-first:border-line max-md:p-0 max-md:not-first:border-t max-md:not-first:border-l-0 max-md:not-first:pt-[14px]">
              <span className="text-[26px] leading-[26px] text-symbol" aria-hidden="true">{f.icon}</span>
              <span>
                <strong className="block text-[15px] leading-[21px] text-ink">{f.title}</strong>
                <small className="block pt-1 text-[12px] leading-[16.8px] text-muted">{f.text}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </StackLayer>
  );
}
