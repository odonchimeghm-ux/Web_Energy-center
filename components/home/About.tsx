import Accordion from '@/components/site/Accordion';
import Eyebrow from '@/components/site/Eyebrow';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import { H2_SERIF, H3_SERIF } from './type';

const EDUCATION = [
  'ЭХМ магистр - ШУТИС, ЭХИС, 2004',
  '"Орчин үеийн бизнес, эдийн засаг" курс — Новосибирскийн Их Сургууль, НГТУ, ОХУ, 2007',
  'Сэтгэл судлал — Отгонтэнгэр их сургууль',
  'Эерэг сэтгэл заслын зөвлөхийн сургалт — Дэлхийн эерэг сэтгэл заслын холбоо (WAPP), 2023',
  'Transform Trauma Oxford — Оксфорд, Англи, 2026'
];
const EXPERIENCE = [
  'ЭХ-ний төсөл хөтөлбөрүүд, 2006–2017',
  '2017 оноос хувь хүний хөгжлийн сургалт, зөвлөхийн чиглэлээр ажилласан.',
  'Энергийн урсгалын зөвлөх, амбассадор, энтрепрениер ментор',
  'Байгууллагын сургагч багш',
  'СИИ хөтөлбөрийн багш, 2025',
  '“Гэгээн оршихуй хөтөлбөр”-ийн хөтөч'
];
const TRAININGS = [
  'Кларити көүчинг хөтөлбөр · Суралцаж байна',
  '«Гэгээн оршихуй» хөтөлбөрийн хөтөч бэлтгэх сургалт · Болормаа көүч · 2025',
  'Гэрч, хохирогч хүүхдүүдэд сэтгэл зүйн зөвлөгөө, тусламж үзүүлэх нь · ДЗОУБ, ХССХ · 2024',
  'Тоглоомон сэтгэл заслын мэргэшүүлэх сургалт · Гэр бүл анхаарлын төв, Timothy Freisen · 2024',
  'Сэтгэл зүйн зөвлөгөөнд ярилцлагын аргыг хэрэглэх нь · Гэр бүл анхаарлын төв · 2024',
  'Метафор картын тусгай курс · СЗХХ · 2024',
  'Метафор картыг ашиглах нь · Проектив сэтгэл судлал · 2023'
];

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="grid gap-2.5 pt-[14px] pb-2.5 pl-[18px]">
      {items.map((t) => (
        <li key={t} className="relative text-[14px] leading-[23.1px] before:absolute before:-left-5 before:w-[14px] before:text-right before:content-['•']">{t}</li>
      ))}
    </ul>
  );
}

export default function About() {
  return (
    <Reveal className="wrap mt-3 grid grid-cols-[260px_1fr] items-start gap-14 border-b border-line py-[72px] max-md:grid-cols-1 max-md:gap-8 max-md:py-14" aria-labelledby="about-title">
      <div className="h-[264px] w-[232px] overflow-hidden rounded-[100px_100px_8px_8px] bg-surface-photo">
        <img className="h-full w-full object-cover" src="/assets/images/portrait.jpg" alt="Сэтгэл зүйч Байгалийн Одончимэг" width={464} height={528} />
      </div>

      <div>
        <Eyebrow>ТАНИЛЦУУЛГА</Eyebrow>
        <SplitHeading id="about-title" className={H2_SERIF}>Байгалийн Одончимэг</SplitHeading>
        <p className="pt-2.5 text-[16px] leading-[26.4px] font-semibold text-green">Сэтгэл зүйч · Эерэг сэтгэл заслын зөвлөх</p>
        <p className="max-w-[65ch] pt-[22px] text-[16px] leading-[26.4px]">Хүн болгонд ойлгогдох, сонсогдох хэрэгцээ байдаг. Та заавал өнгөрсөн үеийн хүнд хэцүү нөхцөл байдлыг дахин туулах шаардлагагүй. Таны бие, сэтгэлийн бэлэн байдалд нийцүүлэн, эерэг сэтгэл засал, соматик суурьтай арга аргачлал бүхий сэтгэл зүйн зөвлөгөө үйлчилгээг үзүүлж байна.</p>

        <Accordion size="lg" raw className="mt-[18px] border-y border-line" summary="Боловсрол, ажлын туршлага">
          <div className="mt-1 mb-5 grid grid-cols-2 gap-7 rounded-[10px] border border-line bg-surface-panel p-6 max-md:grid-cols-1">
            <div>
              <h3 className={H3_SERIF}>Боловсрол, мэргэшил</h3>
              <Bullets items={EDUCATION} />
            </div>
            <div>
              <h3 className={H3_SERIF}>Ажлын туршлага</h3>
              <Bullets items={EXPERIENCE} />
            </div>
          </div>
        </Accordion>

        <Accordion size="lg" className="mb-5 border-b border-line" summary="Мэргэжлийн сургалт, хөтөлбөрүүд">
          {TRAININGS.map((t) => <p key={t}>{t}</p>)}
        </Accordion>
      </div>
    </Reveal>
  );
}
