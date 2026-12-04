import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import { StackController, StackCover, StackLayer, StackRest } from '@/components/site/Stack';
import Hero from '@/components/home/Hero';
import Facts from '@/components/home/Facts';
import About from '@/components/home/About';
import Services from '@/components/home/Services';
import Values from '@/components/home/Values';
import Reveal from '@/components/site/Reveal';
import Results from '@/components/home/Results';
import Faq from '@/components/home/Faq';
import Formats from '@/components/home/Formats';
import Cta from '@/components/home/Cta';

export const metadata: Metadata = {
  title: 'Сэтгэл зүйн зөвлөгөө · Энержи сэтгэл зүйн төв',
  description: 'Энержи сэтгэл зүйн төв — ганцаарчилсан, хосын болон өсвөр насныхны сэтгэл зүйн зөвлөгөө. Онлайн болон танхимаар.'
};

export default function HomePage() {
  return (
    <>
      <SiteHeader current="/" brandHref="#top" />

      <main id="main">
        <Hero />
        <Facts />

        <StackRest>
          <StackLayer>
            <About />
            <Services />
            <Values />
            <div className="wrap">
              <Reveal as="blockquote" className="max-w-[820px] pt-20 font-serif text-[length:clamp(22px,2.6vw,30px)] leading-[1.45] font-normal tracking-[-0.01em] text-green italic">
                Сэтгэлээ сонсож, хэрэгтэй үедээ дэмжлэг авах нь өөрийгөө хайрлах нэг хэлбэр юм.
              </Reveal>
            </div>
          </StackLayer>

          <StackLayer sheet>
            <Results />
            <Faq />
          </StackLayer>

          <StackCover sheet className="lg:stack:pt-14">
            <Formats />
            <Cta />
          </StackCover>
        </StackRest>
      </main>

      <SiteFooter />
      <StackController />
    </>
  );
}
