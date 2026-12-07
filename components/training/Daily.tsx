// Өдөр тутмын хэрэглээ: 3 карт (ажил, гэр бүл, өөртөө). Хээ, тасралтай шугам нь training.css-д.
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import SpotCard from '@/components/site/SpotCard';
import { T_ACCENT, T_EYEBROW_LIGHT, T_H2 } from './type';

const USES = [
  {
    key: 'work',
    title: 'Ажил дээрээ',
    tag: 'Төвлөрөх завсарлага',
    text: <>Ажлын завсарлагаар, чухал уулзалтын өмнө амьсгалдаа анхаарч, <em>түр азнах</em> дадалтай болно.</>
  },
  {
    key: 'family',
    title: 'Гэр бүлдээ',
    tag: 'Харилцаандаа түр азнах',
    text: <>Үр хүүхэд, гэр бүлийнхэнтэйгээ харилцахдаа өөрийн мэдрэмж, хариу үйлдлийг <em>анзаарч</em> сурна.</>
  },
  {
    key: 'self',
    title: 'Өөртөө зориулж',
    tag: 'Бие, сэтгэлээ анзаарах',
    text: <>Амьсгал, биеийн мэдрэмж, сэтгэл санааныхаа холбоог ажиглаж, өөрт <em>тухтай хэмнэлээ</em> олно.</>
  }
];

export default function Daily() {
  return (
    <Reveal id="daily" className="wrap-1160 reveal-ease py-[100px] text-center max-sm:py-[72px]" aria-labelledby="t-daily-title">
      <p className={T_EYEBROW_LIGHT}>ӨДӨР ТУТМЫН АМЬДРАЛД</p>
      <SplitHeading id="t-daily-title" className={T_H2}>
        Сурсан зүйлээ<br /><span className={T_ACCENT}>амьдралдаа шингээ.</span>
      </SplitHeading>
      <p className="mx-auto mt-[15px] max-w-[320px] text-[16px] leading-[29.6px]">
        Өөрийгөө анзаарч, түр азнах боломжийг өдөр тутамдаа бий болгоно.
      </p>

      {/* Икон (гол цэг) → гарчиг → гол үр дүн (pill) → тайлбар */}
      <div className="t-uses">
        {USES.map((u) => (
          <SpotCard key={u.key} className={`t-use t-use-${u.key}`}>
            <span className="t-use-icon"><img src={`/assets/training/icon-${u.key}.svg`} alt="" width={72} height={72} /></span>
            <h3 className="pt-7 text-[26px] font-semibold leading-[1.35] tracking-[-.04em] text-[#193e33] max-sm:pt-[22px] max-sm:text-[24px]">{u.title}</h3>
            <p className="t-use-tag">{u.tag}</p>
            <p className="relative max-w-[300px] pt-4 text-[15px] leading-[27px] text-[#607365]">{u.text}</p>
          </SpotCard>
        ))}
      </div>
    </Reveal>
  );
}
