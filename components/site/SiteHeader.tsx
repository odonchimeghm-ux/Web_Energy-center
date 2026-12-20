// Сайтын толгой: брэнд → сагс → цэсний товч → цэс (nav + цаг товлох товч).
// ≥1101px: нэг мөрөнд. <1101px (JS-тэй): бүтэн дэлгэцийн цэс (MenuToggle).
// Цэс 5–6 холбоостой: сул зайг холбоосууд хооронд тэнцүү хуваана; 1101–1229px-д брэндийн бичиг нуугдана (лого үлдэнэ).
// "js:" = html.js, "menu-open:" = html.menu-open (globals.css @custom-variant).
import MenuToggle from './MenuToggle';
import CalButton from './CalButton';
import CartToggle from '@/components/cart/CartToggle';
import { isShopOpen } from '@/lib/products';

export const NAV = [
  { href: '/', label: 'Сэтгэл зүйн зөвлөгөө' },
  { href: '/surgalt', label: 'Сургалт' },
  { href: '/delguur', label: 'Дэлгүүр' },
  { href: '/uulzalt', label: 'Бүлгийн уулзалт' },
  { href: '/shildeg-jil-2027', label: 'Шилдэг жил 2027' },
  { href: '/minii-hicheel', label: 'Миний хичээл' }
];

/**
 * home: нүүр хуудас.
 * page: Дэлгүүр, Уулзалт (идэвхтэй цэс тод — mobile цэсэнд жирийн; skip link Manrope).
 * training: Сургалт (цэсний холбоос бүдэг, эхнийх нь бараан; skip link бараан ногоон).
 */
export type HeaderVariant = 'home' | 'page' | 'training';

type Props = {
  /** Идэвхтэй цэсний хаяг */
  current: string;
  variant?: HeaderVariant;
  /** Толгойн дэвсгэрийг хуудасны дэвсгэрээс ялгаж #faf9f4 болгох */
  solid?: boolean;
};

const SKIP: Record<HeaderVariant, string> = {
  home: 'bg-white px-4 py-2 text-[16px] leading-[26.4px] text-ink',
  page: 'bg-white px-4 py-2 font-manrope text-[16px] leading-[26.4px] text-ink',
  training: 'bg-[#234e3d] p-3 font-manrope text-[16px] leading-7 text-white'
};
const LINK: Record<HeaderVariant, string> = {
  home: 'text-ink',
  page: 'text-ink aria-[current=page]:font-bold max-xl:js:aria-[current=page]:font-normal',
  training: 'text-muted first:text-ink aria-[current=page]:font-bold max-xl:js:aria-[current=page]:font-normal'
};

