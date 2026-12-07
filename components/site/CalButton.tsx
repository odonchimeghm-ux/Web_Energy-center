'use client';

// Cal.com цаг захиалгын товч: дарахад cal.com-ын цаг захиалгын цонх (popup) хуудсан дээрээ нээгдэнэ.
// Cal.com-ын «element-click» embed код. Скрипт зөвхөн ийм товчтой хуудсанд ачаалагдана.
// Скрипт ачаалагдаагүй (JS унтраалттай, сүлжээ муу) үед товч cal.com хуудсыг шинэ цонхонд нээнэ.
// Хуучин хуудсууд (public/*.html) ижил ажлыг public/cal.js-ээр хийнэ.
// Зөвлөгөөний цаг захиалагдмагц Cal-ийн цонх хаагдаж, сагсны цонхоор төлбөр (Byl) рүү шилжинэ
// (lib/consult-booking.ts, components/cart/CartDrawer.tsx).
import { useEffect, type ComponentProps } from 'react';
import Button from './Button';
import { savePending } from '@/lib/consult-booking';
import { FREE_BOOKED_EVENT } from './CalBookedNotice';

/** Cal.com дээрх уулзалтын төрлүүд (link = cal.com/<link>, namespace = embed-ийн нэр) */
export const CAL_EVENTS = {
  // «Таныг сонсъё» — 30 минутын үнэ төлбөргүй танилцах уулзалт
  free: { link: 'odnoo-b-jmistw/30min', namespace: '30min', pay: false },
  // Зөвлөгөөний цаг товлох — захиалсны дараа төлбөр төлнө
  consult: { link: 'odnoo-b-jmistw/зөвлөгөөнии-цаг-товлох', namespace: 'зөвлөгөөнии-цаг-товлох', pay: true }
} as const;

type CalEvent = keyof typeof CAL_EVENTS;
type CalFn = ((...args: unknown[]) => void) & { ns: Record<string, (...args: unknown[]) => void>; version?: string; config?: Record<string, unknown> };
declare global {
  interface Window { Cal?: CalFn }
}

const CAL_CONFIG = '{"layout":"month_view","useSlotsViewOnSmallScreen":"true"}';

// Cal.com-ын өгсөн ачаалагч (embed.js-ийг нэг удаа нэмж, түүнээс өмнөх дуудлагуудыг дараалалд хадгална)
function loadCal() {
  /* eslint-disable */
  (function (C: any, A: string, L: string) { let p = function (a: any, ar: any) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api: any = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
  /* eslint-enable */
}

/** Аль товчоор Cal-ийн цонхыг нээсэн: үйлчилгээний карт бол зөвлөгөөний төрөл, бусад нь null */
let openedFor: string | null = null;

/** Cal-ийн нээлттэй цонхыг хаана (Cal-ийн closeModal команд) */
function closeCalModal(namespace: string) {
  try { window.Cal?.ns[namespace]('closeModal'); } catch { /* цонх аль хэдийн хаагдсан */ }
}

/** Тухайн уулзалтын embed-ийг нэг л удаа эхлүүлнэ (хэд хэдэн товч, хуудас шилжилтэд давхардахгүй) */
function initCal(namespace: string, pay: boolean) {
  if (window.Cal?.ns?.[namespace]) return;
  loadCal();
  const Cal = window.Cal!;
  Cal('init', namespace, { origin: 'https://app.cal.com' });
  Cal.config = Cal.config || {};
  Cal.config.forwardQueryParams = true;
  Cal.ns[namespace]('ui', { hideEventTypeDetails: false, layout: 'month_view' });
  // Цаг захиалагдлаа → Cal-ийн цонхыг хаана. Төлбөртэй бол сагсны цонхоор төлбөр рүү,
  // үнэ төлбөргүй («Таныг сонсъё») бол талархлын мэдэгдэл (CalBookedNotice)
  Cal.ns[namespace]('on', {
    action: 'bookingSuccessfulV2',
    callback: (e: CustomEvent<{ data?: { startTime?: string } }>) => {
      const start = e.detail?.data?.startTime;
      if (!start) return;
      closeCalModal(namespace);
      if (pay) savePending({ start, product: openedFor });
      else window.dispatchEvent(new CustomEvent(FREE_BOOKED_EVENT, { detail: { start } }));
    }
  });
}

// embed.js ачаалагдмагц Cal.version гарч ирнэ: тэгвэл popup нээгдэх тул шинэ цонх хэрэггүй
const calReady = () => !!window.Cal?.version;

type Props = Omit<ComponentProps<typeof Button>, 'href'> & {
  event: CalEvent;
  /** Үйлчилгээний картын товч: аль зөвлөгөө болохыг мэдэж байгаа (lib/catalog.ts id). Үгүй бол сагсанд сонгуулна. */
  product?: string;
};

export default function CalButton({ event, product, onClick, ...rest }: Props) {
  const { link, namespace, pay } = CAL_EVENTS[event];
  useEffect(() => initCal(namespace, pay), [namespace, pay]);

  return (
    <Button
      href={`https://cal.com/${link}`}
      target="_blank"
      rel="noopener"
      data-cal-link={link}
      data-cal-namespace={namespace}
      data-cal-config={CAL_CONFIG}
      onClick={(e) => {
        openedFor = product ?? null;
        if (calReady()) e.preventDefault();
        onClick?.(e);
      }}
      {...rest}
    />
  );
}
