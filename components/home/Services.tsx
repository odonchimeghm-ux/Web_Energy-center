import Accordion from '@/components/site/Accordion';
import AddToCart from '@/components/cart/AddToCart';
import CalButton from '@/components/site/CalButton';
import Eyebrow from '@/components/site/Eyebrow';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import { money } from '@/lib/catalog';
import { getCatalog } from '@/lib/products';
import { H2_SERIF } from './type';

const STEPS = ['Үйлчилгээний төрлөө сонгоно', 'Онлайн эсвэл танхим', 'Цагаа сонгож, баталгаажуулна'];

type Service = {
  num: string;
  text: string;
  more: string;
  moreText: string[];
  /** Үнэ, нэр, үнийн доорх эхний мөр (meta) мэдээллийн сангаас: cartId-аар */
  priceNote: string[];
  cartId: string;
};

const SERVICES: Service[] = [
  {
    num: '01',
    text: 'Зөвлөгөө, тусламж эрэлхийлэх нь өөрийн хэрэгцээг анзаарч, өөртөө анхаарал тавьж буйн илрэл юм. Мэргэжлийн дэмжлэг авах нь сэтгэл зүйн эрүүл мэндээ урт хугацаанд хамгаалах нэг алхам болдог. Сэтгэл зүйч таны хэрэгцээ, нөхцөл байдалд тохирсон арга барилаар ажиллаж, мэдрэмж, хэрэгцээ болон харилцаанд давтагдаж буй хэв маягаа танихад тань дэмжлэг үзүүлнэ. Энэ үйл явцад та өөрийгөө илүү гүн ойлгож, өөртөө энэрэнгүй хандахад суралцана.',
    more: 'Бие, сэтгэлээ ойлгох нь',
    moreText: ['Хүнд үеийг ганцаараа туулах амаргүй. Туулж буй бүхнийхээ ачааллыг бие, сэтгэлээрээ зэрэг мэдэрч байгаа болохоор танд хэцүү санагдах нь ойлгомжтой. Ийм үед сэтгэл зүйчид хандаж, мэргэжлийн дэмжлэг аваарай.'],
    priceNote: ['Онлайн эсвэл танхим'],
    cartId: 'consult-individual'
  },
  {
    num: '02',
    text: 'Ярилцах гэхээр маргалдаж, дуугүй байхаар улам холдоод байгаа мэт санагддаг уу? Нэг нь ойлголцох гэж яриа эхлүүлэхэд нөгөө нь дуугаа хурааж, эцэст нь хоёулаа гомдож үлдэх үе бий. Тэр маргааны цаана сонсогдох, чухал хүн нь хэвээрээ гэдгээ мэдрэх, ойр дотно байх хүсэл байж болно. Уулзалтаар та хоёрын дунд давтагддаг энэ хэв маягийг хамтдаа анзаарч, гомдол, уурын цаадах мэдрэмж, хэрэгцээгээ илэрхийлж, бие биеэ сонсоход дэмжлэг үзүүлнэ.',
    more: 'Өөрөөр сонсох орон зай',
    moreText: [
      'Өссөн орчин, туулсан туршлагаас шалтгаалан хүн бүр хайр халамжийг илэрхийлэх, ойр дотнын хүнээсээ юу хүлээх тухай өөр өөр ойлголттой байдаг. Эдгээр ялгааг таних нь өөрт танил болсон хандлагаа эргэцүүлж, нөгөө хүний туршлагыг шинэ өнцгөөс харах боломж өгнө.',
      'Та ганцаараа эсвэл хостойгоо хамт ирж болно.'
    ],
    priceNote: ['Онлайн эсвэл танхим', 'Ганцаараа уулзах · {individual}'],
    cartId: 'consult-couple'
  },
  {
    num: '03',
    text: 'Хүүхэд тань юу мэдэрч байгаагаа үгээр илэрхийлэхэд хэцүү, хэнд ярихаа мэдэхгүй үе байж болно. Хичээлийн ачаалал, найз нөхдийн үл ойлголцол, гэр бүлийн зөрчил, өөртөө эргэлзэх зэрэг санааг нь зовоож буй зүйлээ сэтгэл зүйчтэй ярилцах боломжтой. Уулзалтаар өөрт тохиолдож буй зүйлээ ойлгож, мэдрэмж, хэрэгцээгээ таньж илэрхийлэхэд нь дэмжлэг үзүүлнэ.',
    more: 'Тухтай ярилцах орон зай',
    moreText: ['Хүүхдийн тань хүсэл, бэлэн байдлыг хүндэтгэж, итгэлцлийг аажмаар бүрдүүлнэ. Юу хуваалцахаа бодох, үгээ олох, түр чимээгүй суух цаг ч түүнд бий. Зөвлөгөө эхлэхийн өмнө хүүхэд болон эцэг эх, асран хамгаалагчид нууцлалын хүрээг тайлбарлаж, уулзалтад хэрхэн оролцохыг хамтдаа тохирно.'],
    priceNote: ['Онлайн эсвэл танхим'],
    cartId: 'consult-teen'
  }
];