export default async function SiteHeader({ current, variant = 'home', solid }: Props) {
  const home = variant === 'home';
  // Дэлгүүр түр хаалттай үед цэсэнд харагдахгүй (админ → Бүтээгдэхүүн)
  const shopOpen = await isShopOpen();
  const nav = NAV.filter((item) => shopOpen || item.href !== '/delguur');
  return (
    <>
    <a className={`skip-link absolute -top-[100px] left-4 z-100 focus:top-4 ${SKIP[variant]}`} href="#main">Агуулга руу очих</a>
    <header className={`site-header border-b border-line font-sans max-xl:js:relative max-xl:js:z-60 ${solid ? 'bg-bg' : ''}`}>
      <div className="wrap flex min-h-[84px] items-center justify-start gap-6 xl:max-2xl:gap-4 max-xl:flex-wrap max-xl:py-[14px] max-xl:js:relative max-xl:js:z-[61] max-xl:js:min-h-[76px] max-xl:js:flex-nowrap max-xl:js:py-0">
        <a
          className="flex items-center gap-[11px] max-xl:js:relative max-xl:js:z-[62]"
          href={home ? '#top' : '/'}
          aria-label={home ? undefined : 'Энержи сэтгэл зүйн төвийн нүүр'}
        >
          <img className="h-[42px] w-[42px] object-cover" src="/assets/images/logo-mark.png" alt="" width={42} height={42} />
          <span className="text-[15px] font-[720] leading-[19.5px] text-ink xl:whitespace-nowrap min-[1101px]:max-[1229px]:sr-only">Энержи<br />сэтгэл зүйн төв</span>
        </a>

        <CartToggle className="order-5 -ml-[10px] max-xl:order-2 max-xl:-ml-3 max-xl:js:ml-auto max-sm:order-1 max-sm:ml-auto" />

        <MenuToggle
          panelId="site-menu"
          className="menu-toggle hidden max-xl:js:relative max-xl:js:z-[62] max-xl:js:order-3 max-xl:js:-mr-[10px] max-xl:js:ml-[6px] max-xl:js:inline-grid max-xl:js:h-11 max-xl:js:w-11 max-xl:js:cursor-pointer max-xl:js:place-items-center max-xl:js:border-0 max-xl:js:bg-transparent max-xl:js:p-0 max-xl:js:text-ink"
        />

        <div
          className="nav-panel contents max-xl:js:invisible max-xl:js:fixed max-xl:js:inset-0 max-xl:js:z-60 max-xl:js:flex max-xl:js:flex-col max-xl:js:justify-between max-xl:js:gap-8 max-xl:js:overflow-y-auto max-xl:js:bg-bg max-xl:js:px-(--gutter) max-xl:js:pt-[108px] max-xl:js:pb-[max(32px,env(safe-area-inset-bottom))] max-xl:js:opacity-0 max-xl:js:[transition:opacity_300ms_var(--ease-spring),visibility_0s_linear_300ms] max-xl:menu-open:visible max-xl:menu-open:opacity-100 max-xl:menu-open:[transition:opacity_300ms_var(--ease-spring),visibility_0s] motion-reduce:transition-none!"
          id="site-menu"
        >
          <nav
            className="main-nav mx-auto flex xl:flex-1 xl:justify-evenly xl:gap-[14px] max-xl:order-3 max-xl:w-full max-xl:gap-7 max-xl:overflow-x-auto max-xl:pb-1 max-xl:js:order-none max-xl:js:mx-0 max-xl:js:w-auto max-xl:js:flex-col max-xl:js:gap-0 max-xl:js:overflow-visible max-xl:js:pb-0"
            aria-label="Үндсэн цэс"
          >
            {nav.map((item, i) => (
              <a
                key={item.href}
                href={item.href}
                aria-current={item.href === current ? 'page' : undefined}
                style={i ? ({ '--i': i } as React.CSSProperties) : undefined}
                className={`whitespace-nowrap text-[14px] font-[560] leading-[23.1px] ${LINK[variant]} hover:text-green hover:underline hover:underline-offset-4 aria-[current=page]:text-black max-xl:js:translate-y-[14px] max-xl:js:border-b max-xl:js:border-line max-xl:js:py-[14px] max-xl:js:font-serif max-xl:js:text-[length:clamp(28px,7vw,40px)] max-xl:js:font-normal max-xl:js:not-italic max-xl:js:leading-[1.2] max-xl:js:tracking-[-0.02em] max-xl:js:whitespace-normal max-xl:js:opacity-0 max-xl:js:transition-[opacity,translate] max-xl:js:duration-[450ms] max-xl:js:ease-spring max-xl:js:hover:text-ink max-xl:js:aria-[current=page]:text-green max-xl:menu-open:translate-y-0 max-xl:menu-open:opacity-100 max-xl:menu-open:delay-[calc(var(--i,0)*55ms+80ms)] motion-reduce:transition-none! max-xl:js:text-ink`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <CalButton
            event="consult"
            className="btn-header min-h-[42px] px-[15px] py-2 font-[630] xl:whitespace-nowrap max-xl:ml-auto max-sm:order-2 max-sm:w-full max-xl:js:min-h-[54px] max-xl:js:w-full max-xl:js:justify-between max-xl:js:px-5 max-xl:js:py-[14px] max-xl:js:text-[15px]"
          >
            Зөвлөгөөний цаг товлох
          </CalButton>
        </div>
      </div>
    </header>
    </>
  );
}
