'use client';

// 1 минутын амьсгалын дадлага (хуучин training.js §3): 4 сек авах, 6 сек гаргах, 6 хэмнэл.
// Төлөв (бичвэр, товч) нь React state; кадр бүрийн утга (цэг, тоо, явц) нь ref-ээр шууд.
import { useEffect, useRef, useState } from 'react';
import Reveal from '@/components/site/Reveal';
import SplitHeading from '@/components/site/SplitHeading';
import { T_ACCENT_ON_DARK, T_EYEBROW } from './type';

const INHALE = 4; // сек
const EXHALE = 6; // сек
const CYCLE = INHALE + EXHALE;
const TOTAL = 60; // сек → 6 хэмнэл

// wave-line.svg доторх долгионы хэлбэр (SVG координат):
// оргил x≈56.3 → хотгор x≈296.8 (6 сек, гаргах) → оргил x≈458 (4 сек, авах).
const PEAK_A = 56.3, TROUGH = 296.8, PEAK_B = 458;
const Y_TOP = 0.846, Y_BOTTOM = 123.408;
// SVG координатыг 634.25 × 296 талбайн хувь руу шилжүүлэх
const OFFSET_X = -11.4, OFFSET_Y = 90.2, BOX_W = 634.25, BOX_H = 296;

const easeHalf = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const pad = (n: number) => (n < 10 ? '0' : '') + n;

type Status = 'idle' | 'running' | 'done';
type Phase = '' | 'in' | 'out';

const TEXT = {
  idle: ['Түр азна.', 'Бэлэн болохоороо эхлээрэй.'],
  done: ['Сайн байна.', 'Та өөртөө нэг минут зориуллаа.'],
  in: ['Амьсгалаа ав.', 'Гэрэлт цэгийг даган аажуухан.'],
  out: ['Амьсгалаа гарга.', 'Удаан, зөөлөн гаргаарай.']
};
const BUTTON = { idle: '1 минут турших', running: 'Зогсоох', done: 'Дахин турших' };

