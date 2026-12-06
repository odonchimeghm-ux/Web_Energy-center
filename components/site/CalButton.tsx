'use client';

// Cal.com цаг захиалгын товч: дарахад cal.com-ын цаг захиалгын цонх (popup) хуудсан дээрээ нээгдэнэ.
// Cal.com-ын «element-click» embed код. Скрипт зөвхөн ийм товчтой хуудсанд ачаалагдана.
// Скрипт ачаалагдаагүй (JS унтраалттай, сүлжээ муу) үед товч cal.com хуудсыг шинэ цонхонд нээнэ.
// Хуучин хуудсууд (public/*.html) ижил ажлыг public/cal.js-ээр хийнэ.
import { useEffect, type ComponentProps } from 'react';
import Button from './Button';

/** Cal.com дээрх уулзалтын төрлүүд (link = cal.com/<link>, namespace = embed-ийн нэр) */
export const CAL_EVENTS = {
  // «Таныг сонсъё» — 30 минутын үнэ төлбөргүй танилцах уулзалт
  free: { link: 'odnoo-b-jmistw/30min', namespace: '30min' },
  // Зөвлөгөөний цаг товлох
  consult: { link: 'odnoo-b-jmistw/зөвлөгөөнии-цаг-товлох', namespace: 'зөвлөгөөнии-цаг-товлох' }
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

/** Тухайн уулзалтын embed-ийг нэг л удаа эхлүүлнэ (хэд хэдэн товч, хуудас шилжилтэд давхардахгүй) */
function initCal(namespace: string) {
  if (window.Cal?.ns?.[namespace]) return;
  loadCal();
  const Cal = window.Cal!;
  Cal('init', namespace, { origin: 'https://app.cal.com' });
  Cal.config = Cal.config || {};
  Cal.config.forwardQueryParams = true;
  Cal.ns[namespace]('ui', { hideEventTypeDetails: false, layout: 'month_view' });
}

// embed.js ачаалагдмагц Cal.version гарч ирнэ: тэгвэл popup нээгдэх тул шинэ цонх хэрэггүй
const calReady = () => !!window.Cal?.version;

type Props = Omit<ComponentProps<typeof Button>, 'href'> & { event: CalEvent };

export default function CalButton({ event, onClick, ...rest }: Props) {
  const { link, namespace } = CAL_EVENTS[event];
  useEffect(() => initCal(namespace), [namespace]);

  return (
    <Button
      href={`https://cal.com/${link}`}
      target="_blank"
      rel="noopener"
      data-cal-link={link}
      data-cal-namespace={namespace}
      data-cal-config={CAL_CONFIG}
      onClick={(e) => { if (calReady()) e.preventDefault(); onClick?.(e); }}
      {...rest}
    />
  );
}
