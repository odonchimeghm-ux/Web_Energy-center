// Танилцуулга: гарчиг, тайлбар, 2 үйлдэл, дараагийн уулзалтын карт, нуман зураг. Доор нь хуваарийн тууз.
import SplitHeading from '@/components/site/SplitHeading';
import CountUp from '@/components/site/CountUp';
import { money } from '@/lib/catalog';
import { getCatalog } from '@/lib/products';
import { NextDateLink } from './MeetingContext';
import type { MeetingDate } from '@/lib/meeting-dates';
import { M_ACCENT, M_BR, M_EYEBROW, M_TEXT_LINK, M_TITLE } from './type';

/** next — дараагийн уулзалт (lib/meeting-dates) */
export function Hero({ next }: { next: MeetingDate }) {
  return (
    <section
      className="wrap grid grid-cols-[minmax(0,1fr)_minmax(0,530px)] items-center gap-x-16 pt-[76px] pb-20 max-[1180.98px]:grid-cols-[minmax(0,1fr)_minmax(0,460px)] max-[1180.98px]:gap-x-12 max-md:grid-cols-1 max-md:gap-y-12 max-md:pt-14 max-md:pb-16"
      aria-labelledby="m-hero-title"
    >
      <div>
        {/* Зураас, догол мөргүй — гарчигтай нэг шулуунд */}
        <p className={`${M_EYEBROW} mb-6`}>БҮЛГИЙН УУЛЗАЛТ · СЭТГЭЛ ЗҮЙН НОМ</p>
        <SplitHeading
          as="h1"
          id="m-hero-title"
          className={`${M_TITLE} text-[55.883px] leading-[64.824px] whitespace-nowrap max-[1180.98px]:text-[48px] max-[1180.98px]:leading-14 max-sm:text-[40px] max-sm:leading-[46px] max-sm:whitespace-normal`}
        >
          НОМТОЙ ТЕРАПИ<br /><span className={M_ACCENT}>БҮЛГИЙН УУЛЗАЛТ</span>
        </SplitHeading>
        <p className="mt-[27px] text-[19px] font-semibold leading-[32.3px] tracking-[-.03em] text-[#244a3b] max-sm:text-[17px] max-sm:leading-7">
          Номын санаанаас өөрийн мэдрэмж рүү.<br />Өөрийгөө болон бусдыг сонсох 90 минут.
        </p>
        <p className="mt-[17px] text-[15px] leading-[28.5px]">
          Сэтгэл зүйн номын сэдвээр ярилцаж, өөрийн мэдрэмж, харилцаа,<br className={M_BR} />{' '}
          амьдралын туршлагадаа хамтдаа хөгжих бүлгийн уулзалтад таныг урьж байна.<br className={M_BR} />{' '}
          Номын хэлэлцүүлгийг сэтгэл зүйчийн чиглүүлэгтэй бүлгийн<br className={M_BR} />{' '}
          зөвлөгөөтэй хослуулна.
        </p>

        <div className="mt-[28.5px] flex flex-wrap items-end gap-x-6 gap-y-4">
          <a className="m-btn max-sm:w-full" href="#register">Уулзалтад бүртгүүлэх</a>
          <a className={M_TEXT_LINK} href="#library">20 номын жагсаалт үзэх</a>
        </div>

        <div className="relative mt-6 max-w-[510px] rounded-[14px] border border-[#dfe6d6] bg-[#f0f3e9] px-[22px] pt-4 pb-[17px]">
          {/* Баруун дээд буланд «10 суудал» шошго */}
          <span className="absolute top-4 right-[18px] inline-flex items-center gap-[7px] rounded-full border border-[#dfe6d6] bg-white px-[11px] py-[3px] text-[12px] font-bold leading-[19px] text-[#244a3b]">
            <span className="m-next-dot h-[7px] w-[7px] rounded-full bg-[#5e9b6c]" aria-hidden="true" />10 суудал
          </span>
          <p className="text-[14px] leading-[24.5px]">Дараагийн уулзалт</p>
          <p className="mt-[5px] text-[20px] font-bold leading-[29px] text-[#244a3b]">
            <time dateTime={next.iso}>{next.label}</time>
          </p>
          <p className="mt-[5px] text-[13px] leading-[22.75px] text-[#5f6a58]">Өглөө 07:00–08:30 · Улаанбаатарын цаг</p>
          {/* Огноо → бүртгэлийн маягт */}
          <NextDateLink className="m-next-link group mt-[10px] inline-flex gap-[6px] border-b border-[#82946b] pb-px text-[13px] font-semibold leading-[22.75px] text-[#244a3b]">
            Энэ өдөр бүртгүүлэх <span className="transition-transform duration-200 ease-[ease] group-hover:translate-x-[3px]" aria-hidden="true">→</span>
          </NextDateLink>
        </div>
      </div>

      <figure className="m-0 aspect-[530.2/662.75] overflow-hidden rounded-[110px_110px_18px_18px] bg-[#dce8df] max-md:w-[min(100%,530px)] max-md:justify-self-center max-md:rounded-[80px_80px_16px_16px] max-sm:rounded-[64px_64px_14px_14px]">
        {/* Зургийн доод ногоон зурвасыг нууж, нэг цэвэр нуман хэлбэр */}
        <img
          className="h-full w-full origin-[50%_0] scale-[1.05] object-cover"
          src="/assets/meeting/hero-reading.png"
          alt="Далайн эрэг рүү харсан гэгээлэг өрөөнд ном барьсан хүмүүс тойрон сууж ярилцаж байна"
          width={530}
          height={663}
          fetchPriority="high"
        />
      </figure>
    </section>
  );
}

const BAND = [
  { dt: 'Хэзээ', dd: 'Сар бүрийн сүүлийн бямба' },
  { dt: 'Өглөө · Улаанбаатарын цаг', dd: '07:00–08:30' },
  { dt: 'Нэг бүлэг', dd: '10 хүртэл хүн' }
];

export async function Band() {
  const { price } = (await getCatalog()).meeting;
  const band = [...BAND, { dt: 'Нэг уулзалтын төлбөр', dd: money(price) }];
  return (
    <section className="bg-[#244a3b]" aria-label="Уулзалтын хуваарь, төлбөр">
      <CountUp
        as="dl"
        selector="div:nth-child(3) dd"
        className="m-band-list wrap my-0 grid grid-cols-[375.6fr_268.3fr_187.8fr_268.3fr] gap-7 py-[26px] max-md:grid-cols-[1fr_1fr] max-md:gap-y-5"
      >
        {band.map((b) => (
          <div key={b.dt}>
            <dt className="text-[13px] leading-[20.8px] text-[#c4d0b7]">{b.dt}</dt>
            <dd className="mt-[7px] text-[19px] font-semibold leading-[28.5px] tracking-[-.03em] text-[#fafbed] max-sm:text-[17px]">{b.dd}</dd>
          </div>
        ))}
      </CountUp>
    </section>
  );
}
