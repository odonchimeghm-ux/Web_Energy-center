// Бараан ногоон том хавтан footer, ард нь контур шугам.
import Contour from './Contour';

type Props = {
  /**
   * home: нүүр хуудасны зурмал (svg) icon, "Дээш буцах ↑".
   * page: Сургалт, Дэлгүүр, Уулзалт — зураг icon (цайруулсан), "Дээш буцах".
   */
  variant?: 'home' | 'page';
};

const ICON_SVG = 'flex-none fill-none stroke-[#b6c8b6] stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]';
// Зураг icon-ууд 16px хайрцаг дотор Figma-ийн байрлалаар
const ICON_BOX = 'relative h-4 w-4 flex-none [&_img]:absolute [&_img]:max-w-none [&_img]:opacity-72 [&_img]:[filter:brightness(0)_invert(1)]';

function PhoneIcon({ variant }: Props) {
  if (variant === 'page') {
    return (
      <span className={ICON_BOX} aria-hidden="true">
        <img className="top-[2.13px] left-[1.47px]" src="/assets/training/icon-phone.svg" alt="" width={12.4} height={12.4} />
      </span>
    );
  }
  return <svg className={ICON_SVG} viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>;
}

function MailIcon({ variant }: Props) {
  if (variant === 'page') {
    return (
      <span className={ICON_BOX} aria-hidden="true">
        <img className="top-[2.8px] left-[1.47px]" src="/assets/training/icon-mail-1.svg" alt="" width={13.0667} height={10.4} />
        <img className="top-[4.13px] left-[1.47px]" src="/assets/training/icon-mail-2.svg" alt="" width={13.0668} height={5.06672} />
      </span>
    );
  }
  return <svg className={ICON_SVG} viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
}

function FacebookIcon() {
  return <svg className={ICON_SVG} viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>;
}

const FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=61572263194211';

export default function SiteFooter({ variant = 'home' }: Props) {
  return (
    <footer className="site-footer relative isolate m-4 overflow-clip rounded-[20px] bg-green-deep px-[max(44px,calc((100%_-_var(--container))/2))] pt-14 pb-7 font-sans text-[16px] leading-[1.65] text-[#c9d4c6] max-md:px-6 max-md:pt-10 max-md:pb-6 max-sm:m-3 [&_:focus-visible]:outline-[#f4f6ee]">
      <Contour seed={4.1} className="text-[rgb(255_255_255/.08)]" />
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-8 border-b border-[rgb(255_255_255/.14)] pb-7 max-md:grid-cols-1 max-md:justify-items-start max-md:gap-6">
        <a className="flex items-center gap-[11px]" href="#top">
          <img className="h-10 w-10 rounded-full bg-bg object-cover p-1" src="/assets/images/logo-mark.png" alt="" width={36} height={36} />
          <span className="text-[15px] font-[720] leading-[19.5px] text-white">Энержи<br />сэтгэл зүйн төв</span>
        </a>

        <address className="text-[14px] not-italic leading-[23.1px] [&_a]:text-[#e5eadf] [&_a:hover]:text-white [&_a:hover]:underline [&_a:hover]:underline-offset-3">
          <p className="pb-1 font-bold text-white">Холбоо барих</p>
          <p className="flex items-center gap-2">
            <PhoneIcon variant={variant} />
            <span className="sr-only">Утас:</span>
            <a href="tel:+97688116562">+976 8811 6562</a>
          </p>
          <p className="mt-1 flex items-center gap-2">
            <MailIcon variant={variant} />
            <span className="sr-only">Имэйл:</span>
            <a href="mailto:Motakenergy@gmail.com">Motakenergy@gmail.com</a>
          </p>
          <p className="mt-1 flex items-center gap-2">
            <FacebookIcon />
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">Энержи сэтгэл зүйн төв</a>
          </p>
        </address>

        <a className="justify-self-end text-[13px] leading-[21.45px] text-[#e5eadf] hover:text-white hover:underline hover:underline-offset-3 max-md:justify-self-start" href="#top">
          {variant === 'home' ? 'Дээш буцах ↑' : 'Дээш буцах'}
        </a>
      </div>

      <p className="pt-5 text-[12px] leading-[19.8px] text-[#aebcaa]">© 2026 Энержи сэтгэл зүйн төв</p>
    </footer>
  );
}
