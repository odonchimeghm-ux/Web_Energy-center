// Styleguide-ийн өгөгдөл. Бүх утгыг сайтын бодит кодоос авсан (globals.css, хуудасны *.css,
// components/*/type.ts). Код өөрчлөгдвөл энд мөн шинэчилнэ.

export type Swatch = { token: string; hex: string; use: string; /** Харьцааг энэ дэвсгэр дээр тооцно */ on?: string };

/* Өнгөний харьцаа (WCAG): гэрэлтэлтийн харьцаа */
function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}
export function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return ((x + 0.05) / (y + 0.05)).toFixed(1) + ':1';
}

/** globals.css @theme — үндсэн өнгө */
export const CORE: Swatch[] = [
  { token: '--color-bg', hex: '#faf9f4', use: 'Хуудасны дэвсгэр' },
  { token: '--color-ink', hex: '#26382d', use: 'Гарчиг, тод бичвэр, цэсний холбоос' },
  { token: '--color-body', hex: '#46584c', use: 'Үндсэн бичвэр' },
  { token: '--color-muted', hex: '#526455', use: 'Туслах бичвэр' },
  { token: '--color-green', hex: '#2b4738', use: 'Гол товч, текст холбоос, focus ring' },
  { token: '--color-green-deep', hex: '#304a3a', use: 'Footer, CTA, бүртгэлийн бараан хавтан' },
  { token: '--color-eyebrow', hex: '#4d6655', use: 'Eyebrow бичвэр' },
  { token: '--color-eyebrow-line', hex: '#7c957d', use: 'Eyebrow-ийн өмнөх зураас' },
  { token: '--color-label', hex: '#4e6957', use: 'Жижиг том үсэгтэй label' },
  { token: '--color-plus', hex: '#56715b', use: 'Accordion-ийн «+» тэмдэг' },
  { token: '--color-symbol', hex: '#58745e', use: 'Баримтын туузны дүрс' },
  { token: '--color-line', hex: '#d4dbcf', use: 'Hairline, хүрээ, header-ийн доод зураас' },
  { token: '--color-line-soft', hex: '#c7d1c4', use: 'Үнэ цэнийн босоо шугам' },
  { token: '--color-accent', hex: '#8fae8b', use: 'Товчны hover дүүргэлт, заагчийн гэрэлтэлт' }
];

/** globals.css @theme — нүүр хуудасны гадаргуу */
export const SURFACES: Swatch[] = [
  { token: '--color-surface-hero', hex: '#d8dfd0', use: 'Hero зургийн суурь' },
  { token: '--color-surface-facts', hex: '#edf0e6', use: 'Баримтын тууз' },
  { token: '--color-surface-photo', hex: '#e5eadf', use: 'Танилцуулгын хөргийн суурь' },
  { token: '--color-surface-card', hex: '#f0f3eb', use: 'Үйлчилгээний карт' },
  { token: '--color-surface-panel', hex: '#f0f2ea', use: 'Танилцуулга, уулзах хэлбэрийн хавтан' },
  { token: '--color-surface-values', hex: '#e9eee3', use: 'Үнэ цэнийн хэсэг' },
  { token: '--color-surface-faq', hex: '#fffef9', use: 'Асуулт, үр дүн, үнэ цэнийн карт' }
];

export type PagePalette = { name: string; file: string; bg: string; swatches: Swatch[] };

