'use client';

// 7 хоногийн хөтөлбөрийн таб (хуучин training.js §2). ←/→, Home, End товчоор шилжинэ.
import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';

// 1-р өдрийн текст Figma-аас. 2–7-р өдрийн текст нь ноорог —
// багш хөтөлбөрийн бодит агуулгаар солих шаардлагатай.
const DAYS = [
  {
    label: 'Эхлэл',
    scene: 'Өглөөний тэнгэр',
    meta: '1–2-р хичээл · Суурь ойлголт',
    title: ['Амьсгалаа таних,', 'аюулгүй эхлэх'],
    text: 'Амьсгалын тухай суурь ойлголт, ач тус, дадлагын түүхтэй танилцана. Дасгал хийх орчин, тухтай байрлал, аюулгүй байдлын зарчмыг ойлгоно.',
    list: ['Яагаад амьсгалдаа анхаарах хэрэгтэй вэ?', 'Өөрийн хэмнэлийг хүндэтгэх нь']
  },
  {
    label: 'Анхны дадлага',
    scene: 'Үүрийн далай',
    meta: '3-р хичээл · Анхны дадлага',
    title: ['Анхны дадлагаа', 'хамтдаа хийх'],
    text: 'Багшийн удирдлагаар анхны амьсгалын дасгалаа хийж, биеийнхээ мэдрэмжийг анзаарна.',
    list: ['Тухтай байрлал олох', 'Амьсгалаа ажиглах']
  },
  {
    label: 'Хэмнэл',
    scene: 'Ногоон цэцэрлэг',
    meta: '4–5-р хичээл · Хэмнэл',
    title: ['Өөрийн амьсгалын', 'хэмнэлийг олох'],
    text: 'Амьсгал авах, гаргах хэмнэлийг тоолж, өөрт тухтай хэмнэлээ олж дадлагажуулна.',
    list: ['Амьсгалаа тоолох', 'Хэмнэлээ тогтвортой барих']
  },
  {
    label: 'Мэдрэмж',
    scene: 'Ойн гэрэл',
    meta: '6-р хичээл · Мэдрэмж',
    title: ['Бие, сэтгэлийн', 'мэдрэмжээ анзаарах'],
    text: 'Дасгалын өмнө, дараа биеийн болон сэтгэл санааны өөрчлөлтөө ажиглаж сурна.',
    list: ['Биеийн мэдрэмжийг анзаарах', 'Сэтгэл санааныхаа өөрчлөлтийг тэмдэглэх']
  },
  {
    label: 'Сонголт',
    scene: 'Бороотой нуур',
    meta: '7–8-р хичээл · Сонголт',
    title: ['Өөрт тохирох', 'аргаа сонгох'],
    text: 'Сурсан аргуудаа харьцуулж, нөхцөл байдал бүрт өөрт тохирох аргаа сонгоно.',
    list: ['Аргуудыг харьцуулах', 'Өөрт тохирохыг тодорхойлох']
  },
  {
    label: 'Давтлага',
    scene: 'Уулын горхи',
    meta: '9-р хичээл · Давтлага',
    title: ['Сурсан зүйлээ', 'давтан бататгах'],
    text: 'Өмнөх өдрүүдэд сурсан аргуудаа давтаж, дадал болгох алхмаа тодорхойлно.',
    list: ['Аргуудаа давтах', 'Дадлагын тэмдэглэл хөтлөх']
  },
  {
    label: 'Өдөр тутамд',
    scene: 'Одот тэнгэр',
    meta: '10-р хичээл · Өдөр тутамд',
    title: ['Өдөр тутмын', 'амьдралдаа шингээх'],
    text: 'Ажил, гэр бүл, өөртөө зориулсан цагтаа амьсгалын дадлагаа хэрэгжүүлэх төлөвлөгөө гаргана.',
    list: ['Өдрийн хуваарьтаа дадлагаа оруулах', 'Түр азнах мөчөө анзаарах']
  }
];
const FOOT = 'Видео тайлбар + Удирдуулсан дадлага';

