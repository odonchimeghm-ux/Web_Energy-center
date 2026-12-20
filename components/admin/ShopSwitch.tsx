'use client';

// Дэлгүүрийг түр хаах, нээх товч: номын мөрийн (courses.slug = 'book') «Нийтлэгдсэн» утгыг сольно.
// Хаалттай үед цэс, /delguur, сагс, AI туслахаас дэлгүүр алга болж, ном болон бэлэг дэвтрийн
// захиалгыг сервер хүлээж авахгүй (lib/products.ts, lib/order.ts).
import { useState } from 'react';
import { supabase } from '@/lib/supabase-browser';
import { SHOP_SLUG } from '@/lib/catalog';
import { ADMIN_BTN, ADMIN_BTN_GHOST, refreshSite } from './ui';

export default function ShopSwitch({ initialOpen }: { initialOpen: boolean }) {
  const [open, setOpen] = useState(initialOpen);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);

  async function toggle() {
    const next = !open;
    if (!next && !window.confirm('Дэлгүүрийг түр хаах уу? Ном, бэлэг дэвтрийн шинэ захиалга авахгүй болно.')) return;
    setBusy(true);
    setMessage(null);
    const { data, error } = await supabase().from('courses').update({ published: next }).eq('slug', SHOP_SLUG).select('published');
    if (error || !data?.length) {
      setBusy(false);
      setMessage({ error: true, text: 'Хадгалж чадсангүй. Дахин оролдоно уу.' });
      return;
    }
    setOpen(next);
    const fresh = await refreshSite();
    setBusy(false);
    setMessage({
      error: false,
      text: (next ? 'Дэлгүүр нээгдлээ.' : 'Дэлгүүр хаагдлаа.') + (fresh ? ' Сайт дээр шинэчлэгдлээ.' : ' Сайт дээр 1 минут орчмын дотор шинэчлэгдэнэ.')
    });
  }

  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-line bg-white p-6 max-sm:p-4">
      <div>
        <h2 className="text-[17px] font-semibold text-ink">
          Дэлгүүр: <span className={open ? 'text-green' : 'text-[#9b2c2c]'}>{open ? 'нээлттэй' : 'түр хаалттай'}</span>
        </h2>
        <p className="max-w-[60ch] pt-1 text-[14px] leading-[1.6] text-muted">
          {open
            ? 'Хаавал «Дэлгүүр» цэс алга болж, ном болон бэлэг дэвтэр захиалах боломжгүй болно. Бусад үйлчилгээ хэвийн ажиллана.'
            : '«Дэлгүүр» цэс харагдахгүй, ном болон бэлэг дэвтэр захиалах боломжгүй байна.'}
        </p>
        {message && (
          <p className={`pt-2 text-[14px] ${message.error ? 'text-[#9b2c2c]' : 'text-green'}`} role={message.error ? 'alert' : 'status'}>{message.text}</p>
        )}
      </div>
      <button className={open ? ADMIN_BTN_GHOST : ADMIN_BTN} type="button" disabled={busy} onClick={toggle}>
        {busy ? 'Хадгалж байна…' : open ? 'Түр хаах' : 'Дэлгүүр нээх'}
      </button>
    </div>
  );
}