/** Хуудас бүрийн өнгө: components/<хуудас>/type.ts ба app/<хуудас>/*.css */
export const PAGES: PagePalette[] = [
  {
    name: 'Сургалт',
    file: 'components/training/type.ts · app/surgalt/training.css',
    bg: '#fbfdf9',
    swatches: [
      { token: '--page-bg', hex: '#fbfdf9', use: 'Давхаргын дэвсгэр' },
      { token: 'бичвэр', hex: '#566a60', use: 'Үндсэн бичвэр' },
      { token: 'T_EYEBROW_LIGHT', hex: '#70876c', use: 'Eyebrow' },
      { token: 'T_H2', hex: '#193e33', use: 'Гарчиг' },
      { token: 'T_ACCENT', hex: '#73936b', use: 'Гарчгийн өнгөт хэсэг' },
      { token: 'T_LINK', hex: '#627a58', use: 'Текст холбоос' },
      { token: 't-breath', hex: '#173c2d', use: 'Амьсгалын дасгалын бараан хавтан' },
      { token: 'T_ACCENT_ON_DARK', hex: '#e5ffc0', use: 'Бараан дээрх өнгөт хэсэг', on: '#173c2d' },
      { token: 't-btn-lime', hex: '#d9f39b', use: 'Гол товч (бичвэр #244631)', on: '#244631' }
    ]
  },
  {
    name: 'Дэлгүүр',
    file: 'components/shop/type.ts · app/delguur/shop.css',
    bg: '#faf9f4',
    swatches: [
      { token: 'бичвэр', hex: '#66776a', use: 'Үндсэн бичвэр' },
      { token: 'S_EYEBROW', hex: '#5a6e5b', use: 'Eyebrow' },
      { token: 'S_TITLE', hex: '#243f35', use: 'Гарчиг' },
      { token: 'S_ACCENT', hex: '#7d906c', use: 'Гарчгийн өнгөт хэсэг' },
      { token: 'S_EM', hex: '#5f7a52', use: 'Lora налуу онцлол' },
      { token: 's-btn', hex: '#2b503e', use: 'Гол товч' },
      { token: 'S_SPEC', hex: '#cad6c1', use: 'Үзүүлэлтийн хүрээ' }
    ]
  },
  {
    name: 'Уулзалт',
    file: 'components/meeting/type.ts · app/uulzalt/meeting.css',
    bg: '#f8f6ef',
    swatches: [
      { token: '--page-bg', hex: '#f8f6ef', use: 'Давхаргын дэвсгэр' },
      { token: 'бичвэр', hex: '#566658', use: 'Үндсэн бичвэр' },
      { token: 'M_EYEBROW', hex: '#5f765b', use: 'Eyebrow' },
      { token: 'M_TITLE', hex: '#244a3b', use: 'Гарчиг, гол товч (m-btn)' },
      { token: 'M_ACCENT', hex: '#82946b', use: 'Гарчгийн өнгөт хэсэг' }
    ]
  }
];

/** Хуудас хоорондын харьцуулалт (— = тухайн хуудсанд байхгүй) */
export const SEMANTIC: { role: string; values: (string | null)[] }[] = [
  { role: 'Дэвсгэр', values: ['#faf9f4', '#fbfdf9', '#faf9f4', '#f8f6ef'] },
  { role: 'Бичвэр', values: ['#46584c', '#566a60', '#66776a', '#566658'] },
  { role: 'Eyebrow', values: ['#4d6655', '#70876c', '#5a6e5b', '#5f765b'] },
  { role: 'Гарчиг', values: ['#26382d', '#193e33', '#243f35', '#244a3b'] },
  { role: 'Гарчгийн өнгөт хэсэг', values: [null, '#73936b', '#7d906c', '#82946b'] },
  { role: 'Гол товч', values: ['#2b4738', '#d9f39b', '#2b503e', '#244a3b'] }
];
export const SEMANTIC_PAGES = ['Нүүр', 'Сургалт', 'Дэлгүүр', 'Уулзалт'];

/** Үсгийн гэр бүл (app/layout.tsx, next/font) */
export const FAMILIES = [
  { name: 'Sans · Inter', cls: 'font-sans', variable: '--font-sans', use: 'Нүүр хуудасны бичвэр; бүх хуудасны header, footer, товч.' },
  { name: 'Serif · Lora 400', cls: 'font-serif', variable: '--font-serif', use: 'Нүүрийн гарчиг (h1–h3), налуу онцлол, mobile цэсний холбоос.' },
  { name: 'Serif italic · Lora', cls: 'font-serif italic', variable: '--font-serif', use: 'Ишлэл, картын accordion, Дэлгүүрийн онцлол (S_EM).' },
  { name: 'Sans · Manrope', cls: 'font-manrope', variable: '--font-manrope', use: 'Сургалт, Дэлгүүр, Уулзалт хуудасны бичвэр, гарчиг. Нүүрт татагдахгүй (preload: false).' }
];

