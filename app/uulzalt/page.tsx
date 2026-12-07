import type { Metadata } from 'next';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import Contour from '@/components/site/Contour';
import { StackController, StackCover, StackLayer } from '@/components/site/Stack';
import { MeetingProvider } from '@/components/meeting/MeetingContext';
import { Band, Hero } from '@/components/meeting/Hero';
import Ocean from '@/components/meeting/Ocean';
import Library from '@/components/meeting/Library';
import Join from '@/components/meeting/Join';
import { meetingDates } from '@/lib/meeting-dates';
import './meeting.css';

export const metadata: Metadata = {
  title: 'Номтой терапи · Энержи сэтгэл зүйн төв',
  description:
    'Номтой терапи — бүлгийн уулзалт. Номын санаанаас өөрийн мэдрэмж рүү. Сар бүрийн сүүлийн бямба 07:00–08:30, 10 хүртэл хүнтэй бүлгийн уулзалт — 30 минут номын хэлэлцүүлэг, 60 минут бүлгийн сэтгэл зүйн зөвлөгөө.'
};

// Огноо өнгөрөхөд хуудсыг шинэчлэхийн тулд 10 минут тутам дахин үүсгэнэ
export const revalidate = 600;

export default function MeetingPage() {
  const dates = meetingDates();
  return (
    // Хуудасны үсэг Manrope (header, footer нь Inter хэвээр). --page-bg нь давхаргын дэвсгэр.
    <div className="page-meeting font-manrope text-[#566658] [--page-bg:#f8f6ef]">
      <SiteHeader current="/uulzalt" variant="page" solid />

      {/* Номын цонх, hero-гийн холбоос маягтын огноо/сэдвийг өөрчилнө */}
      <MeetingProvider dates={dates.map((d) => d.label)}>
        <main id="main">
          <StackLayer className="isolate">
            <Contour seed={0.4} />
            <Hero next={dates[0]} />
            <Band />
          </StackLayer>

          <StackLayer sheet>
            <Ocean />
            <Library />
          </StackLayer>

          <StackCover sheet className="pt-6">
            <Join />
          </StackCover>
        </main>
      </MeetingProvider>

      <SiteFooter variant="page" />
      <StackController />
    </div>
  );
}
