'use client';

// «Сургалтад бүртгүүлэх»: сургалтыг сагсанд нэмж, сагсны цонхыг шууд нээнэ. Тэнд овог нэр, утас, имэйл
// асууж Byl-ийн төлбөрийн хуудас руу шилжинэ (components/cart/CartDrawer.tsx).
// Сагс ачаалагдаагүй (JS унтраалттай г.м.) үед утсаар бүртгүүлэх холбоос хэвээр ажиллана.
import type { ReactNode } from 'react';
import { useCart } from '@/components/cart/CartProvider';

export default function EnrollButton({ className, children }: { className?: string; children: ReactNode }) {
  const { ready, items, add, open, getProduct } = useCart();

  return (
    <a
      className={className}
      href="tel:88116562"
      onClick={(e) => {
        if (!ready || !getProduct('training')) return;
        e.preventDefault();
        // Сургалт нэг л ширхэг: сагсанд байгаа бол дахин нэмэхгүй
        if (!items.some((l) => l.id === 'training')) add('training', '');
        open();
      }}
    >
      {children}
    </a>
  );
}
