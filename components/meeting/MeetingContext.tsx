'use client';

// Бүртгэлийн маягтын огноо ба сэдэв. Номын цонх ("Энэ сэдвээр бүртгүүлэх") болон
// hero-гийн "Энэ өдөр бүртгүүлэх" холбоос маягтын утгыг өөрчилдөг тул хуудсаар хуваалцана.
import { createContext, useContext, useState, type ReactNode } from 'react';
import AddToCart from '@/components/cart/AddToCart';

type Value = {
  /** Бүртгүүлэх боломжтой уулзалтууд (эхнийх = дараагийн уулзалт) */
  dates: string[];
  date: string;
  setDate: (v: string) => void;
  topic: string;
  setTopic: (v: string) => void;
};

const Ctx = createContext<Value | null>(null);

export function MeetingProvider({ dates, children }: { dates: string[]; children: ReactNode }) {
  const [date, setDate] = useState(dates[0]);
  const [topic, setTopic] = useState('Бүх сэдэв');
  return <Ctx.Provider value={{ dates, date, setDate, topic, setTopic }}>{children}</Ctx.Provider>;
}

export function useMeeting() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useMeeting нь MeetingProvider дотор байх ёстой');
  return v;
}

/** Маягт дээр сонгосон огноогоор сагсанд нэмнэ */
export function MeetingAddToCart({ className, children }: { className?: string; children: ReactNode }) {
  const { date } = useMeeting();
  return <AddToCart id="meeting" variant={date} className={className}>{children}</AddToCart>;
}

/** «Энэ өдөр бүртгүүлэх» — маягт дээр дараагийн уулзалтын огноог сонгоно */
export function NextDateLink({ className, children }: { className?: string; children: ReactNode }) {
  const { dates, setDate } = useMeeting();
  return (
    <a className={className} href="#register" id="m-next-link" onClick={() => setDate(dates[0])}>
      {children}
    </a>
  );
}
