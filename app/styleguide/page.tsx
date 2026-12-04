// Дизайн систем (styleguide): сайтын бодит токен, компонент, хөдөлгөөний жагсаалт.
// Утгууд нь components/styleguide/data.ts-д; жишээ компонентууд нь сайтынх яг өөрөө.
import type { Metadata } from 'next';
import Button, { TextLink } from '@/components/site/Button';
import Eyebrow from '@/components/site/Eyebrow';
import Accordion from '@/components/site/Accordion';
import SplitHeading from '@/components/site/SplitHeading';
import CountUp from '@/components/site/CountUp';
import Contour from '@/components/site/Contour';
import ZoomIcon from '@/components/shop/ZoomIcon';
import { H2_SERIF } from '@/components/home/type';
import { T_LINK } from '@/components/training/type';
import { S_SPEC, S_SPECS, S_ZOOM_MARK } from '@/components/shop/type';
import { M_TEXT_LINK } from '@/components/meeting/type';
import Toc from '@/components/styleguide/Toc';
import MotionList from '@/components/styleguide/MotionList';
import { Code, LEAD, MONO, Section, Sub, SwatchGrid, Tile, TokenRows } from '@/components/styleguide/ui';
import {
  BREAKPOINTS, CORE, EYEBROWS, FAMILIES, HEADINGS, LAYOUT, PAGES, RADII, SECTIONS, SEMANTIC, SEMANTIC_PAGES, STRUCTURE, SURFACES
} from '@/components/styleguide/data';
// Хуудасны товчнуудыг (t-btn, s-btn, m-btn) бодитоор нь харуулна
import '../surgalt/training.css';
import '../delguur/shop.css';
import '../uulzalt/meeting.css';

export const metadata: Metadata = {
  title: 'Styleguide · Энержи сэтгэл зүйн төв',
  description: 'Энержи сэтгэл зүйн төвийн сайтын дизайн систем: өнгө, үсэг, зай, компонент, хөдөлгөөн.',
  robots: { index: false, follow: false }
};

const PRINCIPLES = [
  ['Нэг ногоон гэр бүл', 'Цайвар цөцгий дэвсгэр (#faf9f4), бараан ногоон бичвэр. Хуудас бүр өөрийн ногоон хувилбартай: Сургалт lime, Дэлгүүр чидун, Уулзалт далайн.'],
  ['Sans бичвэр, serif онцлол', 'Нүүр: Inter бичвэр, Lora гарчиг ба налуу ишлэл. Сургалт, Дэлгүүр, Уулзалт: Manrope. Header, footer бүх хуудсанд Inter.'],
  ['Огтолсон булан', 'Гол товчнууд баруун доод булангаа 8px огтолсон. Hover үед accent ногоон зүүнээс баруун тийш дүүрнэ.'],
  ['Тайван хөдөлгөөн', 'Удаан, зөөлөн easing (--ease-spring, --ease-fill). prefers-reduced-motion үед агуулга шууд харагдана, давхарлалт унтарна.']
];

const ICONS: { file: string; name: string; size: string; w: number; h: number; dark?: boolean }[] = [
  { file: '/assets/icons/arrow-dark.svg', name: 'arrow-dark', size: '14px', w: 14, h: 14 },
  { file: '/assets/icons/arrow-light.svg', name: 'arrow-light', size: '14px', w: 14, h: 14, dark: true },
  { file: '/assets/training/icon-breath.svg', name: 'icon-breath', size: '25 × 28', w: 25, h: 28, dark: true },
  { file: '/assets/training/icon-work.svg', name: 'icon-work', size: '72px', w: 40, h: 40 },
  { file: '/assets/training/icon-family.svg', name: 'icon-family', size: '72px', w: 40, h: 40 },
  { file: '/assets/training/icon-self.svg', name: 'icon-self', size: '72px', w: 40, h: 40 },
  { file: '/assets/training/icon-phone.svg', name: 'icon-phone', size: '12.4px', w: 16, h: 16 },
  { file: '/assets/meeting/icon-search.svg', name: 'icon-search', size: '16px', w: 16, h: 16 },
  { file: '/assets/meeting/chevron-left.svg', name: 'chevron-left', size: '5.1 × 10.2', w: 6, h: 12 },
  { file: '/assets/meeting/chevron-right.svg', name: 'chevron-right', size: '5.1 × 10.2', w: 6, h: 12 },
  { file: '/assets/shop/icon-gift.svg', name: 'icon-gift', size: '21px', w: 21, h: 21 }
];

