'use client';

// «Шууд захиалах» холбоос («Сургалтад бүртгүүлэх», «Ном захиалах»): барааг сагсанд нэмж, сагсны цонхыг
// шууд нээнэ. Тэнд овог нэр, утас (+ имэйл эсвэл хүргэлтийн хаяг) асууж Byl-ийн төлбөрийн хуудас руу
// шилжинэ (components/cart/CartDrawer.tsx). Сагсанд аль хэдийн байвал дахин нэмэхгүй.
// Сагс ачаалагдаагүй (JS унтраалттай г.м.) үед утсаар захиалах холбоос хэвээр ажиллана.
import type { ReactNode } from 'react';
import { useCart } from './CartProvider';

export default function BuyNow({ id, className, children }: { id: string; className?: string; children: ReactNode }) {
  const { ready, items, add, open, getProduct } = useCart();

  return (
    <a
      className={className}
      href="tel:88116562"
      onClick={(e) => {
        if (!ready || !getProduct(id)) return;
        e.preventDefault();
        if (!items.some((l) => l.id === id)) add(id, '');
        open();
      }}
    >
      {children}
    </a>
  );
}