function withBreaks(lines: string[]) {
  return lines.flatMap((l, i) => (i ? [<br key={i} />, l] : [l]));
}

export default async function Services() {
  const catalog = await getCatalog();
  const individual = money(catalog['consult-individual'].price);
  return (
    <Reveal id="services" className="wrap py-20 max-md:py-16" aria-labelledby="services-title">
      <Eyebrow>ЗӨВЛӨГӨӨНИЙ ТӨРЛҮҮД</Eyebrow>
      <div className="flex items-start justify-between gap-8 pt-[13px] max-md:flex-col max-md:gap-3">
        <SplitHeading id="services-title" className={`${H2_SERIF} pt-0! text-[length:clamp(38px,5vw,56.564px)]!`}>Танд аль нь тохирох вэ?</SplitHeading>
        <ol className="grid w-[min(480px,100%)] grid-cols-3 pt-1.5" aria-label="Цаг товлох алхам">
          {STEPS.map((step, i) => (
            <li key={step} className="relative flex flex-col gap-2 pr-[14px] text-[13px] leading-[1.45] text-body before:absolute before:top-[14px] before:right-0 before:left-7 before:h-px before:bg-[#aebfaa] before:content-[''] last:before:hidden">
              <span className="relative grid h-7 w-7 place-items-center rounded-full border border-[#aebfaa] bg-bg text-[12px] font-bold text-green">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="cards grid grid-cols-3 gap-5 pt-[30px] max-xl:grid-cols-2 max-sm:grid-cols-1">
        {SERVICES.map((s) => (
          <article key={s.num} className="svc-card relative flex flex-col overflow-hidden rounded-xl border border-[#ccd6c8] bg-surface-card p-7 max-sm:p-[22px]">
            <span className="card-num mb-[18px] self-start rounded-[40px] bg-[#dfe7d8] px-2.5 py-px text-[11px] leading-5 font-bold tracking-[1.32px] text-green">{s.num}</span>
            <h3 className="min-h-[94px] pb-4 font-serif text-[34px] leading-[39.1px] font-normal tracking-[-1.19px] text-ink max-sm:min-h-0 max-sm:text-[30px] max-sm:leading-[1.15]">{catalog[s.cartId].name}</h3>
            <p className="max-w-[65ch] pb-4 text-[16px] leading-[26.25px] text-muted">{s.text}</p>
            <Accordion size="sm" className="mb-[26px]" summary={s.more}>
              {s.moreText.map((t) => <p key={t}>{t}</p>)}
            </Accordion>
            <div className="mt-auto rounded-[10px] border border-[#d3dccd] bg-surface-faq p-[18px]">
              {/* Үнэ шууд харагдахгүй: «Төлбөрийн мэдээлэл» дарж нээнэ (details — JS-гүй ч ажиллана) */}
              <details className="price-reveal">
                <summary className="-mx-1.5 flex items-center justify-between gap-4 rounded-md px-1.5 py-[7px] text-[14px] leading-[21px] font-semibold text-green transition-colors hover:bg-[#dfe7d8]">
                  Төлбөрийн мэдээлэл
                  <span className="plus flex-none text-[20px] leading-[20px] font-normal text-plus" aria-hidden="true">+</span>
                </summary>
                <div className="pt-2 pb-1">
                  <strong className="block font-serif text-[28px] leading-[1.4] font-normal text-green">{money(catalog[s.cartId].price)}</strong>
                  <small className="block text-[12px] leading-[21.6px] text-muted">{withBreaks([catalog[s.cartId].meta, ...s.priceNote.map((n) => n.replace('{individual}', individual))])}</small>
                </div>
              </details>
              <CalButton event="consult" product={s.cartId} className="mt-3 min-h-12 w-full justify-between px-4 py-3">Зөвлөгөөний цаг товлох</CalButton>
              <AddToCart id={s.cartId} className="mt-2 w-full">Сагсанд нэмэх</AddToCart>
            </div>
          </article>
        ))}
      </div>
    </Reveal>
  );
}
