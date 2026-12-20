// Дэлгүүр түр хаалттай үед /delguur хуудсанд харагдана (админ → Бүтээгдэхүүн).
import { SHOP_CLOSED_TITLE } from '@/lib/catalog';
import Contour from '@/components/site/Contour';
import { S_EYEBROW, S_TITLE } from './type';

export default function Closed() {
  return (
    <section className="relative isolate" aria-labelledby="s-closed-title">
      <Contour seed={0.6} />
      <div className="wrap-1160 flex min-h-[56vh] flex-col items-start justify-center py-20 max-sm:py-14">
        <p className={S_EYEBROW}>ЭНЕРЖИ · ДЭЛГҮҮР</p>
        <h1 id="s-closed-title" className={`${S_TITLE} mt-[26px] text-[length:clamp(32px,4vw,54px)] leading-[1.15] max-sm:mt-[18px]`}>
          {SHOP_CLOSED_TITLE}
        </h1>
        <p className="mt-5 text-[16px] leading-[29.6px] text-[#647367]">Та манай сургалт, бүлгийн уулзалттай танилцаарай.</p>
        <div className="mt-8 flex flex-wrap gap-3 max-sm:flex-col max-sm:self-stretch">
          <a className="s-btn" href="/surgalt">Сургалт</a>
          <a className="s-btn s-btn-outline" href="/uulzalt">Бүлгийн уулзалт</a>
        </div>
      </div>
    </section>
  );
}
