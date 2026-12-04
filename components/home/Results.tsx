import CountUp from '@/components/site/CountUp';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import { H2_SERIF } from './type';

const CARD = 'flex flex-col rounded-2xl border border-line bg-surface-faq px-[26px] py-7';
const TITLE = 'max-w-[300px] pb-6 text-[18px] leading-[1.4] font-bold text-ink';
const LABEL = 'text-[15px] leading-[1.5] text-body';
const TEXT = 'pt-5 pb-[22px] text-[14px] leading-[25.2px]';
const LINK = 'mt-auto self-start text-[14px] leading-[23.1px] text-ink underline underline-offset-3 hover:text-green';

function Bar({ value, muted }: { value: string; muted?: boolean }) {
  return (
    <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#e2e7dc]" aria-hidden="true">
      <span className={`bar-fill block h-full rounded-[inherit] ${muted ? 'bg-[#7f8c80]' : 'bg-green'}`} style={{ width: value }} />
    </div>
  );
}

export default function Results() {
  return (
    <Reveal className="wrap border-b border-line pt-[72px] pb-20 max-md:pt-14 max-md:pb-16" aria-labelledby="results-title">
      <SplitHeading id="results-title" className={`${H2_SERIF} pt-0!`}>Сэтгэл зүйн дэмжлэгийн<br />үр дүн</SplitHeading>

      <CountUp selector=".count-num" className="count-bars grid grid-cols-2 gap-5 pt-[30px] max-md:grid-cols-1">
        <article className={CARD}>
          <h3 className={TITLE}>Зөвлөгөөний явцад гарсан сайжрал</h3>
          <div className="flex items-end justify-between gap-4">
            <span className={`${LABEL} max-w-[190px]`}>Шинж тэмдэг мэдэгдэхүйц буурсан</span>
            <strong className="count-num text-[length:clamp(34px,4vw,40px)] leading-none font-bold tracking-[-0.03em] text-green tabular-nums">58.4%</strong>
          </div>
          <Bar value="58.4%" />
          <p className={TEXT}>Английн NHS-ийн 2025–2026 оны тайланд сэтгэл гутралын чиглэлээр зөвлөгөөний курсээ дуусгаж, эхлэл ба төгсгөлд үнэлгээ бөглөсөн 10 хүн тутмын 6 орчимд ийм сайжрал ажиглагджээ.</p>
          <a className={LINK} href="https://digital.nhs.uk/data-and-information/publications/statistical/nhs-talking-therapies-for-anxiety-and-depression-annual-reports/2025-26" target="_blank" rel="noopener">NHS England-ийн тайлан</a>
        </article>

        <article className={CARD}>
          <h3 className={TITLE}>Шинж тэмдэг дор хаяж тал хувиар буурсан хүмүүс</h3>
          <div className="flex items-baseline justify-between gap-4">
            <span className={LABEL}>Сэтгэл засал</span>
            <strong className="count-num text-[18px] leading-[1.4] text-ink tabular-nums">41%</strong>
          </div>
          <Bar value="41%" />
          <div className="mt-[18px] flex items-baseline justify-between gap-4">
            <span className={LABEL}>Ердийн тусламж</span>
            <strong className="count-num text-[18px] leading-[1.4] text-ink tabular-nums">17%</strong>
          </div>
          <Bar value="17%" muted />
          <p className={TEXT}>Cuijpers нар сэтгэл гутралын талаарх 228 туршилтын үр дүнг нэгтгэж, эхний үнэлгээнээс ойролцоогоор хоёр сарын дараах өөрчлөлтийг харьцуулжээ.</p>
          <a className={LINK} href="https://pubmed.ncbi.nlm.nih.gov/34107050/" target="_blank" rel="noopener">Cuijpers нарын судалгаа</a>
        </article>
      </CountUp>
    </Reveal>
  );
}
