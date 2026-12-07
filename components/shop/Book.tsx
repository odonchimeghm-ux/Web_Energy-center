// Ном: нуман дэвсгэр дээрх хавтас, тайлбар, үнэ ба захиалах товч. Доор нь номын тухай 2 догол мөр.
import Reveal from '@/components/site/Reveal';
import AddToCart from '@/components/cart/AddToCart';
import BuyNow from '@/components/cart/BuyNow';
import SplitHeading from '@/components/site/SplitHeading';
import { SpotLight } from '@/components/site/SpotCard';
import { DELIVERY_FEE, money } from '@/lib/catalog';
import { getCatalog } from '@/lib/products';
import { S_ACCENT, S_EM, S_EYEBROW, S_SPEC, S_SPECS, S_TITLE } from './type';

const SPECS = ['Монгол хэлээр', '140 нүүр', 'Зөөлөн хавтастай'];

export async function Book() {
  const { price } = (await getCatalog()).book;
  return (
    <Reveal
      id="book"
      className="s-book spot-card wrap-1160 reveal-ease mt-[46px] grid scroll-mt-6 grid-cols-[580px_1fr] gap-x-[45px] overflow-hidden rounded-[22px] bg-white pr-[45px] max-[1180.98px]:grid-cols-[1fr_1fr] max-md:grid-cols-1 max-md:px-7 max-sm:px-5"
      aria-labelledby="s-book-title"
    >
      <figure className="m-0 flex flex-col items-center justify-center gap-4 py-14 max-md:pt-9 max-md:pb-7">
        {/* Ном гол цэг: нуман дэвсгэр (хээ), сүүдэр (тодрол), hover-т хазайна (өнцөг) */}
        <span className="s-book-arch relative isolate block">
          <img
            className="s-book-cover aspect-[339.96/443.91] h-auto w-[340px] rounded-[2px_4px_4px_2px] max-sm:w-[min(260px,100%)]"
            src="/assets/shop/book-cover.png"
            alt="Б. Болормаагийн «Мэдрэлийн тогтолцоогоо чадавхжуулах нь» номын ногоон хавтас"
            width={340}
            height={444}
          />
        </span>
        {/* Тайлбар номын хавтасны шууд доор */}
        <figcaption className="text-center text-[12px] leading-[22.2px] text-[#5b755e]">Бие даан сурах · Көүчинг · Сэтгэл зүй</figcaption>
      </figure>

      <div className="pt-[38px] pb-[35px] max-md:pt-2">
        <p className={S_EYEBROW}>ПРАКТИК ГАРЫН АВЛАГА</p>
        <SplitHeading id="s-book-title" className="mt-[14px] text-[length:clamp(30px,2.9vw,39px)] font-semibold leading-[1.33] tracking-[-.045em] text-[#243f35]">
          Мэдрэлийн<br />тогтолцоогоо<br /><span className={S_ACCENT}>чадавхжуулах нь</span>
        </SplitHeading>
        <p className="mt-3 text-[14px] leading-[25.9px] text-[#5e6f60]">Б. Болормаа</p>
        <p className="mt-5 text-[17px] font-semibold leading-[31.45px] text-[#243f35]">
          Өөрчлөлт заримдаа илүү их хичээхээс бус, удааширч, <em className={S_EM}>өөрийгөө сонсохоос</em> эхэлдэг.
        </p>
        <p className="mt-3 max-w-[65ch] text-[16px] leading-[30.4px]">
          Биеийнхээ дохиог анзаарч, мэдрэмж, хариу үйлдлээ ойлгон, өөртэйгөө илүү энэрэнгүй харилцахад чиглэсэн бие даан сурах, көүчинг, сэтгэл зүйн практик гарын авлага.
        </p>
        {/* Үзүүлэлтүүд дэвтрийнхтэй ижил хайрцагтай */}
        <ul className={`${S_SPECS} mt-[22px]`} aria-label="Номын үзүүлэлт">
          {SPECS.map((s) => <li key={s} className={S_SPEC}>{s}</li>)}
        </ul>

        {/* Үнэ, захиалах товч нэг хайрцагт */}
        <div className="mt-[26px] rounded-[14px] border border-[#e1e8dc] bg-[#f4f7f0] px-[22px] py-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[36px] font-semibold leading-[42px] tracking-[-.06em] text-[#243f35]">
                {price.toLocaleString('en-US')}<span className="text-[23px] font-normal">₮</span>
              </p>
              <p className="mt-[5px] text-[12px] leading-[22.2px] text-[#5e6f60]">Номын үнэ · Хүргэлт {money(DELIVERY_FEE)}</p>
            </div>
            <div className="flex flex-wrap gap-[10px] [&>*]:flex-[1_1_auto]">
              <BuyNow id="book" className="s-btn max-sm:w-full">Ном захиалах</BuyNow>
              <AddToCart id="book" className="min-h-[52px]">Сагсанд нэмэх</AddToCart>
            </div>
          </div>
        </div>
      </div>
      {/* Хүрээний гэрэл (хулгана дагана) */}
      <SpotLight />
    </Reveal>
  );
}

export function About() {
  return (
    <Reveal
      className="s-about wrap-1160 reveal-ease mt-[var(--about-gap)] grid grid-cols-[620px_1fr] max-[1180.98px]:grid-cols-[1fr_1fr] max-[1180.98px]:gap-x-12 max-md:grid-cols-1 max-md:gap-y-6"
      aria-labelledby="s-about-title"
    >
      {/* Номын картаас татсан шугам: хоёр хэсэг нэг номын тухай */}
      <div className="s-about-head relative pl-11">
        <p className={S_EYEBROW}>МЭДЭХЭЭС ДАДАЛ РУУ</p>
        <SplitHeading id="s-about-title" className={`${S_TITLE} mt-[18px] text-[length:clamp(26px,2.4vw,32px)] leading-[1.5]`}>
          Өөртэйгөө зөөлөн<br /><span className={S_ACCENT}>нинж хандаарай.</span>
        </SplitHeading>
      </div>
      <div className="text-[16px] leading-[31.2px] text-[#68766a] [&_p]:max-w-[65ch] [&_p+p]:mt-[17px]">
        <p>Заримдаа бид өөрийгөө хөгжүүлэхийг илүү их хийх, илүү их хичээх, илүү хурдан өөрчлөгдөх гэж ойлгодог. Гэхдээ өөрчлөлт удаашрах, биеийнхээ дохиог анзаарах, одоо өөрт юу хэрэгтэй байгааг ойлгохоос ч эхэлж болно.</p>
        <p>Энэ номыг өөрийн хэмнэлээр уншиж, санаа авсан зүйлээ амьдралтайгаа холбон эргэцүүлээрэй. Зөвхөн мэдээлэл авахаас илүүтэй, өөртэйгөө илүү ухамсартай, энэрэнгүй харилцах дадалд урьж байна.</p>
      </div>
    </Reveal>
  );
}
