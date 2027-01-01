import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import Uurchlult2027Cart from '@/components/energy-2027/Uurchlult2027Cart';

export const metadata: Metadata = {
  title: 'Өөрчлөлт 2027 · Энержи сэтгэл зүйн төв',
  description:
    'Өнгөрсөн, одоо, ирээдүйгээ холбох цахим багц: Vision Board 2027 апп, Project 90 days 2027 апп, үнэ төлбөргүй 15 хуудаст ажлын дэвтэр.'
};

// Агуулга нь components/energy-2027/shift-content.ts (дотроо <main id="main">-тай).
// Захиалгын товчнууд сагсанд нэмж, Byl-ээр төлүүлнэ (components/cart).
export default function Page() {
  return (
    <div className="bg-[#f8f7fb]">
      <SiteHeader current="/uurchlult-2027" variant="page" />
      <Uurchlult2027Cart />
      <SiteFooter variant="page" />
    </div>
  );
}
