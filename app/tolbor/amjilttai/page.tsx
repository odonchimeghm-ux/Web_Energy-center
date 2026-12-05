// /tolbor/amjilttai?order=EC... — Byl-ийн төлбөрийн хуудаснаас буцаж ирэх хуудас (success_url).
import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import OrderResult from '@/components/cart/OrderResult';

export const metadata: Metadata = {
  title: 'Төлбөр · Энержи сэтгэл зүйн төв',
  robots: { index: false, follow: false }
};

export default async function PaymentResultPage({ searchParams }: { searchParams: Promise<{ order?: string | string[] }> }) {
  const { order } = await searchParams;
  const orderNo = typeof order === 'string' && /^EC[A-Z0-9]{6,46}$/.test(order) ? order : '';

  return (
    <div className="font-manrope text-[#66776a]">
      <SiteHeader current="/tolbor/amjilttai" variant="page" />
      <main id="main" className="mx-auto w-full max-w-[620px] px-6 pt-[72px] pb-[120px] max-md:pt-12 max-md:pb-20">
        <OrderResult orderNo={orderNo} />
      </main>
      <SiteFooter variant="page" />
    </div>
  );
}
