'use client';

// Mobile бүтэн дэлгэцийн цэс (<1100px, хуучин site.js §6).
// html дээр .menu-open нэмж, цаад хэсгийг inert болгоно; Escape, фокус барих, холбоос дарахад хаагдана.
import { useCallback, useEffect, useRef, useState } from 'react';

export default function MenuToggle({ panelId, className }: { panelId: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const openRef = useRef(false);

  const set = useCallback((next: boolean, restoreFocus: boolean) => {
    if (next === openRef.current) return;
    openRef.current = next;
    setOpen(next);
    document.documentElement.classList.toggle('menu-open', next);
    ['.skip-link', 'main', '.site-footer'].forEach((sel) => {
      const el = document.querySelector<HTMLElement>(sel);
      if (el) el.inert = next;
    });
    if (!next && restoreFocus) ref.current?.focus();
  }, []);

  useEffect(() => {
    const toggle = ref.current;
    const panel = document.getElementById(panelId);
    const header = toggle?.closest('header');
    if (!toggle || !panel || !header) return;

    const focusables = () => Array.from(header.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
      .filter((el) => el.offsetParent !== null || el === toggle);

    const onPanelClick = (e: MouseEvent) => {
      if ((e.target as Element).closest('a')) set(false, false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (!openRef.current) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        set(false, true);
      } else if (e.key === 'Tab') {
        // Фокус цэсэн дотор эргэлдэнэ
        const items = focusables();
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    const mq = matchMedia('(max-width: 1100px)');
    const onMQ = () => { if (!mq.matches) set(false, false); };

    panel.addEventListener('click', onPanelClick);
    document.addEventListener('keydown', onKey);
    mq.addEventListener('change', onMQ);
    return () => {
      panel.removeEventListener('click', onPanelClick);
      document.removeEventListener('keydown', onKey);
      mq.removeEventListener('change', onMQ);
      set(false, false);
    };
  }, [panelId, set]);

  return (
    <button
      ref={ref}
      className={className}
      type="button"
      aria-expanded={open}
      aria-controls={panelId}
      aria-label={open ? 'Цэс хаах' : 'Цэс нээх'}
      onClick={() => set(!openRef.current, false)}
    >
      <span className="menu-toggle-bars relative block h-2 w-[22px]" aria-hidden="true" />
    </button>
  );
}
