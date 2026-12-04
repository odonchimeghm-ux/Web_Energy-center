import type { Metadata, Viewport } from 'next';
import { Inter, Lora } from 'next/font/google';
import CursorGlow from '@/components/site/CursorGlow';
import LegacyCart from '@/components/site/LegacyCart';
import './globals.css';

// Фонтыг өөрсдөө host хийнэ (Google Fonts-ийн render-blocking холбоосгүй).
// Монгол Ө, Ү үсэг cyrillic-ext дотор байдаг.
const inter = Inter({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  style: ['normal', 'italic'],
  variable: '--font-inter',
  display: 'swap'
});
const lora = Lora({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-lora',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'Энержи сэтгэл зүйн төв',
  icons: { icon: '/assets/images/logo-mark.png', apple: '/assets/images/logo-mark.png' }
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// Будахаас өмнө: JS ажиллаж байгааг (.js), хөдөлгөөн зөвшөөрсөн бол (.reveal-on) тэмдэглэнэ.
// JS ажиллахгүй эсвэл prefers-reduced-motion: reduce үед бүх агуулга шууд харагдана.
const BOOT = `document.documentElement.classList.add('js');
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  document.documentElement.classList.add('reveal-on');
}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="mn" className={`${inter.variable} ${lora.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body id="top">
        <a className="skip-link absolute -top-[100px] left-4 z-100 bg-white px-4 py-2 text-[16px] leading-[26.4px] text-ink focus:top-4" href="#main">Агуулга руу очих</a>
        {children}
        <CursorGlow />
        <LegacyCart />
      </body>
    </html>
  );
}

