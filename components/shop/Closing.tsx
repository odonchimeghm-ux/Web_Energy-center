// Төгсгөл: бараан ногоон том хавтан, нахиа, гарчиг, 2 товч.
import Contour from '@/components/site/Contour';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import { S_EYEBROW_BASE, S_TITLE_BASE } from './type';

// Нахианы 5 хэсэг 65 × 66 хайрцаг дотор (Figma-ийн байрлал)
const SPROUT = [
  { n: 1, w: 17.55, h: 58.9091, pos: 'left-[31.2px] top-[6.55px]' },
  { n: 2, w: 22.75, h: 18.4604, pos: 'left-[13px] top-[22.25px]' },
  { n: 3, w: 15.4627, h: 21.6, pos: 'left-[40.08px] top-[7.2px]' },
  { n: 4, w: 24.05, h: 17.7551, pos: 'left-[7.8px] top-[39.23px]' },
  { n: 5, w: 25.35, h: 14.7675, pos: 'left-[33.8px] top-[37.12px]' }
];

export default function Closing() {
  return (
    <Reveal
      className="reveal-ease relative isolate mx-4 flex flex-col items-center overflow-clip rounded-[20px] [background:radial-gradient(circle_at_88%_10%,rgba(216,223,208,.12),transparent_45%),radial-gradient(circle_at_6%_100%,rgba(124,149,125,.22),transparent_50%),var(--color-green-deep)] px-6 pt-[88px] pb-24 text-center text-[#e5eadf] max-md:pt-16 max-md:pb-[72px] max-sm:mx-3 [&_:focus-visible]:outline-[#f4f6ee]"
      aria-labelledby="s-closing-title"
    >
      <Contour seed={3.3} className="text-[rgb(255_255_255/.08)]" />
      <span className="relative mb-[26px] h-[66px] w-[65px]" aria-hidden="true">
        {SPROUT.map((p) => (
          <img
            key={p.n}
            className={`absolute max-w-none ${p.pos} [filter:brightness(1.55)_saturate(.9)]`}
            src={`/assets/shop/sprout-${p.n}.svg`}
            alt=""
            width={p.w}
            height={p.h}
          />
        ))}
      </span>
      <p className={`${S_EYEBROW_BASE} text-[#c9d4c6]`}>ӨӨРТӨӨ ЗОРИУЛСАН ОРОН ЗАЙ</p>
      <SplitHeading id="s-closing-title" className={`${S_TITLE_BASE} mt-4 text-[length:clamp(22px,2.25vw,30px)] leading-[1.6] text-white`}>
        Бүхнийг нэг дор өөрчлөх гэж яарахгүй.<br /><span className="text-[#cfe3b8]">Өөртөө цаг гаргахаас эхэлье.</span>
      </SplitHeading>
      <div className="mt-[25px] flex flex-wrap justify-center gap-3 max-sm:flex-col max-sm:self-stretch">
        <a className="s-btn s-btn-light" href="/surgalt">Амьсгалын сургалт үзэх</a>
        <a className="s-btn s-btn-outline s-btn-outline-light" href="/">Сэтгэл зүйн зөвлөгөө</a>
      </div>
    </Reveal>
  );
}
