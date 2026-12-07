'use client';

// Дэвтрийн галерей (хуучин shop.js §2): жижиг зураг дарахад гол зураг бүдгэрч солигдоно.
import { useRef, useState } from 'react';
import { motionOK } from '@/lib/motion';
import ZoomIcon from './ZoomIcon';
import { S_ZOOM_MARK } from './type';

const SHOTS = [
  { label: 'Хавтас', thumb: 'thumb-cover.png', src: 'journal-main.png', alt: 'Project 90 days дэвтрийн пастель өнгөтэй хавтас, спираль нуруу' },
  { label: 'Тэнцвэр', thumb: 'thumb-balance.png', src: 'inside-balance.png', alt: 'Аз жаргалтай амьдралын тэнцвэрийг үнэлэх хүрд дасгал' },
  { label: 'Зураглал', thumb: 'thumb-map.png', src: 'inside-mindmap.png', alt: 'Зорилго, төслөө mind map хэлбэрээр төлөвлөх хуудас' },
  { label: 'Дадал', thumb: 'thumb-habit.png', src: 'thumb-habit.png', alt: 'Дадал хөтлөх хуудас' }
];
const DIR = '/assets/shop/';

export default function Gallery() {
  const [pressed, setPressed] = useState(0); // товч дээр шууд харагдах сонголт
  const [shown, setShown] = useState(0);     // гол зурагт харагдаж буй зураг
  const [swapping, setSwapping] = useState(false);
  const timer = useRef(0);

  function pick(i: number) {
    if (i === pressed) return;
    setPressed(i);
    clearTimeout(timer.current);
    if (motionOK()) {
      setSwapping(true);
      timer.current = window.setTimeout(() => { setShown(i); setSwapping(false); }, 200);
    } else {
      setShown(i);
    }
  }

  const main = SHOTS[shown];
  return (
    <div className="rounded-[22px] border border-[#d7e0cf] bg-[rgba(255,255,255,.5)] px-[10px] pt-[10px] pb-1 max-md:max-w-[545px]">
      <div className="s-gallery-main relative aspect-[545/588.59] overflow-hidden rounded-[14px] bg-[#d1c2a7]">
        <img
          id="s-gallery-img"
          className={['h-full w-full object-cover object-top', swapping && 'is-swapping'].filter(Boolean).join(' ')}
          src={DIR + main.src}
          alt={main.alt}
          width={545}
          height={589}
        />
        {/* Доорх картуудтай ижил томруулах тэмдэг */}
        <button
          className={`${S_ZOOM_MARK} cursor-zoom-in border-0 p-0 hover:bg-[#2b503e] hover:text-white`}
          type="button"
          data-zoom="#s-gallery-img"
          aria-label="Зургийг томруулах"
        >
          <ZoomIcon />
        </button>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2 max-sm:gap-[6px]" role="group" aria-label="Дэвтрийн зургууд">
        {SHOTS.map((s, i) => (
          <button
            key={s.label}
            className="s-thumb relative block cursor-pointer rounded-[8px] border border-transparent bg-transparent px-[5px] pt-[5px] pb-2 text-center font-manrope text-[12px] leading-[22.2px] font-normal text-[#6e7f65] transition-[background-color,border-color,color] duration-200 ease-[ease] hover:border-[#c6d0bb] hover:text-[#254a35] aria-pressed:border-[#92a17a] aria-pressed:bg-[#fffaf1] aria-pressed:text-[#254a35] max-sm:px-1 max-sm:pt-1 max-sm:pb-[6px]"
            type="button"
            aria-pressed={i === pressed}
            onClick={() => pick(i)}
          >
            <img className="mb-[3px] h-20 w-full rounded-[4px] object-cover max-sm:h-14" src={DIR + s.thumb} alt="" width={117} height={80} />
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
