'use client';

// Бүртгэлийн маягтын огноо ба сэдэв. Номын цонх ("Энэ сэдвээр бүртгүүлэх") болон
// hero-гийн "Энэ өдөр бүртгүүлэх" холбоос маягтын утгыг өөрчилдөг тул хуудсаар хуваалцана.
import { createContext, useContext, useState, type ReactNode } from 'react';
import { DATES } from './type';

type Value = {
  date: string;
  setDate: (v: string) => void;
  topic: string;
  setTopic: (v: string) => void;
};

const Ctx = createContext<Value | null>(null);

export function MeetingProvider({ children }: { children: ReactNode }) {
  const [date, setDate] = useState(DATES[0]);
  const [topic, setTopic] = useState('Бүх сэдэв');
  return <Ctx.Provider value={{ date, setDate, topic, setTopic }}>{children}</Ctx.Provider>;
}

export function useMeeting() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useMeeting нь MeetingProvider дотор байх ёстой');
  return v;
}

/** «Энэ өдөр бүртгүүлэх» — маягт дээр дараагийн уулзалтын огноог сонгоно */
export function NextDateLink({ className, children }: { className?: string; children: ReactNode }) {
  const { setDate } = useMeeting();
  return (
    <a className={className} href="#register" id="m-next-link" onClick={() => setDate(DATES[0])}>
      {children}
    </a>
  );
}
