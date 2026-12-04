'use client';

// Хуучин сагс (public/cart-catalog.js + cart.js). M3 шатанд React болгоно.
// Скрипт нь hydration дууссаны дараа ачаалагдаж, header-ийн сагсны товч болон
// "Сагсанд нэмэх" товчнуудыг өөрөө гаргадаг.
import { useEffect } from 'react';

const SCRIPTS = ['/cart-catalog.js', '/cart.js'];

export default function LegacyCart() {
  useEffect(() => {
    if (document.querySelector('script[data-legacy-cart]')) return;
    let i = 0;
    const next = () => {
      if (i >= SCRIPTS.length) return;
      const s = document.createElement('script');
      s.src = SCRIPTS[i++];
      s.dataset.legacyCart = '';
      s.onload = next;
      document.body.appendChild(s);
    };
    next();
  }, []);
  return null;
}
