'use client';

// «Сагсанд нэмэх» товч. JS ачаалагдтал нуугдмал (хуудсанд утсаар захиалах холбоос үлдэнэ).
// variant: уулзалтын огноо г.м. Каталогт байхгүй бол эхний сонголтыг авна.
// openCart: нэмсний дараа сагсыг шууд нээнэ («Худалдаж авах»).
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { getProduct } from '@/lib/catalog';
import { useCart } from './CartProvider';

type Props = {
  id: string;
  variant?: string;
  openCart?: boolean;
  className?: string;
  children: ReactNode;
};

export default function AddToCart({ id, variant, openCart, className = '', children }: Props) {
  const { ready, items, count, add, open, announce } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const product = getProduct(id);
  if (!product) return null;

  const onClick = () => {
    let v = '';
    if (product.variants) v = variant && product.variants.includes(variant) ? variant : product.variants[0];
    const line = items.find((l) => l.id === id && (l.variant || '') === v);
    add(id, v);
    if (openCart) { open(); return; }

    setAdded(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1800);
    const next = count + (!line || line.qty < product.max ? 1 : 0);
    announce(`${product.short} сагсанд нэмэгдлээ. Сагсанд ${next} бараа байна.`);
  };

  return (
    <button className={['cart-add', className, added && 'is-added'].filter(Boolean).join(' ')} type="button" hidden={!ready} onClick={onClick}>
      {added ? 'Сагсанд нэмэгдлээ ✓' : children}
    </button>
  );
}
