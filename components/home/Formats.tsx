import { TextLink } from '@/components/site/Button';
import Eyebrow from '@/components/site/Eyebrow';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import { H2_SERIF } from './type';

const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=%D0%98%D1%85+%D0%9C%D0%BE%D0%BD%D0%B3%D0%BE%D0%BB+%D1%85%D0%BE%D1%80%D0%BE%D0%BE%D0%BB%D0%BE%D0%BB+905+%D0%A3%D0%BB%D0%B0%D0%B0%D0%BD%D0%B1%D0%B0%D0%B0%D1%82%D0%B0%D1%80';

const FORMAT = 'flex flex-col items-start pt-[11px] pr-8 pb-2.5 max-md:pr-0';
const LABEL = 'text-[11px] leading-[18.15px] font-[650] tracking-[1.32px] text-label';
const TITLE = 'pt-[19px] font-serif text-[29px] leading-[31.32px] font-normal tracking-[-1.015px] text-ink';
const TEXT = 'max-w-[65ch] pt-[14px] pb-[21px] text-[16px] leading-[26.4px]';

export default function Formats() {
  return (
    <div className="wrap">
      <Reveal className="rounded-[14px] border border-line bg-surface-panel p-11 max-md:px-6 max-md:py-8" aria-labelledby="formats-title">
        <Eyebrow dark>УУЛЗАХ ХЭЛБЭР</Eyebrow>
        <SplitHeading id="formats-title" className={H2_SERIF}>Өөрт тохирох сонголт</SplitHeading>

        <div className="grid grid-cols-2 pt-[30px] max-md:grid-cols-1 max-md:gap-7">
          <article className={FORMAT}>
            <span className={LABEL}>01 · ОНЛАЙН</span>
            <h3 className={TITLE}>Хаанаас ч холбогдох боломжтой</h3>
            <p className={TEXT}>Ганцаараа тайван байх орчин, уух зүйл болон интернетээ тасалдахгүй байхад анхаараарай. Уулзалтын линкийг цаг баталгаажуулахад урьдчилан өгнө.</p>
            <TextLink href="tel:88116562">Онлайн уулзалтын цаг товлох</TextLink>
          </article>
          <article className={`${FORMAT} border-l border-[#c5d0c0] pl-8 max-md:border-t max-md:border-l-0 max-md:pt-7 max-md:pl-0`}>
            <span className={LABEL}>02 · ТАНХИМ</span>
            <h3 className={TITLE}>Биечлэн уулзаж ярилцах</h3>
            <p className={TEXT}>Улаанбаатар, БЗД, 26-р хороо, Их Монгол хороолол, 905-р байр, 2-р орц, 4 давхар, 60 тоот.</p>
            <TextLink href={MAP_URL} external>Байршлын зураг харах</TextLink>
          </article>
        </div>
      </Reveal>
    </div>
  );
}
