// Project 90 days дэвтэр: галерей, онцлог 3 алхам, бэлгийн карт. Доор нь дэвтрийн дотор хуудаснууд.
// Бүхэлдээ дэвтрийн ногоон бүс дотор (контуртай).
import Contour from '@/components/site/Contour';
import BuyNow from '@/components/cart/BuyNow';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import SpotCard, { SpotLight } from '@/components/site/SpotCard';
import Gallery from './Gallery';
import ZoomIcon from './ZoomIcon';
import { S_ACCENT, S_EM, S_EYEBROW, S_SPEC, S_SPECS, S_TITLE, S_ZOOM_MARK } from './type';

const FEATURES = [
  { title: 'Өөрт чухлаа тодруулах', text: 'Амьдралын тэнцвэр, көүчингийн асуултуудаар эргэцүүлэмж.' },
  { title: 'Зорилгоо зураглах', text: 'Төслийн зураглал, төлөвлөлтөөр хийх алхмуудаа цэгцэлнэ.' },
  { title: 'Өөрийн хэмнэлээр хөтлөх', text: 'Огноогоо өөрөө бичиж, хэзээ ч эхлүүлэх боломжтой.' }
];
const SPECS = ['A5 хэмжээ', '224 хуудас', 'Спираль нуруу'];

const PAGES = [
  {
    id: 's-inside-balance',
    src: 'inside-balance.png',
    alt: 'Аз жаргалтай амьдралын тэнцвэрийг үнэлэх хүрд дасгал',
    w: 477, h: 707,
    tag: 'Эргэцүүлэх дасгал',
    title: 'Амьдралын тэнцвэр',
    text: <>Одоо <em className={S_EM}>хаана явж байгаагаа</em> анзаарах</>
  },
  {
    id: 's-inside-map',
    src: 'inside-mindmap.png',
    alt: 'Зорилго, төслөө mind map хэлбэрээр төлөвлөх хуудас',
    w: 476, h: 681,
    tag: 'Төлөвлөх хуудас',
    title: 'Төслийн зураглал',
    text: <>Бодлоо <em className={S_EM}>нэг зурагт</em> буулгах</>
  }
];

function Offer() {
  return (
    // Бэлгийн шошго, нөхцөл, товч, тайлбар нэг картад
    <div className="s-offer spot-card relative mt-10 rounded-[14px] border border-[#e3dcc4] bg-[#fffcf3] px-6 pt-[34px] pb-[18px]">
      <p className="absolute -top-[18px] left-5 inline-flex min-h-9 items-center gap-[10px] rounded-full border border-[#dacda8] bg-[#fff9e8] px-4 text-[12px] font-semibold leading-[22.2px] tracking-[.04em] text-[#8a7440]">
        <img className="s-gift-icon h-[21px] w-[21px] flex-none" src="/assets/shop/icon-gift.svg" alt="" width={21} height={21} />
        ТАНД ӨГӨХ БЭЛЭГ
      </p>
      <div className="flex items-center max-sm:flex-col max-sm:items-start max-sm:gap-[10px]">
        <p className="flex-none pr-6 text-[28px] font-semibold leading-[39px] tracking-[-.05em] text-[#3f6139] max-sm:pr-0">Үнэ төлбөргүй</p>
        <p className="border-l border-[#c8d3bc] pl-6 text-[14px] leading-[25.2px] text-[#697c61] max-sm:border-t max-sm:border-l-0 max-sm:pt-[10px] max-sm:pl-0">
          Энержи сэтгэл зүйн төвөөс<br /><strong className="font-semibold text-[#3a563a]">үйлчилгээ авсан хүн бүрт.</strong>
        </p>
      </div>
      <BuyNow id="gift-journal" className="s-btn mt-5 flex w-full">Бэлгээ авах</BuyNow>
      <p className="mt-3 text-center text-[12px] leading-[21.6px] text-[#5e6f60]">Дэвтрээ хэрхэн авахыг бидэнтэй холбогдон тодруулаарай.</p>
      <SpotLight />
    </div>
  );
}

