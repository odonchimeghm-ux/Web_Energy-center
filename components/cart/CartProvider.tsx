'use client';

// Сагсны төлөв: бүх хуудсанд нэг. Агуулга нь localStorage-д хадгалагдаж хуудас хооронд дамжина.
// Түлхүүр, хэлбэр нь хараахан шилжүүлээгүй хуудсуудын public/cart.js-тэй ижил тул сагс хоёр талд
// хадгалагдана. JS ажиллахгүй үед сагсны товчнууд нуугдмал хэвээр (ready === false).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { buildCatalog, deliveryFee, maxQty, productIn, variantOk, type Catalog, type CatalogData, type Product } from '@/lib/catalog';

export type CartLine = { id: string; variant: string; qty: number };

const STORAGE_KEY = 'energy-cart-v1';

function load(catalog: Catalog): CartLine[] {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(data)) return [];
    return data.filter((l) => {
      const p = productIn(catalog, l?.id);
      return p && !p.closed && Number.isInteger(l.qty) && l.qty > 0 && l.qty <= maxQty(p, l.variant || '') && variantOk(p, l.variant);
    });
  } catch {
    return [];
  }
}

type Cart = {
  /** Клиент дээр ачаалагдсан эсэх (товчнуудыг үүний дараа гаргана) */
  ready: boolean;
  items: CartLine[];
  count: number;
  /** Хүргэлтийн төлбөр (сагсанд ном байвал нэг удаа), үгүй бол 0 */
  delivery: number;
  /** Нийт дүн: бараа + хүргэлт */
  total: number;
  add: (id: string, variant?: string) => void;
  setQty: (index: number, qty: number) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  /** Нэмэх бүрт өсөж, header-ийн товч «үсэрнэ» */
  bump: number;
  /** Дэлгэц уншигчид мэдэгдэнэ */
  announce: (text: string) => void;
  /** Каталогоос бүтээгдэхүүн (мэдээллийн сангийн нэр, тайлбар, үнэтэй) */
  getProduct: (id: unknown) => Product | null;
  /** Дэлгүүр нээлттэй эсэх (хоосон сагсны холбоос) */
  shopOpen: boolean;
};

const Ctx = createContext<Cart | null>(null);

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCart нь CartProvider дотор байх ёстой');
  return v;
}

/** data: мэдээллийн сангаас серверт уншсан нэр, тайлбар, үнэ (app/layout.tsx) */
export function CartProvider({ data, children }: { data: CatalogData; children: ReactNode }) {
  const catalog = useMemo(() => buildCatalog(data), [data]);
  const getProduct = useCallback((id: unknown) => productIn(catalog, id), [catalog]);
  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<CartLine[]>([]);
  const [isOpen, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const [live, setLive] = useState('');
  const liveTimer = useRef(0);

  // Ачаалах, мөн өөр tab-д өөрчлөгдөхөд дахин унших
  useEffect(() => {
    setItems(load(catalog));
    setReady(true);
    const onStorage = (e: StorageEvent) => { if (e.key === STORAGE_KEY) setItems(load(catalog)); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [catalog]);

  /** Төлөвийг өөрчилж, localStorage-д хадгална */
  const update = useCallback((fn: (cur: CartLine[]) => CartLine[]) => {
    setItems((prev) => {
      const next = fn(prev);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* хувийн горим */ }
      return next;
    });
  }, []);

  const add = useCallback((id: string, variant = '') => {
    const product = getProduct(id);
    if (!product || product.closed) return;
    update((cur) => {
      const i = cur.findIndex((l) => l.id === id && (l.variant || '') === variant);
      if (i === -1) return [...cur, { id, variant, qty: 1 }];
      return cur.map((l, k) => (k === i ? { ...l, qty: Math.min(maxQty(product, variant), l.qty + 1) } : l));
    });
    setBump((n) => n + 1);
  }, [update, getProduct]);

  const setQty = useCallback((index: number, qty: number) => {
    update((cur) => {
      const product = getProduct(cur[index]?.id);
      if (!product) return cur;
      if (qty < 1) return cur.filter((_, k) => k !== index);
      return cur.map((l, k) => (k === index ? { ...l, qty: Math.min(maxQty(product, l.variant), qty) } : l));
    });
  }, [update, getProduct]);

  const clear = useCallback(() => update(() => []), [update]);

  const announce = useCallback((text: string) => {
    setLive('');
    clearTimeout(liveTimer.current);
    liveTimer.current = window.setTimeout(() => setLive(text), 50);
  }, []);

  const delivery = deliveryFee(catalog, items.map((l) => l.id));
  const value = useMemo<Cart>(() => ({
    ready,
    items,
    count: items.reduce((s, l) => s + l.qty, 0),
    delivery,
    total: items.reduce((s, l) => s + (getProduct(l.id)?.price ?? 0) * l.qty, 0) + delivery,
    add,
    setQty,
    clear,
    isOpen,
    open: () => setOpen(true),
    close: () => setOpen(false),
    bump,
    announce,
    getProduct,
    shopOpen: data.shopOpen
  }), [ready, items, delivery, add, setQty, clear, isOpen, bump, announce, getProduct, data.shopOpen]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <p className="sr-only" aria-live="polite">{live}</p>
    </Ctx.Provider>
  );
}