const PANEL = 'rounded-[14px] border border-line bg-white p-8 max-sm:p-5';
const DARK = 'relative isolate overflow-clip rounded-[14px] bg-green-deep p-8 max-sm:p-5';

export default function StyleguidePage() {
  return (
    <div className="font-sans text-body">
      <a className="absolute -top-[100px] left-4 z-100 bg-white px-4 py-2 text-ink focus:top-4" href="#sg-main">Агуулга руу очих</a>

      {/* Толгой: брэнд + хуудас руу очих холбоосууд */}
      <header className="sticky top-0 z-20 border-b border-line bg-[rgb(250_249_244/.94)] backdrop-blur-[8px]">
        <div className="wrap flex h-[72px] items-center justify-between gap-6 max-md:h-16">
          <a className="flex items-center gap-[11px]" href="/" aria-label="Энержи сэтгэл зүйн төвийн нүүр">
            <img className="h-9 w-9" src="/assets/images/logo-mark.png" alt="" width={36} height={36} />
            <span>
              <span className="block text-[11px] leading-[1.4] font-[650] tracking-[1.32px] text-label">DESIGN SYSTEM</span>
              <span className="block text-[16px] leading-[1.3] font-semibold text-ink">Styleguide</span>
            </span>
          </a>
          <nav aria-label="Сайтын хуудсууд" className="flex rounded-full border border-line bg-white p-1 max-sm:hidden">
            {[['/', 'Нүүр'], ['/surgalt', 'Сургалт'], ['/delguur', 'Дэлгүүр'], ['/uulzalt', 'Уулзалт']].map(([href, label]) => (
              <a key={href} href={href} className="rounded-full px-4 py-[6px] text-[14px] leading-[1.4] text-ink transition-colors duration-200 hover:bg-surface-card">{label}</a>
            ))}
          </nav>
        </div>
      </header>

      <div className="wrap grid grid-cols-[200px_minmax(0,1fr)] gap-x-14 pb-32 max-md:block">
        <div className="pt-12 max-md:contents"><Toc /></div>

        <main id="sg-main" className="min-w-0 pt-14 max-md:pt-10">
          <h1 className="text-[length:clamp(40px,5vw,60px)] leading-[1.05] font-semibold tracking-[-.035em] text-ink">Энержи дизайн систем</h1>
          <p className={`${LEAD} pt-6 text-[16px]`}>
            Сайтын бодит кодоос цуглуулсан токен, компонент, хөдөлгөөний сан: <Code>app/globals.css</Code>, хуудас бүрийн CSS,
            {' '}<Code>components/</Code>. Компонентын жишээнүүд нь сайт дээрхтэй яг ижил код. Өнгө, хэмжээ өөрчлөгдвөл
            {' '}<Code>components/styleguide/data.ts</Code>-ийг хамт шинэчилнэ.
          </p>

          {/* 01 ------------------------------------------------------------ */}
          <Section id="principles" n="01" title="Зарчим">
            <ul className="grid grid-cols-4 gap-4 max-xl:grid-cols-2 max-sm:grid-cols-1">
              {PRINCIPLES.map(([t, d]) => (
                <li key={t} className="rounded-[14px] bg-surface-card p-6">
                  <p className="text-[16px] leading-[1.4] font-semibold text-ink">{t}</p>
                  <p className="pt-3 font-serif text-[14px] leading-[1.6] text-muted">{d}</p>
                </li>
              ))}
            </ul>
          </Section>

          {/* 02 ------------------------------------------------------------ */}
          <Section id="brand" n="02" title="Брэнд">
            <ul className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
              {[
                ['bg-bg border border-line', 'text-ink', 'Цайвар дээр · --color-ink', ''],
                ['bg-surface-hero', 'text-ink', 'Гадаргуу дээр · surface-hero', ''],
                ['bg-green-deep', 'text-white', 'Ногоон дээр · --color-green-deep', 'rounded-full bg-bg p-1']
              ].map(([bg, ink, cap, mark]) => (
                <li key={cap} className={`flex h-[190px] flex-col items-center justify-center rounded-[14px] ${bg}`}>
                  <span className="flex items-center gap-[11px]">
                    <img className={`h-[42px] w-[42px] object-cover ${mark}`} src="/assets/images/logo-mark.png" alt="" width={42} height={42} />
                    <span className={`text-[15px] leading-[19.5px] font-[720] ${ink}`}>Энержи<br />сэтгэл зүйн төв</span>
                  </span>
                  <span className={`${MONO} pt-8 ${ink} opacity-75`}>{cap}</span>
                </li>
              ))}
            </ul>
            <p className={`${LEAD} pt-5`}>
              <Code>public/assets/images/logo-mark.png</Code> (256 × 256). Header: 42px, Inter 720 15px нэртэй.
              Footer: 40px, цайвар дугуй суурьтай.
            </p>
          </Section>

          {/* 03 ------------------------------------------------------------ */}
          <Section id="color" n="03" title="Өнгө">
            <p className={`${LEAD} pb-8`}>Харьцаа (жишээ нь 11.6:1) нь хуудасны дэвсгэртэй харьцуулсан WCAG контраст. Бичвэрт 4.5:1-ээс дээш хэрэгтэй.</p>
            <Sub note="app/globals.css">Үндсэн токен</Sub>
            <SwatchGrid items={CORE} bg="#faf9f4" />
            <Sub note="нүүр хуудас">Гадаргуу</Sub>
            <SwatchGrid items={SURFACES} bg="#faf9f4" />
            {PAGES.map((p) => (
              <div key={p.name}>
                <Sub note={p.file}>{p.name}</Sub>
                <SwatchGrid items={p.swatches} bg={p.bg} panel={p.bg} />
              </div>
            ))}
            <Sub>Хуудас бүрийн утга</Sub>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-line">
                    <th className="py-3 pr-4 font-semibold text-ink">Үүрэг</th>
                    {SEMANTIC_PAGES.map((p) => <th key={p} className="py-3 pr-4 font-semibold text-ink">{p}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {SEMANTIC.map((r) => (
                    <tr key={r.role} className="border-b border-line">
                      <td className="py-3 pr-4 text-ink">{r.role}</td>
                      {r.values.map((v, i) => (
                        <td key={i} className="py-3 pr-4">
                          {v ? (
                            <span className="flex items-center gap-3">
                              <span className="h-6 w-6 flex-none rounded-full border border-[rgb(38_56_45/.12)]" style={{ background: v }} />
                              <span className={`${MONO} text-body`}>{v}</span>
                            </span>
                          ) : <span className="text-muted">—</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-b border-line">
                    <td className="py-3 pr-4 text-ink">Фонт</td>
                    <td className="py-3 pr-4">Inter + Lora</td>
                    <td className="py-3 pr-4">Manrope</td>
                    <td className="py-3 pr-4">Manrope</td>
                    <td className="py-3 pr-4">Manrope</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Section>

          {/* 04 ------------------------------------------------------------ */}
          <Section id="type" n="04" title="Үсэг">
            <Sub note="app/layout.tsx · next/font">Үсгийн гэр бүл</Sub>
            <ul className="border-t border-line">
              {FAMILIES.map((f) => (
                <li key={f.name} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-6 border-b border-line py-6 max-md:grid-cols-1 max-md:gap-2">
                  <p className={`${f.cls} text-[40px] leading-[1.15] text-ink`}>Аа Өө Үү 0123</p>
                  <div>
                    <p className="text-[15px] font-semibold text-ink">{f.name} <span className={`${MONO} font-normal text-muted`}>{f.variable}</span></p>
                    <p className="pt-1 text-[14px] leading-[1.5] text-muted">{f.use}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Sub>Гарчиг · хуудас бүрээр</Sub>
            <ul className="border-t border-line">
              {HEADINGS.map((h) => (
                <li key={h.label} className="grid grid-cols-[220px_minmax(0,1fr)] items-center gap-6 border-b border-line py-6 max-md:grid-cols-1 max-md:gap-3">
                  <div>
                    <p className="text-[14px] font-semibold text-ink">{h.label}</p>
                    <p className={`${MONO} pt-1 text-muted`}>{h.spec}</p>
                  </div>
                  <div className={`min-w-0 ${h.dark ? 'rounded-[12px] bg-[#173c2d] px-6 py-2' : ''}`}>
                    <p className={`${h.cls} overflow-hidden text-ellipsis whitespace-nowrap`}>{h.sample}</p>
                  </div>
                </li>
              ))}
            </ul>

            <Sub>Eyebrow · жижиг том үсэгтэй гарчиг</Sub>
            <ul className="border-t border-line">
              {EYEBROWS.map((e) => (
                <li key={e.label} className="grid grid-cols-[220px_minmax(0,1fr)] items-center gap-6 border-b border-line py-5 max-md:grid-cols-1 max-md:gap-3">
                  <div>
                    <p className="text-[14px] font-semibold text-ink">{e.label}</p>
                    <p className={`${MONO} pt-1 text-muted`}>{e.spec}</p>
                  </div>
                  {e.line ? <Eyebrow>{e.sample}</Eyebrow> : <p className={e.cls}>{e.sample}</p>}
                </li>
              ))}
            </ul>

            <Sub>Бичвэрийн хэв маяг · нүүр хуудас</Sub>
            <div className="divide-y divide-line rounded-[14px] border border-line bg-white">
              <div className="p-6">
                <Eyebrow>ТҮГЭЭМЭЛ АСУУЛТ</Eyebrow>
                <p className={`${MONO} pt-2 text-muted`}>Eyebrow.tsx · Inter 750 · 12px/18.15px · 1.7px</p>
              </div>
              <div className="p-6">
                <p className={`${H2_SERIF} pt-0!`}>Танд аль нь тохирох вэ?</p>
                <p className={`${MONO} pt-2 text-muted`}>H2_SERIF · Lora 400 · clamp(34px, 4vw, 46px)/1.08 · −0.035em</p>
              </div>
              <div className="p-6">
                <p className="font-serif text-[length:clamp(22px,2.6vw,30px)] leading-[1.45] font-normal tracking-[-0.01em] text-green italic">
                  Сэтгэлээ сонсож, хэрэгтэй үедээ дэмжлэг авах нь өөрийгөө хайрлах нэг хэлбэр юм.
                </p>
                <p className={`${MONO} pt-2 text-muted`}>Ишлэл · Lora italic · clamp(22px, 2.6vw, 30px)/1.45 · --color-green</p>
              </div>
              <div className="p-6">
                <p className="max-w-[65ch] text-[16px] leading-[1.65]">
                  Энержи сэтгэл зүйн төв — ганцаарчилсан, хосын болон өсвөр насныхны сэтгэл зүйн зөвлөгөө. Онлайн болон танхимаар.
                </p>
                <p className={`${MONO} pt-2 text-muted`}>body · Inter 400 · 16px/1.65 · --color-body</p>
              </div>
              <div className="p-6">
                <span className="text-[11px] leading-[18.15px] font-[650] tracking-[1.32px] text-label">01 · ОНЛАЙН</span>
                <p className={`${MONO} pt-2 text-muted`}>Label · Inter 650 · 11px/18.15px · 1.32px · --color-label</p>
              </div>
            </div>
          </Section>

          {/* 05 ------------------------------------------------------------ */}
          <Section id="spacing" n="05" title="Зай">
            <p className={`${LEAD} pb-8`}>
              Ихэнх зайг Figma-ийн px утгаар нь шууд бичсэн (жишээ нь <Code>pt-[21px]</Code>); тусдаа зайн шатлал (--space-*) алга.
              Нийтлэг токен нь багана, хажуугийн зай ба хуваах цэг.
            </p>
            <Sub note="app/globals.css">Байршил</Sub>
            <TokenRows rows={LAYOUT} />
            <Sub note="@theme --breakpoint-*">Хуваах цэг</Sub>
            <TokenRows rows={BREAKPOINTS} />
          </Section>

          {/* 06 ------------------------------------------------------------ */}
          <Section id="shape" n="06" title="Хэлбэр">
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-x-4 gap-y-8">
              {RADII.map((r) => (
                <li key={r.label}>
                  <div className="grid h-[110px] place-items-center rounded-[12px] bg-surface-card">
                    <span className="block h-[72px] w-[104px] bg-surface-hero" style={r.style} />
                  </div>
                  <p className="pt-4 text-[15px] font-semibold text-ink">{r.label}</p>
                  <p className={`${MONO} pt-1 text-body`}>{r.value}</p>
                  <p className="pt-1 text-[13px] leading-[1.45] text-muted">{r.use}</p>
                </li>
              ))}
            </ul>
          </Section>

          {/* 07 ------------------------------------------------------------ */}
          <Section id="stroke" n="07" title="Шугам">
            <ul className="grid grid-cols-3 gap-x-4 gap-y-8 max-xl:grid-cols-2 max-sm:grid-cols-1">
              <Tile title="Hairline" spec="1px · --color-line" text="Header-ийн доод зураас, accordion, хүснэгт" stage={<span className="block h-px w-[70%] bg-line" />} />
              <Tile title="Eyebrow зураас" spec="17 × 1px · --color-eyebrow-line" text="Нүүрийн eyebrow-ийн өмнө" stage={<Eyebrow>ЗӨВЛӨГӨӨ</Eyebrow>} />
              <Tile
                title="Outline товч"
                spec="1px огтлолтой хүрээ · #b6c8b6"
                text="Бараан хавтан дээрх хоёрдогч товч"
                stageClass="bg-green-deep"
                stage={<Button href="#stroke" variant="outline" className="min-h-12 px-[18px] py-3 font-semibold">Товч</Button>}
              />
              <Tile
                title="Focus ring"
                spec="2px --color-green · offset 3px"
                text=":focus-visible бүх элемент дээр"
                stage={<span className="rounded-[4px] px-4 py-2 text-[14px] text-ink outline-2 outline-offset-3 outline-green">Focus</span>}
              />
              <Tile
                title="Доогуур зураас"
                spec="border-b 1px #b3c4a6 → hover #193e33"
                text="Сургалтын текст холбоос (T_LINK)"
                stage={<a className={T_LINK} href="#stroke">Дэлгэрэнгүй <span aria-hidden="true">→</span></a>}
              />
              <Tile
                title="Босоо тусгаарлагч"
                spec="border-l 1px #d3dccc"
                text="Дэлгүүрийн нүүрийн тайлбар"
                stage={<span className="border-l border-[#d3dccc] py-3 pl-5 font-manrope text-[14px] text-[#647367]">Унших, анзаарах, тэмдэглэх.</span>}
              />
            </ul>
          </Section>

          {/* 08 ------------------------------------------------------------ */}
          <Section id="shade" n="08" title="Сүүдэр, бүрхүүл">
            <ul className="grid grid-cols-3 gap-x-4 gap-y-8 max-xl:grid-cols-2 max-sm:grid-cols-1">
              <Tile
                title="Картын ирмэг"
                spec="drop-shadow(0 3px 0 #dce3d5) · hover 0 6px 0"
                text="Үйлчилгээний карт (.svc-card)"
                stage={<span className="block h-16 w-32 rounded-[14px] bg-surface-faq [filter:drop-shadow(0_3px_0_#dce3d5)]" />}
              />
              <Tile
                title="Хавтангийн сүүдэр"
                spec="0 −20px 36px −24px rgb(38 56 45 / .5)"
                text="Дээгүүр гулсах хавтан (stack-sheet)"
                stage={<span className="block h-16 w-[80%] self-end rounded-t-[28px] bg-bg shadow-[0_-20px_36px_-24px_rgb(38_56_45/.5)]" />}
              />
              <Tile
                title="Доор үлдэх давхарга"
                spec="#13201a · p × 20%"
                text="Бүрхэгдэж буй хэсэг бараантана"
                stageClass="bg-surface-hero relative"
                stage={<span className="absolute inset-0 bg-[#13201a] opacity-20" />}
              />
              <Tile
                title="Маягт"
                spec="0 24px 48px −32px rgba(36,74,59,.35)"
                text="Уулзалтын бүртгэлийн маягт"
                stage={<span className="block h-16 w-32 rounded-[14px] border border-[#e2e4d8] bg-[#fffefa] shadow-[0_24px_48px_-32px_rgba(36,74,59,.35)]" />}
              />
              <Tile
                title="Сагсны цонх ба бүрхүүл"
                spec="−24px 0 48px −24px · backdrop rgb(19 32 26 / .42)"
                text="Баруун талаас гарах цонх"
                stageClass="bg-[rgb(19_32_26/.42)]"
                stage={<span className="block h-[132px] w-[45%] justify-self-end bg-bg shadow-[-24px_0_48px_-24px_rgb(19_32_26/.35)]" />}
              />
              <Tile
                title="Заагчийн гэрэлтэлт"
                spec="radial · rgb(143 174 139 / .46 → 0)"
                text="Хулганы заагчийг дагана"
                stage={<span className="block h-28 w-28 rounded-full bg-[radial-gradient(circle_closest-side,rgb(143_174_139/.46)_0%,rgb(143_174_139/.4)_35%,rgb(143_174_139/.3)_60%,rgb(143_174_139/.16)_82%,rgb(143_174_139/.05)_94%,rgb(143_174_139/0)_100%)]" />}
              />
            </ul>
          </Section>

          {/* 09 ------------------------------------------------------------ */}
          <Section id="icons" n="09" title="Дүрс">
            <p className={`${LEAD} pb-6`}>
              SVG файлууд <Code>public/assets/</Code> дотор, өнгө нь файлдаа шингэсэн. <Code>{'<img alt="">'}</Code>-ээр оруулна
              (утга нь хажуугийн бичвэрт). Томруулах тэмдэг нь inline SVG, <Code>currentColor</Code>.
            </p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(128px,1fr))] gap-2">
              {ICONS.map((i) => (
                <li key={i.name} className={`flex flex-col items-center rounded-[12px] px-2 pt-6 pb-4 ${i.dark ? 'bg-[#173c2d]' : 'bg-surface-card'}`}>
                  <span className="grid h-11 place-items-center"><img src={i.file} alt="" width={i.w} height={i.h} /></span>
                  <span className={`${MONO} pt-3 ${i.dark ? 'text-white' : 'text-ink'}`}>{i.name}</span>
                  <span className={`text-[12px] ${i.dark ? 'text-[#c9d4c6]' : 'text-muted'}`}>{i.size}</span>
                </li>
              ))}
              <li className="flex flex-col items-center rounded-[12px] bg-surface-card px-2 pt-6 pb-4">
                <span className="grid h-11 place-items-center text-[#2e4938]"><ZoomIcon /></span>
                <span className={`${MONO} pt-3 text-ink`}>ZoomIcon.tsx</span>
                <span className="text-[12px] text-muted">16px · inline</span>
              </li>
            </ul>
          </Section>

          {/* 10 ------------------------------------------------------------ */}
          <Section id="components" n="10" title="Компонент">
            <Sub note="site/Button.tsx · .btn">Button</Sub>
            <p className={`${LEAD} pb-5`}>Огтолсон булан, сум нь hover үед 4px урагшилна. Хэмжээ (padding, өндөр) нь тухайн газар нь класс.</p>
            <div className={`${PANEL} flex flex-wrap items-center gap-5`}>
              <Button href="#components" className="min-h-[50px] px-[22px] py-3 text-[15px]">Зөвлөгөөний цаг товлох</Button>
              <TextLink href="#components">Эхлээд 30 минутын үнэгүй ярилцлага</TextLink>
            </div>
            <div className={`${DARK} mt-2 flex flex-wrap items-center gap-4`}>
              <Button href="#components" variant="light" className="min-h-[54px] px-6 py-[14px] text-[15px] font-bold">Цаг товлох</Button>
              <Button href="#components" variant="outline" className="min-h-12 px-[18px] py-3 font-semibold">Үнэгүй ярилцлага</Button>
            </div>
            <TokenRows rows={[
              { token: 'btn-primary', value: '--color-green · цагаан бичвэр · 680', use: 'Цайвар дэвсгэр дээрх гол үйлдэл' },
              { token: 'btn-light', value: '#f4f6ee · ногоон бичвэр', use: 'Бараан хавтан дээрх гол үйлдэл (CTA)' },
              { token: 'btn-outline', value: '1px хүрээ #b6c8b6 · цагаан бичвэр', use: 'Бараан хавтан дээрх хоёрдогч үйлдэл' }
            ]} />

            <Sub note="training.css · shop.css · meeting.css">Хуудасны товч</Sub>
            <div className="grid gap-2">
              <div className="flex flex-wrap items-center gap-4 rounded-[14px] bg-[#173c2d] p-8 max-sm:p-5">
                <a className="t-btn t-btn-lime" href="#components">Өөртөө цаг гаргая <span className="t-btn-price-tag">49,000₮</span></a>
                <a className="t-btn t-btn-glass" href="#components">
                  <span className="h-0 w-0 border-y-[5px] border-l-8 border-y-transparent border-l-current" aria-hidden="true" />
                  Хэмнэл турших
                </a>
                <span className={`${MONO} text-[#c9d4c6]`}>Сургалт · t-btn-lime, t-btn-glass</span>
              </div>
              <div className={`${PANEL} flex flex-wrap items-center gap-4 font-manrope`}>
                <a className="s-btn" href="#components">Ном захиалах</a>
                <a className="m-btn" href="#components">Уулзалтад бүртгүүлэх</a>
                <span className={`${MONO} text-muted`}>Дэлгүүр · s-btn · Уулзалт · m-btn</span>
              </div>
              <div className={`${DARK} flex flex-wrap items-center gap-4 font-manrope`}>
                <a className="s-btn s-btn-light" href="#components">Амьсгалын сургалт үзэх</a>
                <a className="s-btn s-btn-outline s-btn-outline-light" href="#components">Сэтгэл зүйн зөвлөгөө</a>
                <span className={`${MONO} text-[#c9d4c6]`}>Дэлгүүр · s-btn-light, s-btn-outline-light</span>
              </div>
            </div>

            <Sub note="app/styles/cart.css · .cart-add">Сагсанд нэмэх</Sub>
            <div className="grid grid-cols-2 gap-2 max-md:grid-cols-1">
              <div className={`${PANEL} flex flex-wrap items-center gap-3`}>
                <span className="cart-add">Сагсанд нэмэх</span>
                <span className="cart-add is-added">Сагсанд нэмэгдлээ ✓</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 rounded-[14px] bg-[#173c2d] p-8 max-sm:p-5">
                <span className="cart-add cart-add-light">Сагсанд нэмэх</span>
                <span className="cart-add cart-add-light is-added">Сагсанд нэмэгдлээ ✓</span>
              </div>
            </div>
            <p className={`${LEAD} pt-4`}>Жинхэнэ товч нь <Code>cart/AddToCart.tsx</Code>: JS ачаалагдтал нуугдмал, нэмсний дараа 1.8 секунд «нэмэгдлээ» төлөвтэй.</p>

            <Sub note="site/Accordion.tsx">Accordion</Sub>
            <div className={PANEL}>
              <Accordion size="lg" className="border-y border-line" summary="lg · Танилцуулгын accordion">
                <p>16px 650 гарчиг, 14px бичвэр. Нүүрийн танилцуулга хэсэгт.</p>
              </Accordion>
              <Accordion size="faq" className="border-b border-line" summary="faq · Түгээмэл асуулт">
                <p>15px 650 гарчиг, 14px/25.2px бичвэр.</p>
              </Accordion>
              <Accordion size="sm" className="pt-3" summary="sm · Картын доторх (Lora налуу)">
                <p>Үйлчилгээний карт доторх нэмэлт тайлбар.</p>
              </Accordion>
            </div>

            <Sub>Текст холбоос</Sub>
            <ul className="border-t border-line">
              {[
                ['TextLink · Нүүр', <TextLink key="a" href="#components">Байршлын зураг харах</TextLink>],
                ['T_LINK · Сургалт', <a key="b" className={`${T_LINK} font-manrope`} href="#components">Энержи сэтгэл зүйн төвийн тухай <span aria-hidden="true">→</span></a>],
                ['M_TEXT_LINK · Уулзалт', <a key="c" className={`${M_TEXT_LINK} font-manrope`} href="#components">20 номын жагсаалт үзэх</a>]
              ].map(([label, el]) => (
                <li key={label as string} className="grid grid-cols-[220px_1fr] items-center gap-6 border-b border-line py-5 max-sm:grid-cols-1 max-sm:gap-2">
                  <span className={`${MONO} text-ink`}>{label}</span>
                  <span>{el}</span>
                </li>
              ))}
            </ul>

            <Sub note="components/shop/type.ts">Үзүүлэлт ба томруулах тэмдэг</Sub>
            <div className={`${PANEL} flex flex-wrap items-center gap-8 font-manrope`}>
              <ul className={S_SPECS}>
                {['Монгол хэлээр', '140 нүүр', 'Зөөлөн хавтастай'].map((s) => <li key={s} className={S_SPEC}>{s}</li>)}
              </ul>
              <span className="relative block h-[72px] w-[72px] rounded-[8px] bg-surface-hero">
                <span className={S_ZOOM_MARK}><ZoomIcon /></span>
              </span>
              <span className={`${MONO} text-muted`}>S_SPEC · S_ZOOM_MARK</span>
            </div>

            <Sub note="site/SplitHeading.tsx · CountUp.tsx · Contour.tsx">Хөдөлгөөнтэй компонент</Sub>
            <div className="grid gap-2">
              <div className={PANEL}>
                <SplitHeading className={`${H2_SERIF} pt-0!`}>Гарчиг үг үгээр гарч ирнэ</SplitHeading>
                <p className={`${MONO} pt-3 text-muted`}>SplitHeading · дэлгэцэнд орж ирэхэд нэг удаа</p>
              </div>
              <div className={PANEL}>
                <CountUp selector=".count-num" className="count-bars flex flex-wrap gap-x-12 gap-y-4">
                  {[['1', 'минутын дадлага'], ['6', 'хэмнэл'], ['7', 'хоногийн хөтөлбөр']].map(([n, l]) => (
                    <p key={l} className="flex items-baseline gap-2">
                      <strong className="count-num text-[40px] leading-none font-bold tracking-[-0.03em] text-green tabular-nums">{n}</strong>
                      <span className="text-[14px] text-muted">{l}</span>
                    </p>
                  ))}
                </CountUp>
                <p className={`${MONO} pt-3 text-muted`}>CountUp · 700ms, ease-out</p>
              </div>
              <div className={`${DARK} h-[200px] text-[#c9d4c6]`}>
                <Contour seed={2.2} className="text-[rgb(255_255_255/.08)]" />
                <p className="text-[15px] font-semibold text-white">Контур шугамын дэвсгэр</p>
                <p className={`${MONO} pt-1`}>Contour · seed, өнгө нь currentColor</p>
              </div>
            </div>

            <Sub>Бүтцийн компонентууд</Sub>
            <ul className="border-t border-line">
              {STRUCTURE.map((s) => (
                <li key={s.file} className="grid grid-cols-[260px_1fr] gap-6 border-b border-line py-4 max-sm:grid-cols-1 max-sm:gap-1">
                  <span className={`${MONO} text-ink`}>{s.file}</span>
                  <span className="text-[14px] leading-[1.5] text-muted">{s.desc}</span>
                </li>
              ))}
            </ul>
          </Section>

          {/* 11 ------------------------------------------------------------ */}
          <Section id="sections" n="11" title="Хэсгүүд">
            <p className={`${LEAD} pb-4`}>Хуудас бүрийн хэсгүүд. Файл бүр <Code>components/</Code> дотор. Зураг нь 1280px өргөн дэлгэцийнх.</p>
            {SECTIONS.map((g) => (
              <div key={g.page}>
                <Sub>{g.page}</Sub>
                <ul className="grid grid-cols-3 gap-x-5 gap-y-8 max-xl:grid-cols-2 max-sm:grid-cols-1">
                  {g.items.map((s) => (
                    <li key={s.file}>
                      <a href={s.href} className="block overflow-hidden rounded-[12px] border border-line bg-white transition-shadow duration-200 hover:shadow-[0_10px_24px_-16px_rgb(38_56_45/.5)]">
                        <img className="aspect-[16/10] w-full object-cover object-top" src={`/assets/styleguide/${s.img}.jpg`} alt="" width={640} height={400} loading="lazy" />
                      </a>
                      <p className={`${MONO} pt-3 text-ink`}>{s.file}</p>
                      <p className="pt-1 text-[14px] leading-[1.5] text-muted">{s.desc}</p>
                      <a className="mt-2 inline-flex text-[13px] text-ink underline underline-offset-3 hover:text-green" href={s.href}>Хуудсан дээр харах ↗</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </Section>

          {/* 12 ------------------------------------------------------------ */}
          <Section id="motion" n="12" title="Хөдөлгөөн">
            <p className={`${LEAD} pb-8`}>
              Easing: <Code>--ease-spring</Code> cubic-bezier(.2, 0, 0, 1) — тодрох, гулсах; <Code>--ease-fill</Code> cubic-bezier(.33, 0, 0, 1) — товч дүүрэх.
              <Code>prefers-reduced-motion: reduce</Code> үед хэсгүүд шууд харагдаж, давхарлалт ба автомат гүйлт унтарна.
            </p>
            <MotionList />
          </Section>
        </main>
      </div>
    </div>
  );
}