function Inside() {
  return (
    // Дэвтрийн ногоон бүсэд багтана
    <Reveal className="s-inside wrap-1160 reveal-ease mt-24 max-md:mt-16" aria-labelledby="s-inside-title">
      <div>
        <div>
          <p className={S_EYEBROW}>ДЭВТРИЙН ДОТОР</p>
          <SplitHeading id="s-inside-title" className={`${S_TITLE} mt-[11px] text-[length:clamp(28px,2.75vw,37px)] leading-[1.45]`}>
            Бодлоо буулгах.<br /><span className={S_ACCENT}>Алхмаа тодруулах.</span>
          </SplitHeading>
        </div>
        <p className="mt-[10px] text-[14px] leading-[25.9px] text-[#5e6f60]">Нэг хуудас, нэг асуулт, өөртөө зориулах хэсэгхэн хором.</p>
      </div>

      <div className="mt-9 grid grid-cols-2 gap-6 max-md:grid-cols-1">
        {PAGES.map((p) => (
          <SpotCard key={p.id} className="s-inside-card overflow-hidden rounded-[14px] border border-[#d7e0cf] bg-[#f0eee5]">
            {/* Зураг өөрөө томруулах товч, буланд жижиг тэмдэг */}
            <button
              className="s-inside-photo group relative block h-[325px] w-full cursor-zoom-in overflow-hidden border-0 p-0 max-sm:h-[260px]"
              type="button"
              data-zoom={`#${p.id}`}
              aria-label={`${p.title} — томруулж үзэх`}
            >
              <img
                id={p.id}
                className="absolute top-[19px] left-1/2 h-auto w-[84.2%] max-w-none"
                src={`/assets/shop/${p.src}`}
                alt={p.alt}
                width={p.w}
                height={p.h}
                loading="lazy"
              />
              <span className={`${S_ZOOM_MARK} group-hover:bg-[#2b503e] group-hover:text-white group-focus-visible:bg-[#2b503e] group-focus-visible:text-white`} aria-hidden="true">
                <ZoomIcon />
              </span>
            </button>
            <div className="bg-[#fffdf8] px-[26px] pt-[21px] pb-[25px]">
              {/* Төрөл (pill) → гарчиг → тайлбар */}
              <p className="mb-2 inline-block rounded-full bg-[#e8eedf] px-[10px] py-px text-[11px] font-bold leading-5 tracking-[.02em] text-[#4d6a45]">{p.tag}</p>
              <h3 className={`${S_TITLE} text-[21px] leading-[31.5px]`}>{p.title}</h3>
              <p className="mt-1 text-[13px] leading-[24.05px] text-[#778570]">{p.text}</p>
            </div>
          </SpotCard>
        ))}
      </div>
    </Reveal>
  );
}

export default function Journal() {
  return (
    <section
      id="journal"
      className="relative isolate scroll-mt-6 border-y border-[#e2e8db] bg-[#eaf0e5] pt-[71px] pb-20 max-md:pt-14 max-md:pb-16 lg:stack:border-t-0"
      aria-labelledby="s-journal-title"
    >
      <Contour seed={2.4} />
      <div className="wrap-1160">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className={S_EYEBROW}>ТАНЫ ӨДӨР ТУТМЫН ХАМТРАГЧ</p>
            <SplitHeading id="s-journal-title" className={`${S_TITLE} mt-[9px] text-[length:clamp(36px,3.5vw,47px)] leading-[1.4]`}>
              Project <span className={`${S_ACCENT} font-normal`}>90 days</span>
            </SplitHeading>
          </div>
        </div>

        <div className="mt-[39px] grid grid-cols-[545px_1fr] items-center gap-x-[70px] max-[1180.98px]:grid-cols-[1fr_1fr] max-[1180.98px]:gap-x-12 max-md:mt-8 max-md:grid-cols-1 max-md:gap-y-10">
          {/* Том зураг ба жижиг зургууд нэг хүрээнд */}
          <Gallery />

          <div>
            <h3 className={`${S_TITLE} text-[29px] leading-[40.6px]`}>Зорилгоо төсөл болго.</h3>
            <p className="mt-[15px] max-w-[65ch] text-[16px] leading-[30.4px] text-[#647660]">
              Хийх зүйлсээ нэмж жагсаахаас өмнө танд юу чухал байгааг тодруулъя. Амьдралынхаа тэнцвэрийг эргэцүүлж, зорилгоо жижиг алхам болгон төлөвлөхөд зориулсан дэвтэр.
            </p>

            <ul className="s-features mt-[26px] grid gap-[18px]">
              {FEATURES.map((f) => (
                <li key={f.title} className="relative pl-[31.6px]">
                  <h4 className="text-[15px] font-semibold leading-[25.5px] tracking-[-.01em] text-[#243f35]">{f.title}</h4>
                  <p className="mt-[2px] text-[14px] leading-[25.9px] text-[#6e8065]">{f.text}</p>
                </li>
              ))}
            </ul>

            <ul className={`${S_SPECS} mt-6`} aria-label="Дэвтрийн үзүүлэлт">
              {SPECS.map((s) => <li key={s} className={S_SPEC}>{s}</li>)}
            </ul>

            <Offer />
          </div>
        </div>
      </div>

      <Inside />
    </section>
  );
}
