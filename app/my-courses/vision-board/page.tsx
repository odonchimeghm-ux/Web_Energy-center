// /my-courses/vision-board — Vision Board 2027 апп («Миний хичээл» хэсгээс нээнэ).
// Хуудас өөрөө хувийн мэдээлэлгүй, статик. Эрхийг Supabase (RLS, Storage policy) шалгаж, самбарыг зөвхөн эзэнд нь өгнө.
import type { Metadata, Viewport } from 'next';
import VisionBoardApp from '@/components/vision-board/VisionBoardApp';
import '@/components/vision-board/vision-board.css';

export const metadata: Metadata = {
  title: 'Vision Board 2027 · Миний хичээл',
  description: 'Хүслээ бичиж, мөрөөдлийн самбараа бүтээх апп.',
  robots: { index: false, follow: false },
  referrer: 'no-referrer'
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#05211a' };

export default function Page() {
  return <VisionBoardApp />;
}
