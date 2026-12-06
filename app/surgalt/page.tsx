import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import Contour from '@/components/site/Contour';
import CursorGlow from '@/components/site/CursorGlow';
import { StackController, StackCover, StackLayer, StackRest } from '@/components/site/Stack';
import Hero from '@/components/training/Hero';
import Intro from '@/components/training/Intro';
import BreathPractice from '@/components/training/BreathPractice';
import Daily from '@/components/training/Daily';
import Program from '@/components/training/Program';
import Teacher from '@/components/training/Teacher';
import Enroll from '@/components/training/Enroll';
import './training.css';

export const metadata: Metadata = {
  title: 'Амьсгалын хүч · Сургалт · Энержи сэтгэл зүйн төв',
  description: 'Амьсгалын хүч — тайвшруулах амьсгалын 8 арга. 7 хоногийн анхан шатны онлайн сургалт. Энержи сэтгэл зүйн төв.'
};

export default function TrainingPage() {
  return (
    // Хуудасны үсэг Manrope, давхаргын дэвсгэр #fbfdf9 (header, footer нь Inter хэвээр)
    <div className="page-training font-manrope text-[#566a60] [--page-bg:#fbfdf9]">
      <SiteHeader current="/surgalt" variant="training" solid />

      <main id="main">
        <StackLayer>
          <Hero />
        </StackLayer>

        <StackRest>
          <StackLayer className="isolate">
            <Contour seed={0.9} />
            <Intro />
            <BreathPractice />
          </StackLayer>

          <StackLayer sheet>
            <Daily />
            <Program />
          </StackLayer>

          <StackCover sheet>
            <Teacher />
            <Enroll />
          </StackCover>
        </StackRest>
      </main>

      <SiteFooter variant="page" />
      <StackController />
      {/* Хулганы заагчийг дагах гэрэлтэлт — зөвхөн энэ хуудсанд */}
      <CursorGlow />
    </div>
  );
}
