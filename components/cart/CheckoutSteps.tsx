// Захиалгын алхмын зам: Сагс → Мэдээлэл → Төлбөр (Byl) → Баталгаажилт.
// Хэрэглэгч хаана явааг, хэдэн алхам үлдсэнийг харуулна (сагсны цонх, «Төлбөр амжилттай» хуудас).
// current: одоогийн алхам (0–3); 4 бол бүх алхам дууссан. warn: одоогийн алхамд асуудал (цуцалсан г.м.).

const STEPS = ['Сагс', 'Мэдээлэл', 'Төлбөр', 'Баталгаажилт'];

export default function CheckoutSteps({ current, warn = false, className = '' }: { current: number; warn?: boolean; className?: string }) {
  return (
    <ol className={`grid grid-cols-4 ${className}`} aria-label="Захиалгын алхам">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="relative flex flex-col items-center gap-[6px] text-center" aria-current={active ? 'step' : undefined}>
            {i > 0 && (
              <span
                className={`absolute top-[13px] right-[calc(50%+18px)] left-[calc(-50%+18px)] h-[2px] rounded-full ${i <= current ? 'bg-green' : 'bg-line'}`}
                aria-hidden="true"
              />
            )}
            <span
              className={`grid h-7 w-7 place-items-center rounded-full text-[13px] font-bold tabular-nums ${
                done
                  ? 'bg-green text-white'
                  : active
                    ? warn ? 'border-2 border-[#b08a4a] bg-[#fffef9] text-[#8a6a2f]' : 'border-2 border-green bg-[#fffef9] text-green'
                    : 'border border-[#c9d3c5] text-muted'
              }`}
              aria-hidden="true"
            >
              {done ? (
                <svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7.5 5.5 10.5 11.5 3.5" /></svg>
              ) : warn && active ? '!' : i + 1}
            </span>
            <span className={`text-[12px] leading-[1.3] ${active ? 'font-bold text-ink' : done ? 'text-body' : 'text-muted'}`}>
              {label}
              <span className="sr-only">{done ? ' — дууссан' : active ? ' — одоогийн алхам' : ''}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Ачаалж байгааг харуулах эргэлддэг дугуй (хөдөлгөөн багасгах тохиргоотой үед зогсоно) */
export function Spinner({ className = 'h-[18px] w-[18px]' }: { className?: string }) {
  return (
    <svg className={`${className} animate-spin motion-reduce:animate-none`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
