// Бараан ногоон том хавтан footer, ард нь контур шугам.
import Contour from './Contour';

type Props = {
  /** "Дээш буцах" холбоосын текст (хуудас бүрт өөр байсан) */
  backTop?: string;
};

export default function SiteFooter({ backTop = 'Дээш буцах ↑' }: Props) {
  return (
    <footer className="site-footer relative isolate m-4 overflow-clip rounded-[20px] bg-green-deep px-[max(44px,calc((100%_-_var(--container))/2))] pt-14 pb-7 text-[#c9d4c6] max-md:px-6 max-md:pt-10 max-md:pb-6 max-sm:m-3 [&_:focus-visible]:outline-[#f4f6ee]">
      <Contour seed={4.1} className="text-[rgb(255_255_255/.08)]" />
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-8 border-b border-[rgb(255_255_255/.14)] pb-7 max-md:grid-cols-1 max-md:justify-items-start max-md:gap-6">
        <a className="flex items-center gap-[11px]" href="#top">
          <img className="h-10 w-10 rounded-full bg-bg object-cover p-1" src="/assets/images/logo-mark.png" alt="" width={36} height={36} />
          <span className="text-[15px] font-[720] leading-[19.5px] text-white">Энержи<br />сэтгэл зүйн төв</span>
        </a>

        <address className="text-[14px] not-italic leading-[23.1px] [&_a]:text-[#e5eadf] [&_a:hover]:text-white [&_a:hover]:underline [&_a:hover]:underline-offset-3">
          <p className="pb-1 font-bold text-white">Холбоо барих</p>
          <p className="flex items-center gap-2">
            <svg className="flex-none fill-none stroke-[#b6c8b6] stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
            <span className="sr-only">Утас:</span>
            <a href="tel:+97688116562">+976 8811 6562</a>
          </p>
          <p className="mt-1 flex items-center gap-2">
            <svg className="flex-none fill-none stroke-[#b6c8b6] stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
            <span className="sr-only">Имэйл:</span>
            <a href="mailto:Motakenergy@gmail.com">Motakenergy@gmail.com</a>
          </p>
        </address>

        <a className="justify-self-end text-[13px] leading-[21.45px] text-[#e5eadf] hover:text-white hover:underline hover:underline-offset-3 max-md:justify-self-start" href="#top">{backTop}</a>
      </div>

      <p className="pt-5 text-[12px] leading-[19.8px] text-[#aebcaa]">© 2026 Энержи сэтгэл зүйн төв</p>
    </footer>
  );
}
