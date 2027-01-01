'use client';

// Баруун доод буланд байрлах AI туслахын товч. Товчийг л эхэлж ачаална; чатын цонхны код
// (ChatPanel) эхний удаа дарахад л татагдана, тиймээс нүүр хуудасны ачаалалд нөлөөлөхгүй.
// Яриа зөвхөн энэ компонентын санах ойд байна: хуудас шинэчлэхэд арилна, хаана ч хадгалагдахгүй.
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const ChatPanel = dynamic(() => import('./ChatPanel'), { ssr: false });

export default function ChatLauncher() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);
  const fab = useRef<HTMLButtonElement>(null);

  // Цонх хаагдахад фокус товч руу буцна (дэлгэц уншигч, гарын хэрэглэгчид)
  useEffect(() => { if (!open && everOpened) fab.current?.focus(); }, [open, everOpened]);

  // Админ, Project 90 Days, Vision Board апп: чат байхгүй (аппын цэстэй давхцана, хувийн тэмдэглэлтэй хуудас)
  if (path.startsWith('/admin') || path === '/project-90-days' || path === '/my-courses/vision-board') return null;

  const show = () => { setEverOpened(true); setOpen(true); };
  const hide = () => setOpen(false);

  return (
    <>
      {!open && (
        <button ref={fab} type="button" className="chat-fab" aria-haspopup="dialog" aria-controls="chat-panel" aria-expanded="false" onClick={show}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.7A8 8 0 1 1 21 12Z" />
          </svg>
          <span className="chat-fab-label">Асуулт байна уу?</span>
        </button>
      )}
      {everOpened && <ChatPanel open={open} onClose={hide} />}
    </>
  );
}
