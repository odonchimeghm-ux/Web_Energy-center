// /project-90-days — Project 90 Days апп (PWA). Хуудас өөрөө хувийн мэдээлэлгүй, статик:
// тэмдэглэл нь хөтөч дээр IndexedDB, Supabase-аас (RLS) ирнэ. Ингэснээр offline үед нээгдэнэ.
import type { Metadata, Viewport } from 'next';
import { Nunito } from 'next/font/google';
import PlannerApp from '@/components/project-90-days/PlannerApp';

const nunito = Nunito({ subsets: ['latin', 'cyrillic', 'cyrillic-ext'], variable: '--font-p90', display: 'swap' });

export const metadata: Metadata = {
  title: 'Project 90 Days',
  description: 'Өдөр тутмын төлөвлөлт, мэдрэмж, дадал, тайлан, санхүүгийн апп.',
  robots: { index: false, follow: false },
  manifest: '/project-90-days/manifest.webmanifest',
  icons: { icon: '/project-90-days/icon-192.png', apple: '/project-90-days/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'Project 90 Days', statusBarStyle: 'default' }
};
export const viewport: Viewport = {
  width: 'device-width', initialScale: 1, viewportFit: 'cover',
  themeColor: [{ media: '(prefers-color-scheme: light)', color: '#f8f7fb' }, { media: '(prefers-color-scheme: dark)', color: '#17142a' }]
};

export default function Page() {
  return <div className={`p90 ${nunito.variable}`}><PlannerApp /></div>;
}
