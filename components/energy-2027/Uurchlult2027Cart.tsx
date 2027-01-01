'use client';

// «Өөрчлөлт 2027» хуудасны захиалгын товчнуудыг сайтын сагс, төлбөртэй (Byl) холбоно.
// Нэр, үнийг хуудаснаас биш lib/catalog.ts-ээс авна: сервер (/api/checkout) ч тэндээс тооцно.
import { useCallback, useRef } from 'react';
import { useCart } from '@/components/cart/CartProvider';
import type { ShiftProduct } from './shift-behavior.js';
import Uurchlult2027 from './Uurchlult2027';

const BUNDLE = 'oorchlolt-2027';
const VISION = 'vision-board-2027';

export default function Uurchlult2027Cart() {
  const { items, add, setQty, open } = useCart();

  const order = useRef<(sku: string) => void>(() => {});
  order.current = (sku) => {
    const has = (id: string) => items.some((l) => l.id === id);
    // Vision Board багцад багтдаг: хоёуланг нь зэрэг төлүүлэхгүй
    if (sku === BUNDLE) {
      const i = items.findIndex((l) => l.id === VISION);
      if (i !== -1) setQty(i, 0);
    }
    if (!has(sku) && !(sku === VISION && has(BUNDLE))) add(sku);
    open();
  };

  // Тогтмол функц: сагс өөрчлөгдөх бүрт хуудасны үйлдлийг дахин холбохгүй
  const onCheckout = useCallback((product: ShiftProduct) => order.current(product.sku), []);
  return <Uurchlult2027 onCheckout={onCheckout} />;
}
