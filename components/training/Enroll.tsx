// Бүртгэлийн хэсэг: дэлгэцийн ирмэгээс 16px зайтай зурагтай том хавтан, үнэ ба товч нэг шилэн карт дотор.
import Reveal from '@/components/site/Reveal';
import AddToCart from '@/components/cart/AddToCart';
import BuyNow from '@/components/cart/BuyNow';
import SplitHeading from '@/components/site/SplitHeading';
import { money } from '@/lib/catalog';
import { getCatalog } from '@/lib/products';
import { T_ACCENT_ON_DARK, T_EYEBROW } from './type';

export default async function Enroll() {
  const { price } = (await getCatalog()).training;
  return (
    <Reveal
      id="enroll"
      className="reveal-ease relative isolate mx-4 overflow-hidden rounded-[20px] text-center text-white max-sm:mx-3"
      aria-labelledby="t-enroll-title"
    >
      <img
        className="absolute inset-0 -z-1 h-full w-full object-cover object-[center_65%]"
        src="/assets/training/hero-lake.jpg"
        alt=""
        width={1672}
        height={941}
        loading="lazy"
      />
      <div className="absolute inset-0 -z-1 bg-[rgba(20,59,49,.69)]" aria-hidden="true" />

      <div className="px-6 py-24 max-sm:px-5 max-sm:py-14">
        <p className={`${T_EYEBROW} text-[#daedc9]`}>АМЬСГАЛЫН ХҮЧ · АНХАН ШАТ</p>
        <SplitHeading id="t-enroll-title" className="pt-5 text-[length:clamp(34px,4.2vw,48px)] font-medium leading-[1.3] tracking-[-.035em]">
          Өөртөө зориулсан<br /><span className={T_ACCENT_ON_DARK}>шинэ эхлэл.</span>
        </SplitHeading>
        <p className="pt-[22px] text-[16px] leading-[28.8px] text-[#e1ebd8]">Тайвшруулах амьсгалын 8 арга.<br />7 хоногийн онлайн хөтөлбөр.</p>

        {/* Үнэ ба бүртгэлийн товч нэг шилэн карт дотор */}
        <div className="mx-auto mt-7 flex w-fit max-w-full flex-col items-center rounded-[20px] border border-[rgba(255,255,255,.28)] bg-[rgba(255,255,255,.08)] px-9 pt-5 pb-[26px] backdrop-blur-[12px] max-sm:w-full max-sm:px-4 max-sm:pb-6">
          <p className="text-[36px] font-medium leading-[50.4px] tracking-[-.05em]">{money(price)}</p>
          <p className="text-[11px] leading-[19.25px] text-[#d5e7c7]">Сургалтын нийт төлбөр</p>
          <BuyNow id="training" className="t-btn t-btn-lime mt-5 min-w-[240px] max-sm:w-full max-sm:min-w-0">Сургалтад бүртгүүлэх</BuyNow>
          <AddToCart id="training" className="cart-add-light mt-[10px] min-w-[240px] rounded-full">Сагсанд нэмэх</AddToCart>
        </div>
        <p className="pt-[17px] text-[11px] leading-[19.25px] text-[#d6e8cd]">Өөрийн цаг, өөрийн хэмнэлээр.</p>
      </div>
    </Reveal>
  );
}
