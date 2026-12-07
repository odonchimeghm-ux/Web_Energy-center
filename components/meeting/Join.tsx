// Бүртгэл: бараан ногоон том хавтан. Зүүн талд урилга, үнэ, холбоо барих; баруун талд маягт.
import Contour from '@/components/site/Contour';
import SplitHeading from '@/components/site/SplitHeading';
import { getCatalog } from '@/lib/products';
import RegisterForm from './RegisterForm';
import { MeetingAddToCart } from './MeetingContext';
import { M_BR, M_EYEBROW_BASE, M_TITLE_BASE } from './type';

const JOIN_TEXT = 'max-w-[65ch] text-[15px] leading-[28.5px] text-[#dfe6da]';

export default async function Join() {
  const { price } = (await getCatalog()).meeting;
  return (
    <section
      id="register"
      className="relative isolate mx-4 grid grid-cols-[minmax(0,420px)_minmax(0,542px)] justify-between gap-12 overflow-clip rounded-[20px] [background:radial-gradient(circle_at_88%_10%,rgba(216,223,208,.12),transparent_45%),radial-gradient(circle_at_6%_100%,rgba(124,149,125,.22),transparent_50%),var(--color-green-deep)] px-[max(44px,calc((100%-var(--container))/2))] py-[88px] max-[1180.98px]:grid-cols-[1fr_1fr] max-md:grid-cols-1 max-md:gap-10 max-md:px-6 max-md:pt-14 max-md:pb-16 max-sm:mx-3 max-sm:px-4 max-sm:pt-12 max-sm:pb-14"
      aria-labelledby="m-join-title"
    >
      <Contour seed={3.3} className="text-[rgb(255_255_255/.08)]" />

      <div>
        <p className={`${M_EYEBROW_BASE} mb-5 text-[#c9d4c6]`}>ӨӨРТӨӨ ЗОРИУЛАХ ӨГЛӨӨНИЙ ЦАГ</p>
        <SplitHeading
          id="m-join-title"
          className={`${M_TITLE_BASE} text-[43px] leading-[49.88px] text-white max-md:text-[36px] max-md:leading-[42px]`}
        >
          Бүлгийн уулзалтад<br /><span className="text-[#cfe3b8]">таныг урьж байна.</span>
        </SplitHeading>
        <p className={`${JOIN_TEXT} mt-[22.7px]`}>
          Сар бүрийн сүүлийн бямба гарагийн өглөө 07:00–08:30<br className={M_BR} />{' '}
          цагт, Улаанбаатарын цагаар уулзана. Нэг бүлэгт 10 хүртэл<br className={M_BR} />{' '}
          оролцогч бүртгэнэ.
        </p>

        {/* Үнэ болон тайлбар нэг хайрцагт */}
        <div className="mt-[28.75px] rounded-[14px] border border-[#dfe6d6] bg-[#f0f3e9] px-[22px] py-5">
          <p className="text-[38px] font-bold leading-12 tracking-[-.045em] text-[#244a3b]">
            {price.toLocaleString('en-US')}<span className="ml-[2px] text-[.72em] text-[#82946b]">₮</span>
          </p>
          <p className="mt-[10.6px] text-[14px] leading-[25.2px] text-[#566658]">
            Нэг хүний нэг уулзалтын төлбөр<br />
            30 минутын номын хэлэлцүүлэг + 60 минутын бүлгийн<br className={M_BR} />{' '}
            зөвлөгөө
          </p>
          <MeetingAddToCart className="mt-[14px]">Сонгосон өдрөөр сагсанд нэмэх</MeetingAddToCart>
        </div>

        <p className={`${JOIN_TEXT} mt-[23px]`}>
          Оролцох огноогоо сонгон бүртгэлээ илгээгээрэй.<br className={M_BR} />{' '}
          Уулзалтын ном, хэлбэр, байршлын мэдээлэл илгээгдэнэ.
        </p>

        <div className="mt-12 grid max-w-[390px] justify-items-start gap-[2px] border-t border-[rgb(255_255_255/.18)] pt-[22px] [&_:focus-visible]:outline-[#f4f6ee]">
          <p className="mb-[3px] text-[12px] leading-[19.25px] text-[#c9d4c6]">Асуух зүйл байвал</p>
          <a className="text-[14px] leading-[24.5px] text-white underline-offset-3 hover:underline" href="tel:+97688116562">+976 8811 6562</a>
          <a className="text-[14px] leading-[24.5px] text-white underline-offset-3 hover:underline" href="mailto:Motakenergy@gmail.com">Motakenergy@gmail.com</a>
        </div>
      </div>

      <RegisterForm />
    </section>
  );
}
