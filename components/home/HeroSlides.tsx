'use client';

// Нүүр хуудасны hero-гийн нуман зураг: «Side Queue» хөдөлгөөн (side-queue-template.js).
// Зүүн талын бүдэг шилэн баганад жижиг зургууд, ард нь том зураг.
// Автоматаар солигдохгүй — хэрэглэгч өөрөө солино:
// - Хулгана/хуруугаар чирэх (дээш эсвэл зүүн тийш → дараагийнх, эсрэгээр → өмнөх).
//   Хуруугаар босоо чирвэл хуудас гүйлгэгдэнэ (touch-action: pan-y), хэвтээ чирвэл зураг солигдоно.
// - Жижиг зураг дээр дарвал тэр зураг; том зураг дээр дарвал дараагийнх.
// - Гар: фокустай үед ↑↓←→ сумаар.
// Шилжилт нь загварын өөрийн хөдөлгөөн: t-г сонгосон зургийн «зогсолт» хүртэл урагш/хойш тоглуулна.
// - Эхний зураг (<img>) шууд харагдана; бүх зураг ачаалагдмагц canvas түүний дээр гарна.
// - «Хөдөлгөөн багасгах» тохиргоотой бол шилжилтгүй, шууд солигдоно.
import { useEffect, useRef, useState } from 'react';
import { TEMPLATE } from './side-queue-template';

/** Зургууд дарааллаараа (эхнийх нь <img>-тэй ижил байна) */
export const HERO_SLIDES = [
  { src: '/assets/images/hero-slides/meadow-flowers.jpg', alt: 'Шүүдэртэй ногоон өвс, жижиг цагаан цэцэгтэй нуга' },
  { src: '/assets/images/hero-slides/rainbow-field.jpg', alt: 'Солонготой тэнгэрийн доорх зэрлэг цэцэгтэй тал' },
  { src: '/assets/images/hero-slides/lake-trees.jpg', alt: 'Модны мөчрийн завсраар нар тусах уулс хүрээлсэн нуур' },
  { src: '/assets/images/hero-slides/horses-sheep.jpg', alt: 'Ногоон талд бэлчиж буй адуу, хонь' },
  { src: '/assets/images/hero-slides/sunset-herd.jpg', alt: 'Нар жаргах үеийн тал дээрх хонин сүрэг, морьтон' },
  { src: '/assets/images/hero-slides/yellow-bird.jpg', alt: 'Цэцэглэсэн мөчир дээр жиргэж буй шар шувуу' },
  { src: '/assets/images/hero-slides/squirrel.jpg', alt: 'Хуучин модны мөчир дээр суугаа хэрэм' },
  { src: '/assets/images/hero-slides/butterfly.jpg', alt: 'Ягаан цэцэг дээр суусан эрвээхэй' },
  { src: '/assets/images/hero-slides/apple-orchard.jpg', alt: 'Боловсорсон алимтай модод эгнэсэн цэцэрлэг' }
];

const DPR_CAP = 2;
const PARAMS = { cornerRadius: 6, padding: 6, shadowEnabled: false, thumbAspect: '3:4', bigScale: 115, bigDrift: 40, thumbSize: 75, containerOpacity: 40, containerBlur: 60, selectorPad: 5, selectorStroke: 2, dimAmount: 38, offsetX: -35, offsetY: 0, cycles: 1, delay: 0.33, direction: 'down', mediaFit: 'natural', cropAspect: '1:1', easing: 'custom', easeBezier: '0.86,0.14,0.14,0.86', backgroundType: 'color', background: 'rgba(0,0,0,0)' };
const BACKGROUND = '#0c0b10';

// Загварын цагийн бүтэц (side-queue-template.js → stories.draw): нэг давталт = CYCLE секунд,
// зураг бүрт step = CYCLE / n; эхлээд хөдөлгөөн, сүүлд нь HOLD секунд зогсолт.
const CYCLE = 13.3;
const HOLD = PARAMS.delay;
/** Нэг алхмын шилжилт ердийн хурдаас хэд дахин хурдан (дарахад удаан санагдахгүй) */
const BASE_SPEED = 1.6;
/** Чирэлтийн нэг алхам (CSS px) */
const DRAG_STEP = 56;

/** k-р зургийн зогсолтын дунд (хөдөлгөөнгүй) байрлах t */
const restT = (k: number, n: number) => k / n + HOLD / 2 / CYCLE;