/** days-sprite.jpg дахь зургийн байрлал: 4 багана × 2 мөр */
const sprite = (i: number) => ({ '--col': i % 4, '--row': Math.floor(i / 4) }) as CSSProperties;

const SPRITE = <img src="/assets/training/days-sprite.jpg" alt="" width={1536} height={1024} loading="lazy" />;

export default function DayTabs() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const day = DAYS[index];

  function select(i: number, focus: boolean) {
    setIndex(i);
    if (focus) tabs.current[i]?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const current = tabs.current.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (current + 1) % DAYS.length;
    else if (e.key === 'ArrowLeft') next = (current - 1 + DAYS.length) % DAYS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = DAYS.length - 1;
    if (next === null) return;
    e.preventDefault();
    select(next, true);
  }

  return (
    <>
      <div className="t-days" role="tablist" aria-label="Сургалтын өдрүүд" onKeyDown={onKeyDown}>
        {DAYS.map((d, i) => (
          <button
            key={d.label}
            ref={(el) => { tabs.current[i] = el; }}
            className={`t-day${i < index ? ' is-done' : ''}`}
            type="button"
            role="tab"
            id={`day-tab-${i + 1}`}
            aria-controls="day-panel"
            aria-selected={i === index}
            tabIndex={i === index ? undefined : -1}
            style={sprite(i)}
            onClick={() => select(i, false)}
          >
            <span className="t-day-img">{SPRITE}</span>
            <span className="t-day-label"><span className="t-day-num">0{i + 1}</span> {d.label}</span>
          </button>
        ))}
      </div>

      <div
        className="mt-3 grid grid-cols-[493fr_667fr] overflow-hidden rounded-[12px] bg-white text-left max-md:grid-cols-1"
        id="day-panel"
        role="tabpanel"
        aria-labelledby={`day-tab-${index + 1}`}
        tabIndex={0}
        style={sprite(index)}
      >
        <div className="t-panel-media">
          {SPRITE}
          <div className="absolute top-1/2 left-1/2 z-1 flex h-[150px] w-[150px] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full border border-[rgba(255,255,255,.52)] bg-[rgba(255,255,255,.09)] pt-[26px] shadow-[0_16px_45px_rgba(32,59,40,.13)] backdrop-blur-[8px] max-sm:h-[116px] max-sm:w-[116px] max-sm:pt-[18px]">
            <span className="text-[68px] leading-[68px] tracking-[-.075em] text-[#fffdf1] [text-shadow:0_2px_20px_rgba(24,48,37,.14)] max-sm:text-[52px] max-sm:leading-[52px]">{index + 1}</span>
            <span className="pt-[10px] text-[10px] leading-[17.5px] tracking-[.1em] text-[#fcfdec] max-sm:pt-[6px]">ДЭХ ӨДӨР</span>
          </div>
          <div className="absolute right-7 bottom-[25px] left-7 z-1">
            <p className="text-[20px] font-medium leading-[35px] tracking-[-.02em] text-[#fff8e7]">{day.scene}</p>
            <p className="-mt-1 text-[12px] leading-[21px] text-[rgba(240,245,223,.8)]">Өөрийн цаг. Өөрийн хэмнэл.</p>
          </div>
        </div>
        <div className="flex flex-col px-12 pt-10 pb-9 max-md:px-7 max-md:py-8">
          <p className="text-[12px] leading-[21px] text-[#7b9670]">{day.meta}</p>
          <h3 className="pt-[14px] text-[29px] font-semibold leading-[40.6px] tracking-[-.05em] text-[#193e33]">
            {day.title[0]}<br />{day.title[1]}
          </h3>
          <p className="max-w-[65ch] pt-[17px] text-[16px] leading-[29.6px]">{day.text}</p>
          <ul className="t-panel-list grid gap-[7px] pt-5 text-[14px] leading-[24.5px] text-[#61755f]">
            {day.list.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p className="mt-[23px] border-t border-[#dce7dc] pt-[18px] text-[11px] leading-[19.25px] text-[#8a9b83]">{FOOT}</p>
        </div>
      </div>
    </>
  );
}
