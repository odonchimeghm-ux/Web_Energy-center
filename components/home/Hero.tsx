import { TextLink } from '@/components/site/Button';
import CalButton from '@/components/site/CalButton';
import Contour from '@/components/site/Contour';
import Eyebrow from '@/components/site/Eyebrow';
import SplitHeading from '@/components/site/SplitHeading';
import { StackLayer } from '@/components/site/Stack';

export default function Hero() {
  return (
    <StackLayer className="isolate">
      <Contour seed={0.3} />
      <section className="wrap grid grid-cols-[577fr_543fr] items-center gap-x-16 pt-[60px] pb-10 max-md:grid-cols-1 max-md:gap-y-8 max-md:pt-10">
        <div className="col-span-full">
          <Eyebrow>СЭТГЭЛ ЗҮЙН ЗӨВЛӨГӨӨ</Eyebrow>
          <SplitHeading as="h1" className="pt-[21px] font-serif text-[length:clamp(36px,5.5vw,76px)] leading-[1.05] font-normal tracking-[-0.045em] text-black">
            ӨӨРИЙГӨӨ ОЙЛГОЖ,<br />СЭТГЭЛЭЭ ТЭТГЭХ ОРОН ЗАЙ
          </SplitHeading>
        </div>

        <div>
          <div className="max-w-[65ch] pt-[38px] text-[16px] leading-[1.7] max-md:pt-7">
            <p>Сүүлийн үед эрч хүч тань буурч, нойр хулжиж, амархан бухимдах болсон уу? Ойр дотнынхоо хүнд хэлэхийг хүссэн ч «Ойлгох болов уу?» гэж эргэлзэж, заримдаа өөрөө ч яагаад ингэж мэдэрч байгаагаа тайлбарлаж чадахгүй үе бий. Бүхнийг дотроо хадгалсаар, өөрөө зохицуулах гэж хичээсээр та ядарсан байж болно.</p>
            <p className="mt-4">Бид таныг мэргэжлийн ёс зүй, нууцлалын хүрээг баримтлан, тав тухтай, аюулгүй орчинд, өөрийгөө илэрхийлж, нинж сэтгэл, итгэлцэл дээр тулгуурлан, сэтгэл эдгэрэл хийхэд тань дэмжлэг үзүүлнэ.</p>
            <p className="mt-7">Б. Одончимэг<br />Сэтгэл зүйч, эерэг сэтгэл заслын зөвлөх</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-[14px] pt-8">
            <CalButton event="consult" className="min-h-[50px] px-[22px] py-3 text-[15px] max-sm:w-full max-sm:justify-between">
              Зөвлөгөөний цаг товлох
            </CalButton>
            <TextLink href="#free-call">Эхлээд 30 минутын үнэгүй ярилцлага</TextLink>
          </div>

          <hr className="mt-11 max-w-[480px] border-0 border-t border-line max-md:mt-9" />
        </div>

        <div className="h-[460px] overflow-hidden rounded-[180px_180px_12px_12px] bg-surface-hero max-md:aspect-[543/460] max-md:h-auto max-md:w-full max-md:max-w-[543px]">
          <img className="h-full w-full object-cover object-[50%_30%]" src="/assets/images/hero-room.jpg" alt="Хоёр түшлэгтэй сандал, ногоон ургамал, зөөлөн гэрэлтэй тав тухтай зөвлөгөөний өрөө" width={1024} height={1536} />
        </div>
      </section>
    </StackLayer>
  );
}
