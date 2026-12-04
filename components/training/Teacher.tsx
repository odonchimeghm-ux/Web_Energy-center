// Сургалтын багш: хөрөг зураг, нэр, албан тушаал, танилцуулга, ишлэл.
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import { T_EYEBROW_LIGHT, T_LINK } from './type';

export default function Teacher() {
  return (
    <Reveal
      id="teacher"
      className="wrap-1160 reveal-ease grid grid-cols-[472.5fr_687.5fr] items-center py-[100px] max-md:grid-cols-1 max-md:gap-10 max-md:py-[72px]"
      aria-labelledby="t-teacher-title"
    >
      {/* Зураг баганынхаа талыг эзэлнэ (дээд тал нь 236px) */}
      <div className="w-[min(50%,236px)] justify-self-center overflow-hidden rounded-[12px] bg-[#183a29] max-md:justify-self-start">
        <img
          className="h-auto w-full"
          src="/assets/training/teacher-portrait.jpg"
          alt="Б. Одончимэгийн хөрөг. Амьсгалын хүч. Өөрийн хэмнэлдээ эргэн ир."
          width={708}
          height={885}
          loading="lazy"
        />
      </div>

      <div className="pl-[110px] max-xl:pl-14 max-md:pl-0">
        <p className={T_EYEBROW_LIGHT}>ТАНЫ СУРГАЛТЫН БАГШ</p>
        <SplitHeading id="t-teacher-title" className="pt-[19px] text-[length:clamp(34px,3.8vw,44px)] font-semibold leading-[1.4] tracking-[-.04em] text-[#193e33]">
          Б. Одончимэг
        </SplitHeading>
        {/* Нэр + албан тушаал нэг блок, танилцуулгаас тусдаа */}
        <p className="pt-[6px] text-[16px] leading-[27.2px] text-[#71846a]">Сэтгэл зүйч,<br />эерэг сэтгэл заслын зөвлөх</p>
        <p className="max-w-[65ch] pt-7 text-[16px] leading-[30.4px]">
          Энэ сургалтаар би амьсгалын арга бүрийг ойлгомжтой тайлбарлаж, дасгалыг хамтдаа хийнэ. Та биеийнхээ мэдрэмжийг анзаарч, өөрт тухтай хэмнэлээр суралцаарай.
        </p>
        <blockquote className="relative mt-[25px] border-t border-[#dce7dc] pt-[25px] pb-1 pl-[42.6px] text-[20px] leading-[34px] tracking-[-.03em] text-[#6a885d] before:absolute before:top-[18px] before:left-0 before:font-sans before:text-[60px] before:leading-[72px] before:text-[#a5be88] before:content-['“'] max-sm:text-[18px] max-sm:leading-[30px]">
          <p className="max-w-[450px]">Өдөр тутмын ачааллын дунд өөртөө түр азнах цаг гаргахаас эхэлье.</p>
        </blockquote>
        <a className={`${T_LINK} mt-[23px]`} href="/#about-title">
          Энержи сэтгэл зүйн төвийн тухай <span aria-hidden="true">→</span>
        </a>
      </div>
    </Reveal>
  );
}
