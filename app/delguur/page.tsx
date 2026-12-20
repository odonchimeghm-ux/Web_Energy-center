import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import Contour from '@/components/site/Contour';
import { StackController, StackCover, StackLayer } from '@/components/site/Stack';
import Intro from '@/components/shop/Intro';
import { About, Book } from '@/components/shop/Book';
import Journal from '@/components/shop/Journal';
import Closing from '@/components/shop/Closing';
import Lightbox from '@/components/shop/Lightbox';
import Closed from '@/components/shop/Closed';
import { SHOP_CLOSED_TITLE } from '@/lib/catalog';
import { isShopOpen } from '@/lib/products';
import './shop.css';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Дэлгүүр · Энержи сэтгэл зүйн төв',
    description: (await isShopOpen())
      ? 'Мэдрэлийн тогтолцоогоо чадавхжуулах нь — Б. Болормаа. Project 90 days зорилгын дэвтэр. Энержи сэтгэл зүйн төвийн дэлгүүр.'
      : SHOP_CLOSED_TITLE
  };
}

export default async function ShopPage() {
  // Админ → Бүтээгдэхүүн хэсгээс түр хаасан
  if (!(await isShopOpen())) {
    return (
      <div className="font-manrope text-[#66776a]">
        <SiteHeader current="/delguur" variant="page" />
        <main id="main"><Closed /></main>
        <SiteFooter variant="page" />
      </div>
    );
  }

  return (
    // Хуудасны үсэг Manrope (header, footer нь Inter хэвээр)
    <div className="font-manrope text-[#66776a]">
      <SiteHeader current="/delguur" variant="page" />

      <main id="main">
        {/* Ном: дэвтрийн бүс дээгүүр нь гарах тул доор нь зай үлдээнэ */}
        <StackLayer className="isolate pb-[120px] max-md:pb-[88px]">
          <Contour seed={0.6} />
          <Intro />
          <Book />
          <About />
        </StackLayer>

        <StackLayer sheet>
          <Journal />
        </StackLayer>

        <StackCover sheet className="pt-6">
          <Closing />
        </StackCover>
      </main>

      <Lightbox />

      <SiteFooter variant="page" />
      <StackController />
    </div>
  );
}
