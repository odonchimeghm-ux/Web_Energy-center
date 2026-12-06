'use client';

// «Таныг сонсъё» 30 минутын уулзалт: товч дарахад cal.com-ын цаг захиалгын цонх (popup) нээгдэнэ.
// Cal.com-ын «element-click» embed код. Скрипт зөвхөн энэ товч бүхий хуудсанд ачаалагдана.
// Скрипт ачаалагдаагүй (JS унтраалттай, сүлжээ муу) үед товч cal.com хуудсыг шинэ цонхонд нээнэ.
import { useEffect, type ReactNode } from 'react';
import Button from '@/components/site/Button';

const CAL_LINK = 'odnoo-b-jmistw/30min';
const NAMESPACE = '30min';

type CalFn = ((...args: unknown[]) => void) & { loaded?: boolean; ns: Record<string, (...args: unknown[]) => void>; q?: unknown[] };
declare global {
  interface Window { Cal?: CalFn & { config?: Record<string, unknown> } }
}

// Cal.com-ын өгсөн ачаалагч (embed.js-ийг нэг удаа нэмж, түүнээс өмнөх дуудлагуудыг дараалалд хадгална)
function loadCal() {
  /* eslint-disable */
  (function (C: any, A: string, L: string) { let p = function (a: any, ar: any) { a.q.push(ar); }; let d = C.document; C.Cal = C.Cal || function () { let cal = C.Cal; let ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement("script")).src = A; cal.loaded = true; } if (ar[0] === L) { const api: any = function () { p(api, arguments); }; const namespace = ar[1]; api.q = api.q || []; if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, "https://app.cal.com/embed/embed.js", "init");
  /* eslint-enable */
}

// embed.js ачаалагдмагц Cal.version гарч ирнэ: тэгвэл popup нээгдэх тул шинэ цонх хэрэггүй
const calReady = () => !!(window.Cal as { version?: string } | undefined)?.version;

export default function CalButton({ className, children }: { className?: string; children: ReactNode }) {
  useEffect(() => {
    // Хуудас хооронд шилжээд буцаж ирэхэд дахин бүү эхлүүл
    if (window.Cal?.ns?.[NAMESPACE]) return;
    loadCal();
    const Cal = window.Cal!;
    Cal('init', NAMESPACE, { origin: 'https://app.cal.com' });
    Cal.config = Cal.config || {};
    Cal.config.forwardQueryParams = true;
    Cal.ns[NAMESPACE]('ui', { hideEventTypeDetails: false, layout: 'month_view' });
  }, []);

  return (
    <Button
      href={`https://cal.com/${CAL_LINK}`}
      target="_blank"
      rel="noopener"
      variant="outline"
      className={className}
      data-cal-link={CAL_LINK}
      data-cal-namespace={NAMESPACE}
      data-cal-config='{"layout":"month_view","useSlotsViewOnSmallScreen":"true"}'
      onClick={(e) => { if (calReady()) e.preventDefault(); }}
    >
      {children}
    </Button>
  );
}
