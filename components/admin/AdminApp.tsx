'use client';

// Админ хэсгийн бүрхүүл: нэвтэрсэн эсэх, админ эсэхийг шалгаад хэсгүүдийг харуулна.
// Хамгаалалт нь энд биш, мэдээллийн сангийн RLS-д (is_admin()). Энэ шалгалт зөвхөн дэлгэцийн төлөв.
import { useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase-browser';
import Orders from './Orders';
import Products from './Products';
import Students from './Students';
import DataEditor from './DataEditor';
import { ADMIN_BTN, ADMIN_BTN_GHOST } from './ui';

type State = 'loading' | 'signed-out' | 'forbidden' | 'error' | 'ready';

const TABS = [['orders', 'Захиалгууд'], ['products', 'Бүтээгдэхүүн'], ['students', 'Суралцагчид'], ['data', 'Мэдээллийн сан']] as const;
type Tab = (typeof TABS)[number][0];

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto mt-24 max-w-[460px] rounded-[16px] border border-line bg-white p-8 text-center" role="status">
      <h1 className="text-[22px] font-semibold leading-[1.3] text-ink">{title}</h1>
      <div className="pt-3 text-[15px] leading-[1.6] text-muted">{children}</div>
    </div>
  );
}

export default function AdminApp() {
  const [state, setState] = useState<State>('loading');
  const [session, setSession] = useState<Session | null>(null);
  const [tab, setTab] = useState<Tab>('orders');

  // Хуудсыг дахин ачаалахад сонгосон хэсэг (#students г.м.) хадгалагдана
  useEffect(() => {
    const fromHash = () => {
      const h = location.hash.slice(1);
      if (TABS.some(([id]) => id === h)) setTab(h as Tab);
    };
    fromHash();
    addEventListener('hashchange', fromHash);
    return () => removeEventListener('hashchange', fromHash);
  }, []);

  useEffect(() => {
    const sb = supabase();
    let alive = true;

    async function check(s: Session | null) {
      if (!alive) return;
      setSession(s);
      if (!s) { setState('signed-out'); return; }
      const { data, error } = await sb.from('admins').select('user_id').eq('user_id', s.user.id);
      if (!alive) return;
      if (error) setState('error');
      else setState(data.length ? 'ready' : 'forbidden');
    }

    sb.auth.getSession().then(({ data }) => check(data.session));
    // Өөр tab-д гарах/нэвтрэх, token шинэчлэгдэх
    const { data: sub } = sb.auth.onAuthStateChange((event, s) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') check(s);
      else if (s) setSession(s);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const signOut = async () => {
    await supabase().auth.signOut();
  };

  if (state === 'loading') return <Notice title="Ачаалж байна…">Нэвтрэлтийг шалгаж байна.</Notice>;
  if (state === 'signed-out') {
    return (
      <Notice title="Админ хэсэг">
        <p>Үргэлжлүүлэхийн тулд админ эрхтэй хаягаараа нэвтэрнэ үү.</p>
        <a className={`${ADMIN_BTN} mt-6`} href="/nevtreh?next=admin">Нэвтрэх</a>
      </Notice>
    );
  }
  if (state === 'forbidden') {
    return (
      <Notice title="Админ эрх байхгүй">
        <p><strong className="text-ink">{session?.user.email}</strong> хаягт админ эрх олгогдоогүй байна.</p>
        <button className={`${ADMIN_BTN_GHOST} mt-6`} type="button" onClick={signOut}>Өөр хаягаар нэвтрэх</button>
      </Notice>
    );
  }
  if (state === 'error') {
    return (
      <Notice title="Мэдээлэл ачаалахад алдаа гарлаа">
        <p>Интернэтээ шалгаад хуудсаа дахин ачаална уу.</p>
        <button className={`${ADMIN_BTN} mt-6`} type="button" onClick={() => location.reload()}>Дахин ачаалах</button>
      </Notice>
    );
  }

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-white">
        <div className="wrap flex min-h-16 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
          <a href="/admin" className="flex items-center gap-3 text-[16px] font-semibold text-ink">
            <img src="/assets/images/logo-mark.png" alt="" width={28} height={28} />
            Энержи · Админ
          </a>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px] text-muted">
            <span>{session?.user.email}</span>
            <a className="text-ink underline-offset-3 hover:underline" href="/">Сайт руу</a>
            <button className="text-ink underline-offset-3 hover:underline" type="button" onClick={signOut}>Гарах</button>
          </div>
        </div>
        <nav className="wrap flex gap-1 overflow-x-auto" aria-label="Админ хэсгүүд">
          {TABS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={tab === id ? 'page' : undefined}
              onClick={() => setTab(id)}
              className="-mb-px border-b-2 border-transparent px-3 py-3 text-[14px] font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:border-green aria-[current=page]:text-ink"
            >
              {label}
            </a>
          ))}
        </nav>
      </header>
      <main className="wrap pt-10 pb-24">
        {tab === 'orders' && <Orders />}
        {tab === 'products' && <Products />}
        {tab === 'students' && <Students me={session!.user.id} />}
        {tab === 'data' && <DataEditor me={session!.user.id} />}
      </main>
    </div>
  );
}
