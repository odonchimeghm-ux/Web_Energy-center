// "Амьсгалаасаа эхэлье" танилцуулга ба 3 давуу талын тууз.
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import { T_ACCENT, T_EYEBROW_LIGHT, T_H2 } from './type';

export default function Intro() {
  return (
    <Reveal id="intro" className="wrap-1160 reveal-ease pt-[100px] pb-20 text-center max-sm:pt-[72px] max-sm:pb-14" aria-labelledby="t-intro-title">
      <p className={T_EYEBROW_LIGHT}>АМЬСГАЛААСАА ЭХЭЛЬЕ</p>
      <SplitHeading id="t-intro-title" className={T_H2}>
        Гадаад ертөнцийн хэмнэлээс<br /><span className={T_ACCENT}>өөрийнхөө хэмнэл рүү.</span>
      </SplitHeading>
      <p className="mx-auto mt-[27px] max-w-[65ch] text-[16px] leading-[31.2px]">
        Өдөр тутмын ачааллын дунд түр завсарлаж, биеэ анзаарч, сэтгэлээ тайвшруулахад амьсгалаа хэрхэн ашиглахыг сураарай. Багшийн удирдсан дадлагаар 8 төрлийн аргатай танилцаж, өөрт тохирох аргаа өдөр тутмын амьдралдаа хэрэгжүүлнэ.
      </p>
      <ul className="t-checks mx-auto mt-7 flex w-fit max-w-full flex-wrap justify-center gap-x-[26px] gap-y-2 rounded-[40px] border border-[#dbe6d4] bg-[#f1f6ec] px-[26px] py-[9px] text-[13px] leading-[22.75px] text-[#5a715e] max-sm:gap-x-[18px] max-sm:gap-y-1 max-sm:rounded-[20px] max-sm:px-[18px] max-sm:py-[10px]">
        <li>Анхан шатнаас эхэлнэ</li>
        <li>100% онлайн</li>
        <li>Хүссэн цагтаа үзнэ</li>
      </ul>
    </Reveal>
  );
}
