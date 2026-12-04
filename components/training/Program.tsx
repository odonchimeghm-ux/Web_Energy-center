// 7 хоногийн хөтөлбөр: контуртай ногоон дэвсгэр, өдрийн таб нэг карт дотор, доор нь тэмдэглэл.
import Contour from '@/components/site/Contour';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import DayTabs from './DayTabs';
import { T_ACCENT, T_EYEBROW_LIGHT, T_H2 } from './type';

export default function Program() {
  return (
    <section id="program" className="relative isolate bg-[#f0f5ed] py-[100px] text-center max-sm:py-[72px]" aria-labelledby="t-program-title">
      <Contour seed={2.2} />
      <Reveal as="div" className="wrap-1160 reveal-ease">
        <p className={T_EYEBROW_LIGHT}>7 ХОНОГИЙН ХӨТӨЛБӨР</p>
        <SplitHeading id="t-program-title" className={T_H2}>
          Нэг өдөр.<br /><span className={T_ACCENT}>Нэг жижиг алхам.</span>
        </SplitHeading>
        <p className="pt-[7px] text-[16px] leading-[29.6px]">Суурь ойлголтоос эхэлж, арга бүрийг дадлагаар суралцана.</p>

        {/* Өдрийн табууд ба агуулга нэг карт дотор */}
        <div className="mt-[46px] rounded-[24px] border border-[#d4e1ce] bg-[#e5eee0] p-3 max-sm:p-2">
          <DayTabs />
        </div>

        {/* Картын шууд доор, холбоотой 2 өгүүлбэр хажуу хажуудаа */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-[6px] rounded-[12px] border border-[#d4e1ce] px-[30px] py-[22px] text-[#6b8164] max-md:flex-col max-md:px-6 max-md:py-5">
          <p className="text-[14px] leading-[24.5px]">Өдөрт <strong className="font-bold text-[#234e3d]">10–20 минут</strong> дадлага хийнэ.</p>
          <p className="border-l border-[#d4e1ce] pl-6 text-[13px] leading-[23.4px] max-md:border-l-0 max-md:pl-0">
            Санал болгох дараалал — өөрийн хэмнэлээр үзэж болно.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
