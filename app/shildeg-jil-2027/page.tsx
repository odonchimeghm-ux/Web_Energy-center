import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import ShildegJil2027 from '@/components/shildeg-jil-2027/ShildegJil2027';

export const metadata: Metadata = {
  title: 'Шилдэг жил 2027 · Энержи сэтгэл зүйн төв',
  description:
    'Өөрт чухлаа таньж, хүсэл мөрөөдлөө өдөр тутмын үйлдэлтэй холбох цахим багц. Эргэн харах дэвтэр, Алхам апп, Project 365 days, Vision Board 2027 Workshop.'
};

// Захиалга энд хадгалагдахгүй: товчнууд пэйжийн чат, имэйлээр захиалах зааврыг нээнэ.
export default function Page() {
  return (
    <div className="bg-[#f9f7f0]">
      <SiteHeader current="/shildeg-jil-2027" variant="page" />
      <main id="main">
        <ShildegJil2027 />
      </main>
      <SiteFooter variant="page" />
    </div>
  );
}