/** Хуудас бүрийн гарчиг: бодит класс */
export const HEADINGS: { label: string; spec: string; cls: string; sample: string; dark?: boolean }[] = [
  { label: 'Нүүр · h1', spec: 'Lora 400 · clamp(36px, 5.5vw, 76px) / 1.05 · −0.045em', cls: 'font-serif text-[length:clamp(36px,5.5vw,76px)] leading-[1.05] font-normal tracking-[-0.045em] text-black', sample: 'ӨӨРИЙГӨӨ ОЙЛГОЖ' },
  { label: 'Нүүр · h2 (H2_SERIF)', spec: 'Lora 400 · clamp(34px, 4vw, 46px) / 1.08 · −0.035em', cls: 'font-serif text-[length:clamp(34px,4vw,46px)] leading-[1.08] font-normal tracking-[-0.035em] text-ink', sample: 'Түгээмэл асуулт' },
  { label: 'Нүүр · h3 (H3_SERIF)', spec: 'Lora 400 · 23px / 24.84px · −0.805px', cls: 'font-serif text-[23px] leading-[24.84px] font-normal tracking-[-0.805px] text-ink', sample: 'Боловсрол, мэргэшил' },
  { label: 'Сургалт · h1', spec: 'Manrope 500 · clamp(54px, 9.4vw, 120px) / 1.18 · −0.045em · зураг дээр цагаан', cls: 'font-manrope text-[length:clamp(54px,9.4vw,120px)] font-medium leading-[1.18] tracking-[-.045em] text-white', sample: 'Амьсгалын хүч.', dark: true },
  { label: 'Сургалт · h2 (T_H2)', spec: 'Manrope 600 · clamp(34px, 4.2vw, 49px) / 1.4 · −0.035em', cls: 'font-manrope text-[length:clamp(34px,4.2vw,49px)] font-semibold leading-[1.4] tracking-[-.035em] text-[#193e33]', sample: 'Нэг өдөр. Нэг жижиг алхам.' },
  { label: 'Дэлгүүр · h1 (S_TITLE)', spec: 'Manrope 500 · clamp(36px, 5vw, 68px) / 1.12 · −0.045em', cls: 'font-manrope text-[length:clamp(36px,5vw,68px)] font-medium leading-[1.12] tracking-[-.045em] text-[#243f35]', sample: 'Өөрийгөө ойлгох.' },
  { label: 'Уулзалт · h1 (M_TITLE)', spec: 'Manrope 500 · 55.883px / 64.824px · −0.055em (<1181px: 48px, утсан дээр 40px)', cls: 'font-manrope text-[55.883px] leading-[64.824px] font-medium tracking-[-.055em] text-[#244a3b] max-[1180.98px]:text-[48px] max-[1180.98px]:leading-14 max-sm:text-[40px] max-sm:leading-[46px]', sample: 'НОМТОЙ ТЕРАПИ' }
];

/** Eyebrow-ууд (жижиг том үсэгтэй гарчиг) */
export const EYEBROWS: { label: string; spec: string; cls: string; sample: string; line?: boolean }[] = [
  { label: 'Нүүр · Eyebrow.tsx', spec: 'Inter 750 · 12px / 18.15px · 1.7px · өмнө нь 17px зураас', cls: 'text-[12px] font-[750] leading-[18.15px] tracking-[1.7px] text-eyebrow', sample: 'СЭТГЭЛ ЗҮЙН ЗӨВЛӨГӨӨ', line: true },
  { label: 'Сургалт · T_EYEBROW_LIGHT', spec: 'Manrope 700 · 12px / 21px · .11em', cls: 'font-manrope text-[12px] font-bold leading-[21px] tracking-[.11em] text-[#70876c]', sample: 'ТАНЫ СУРГАЛТЫН БАГШ' },
  { label: 'Дэлгүүр · S_EYEBROW', spec: 'Manrope 700 · 12px / 19.2px · .13em', cls: 'font-manrope text-[12px] font-bold leading-[19.2px] tracking-[.13em] text-[#5a6e5b]', sample: 'ЭНЕРЖИ · ДЭЛГҮҮР' },
  { label: 'Уулзалт · M_EYEBROW', spec: 'Manrope 700 · 12px / 17.6px · .13em', cls: 'font-manrope text-[12px] font-bold leading-[17.6px] tracking-[.13em] text-[#5f765b]', sample: 'БҮЛГИЙН УУЛЗАЛТ · СЭТГЭЛ ЗҮЙН НОМ' }
];

/** Байршлын токен (globals.css) */
export const LAYOUT = [
  { token: '--container', value: '1184px', use: 'Төв баганын дээд өргөн (.wrap)' },
  { token: 'wrap-1160', value: 'min(1160px, 100% − 2 × gutter)', use: 'Сургалт, Дэлгүүрийн багана' },
  { token: '--gutter', value: '24px (≤640px: 16px)', use: 'Хуудасны хажуугийн зай' },
  { token: 'header', value: 'min-height 84px (<1101px: 76px)', use: 'Толгойн өндөр' },
  { token: 'footer', value: 'margin 16px · radius 20px', use: 'Хуудасны ирмэгээс зайтай бараан хавтан' }
];

/** Tailwind хуваах цэг (хуучин CSS-ийн max-width 640 / 900 / 1100) */
export const BREAKPOINTS = [
  { token: 'sm', value: '641px', use: 'max-sm: = утас (≤640px)' },
  { token: 'md', value: '901px', use: 'max-md: = таблет (≤900px), ихэнх багана нэг болно' },
  { token: 'lg', value: '1024px', use: 'Давхарлан наалдах хэсгүүд (stack) асна' },
  { token: 'xl', value: '1101px', use: 'max-xl: = mobile бүтэн дэлгэцийн цэс' },
  { token: '2xl', value: '1341px', use: 'Header-ийн нарийн зай (xl–2xl хооронд)' }
];

