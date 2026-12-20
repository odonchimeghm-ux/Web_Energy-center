'use client';

// «Шилдэг жил 2027» хуудасны агуулга. Загвар нь Shadow DOM дотор тусгаарлагдсан тул сайтын CSS-тэй
// холилдохгүй. Текст, загвар, үйлдлийн эх нь public/shildeg-jil-2027/ (index.html, style.css, app.js);
// өөрчилсний дараа: node tools/shildeg-jil-2027/sync-embed.mjs
import { useEffect, useRef } from 'react';
import { variantOk } from '@/lib/catalog';
import { useCart } from '@/components/cart/CartProvider';
import { mountEnergyPage } from './mount-energy-page.js';

const ASSETS = '/shildeg-jil-2027/';

export default function ShildegJil2027() {
  const host = useRef<HTMLDivElement>(null);
  const { ready, items, add, setQty, open, getProduct } = useCart();

  // Багц, Workshop-ийг сагсанд нэмж, сагсны цонхыг нээнэ. Сагс бэлэн биш бол false: хуудасны өөрийн цонх нээгдэнэ
  const order = useRef<(kind: 'bundle' | 'workshop', date: string) => boolean>(() => false);
  order.current = (kind, date) => {
    const id = kind === 'workshop' ? 'workshop-2027' : 'year-2027';
    const product = getProduct(id);
    if (!ready || !product || !variantOk(product, date)) return false;
    // Workshop-д нэг өдөр сонгоно: өмнө сонгосон өөр өдрийг солино
    for (let i = items.length - 1; i >= 0; i--) if (items[i].id === id && items[i].variant !== date) setQty(i, 0);
    if (!items.some((l) => l.id === id && l.variant === date)) add(id, date);
    open();
    return true;
  };

  useEffect(
    () => (host.current
      ? mountEnergyPage(host.current, { assetBase: ASSETS, onOrder: (kind, date) => order.current(kind, date) })
      : undefined),
    []
  );

  return (
    <div ref={host} className="min-h-[100vh] w-full">
      {/* JS ачаалагдтал, эсвэл унтраалттай үед */}
      <p className="wrap py-16 text-[15px] text-body">
        Хуудас ачаалж байна… <a className="underline underline-offset-3" href={`${ASSETS}index.html`}>Шууд нээх</a>
      </p>
    </div>
  );
}
