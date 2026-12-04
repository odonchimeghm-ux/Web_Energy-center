// Бүтэн дэлгэцийн зурагтай hero: гарчиг, 2 товч, доор нь 4 тоон үзүүлэлт.
import SplitHeading from '@/components/site/SplitHeading';
import CountUp from '@/components/site/CountUp';
import { money } from '@/lib/catalog';
import { getCatalog } from '@/lib/products';
import { T_ACCENT_ON_DARK, T_EYEBROW, T_LINK_LIGHT } from './type';

const FACTS = [
  { num: '7', unit: 'хоног', label: 'Өөрийн хэмнэлээр суралцах' },
  { num: '10', unit: 'хичээл', label: 'Лекц, дадлага' },
  { num: '2.5', unit: 'цаг', label: 'Видео хичээл' },
  { num: '10–20', unit: 'минут', label: 'Өдөр бүрийн дадлага' }
];

export default async function Hero() {
  const { price } = (await getCatalog()).training;
  return (
    <section className="relative overflow-hidden rounded-b-[24px] bg-[#234c39] text-white" aria-labelledby="t-hero-title">
      <img className="absolute inset-0 h-full w-full object-cover" src="/assets/training/hero-lake.jpg" alt="" width={1672} height={941} fetchPriority="high" />
      <div
        className="absolute inset-0 h-full w-full bg-[linear-gradient(180deg,rgba(8,28,36,.52)_0%,rgba(13,44,42,.208)_25%,rgba(12,45,30,.26)_65%,rgba(16,45,42,.565)_100%)]"
        aria-hidden="true"
      />

      <div className="wrap-1160 relative flex min-h-[clamp(760px,100svh,1080px)] flex-col pt-20 pb-8 max-md:min-h-0 max-md:pt-[72px] max-sm:pt-14 max-sm:pb-5">
        <div className="my-auto text-center">
          <p className={`${T_EYEBROW} inline-flex items-center gap-[10px] text-[#e9f3db]`}>
            <img className="[filter:drop-shadow(0_0_5px_rgba(221,235,175,.13))]" src="/assets/training/icon-breath.svg" alt="" width={25} height={28} />
            АНХАН ШАТНЫ ОНЛАЙН СУРГАЛТ
          </p>
          <SplitHeading
            as="h1"
            id="t-hero-title"
            className="pt-[25px] text-[length:clamp(54px,9.4vw,120px)] font-medium leading-[1.18] tracking-[-.045em] [text-shadow:0_3px_30px_rgba(21,62,40,.2)] max-sm:pt-[18px]"
          >
            Амьсгалын <span className={`${T_ACCENT_ON_DARK} font-bold`}>хүч.</span>
          </SplitHeading>
          <p className="pt-[11px] text-[length:clamp(22px,2.6vw,31px)] leading-[1.75] tracking-[-.035em]">Тайвшруулах амьсгалын 8 арга</p>
          <p className="pt-[18px] text-[18px] leading-[31.5px] text-[#eef7ec] max-sm:text-[16px] max-sm:leading-7">
            Өдрийн ачааллаас түр завсарлаж,<br />өөрийнхөө хэмнэлд эргэн ирээрэй.
          </p>

          <div className="flex flex-wrap justify-center gap-[14px] pt-[31px]">
            <a className="t-btn t-btn-lime max-sm:w-full" href="#enroll">
              Өөртөө цаг гаргая
              <span className="t-btn-price-tag">{money(price)}</span>
            </a>
            <a className="t-btn t-btn-glass max-sm:w-full" href="#breath">
              <span className="h-0 w-0 border-y-[5px] border-l-8 border-y-transparent border-l-current" aria-hidden="true" />
              Хэмнэл турших
            </a>
          </div>
        </div>

        <div className="flex justify-end pt-10 pb-8 max-md:pt-14 max-sm:flex-col max-sm:items-start">
          <a className={T_LINK_LIGHT} href="#intro">Дэлгэрүүлж үзэх <span aria-hidden="true">↓</span></a>
        </div>

        <CountUp
          as="ul"
          selector=".t-fact-num"
          aria-label="Сургалтын товч мэдээлэл"
          className="grid grid-cols-4 rounded-[20px] border border-[rgba(255,255,255,.31)] bg-[rgba(23,59,53,.38)] pt-[23px] pb-[27px] backdrop-blur-[18px] max-md:grid-cols-2 max-md:gap-y-5 max-sm:grid-cols-1 max-sm:gap-y-[14px] max-sm:py-4"
        >
          {FACTS.map((f) => (
            <li
              key={f.unit}
              className="flex flex-col border-r border-[rgba(255,255,255,.27)] px-[27px] last:border-r-0 max-md:nth-2:border-r-0 max-sm:border-r-0 max-sm:border-[rgba(255,255,255,.2)] max-sm:px-5 max-sm:not-first:border-t max-sm:not-first:pt-[14px]"
            >
              <strong className="-mt-[2px] whitespace-nowrap text-[15px] font-normal leading-[46.8px] max-sm:leading-10">
                <span className="t-fact-num text-[36px] font-medium tracking-[-.05em] max-sm:text-[30px]">{f.num}</span> {f.unit}
              </strong>
              <span className="text-[12px] leading-[21px] text-[#e5efdf]">{f.label}</span>
            </li>
          ))}
        </CountUp>
      </div>
    </section>
  );
}