/** Булангийн радиус: бодит хэрэглээ */
export const RADII: { label: string; value: string; use: string; style: React.CSSProperties }[] = [
  { label: 'Огтолсон булан', value: 'clip-path · --cut: 8px', use: 'Гол товч (.btn, .t-btn, .s-btn, .m-btn)', style: { clipPath: 'polygon(0 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%)' } },
  { label: '8px', value: 'rounded-[8px]', use: 'Сагсны товч, жижиг зураг, үзүүлэлт', style: { borderRadius: 8 } },
  { label: '12px', value: 'rounded-xl / [12px]', use: 'Үнэ цэнийн карт, багшийн зураг', style: { borderRadius: 12 } },
  { label: '14px', value: 'rounded-[14px]', use: 'Маягт, үнийн хайрцаг', style: { borderRadius: 14 } },
  { label: '16px', value: 'rounded-2xl', use: 'Үр дүнгийн карт', style: { borderRadius: 16 } },
  { label: '20px', value: 'rounded-[20px]', use: 'Footer, CTA, бүртгэлийн хавтан', style: { borderRadius: 20 } },
  { label: '22–24px', value: 'rounded-[22px] / [24px]', use: 'Уулзалтын карт, галерей, дасгалын хавтан', style: { borderRadius: 24 } },
  { label: 'Нуман', value: '180px 180px 12px 12px', use: 'Нүүрийн hero зураг (мөн 100px, 110px хувилбар)', style: { borderRadius: '50% 50% 8px 8px / 38% 38% 8px 8px' } },
  { label: 'Бүтэн дугуй', value: 'rounded-full', use: 'Pill, дугуй товч, тэмдэг', style: { borderRadius: 999 } }
];

export type SectionCard = { file: string; desc: string; href: string; img: string };