/** Жижиг зургийн баганын байршил — загварын тооцоотой ижил (логик нэгж, 1080 суурь) */
function thumbAt(x: number, y: number, cssW: number, cssH: number, n: number) {
  const u = Math.min(cssW, cssH) / 1080;
  const W = cssW / u, H = cssH / u, lx = x / u, ly = y / u;
  const base = PARAMS.thumbSize;
  const thumbW = base, thumbH = (4 / 3) * base; // 3:4
  const inset = (10 / 85) * base, gap = (14 / 85) * base;
  const panelLen = 2 * inset + n * thumbH + (n - 1) * gap;
  const pcx = W / 2 + (PARAMS.offsetX * W) / 100, pcy = H / 2;
  if (Math.abs(lx - pcx) > thumbW / 2 + inset) return -1;
  const first = pcy - panelLen / 2 + inset + thumbH / 2;
  const i = Math.round((ly - first) / (thumbH + gap));
  return i >= 0 && i < n ? i : -1;
}

function paintBehind(ctx: CanvasRenderingContext2D, color: string, w: number, h: number) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export default function HeroSlides({ className = '' }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [current, setCurrent] = useState(0);
  const [touched, setTouched] = useState(false); // зөвхөн хэрэглэгч сольсны дараа уншуулна
  const n = HERO_SLIDES.length;

  useEffect(() => {
    const container = box.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!container || !canvas || !ctx) return;
    let alive = true;
    let raf = 0;
    let images: HTMLImageElement[] = [];
    let t = restT(0, n); // хязгааргүй тоо: загвар өөрөө давталтаар (mod 1) уншина
    let target = t;
    let last = 0;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const indexOf = (v: number) => ((Math.round((v - HOLD / 2 / CYCLE) * n) % n) + n) % n;

    const draw = () => {
      if (!images.length) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      TEMPLATE.render({ ctx, t, width: canvas.width, height: canvas.height, params: PARAMS, images, background: null });
      paintBehind(ctx, BACKGROUND, canvas.width, canvas.height);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      canvas.width = Math.max(1, Math.round(container.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(container.clientHeight * dpr));
      draw();
    };
    // t-г target руу загварын хөдөлгөөнөөр тоглуулна; хол байх тусам хурдан
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = target - t;
      const speed = Math.min(6, BASE_SPEED * Math.max(1, Math.abs(d) * n));
      const stepT = (dt * speed) / CYCLE;
      t = Math.abs(d) <= stepT ? target : t + Math.sign(d) * stepT;
      draw();
      raf = t === target ? 0 : requestAnimationFrame(tick);
    };
    const goTo = (newTarget: number) => {
      target = newTarget;
      setCurrent(indexOf(target));
      setTouched(true);
      if (still || !images.length) { t = target; draw(); return; }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    const step = (dir: 1 | -1) => goTo(target + dir / n);
    // Дарсан жижиг зураг руу хамгийн ойр замаар
    const jump = (i: number) => {
      const r = restT(i, n);
      goTo(r + Math.round(target - r));
    };

    // Чирэх / дарах
    let drag: { id: number; x: number; y: number; ax: number; ay: number; moved: boolean } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || !images.length) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ax: e.clientX, ay: e.clientY, moved: false };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.ax, dy = e.clientY - drag.ay;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true;
      // Давамгайлах тэнхлэгээр: дээш/зүүн → дараагийнх
      const along = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      if (Math.abs(along) >= DRAG_STEP) {
        step(along < 0 ? 1 : -1);
        drag.ax = e.clientX;
        drag.ay = e.clientY;
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const wasClick = !drag.moved;
      drag = null;
      canvas.style.cursor = '';
      if (!wasClick || e.type === 'pointercancel') return;
      const r = canvas.getBoundingClientRect();
      const i = thumbAt(e.clientX - r.left, e.clientY - r.top, r.width, r.height, n);
      if (i >= 0) jump(i);
      else step(1);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    container.addEventListener('keydown', onKey);

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    Promise.all(HERO_SLIDES.map((s) => loadImage(s.src)))
      .then((imgs) => {
        if (!alive) return;
        images = imgs;
        draw();
        setReady(true);
      })
      .catch(() => { /* зураг ачаалагдахгүй бол эхний зураг хэвээр харагдана */ });

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      container.removeEventListener('keydown', onKey);
    };
  }, [n]);

  return (
    <div
      ref={box}
      className={`relative outline-offset-4 focus-visible:outline-2 focus-visible:outline-green ${className}`}
      role="group"
      aria-roledescription="зургийн цомог"
      aria-label="Зургууд: сумаар, чирж эсвэл жижиг зураг дээр дарж солино"
      tabIndex={ready ? 0 : -1}
    >
      <img
        className="h-full w-full object-cover"
        src={HERO_SLIDES[0].src}
        alt={HERO_SLIDES[0].alt}
        width={1073}
        height={806}
      />
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y select-none transition-opacity duration-500 motion-reduce:transition-none ${ready ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        role="img"
        aria-label={HERO_SLIDES[current].alt}
      />
      <span className="sr-only" aria-live="polite">
        {touched ? `Зураг ${current + 1}/${n}: ${HERO_SLIDES[current].alt}` : ''}
      </span>
    </div>
  );
}