export default function BreathPractice() {
  const [status, setStatus] = useState<Status>('idle');
  const [phase, setPhase] = useState<Phase>('');

  const dot = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLDivElement>(null);
  const sec = useRef<HTMLSpanElement>(null);
  const cycles = useRef<HTMLSpanElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (status !== 'running') return;

    const placeDot = (u: number, v: number, opacity: number) => {
      const x = ((u + OFFSET_X) / BOX_W) * 100;
      const y = ((v + OFFSET_Y) / BOX_H) * 100;
      dot.current!.style.setProperty('--dot-x', x + '%');
      dot.current!.style.setProperty('--dot-y', y + '%');
      dot.current!.style.setProperty('--dot-o', String(opacity));
      trail.current!.style.setProperty('--trail', x + '%');
    };
    const setTime = (remaining: number) => {
      const s = Math.max(0, Math.ceil(remaining));
      time.current!.textContent = pad(Math.floor(s / 60)) + ':' + pad(s % 60);
    };
    const setProgress = (t: number) => {
      fill.current!.style.setProperty('--progress', String(t / TOTAL));
      progress.current!.setAttribute('aria-valuenow', String(Math.floor(t)));
    };

    let lastPhase: Phase = '';
    const render = (elapsed: number) => {
      const t = Math.min(elapsed, TOTAL);
      const p = t % CYCLE;
      const done = Math.floor(t / CYCLE);
      let u: number, v: number, secLeft: number, next: Phase;

      if (p < INHALE) {
        // Авах: хотгороос оргил руу өгсөнө
        const a = p / INHALE;
        u = TROUGH + (PEAK_B - TROUGH) * a;
        v = Y_BOTTOM - (Y_BOTTOM - Y_TOP) * easeHalf(a);
        secLeft = INHALE - p;
        next = 'in';
      } else {
        // Гаргах: оргилоос хотгор руу уруудна
        const b = (p - INHALE) / EXHALE;
        u = PEAK_A + (TROUGH - PEAK_A) * b;
        v = Y_TOP + (Y_BOTTOM - Y_TOP) * easeHalf(b);
        secLeft = CYCLE - p;
        next = 'out';
      }
      if (next !== lastPhase) { lastPhase = next; setPhase(next); }

      // Оргил дээр цэг нэг оргилоос нөгөөд шилжихдээ зөөлөн бүдгэрнэ
      const edge = Math.abs(p - INHALE);
      placeDot(u, v, edge < 0.25 ? edge / 0.25 : 1);
      sec.current!.textContent = String(Math.max(1, Math.ceil(secLeft)));
      cycles.current!.textContent = done + ' / 6';
      setTime(TOTAL - t);
      setProgress(t);
    };

    const stop = (finished: boolean) => {
      cancelAnimationFrame(rafId);
      placeDot(TROUGH, Y_BOTTOM, 1);
      cycles.current!.textContent = finished ? '6 / 6' : '0 / 6';
      setTime(finished ? 0 : TOTAL);
      setProgress(0);
      setPhase('');
      setStatus(finished ? 'done' : 'idle');
    };

    let startTime: number | null = null;
    let rafId = 0;
    const tick = (now: number) => {
      if (startTime === null) startTime = now; // эхний кадрын цагаас тоолно
      const elapsed = Math.max(0, (now - startTime) / 1000);
      if (elapsed >= TOTAL) { stop(true); return; }
      render(elapsed);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    // Товчоор зогсоох
    stopRef.current = () => stop(false);
    // Хөтчийн таб нуугдвал дадлагыг зогсооно
    const onVisibility = () => { if (document.hidden) stop(false); };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      stopRef.current = null;
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [status]);

  const running = status === 'running';
  // Эхний кадр хүртэл өмнөх бичвэр хэвээр
  const [phaseText, subText] = running && phase ? TEXT[phase] : status === 'done' ? TEXT.done : TEXT.idle;

  return (
    <Reveal
      id="breath"
      className={`wrap-1160 reveal-ease t-breath relative isolate overflow-hidden rounded-[24px] bg-[#173c2d] text-white${running ? ' is-running' : ''}`}
      aria-labelledby="t-breath-title"
    >
      <img
        className="absolute -inset-x-[14.5px] -inset-y-[9px] -z-1 h-[calc(100%+18px)] w-[calc(100%+29px)] max-w-none object-cover"
        src="/assets/training/breath-stream.jpg"
        alt=""
        width={1672}
        height={941}
        loading="lazy"
      />
      <div
        className="absolute inset-0 -z-1 bg-[linear-gradient(90deg,rgba(9,41,29,.85)_0%,rgba(9,41,29,.62)_35%,rgba(16,60,45,.42)_70%,rgba(21,62,41,.4)_100%),linear-gradient(0deg,rgba(7,30,35,.733)_0%,rgba(7,30,35,0)_75%)]"
        aria-hidden="true"
      />

      <div className="t-breath-top">
        <p className={`${T_EYEBROW} text-[#daedca]`}>БАЙГАЛИЙН ХЭМНЭЛД · ӨӨРТӨӨ ЗОРИУЛАХ 60 СЕКУНД</p>
      </div>

      <div className="t-breath-body">
        <div className="t-breath-copy">
          <SplitHeading id="t-breath-title" className="text-[length:clamp(34px,3.8vw,43px)] font-medium leading-[1.25] tracking-[-.035em]">
            Яг одоо.<br />Нэг тайван<br /><span className={T_ACCENT_ON_DARK}>амьсгал.</span>
          </SplitHeading>
          <p className="max-w-[330px] pt-[22px] text-[16px] leading-[29.6px] text-[#e2ead8]">
            Усны урсгалыг ажиглаад, гэрэлт цэгийг даган амьсгалаа зөөлөн аваад гаргаарай.
          </p>
        </div>

        <div className="t-breath-stage">
          <div className="t-breath-status">
            <p className="t-breath-phase" aria-live="polite">{phaseText}</p>
            <p className="t-breath-sub">{subText}</p>
          </div>

          <div className="t-breath-count" aria-hidden="true">
            <span className="t-breath-count-num" ref={sec}>4</span>
            <span className="t-breath-count-unit">секунд</span>
          </div>

          <div className="t-wave" aria-hidden="true">
            <img className="t-wave-line" src="/assets/training/wave-line.svg" alt="" width={657.051} height={124.254} />
            <div className="t-wave-trail" ref={trail}>
              <img src="/assets/training/wave-trail.svg" alt="" width={658.214} height={125.417} />
            </div>
            <div className="t-wave-dot" ref={dot}>
              <img className="t-wave-dot-glow" src="/assets/training/wave-dot-1.svg" alt="" width={84.5626} height={84.5626} />
              <img className="t-wave-dot-halo" src="/assets/training/wave-dot-2.svg" alt="" width={40.1672} height={40.1672} />
              <img className="t-wave-dot-ring" src="/assets/training/wave-dot-3.svg" alt="" width={26.1087} height={26.1087} />
              <img className="t-wave-dot-core" src="/assets/training/wave-dot-4.svg" alt="" width={34.8821} height={34.8821} />
            </div>
          </div>

          {/* Долгионы тайлбар долгион дороо */}
          <ul className="t-breath-legend">
            <li className={running && phase === 'in' ? 'is-active' : undefined}>
              <span className="t-legend-arrow" aria-hidden="true">↑</span> Дээшлэхэд — амьсгалаа авна <small>4 сек</small>
            </li>
            <li className={running && phase === 'out' ? 'is-active' : undefined}>
              <span className="t-legend-arrow" aria-hidden="true">↓</span> Доошлоход — амьсгалаа гаргана <small>6 сек</small>
            </li>
          </ul>
        </div>
      </div>

      {/* Удирдлага, тоолуур, явц нэг хавтан дотор */}
      <div className="t-breath-controls">
        <div className="t-breath-bar">
          <button
            className="t-btn t-btn-lime t-breath-btn"
            type="button"
            onClick={() => (running ? stopRef.current?.() : setStatus('running'))}
          >
            {BUTTON[status]}
          </button>
          <div className="t-breath-meters">
            <p className="t-meter t-meter-cycles"><span ref={cycles}>0 / 6</span><small>хэмнэл</small></p>
            <p className="t-meter"><span ref={time}>01:00</span><small>үлдсэн хугацаа</small></p>
          </div>
        </div>

        <div
          className="t-breath-progress"
          role="progressbar"
          aria-label="Нэг минутын явц"
          aria-valuemin={0}
          aria-valuemax={60}
          aria-valuenow={0}
          ref={progress}
        >
          <span ref={fill} />
        </div>
      </div>
      <p className="t-breath-note">Амьсгалаа хүчлэхгүй, өөрт тухтай хэмжээнд хийгээрэй. Хүссэн үедээ зогсоож болно.</p>
    </Reveal>
  );
}