/** Хуудас бүрийн хэсгүүд (components/<хуудас>/) */
export const SECTIONS: { page: string; href: string; items: SectionCard[] }[] = [
  {
    page: 'Нүүр · Сэтгэл зүйн зөвлөгөө',
    href: '/',
    items: [
      { file: 'home/Hero.tsx', desc: 'Үг үгээр гарах гарчиг, нуман зураг, цаг товлох товч ба үнэгүй ярилцлагын холбоос. Ард нь контур шугам.', href: '/', img: 'home-hero' },
      { file: 'home/Facts.tsx', desc: 'Hero-гийн доорх 3 баримтын тууз: хугацаа, төрөл, хэлбэр.', href: '/', img: 'home-facts' },
      { file: 'home/About.tsx', desc: 'Зөвлөгчийн танилцуулга: нуман хөрөг, боловсрол ба туршлагын accordion.', href: '/#about-title', img: 'home-about' },
      { file: 'home/Services.tsx', desc: 'Зөвлөгөөний 3 төрлийн карт: бүдэг том дугаар, hover-т өргөгдөнө, ээлжлэн гарч ирнэ.', href: '/#services', img: 'home-services' },
      { file: 'home/Values.tsx', desc: 'Үнэ цэнийн картууд ээлжлэн зүүн/баруун, дунд нь scroll дагаж дүүрэх шугам (ValuesRail).', href: '/#values-title', img: 'home-values' },
      { file: 'home/Results.tsx', desc: 'Тоон үзүүлэлт 0-ээс өсөж, bar нь хамт дүүрнэ (CountUp).', href: '/#results-title', img: 'home-results' },
      { file: 'home/Faq.tsx', desc: 'Түгээмэл асуултын accordion.', href: '/#faq-title', img: 'home-faq' },
      { file: 'home/Formats.tsx', desc: 'Онлайн ба танхимын уулзах хэлбэр, текст холбоостой.', href: '/#formats-title', img: 'home-formats' },
      { file: 'home/Cta.tsx', desc: 'Бараан ногоон хавтан: цаг товлох ба үнэгүй ярилцлагын товч.', href: '/#cta-title', img: 'home-cta' }
    ]
  },
  {
    page: 'Сургалт',
    href: '/surgalt',
    items: [
      { file: 'training/Hero.tsx', desc: 'Бүтэн дэлгэцийн зурагтай hero: гарчиг, 2 товч, доор нь 4 тоон үзүүлэлт.', href: '/surgalt', img: 'training-hero' },
      { file: 'training/Intro.tsx', desc: '«Амьсгалаасаа эхэлье» танилцуулга ба 3 давуу талын тууз.', href: '/surgalt#intro', img: 'training-intro' },
      { file: 'training/BreathPractice.tsx', desc: '1 минутын амьсгалын дадлага: 4 сек авах, 6 сек гаргах, 6 хэмнэл.', href: '/surgalt#breath', img: 'training-breath' },
      { file: 'training/Daily.tsx', desc: 'Өдөр тутмын хэрэглээ: 3 карт (ажил, гэр бүл, өөртөө).', href: '/surgalt#daily', img: 'training-daily' },
      { file: 'training/Program.tsx', desc: '7 хоногийн хөтөлбөр: контуртай ногоон дэвсгэр, өдрийн таб нэг карт дотор.', href: '/surgalt#program', img: 'training-program' },
      { file: 'training/Teacher.tsx', desc: 'Сургалтын багш: хөрөг зураг, нэр, танилцуулга, ишлэл.', href: '/surgalt#teacher', img: 'training-teacher' },
      { file: 'training/Enroll.tsx', desc: 'Бүртгэл: зурагтай том хавтан, үнэ ба товч нэг шилэн карт дотор.', href: '/surgalt#enroll', img: 'training-enroll' }
    ]
  },
  {
    page: 'Дэлгүүр',
    href: '/delguur',
    items: [
      { file: 'shop/Intro.tsx', desc: 'Том гарчиг, баруун талд товч тайлбар ба доорх хэсгүүд рүү очих 2 холбоос.', href: '/delguur', img: 'shop-intro' },
      { file: 'shop/Book.tsx', desc: 'Ном: нуман дэвсгэр дээрх хавтас, тайлбар, үнэ ба захиалах товч.', href: '/delguur#book', img: 'shop-book' },
      { file: 'shop/Journal.tsx', desc: 'Project 90 days дэвтэр: галерей, онцлог 3 алхам, бэлгийн карт, дотор хуудаснууд.', href: '/delguur#journal', img: 'shop-journal' },
      { file: 'shop/Closing.tsx', desc: 'Төгсгөл: бараан ногоон том хавтан, нахиа, гарчиг, 2 товч.', href: '/delguur#s-closing-title', img: 'shop-closing' }
    ]
  },
  {
    page: 'Бүлгийн уулзалт',
    href: '/uulzalt',
    items: [
      { file: 'meeting/Hero.tsx', desc: 'Гарчиг, тайлбар, 2 үйлдэл, дараагийн уулзалтын карт, нуман зураг. Доор нь хуваарийн тууз.', href: '/uulzalt', img: 'meeting-hero' },
      { file: 'meeting/Ocean.tsx', desc: 'Далайн дэвсгэр: «Номтой терапи» танилцуулга ба 90 минутын хөтөлбөр (30 + 60).', href: '/uulzalt#library', img: 'meeting-ocean' },
      { file: 'meeting/Library.tsx', desc: 'Номын тавиур: ангиллаар шүүх, хайх, тасралтгүй гүйдэг эгнээ, номын цонх.', href: '/uulzalt#library', img: 'meeting-library' },
      { file: 'meeting/Join.tsx', desc: 'Бүртгэл: бараан ногоон хавтан. Зүүн талд урилга, үнэ; баруун талд маягт.', href: '/uulzalt#register', img: 'meeting-join' }
    ]
  }
];

/** Бүтцийн компонентууд (бүх хуудсанд) */
export const STRUCTURE = [
  { file: 'site/SiteHeader.tsx', desc: 'Брэнд → сагс → цэсний товч → цэс. ≥1101px нэг мөрөнд, түүнээс нарийнд бүтэн дэлгэцийн цэс.' },
  { file: 'site/MenuToggle.tsx', desc: 'Mobile бүтэн дэлгэцийн цэс (<1101px): хоёр зураас X болж, холбоосууд дарааллаар гарна.' },
  { file: 'site/SiteFooter.tsx', desc: 'Бараан ногоон том хавтан footer, ард нь контур шугам.' },
  { file: 'site/Stack.tsx · StackController.tsx', desc: '≥1024px дээр хэсгүүд наалдаж, дараагийн хэсэг нь дээгүүр нь хавтан болж гулсана.' },
  { file: 'cart/CartDrawer.tsx', desc: 'Сагсны цонх баруун талаас гарна: сагс → Byl-ийн төлбөрийн хуудас (амжилттай бол /tolbor/amjilttai) / утсаар захиалах.' },
  { file: 'site/SpotCard.tsx', desc: 'Хүрээний гэрэл: хулганы ойролцоох картын хүрээ тодорч, дотор нь бүдэг туяа үүснэ. Зөвхөн хулганатай төхөөрөмж дээр.' },
  { file: 'shop/Lightbox.tsx', desc: 'Зургийг <dialog> дотор томоор харуулна. Зургийн гадна дарахад хаагдана.' }
];

