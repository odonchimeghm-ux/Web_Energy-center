import CalButton from '@/components/site/CalButton';
import Contour from '@/components/site/Contour';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';

export default function Cta() {
  return (
    <div className="mx-4 mt-6 max-sm:mx-3">
      <Reveal
        className="relative isolate grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-center gap-12 overflow-clip rounded-[20px] bg-green-deep bg-[radial-gradient(circle_at_88%_10%,rgba(216,223,208,.12),transparent_45%),radial-gradient(circle_at_6%_100%,rgba(124,149,125,.22),transparent_50%)] px-[max(44px,calc((100%_-_var(--container))/2))] py-20 text-[#e5eadf] max-md:grid-cols-1 max-md:gap-8 max-md:px-6 max-md:py-10 [&_:focus-visible]:outline-[#f4f6ee]"
        aria-labelledby="cta-title"
      >
        <Contour seed={2.9} className="text-[rgb(255_255_255/.08)]" />
        {/* Гол үйлдэл: зөвлөгөөний цаг товлох */}
        <div className="relative">
          <SplitHeading id="cta-title" className="text-[length:clamp(30px,3.6vw,43px)] leading-[1.08] font-bold tracking-[-0.035em] text-white">Зөвлөгөөний цаг товлох</SplitHeading>
          <p className="max-w-[65ch] pt-4 pb-7 text-[16px] leading-[26.4px]">Ганцаарчилсан, хосын болон өсвөр насныхны зөвлөгөөнөөс өөрт тохирох төрлөө сонгоорой. Уулзалт 60–90 минут үргэлжлэх бөгөөд онлайнаар эсвэл биечлэн уулзах боломжтой.</p>
          <CalButton event="consult" variant="light" className="min-h-[54px] px-6 py-[14px] text-[15px] font-bold max-md:w-full max-md:justify-between">
            Зөвлөгөөний цаг товлох
          </CalButton>
        </div>

        {/* Хоёрдогч: 30 минутын үнэгүй танилцах уулзалт */}
        <div className="relative border-l border-[#718874] pl-10 max-md:border-t max-md:border-l-0 max-md:pt-7 max-md:pl-0" id="free-call">
          <h3 className="text-[18px] leading-[1.35] font-bold text-white">Эхлээд зөвлөгөөний явцтай танилцахыг хүсвэл</h3>
          <p className="pt-2.5 pb-5 text-[14px] leading-[25.2px] [&_strong]:text-white">«Таныг сонсъё» бол <strong>30 минутын үнэ төлбөргүй</strong> ганцаарчилсан онлайн уулзалт. Танд юу хэрэгтэй байгааг товч ярилцаж, зөвлөгөө хэрхэн явагддаг талаар асуултад тань хариулна. Цаашид зөвлөгөө авах эсэхийг та өөрөө шийднэ.</p>
          {/* Дарахад cal.com-ын цаг захиалгын цонх нээгдэнэ */}
          <CalButton event="free" variant="outline" className="min-h-12 px-[18px] py-3 text-left font-semibold max-md:w-full max-md:justify-between">
            «Таныг сонсъё» уулзалтын цаг товлох
          </CalButton>
        </div>
      </Reveal>
    </div>
  );
}
