import type { Metadata, Viewport } from 'next';
import { Inter, Lora, Manrope } from 'next/font/google';
import { CartProvider } from '@/components/cart/CartProvider';
import CartDrawer from '@/components/cart/CartDrawer';
import CalBookedNotice from '@/components/site/CalBookedNotice';
import ChatLauncher from '@/components/chat/ChatLauncher';
import { getCatalogData } from '@/lib/products';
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
// Сургалт, Дэлгүүр, Уулзалт хуудасны үндсэн фонт (нүүр хуудсанд татагдахгүй)
const manrope = Manrope({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-manrope-face',
  display: 'swap',
  preload: false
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Сагсны нэр, тайлбар, үнэ мэдээллийн сангаас (минут тутам шинэчлэгдэнэ)
  const catalogData = await getCatalogData();
  return (
    <html lang="mn" className={`${inter.variable} ${lora.variable} ${manrope.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body id="top">
        <CartProvider data={catalogData}>
          {children}
          <CartDrawer />
          <CalBookedNotice />
          <ChatLauncher />
        </CartProvider>
      </body>
    </html>
  );
}