export type Motion = {
  name: string;
  slug: string;
  kind: 'Reveal' | 'Hover' | 'Дарах хариу' | 'Шилжилт' | 'Төлөв' | 'Gallery' | 'Дэвсгэр';
  scale: 'macro' | 'micro';
  desc: string;
  trigger: string;
  pages: string[];
  where: string[];
  config: string;
  reduced: string;
  href?: string;
};

const ALL = ['Нүүр', 'Сургалт', 'Дэлгүүр', 'Уулзалт'];

/** Сайт дээр ажиллаж буй хөдөлгөөн бүр (globals.css, хуудасны *.css, компонентууд) */
export const MOTIONS: Motion[] = [
  {
    name: 'Хэсэг тодрох', slug: 'reveal', kind: 'Reveal', scale: 'macro',
    desc: 'Хэсэг дэлгэцэнд орж ирэхэд доороос бага зэрэг дээшилж тодорно.',
    trigger: 'Scroll-оор харагдах (нэг удаа)', pages: ALL,
    where: ['components/site/Reveal.tsx', 'app/globals.css'],
    config: 'opacity 0 → 1, translateY(16px) → 0 · 600ms --ease-spring. Сургалт, Дэлгүүр, Уулзалтын хэсгүүд: .6s ease (reveal-ease); Уулзалтын далайн хэсэгт 18px. threshold .12',
    reduced: 'Reveal хийхгүй, шууд харагдана', href: '/'
  },
  {
    name: 'Гарчиг үг үгээр', slug: 'split-heading', kind: 'Reveal', scale: 'macro',
    desc: 'Гарчгийн үг бүр дараалан доороос гарч ирнэ. Дэлгэц уншигч бүтэн гарчгийг sr-only хуулбараас уншина.',
    trigger: 'Scroll-оор харагдах (нэг удаа)', pages: ALL,
    where: ['components/site/SplitHeading.tsx', 'app/globals.css'],
    config: 'opacity + translateY(.35em) → 0 · 600ms --ease-spring, үг бүр i × 90ms',
    reduced: 'Шууд харагдана', href: '/'
  },
  {
    name: 'Картууд ээлжлэн гарах', slug: 'card-stagger', kind: 'Reveal', scale: 'macro',
    desc: 'Хэсэг тодрох үед доторх картууд нэг нэгээрээ гарч ирнэ.',
    trigger: 'Scroll-оор харагдах (нэг удаа)', pages: ALL,
    where: ['app/globals.css (.svc-card)', 'app/surgalt/training.css (.t-use)', 'app/delguur/shop.css (.s-inside-card)', 'app/uulzalt/meeting.css (.m-program-grid)'],
    config: 'translate 16px → 0 · .6s ease, 0 / 120 / 240ms (Дэлгүүр 100 / 220ms, Уулзалт 12px · .5s, 0 / 180ms)',
    reduced: 'Шууд харагдана', href: '/#services'
  },
  {
    name: 'Давхарлан наалдах хэсгүүд', slug: 'stack', kind: 'Шилжилт', scale: 'macro',
    desc: 'Хэсэг наалдаж үлдэхэд дараагийн хэсэг нь дээгүүр нь хавтан болж гулсана. Доор үлдсэн хэсэг бага зэрэг жижгэрч, бараантана.',
    trigger: 'Scroll (≥1024px)', pages: ALL,
    where: ['components/site/Stack.tsx', 'components/site/StackController.tsx', 'app/globals.css'],
    config: 'scale(1 − .04p), radius p × 24px, бүрхүүл #13201a · p × .2; хавтангийн дээд булан 28px',
    reduced: 'Унтарна: хэсгүүд энгийнээр гүйнэ', href: '/'
  },
  {
    name: 'Контур шугамын дэвсгэр', slug: 'contour', kind: 'Дэвсгэр', scale: 'macro',
    desc: 'Газрын зургийн контур шиг шугамууд маш удаан хувирна.',
    trigger: 'Хэсэг харагдаж байх үед', pages: ALL,
    where: ['components/site/Contour.tsx'],
    config: 'Marching squares, 16px нүд, 7 түвшин, ≤30fps. Нуугдсан эсвэл бүрхэгдсэн үед зогсоно',
    reduced: 'Нэг удаа зурж, хөдлөхгүй', href: '/'
  },
  {
    name: 'Тоо өсөх', slug: 'count-up', kind: 'Reveal', scale: 'macro',
    desc: 'Тоон үзүүлэлт 0-ээс бодит утга хүртэл өснө; нүүрт bar нь хамт дүүрнэ.',
    trigger: 'Scroll-оор харагдах (нэг удаа)', pages: ['Нүүр', 'Сургалт', 'Уулзалт'],
    where: ['components/site/CountUp.tsx', 'app/globals.css (.count-bars)'],
    config: '700ms ease-out (cubic) · threshold .35; bar clip-path 700ms --ease-spring, 2 дахь нь 120ms хоцорно',
    reduced: 'Эцсийн тоо шууд харагдана', href: '/#results-title'
  },
  {
    name: 'Үнэ цэнийн шугам', slug: 'values-rail', kind: 'Төлөв', scale: 'macro',
    desc: 'Картуудын дундах босоо шугам scroll дагаж дүүрч, хүрсэн картын тэмдэг тодорно.',
    trigger: 'Scroll', pages: ['Нүүр'],
    where: ['components/home/ValuesRail.tsx'],
    config: 'Дэлгэцийн 60%-д хүрсэн хэмжээгээр --rail 0 → 1',
    reduced: 'Бүх тэмдэг шууд дүүрсэн', href: '/#values-title'
  },
  {
    name: 'Товч дүүрэх', slug: 'btn-fill', kind: 'Hover', scale: 'micro',
    desc: 'Огтолсон товч дээр очиход accent өнгө зүүнээс баруун тийш дүүрч, сум 4px урагшилна.',
    trigger: 'Hover, focus', pages: ALL,
    where: ['app/globals.css (.btn)', 'app/surgalt/training.css (.t-btn)', 'app/delguur/shop.css (.s-btn)', 'app/uulzalt/meeting.css (.m-btn)'],
    config: '::after scaleX(0 → 1), origin left · 250ms --ease-fill; бичвэр ink болно',
    reduced: 'Шууд солигдоно'
  },
  {
    name: 'Карт өргөгдөх', slug: 'card-lift', kind: 'Hover', scale: 'micro',
    desc: 'Карт дээр очиход бага зэрэг өргөгдөж, сүүдэр нь томорно; дугаар, дүрс нь хазайна.',
    trigger: 'Hover (хулганатай төхөөрөмж)', pages: ALL,
    where: ['app/globals.css (.svc-card)', 'app/surgalt/training.css (.t-use)', 'app/delguur/shop.css (.s-offer, .s-inside-card)', 'app/uulzalt/meeting.css (.m-program-num)'],
    config: 'translateY(−3px) · .25s ease; дугаар rotate(−4deg) · .3s',
    reduced: 'Хөдлөхгүй', href: '/#services'
  },
  {
    name: 'Номын хавтас хазайх', slug: 'book-tilt', kind: 'Hover', scale: 'micro',
    desc: 'Номын хавтас дээш өргөгдөж бага зэрэг хазайна.',
    trigger: 'Hover (хулганатай төхөөрөмж)', pages: ['Дэлгүүр', 'Уулзалт'],
    where: ['app/delguur/shop.css (.s-book-cover)', 'app/uulzalt/meeting.css (.m-book-cover)'],
    config: 'translateY(−4px / −6px) rotate(−1.5deg) · .4s ease',
    reduced: 'Хөдлөхгүй', href: '/uulzalt#library'
  },
  {
    name: 'Хүрээний гэрэл', slug: 'spot-card', kind: 'Hover', scale: 'micro',
    desc: 'Карт дээр хулганы ойролцоох хүрээ картын өнгөөр тодорч, дотор нь бүдэг туяа үүснэ.',
    trigger: 'Hover (хулганатай төхөөрөмж)', pages: ['Сургалт', 'Дэлгүүр'],
    where: ['components/site/SpotCard.tsx', 'app/globals.css (.spot-card)', 'app/surgalt/training.css · app/delguur/shop.css (--spot-ring, --spot-tint)'],
    config: 'Хүрээ 1.5px, 220px radial; туяа 300px radial; opacity .35s ease',
    reduced: 'Тодрохдоо transition-гүй', href: '/delguur#journal'
  },
  {
    name: 'Mobile цэс', slug: 'menu', kind: 'Шилжилт', scale: 'macro',
    desc: 'Бүтэн дэлгэцийн цэс тодорч, холбоосууд дарааллаар доороос гарна; хоёр зураас X болно.',
    trigger: 'Цэсний товч (<1101px)', pages: ALL,
    where: ['components/site/MenuToggle.tsx', 'components/site/SiteHeader.tsx', 'app/globals.css'],
    config: 'Самбар opacity 300ms --ease-spring; холбоос translateY(14px) → 0 · 450ms, i × 55ms + 80ms; зураас 300ms',
    reduced: 'Шууд нээгдэнэ'
  },
  {
    name: 'Accordion «+»', slug: 'accordion-plus', kind: 'Төлөв', scale: 'micro',
    desc: 'Нээгдэхэд «+» тэмдэг 45° эргэж «×» болно.',
    trigger: 'Дарах', pages: ['Нүүр'],
    where: ['components/site/Accordion.tsx', 'app/globals.css (.plus)'],
    config: 'rotate(45deg) · .2s ease',
    reduced: 'Тусгай өөрчлөлтгүй', href: '/#faq-title'
  },
  {
    name: 'Сагсны цонх', slug: 'cart-drawer', kind: 'Шилжилт', scale: 'macro',
    desc: 'Сагсны цонх баруун талаас гулсаж, ард нь бараан бүрхүүл тодорно.',
    trigger: 'Сагсны товч дарах', pages: ALL,
    where: ['components/cart/CartDrawer.tsx', 'app/styles/cart.css'],
    config: 'translateX(100%) → 0 ба backdrop opacity · 380ms cubic-bezier(.2, 0, 0, 1)',
    reduced: 'Шууд нээгдэнэ'
  },
  {
    name: 'Сагсанд нэмэх хариу', slug: 'cart-feedback', kind: 'Дарах хариу', scale: 'micro',
    desc: 'Товч ногоон болж «Сагсанд нэмэгдлээ ✓» гэж харагдана; header-ийн сагс «үсэрнэ».',
    trigger: 'Сагсанд нэмэх', pages: ALL,
    where: ['components/cart/AddToCart.tsx', 'components/cart/CartToggle.tsx', 'app/styles/cart.css'],
    config: 'Төлөв 1800ms; сагс scale 1 → 1.14 → 1 · 450ms',
    reduced: 'Төлөв солигдоно, үсрэхгүй'
  },
  {
    name: 'Амьсгалын дасгал', slug: 'breath', kind: 'Төлөв', scale: 'macro',
    desc: 'Цэг долгион дагаж хөдөлж, амьсгал авах / гаргах үеийг заана.',
    trigger: 'Дасгал эхлүүлэх товч', pages: ['Сургалт'],
    where: ['components/training/BreathPractice.tsx', 'app/surgalt/training.css'],
    config: '4 сек авах, 6 сек гаргах, нийт 60 сек (6 хэмнэл); requestAnimationFrame',
    reduced: 'Хэрэглэгч өөрөө эхлүүлдэг тул хэвээр', href: '/surgalt#breath'
  },
  {
    name: 'Галерейн зураг солигдох', slug: 'gallery-fade', kind: 'Gallery', scale: 'micro',
    desc: 'Жижиг зураг дарахад гол зураг бүдгэрч солигдоно.',
    trigger: 'Жижиг зураг дарах', pages: ['Дэлгүүр'],
    where: ['components/shop/Gallery.tsx', 'app/delguur/shop.css'],
    config: 'opacity · .25s ease',
    reduced: 'Шууд солигдоно', href: '/delguur#journal'
  },
  {
    name: 'Номын тавиур', slug: 'shelf', kind: 'Gallery', scale: 'macro',
    desc: 'Номын эгнээ тасралтгүй гүйнэ; хулгана, focus дээр түр зогсоно.',
    trigger: 'Автоматаар, сум дарах', pages: ['Уулзалт'],
    where: ['components/meeting/Library.tsx', 'app/uulzalt/meeting.css'],
    config: '3500ms тутам нэг алхам, smooth scroll; таб нуугдсан үед зогсоно',
    reduced: 'Автоматаар гүйхгүй, сум дарахад шууд шилжинэ', href: '/uulzalt#library'
  },
  {
    name: 'Дараагийн уулзалтын цэг', slug: 'pulse', kind: 'Төлөв', scale: 'micro',
    desc: 'Дараагийн уулзалтын картын ногоон цэг аажуу лугшина.',
    trigger: 'Байнга', pages: ['Уулзалт'],
    where: ['app/uulzalt/meeting.css (.m-next-dot)'],
    config: 'box-shadow 0 → 5px · 2.4s ease-in-out infinite',
    reduced: 'Лугшихгүй', href: '/uulzalt'
  },
  {
    name: 'Хуудас доторх холбоос', slug: 'smooth-anchor', kind: 'Шилжилт', scale: 'macro',
    desc: '#холбоос дарахад тэр хэсэг рүү зөөлөн гүйлгэнэ.',
    trigger: '#холбоос дарах', pages: ALL,
    where: ['app/globals.css (html)'],
    config: 'html { scroll-behavior: smooth }',
    reduced: 'Тусгай тохиргоогүй (хэвээр зөөлөн)'
  }
];
