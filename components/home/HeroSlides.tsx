'use client';

// Нүүр хуудасны hero-гийн нуман зураг: «Side Queue» давталттай хөдөлгөөн (side-queue-template.js).
// Зүүн талын бүдэг шилэн баганад жижиг зургууд, ард нь том зураг 13 секундын давталтаар солигдоно.
// - Эхний зураг (<img>) шууд харагдана; бүх зураг ачаалагдмагц canvas түүний дээр гарна.
// - «Хөдөлгөөн багасгах» тохиргоотой бол нэг хөдөлгөөнгүй кадр (t = 0.12).
// - Хэсэг дэлгэцнээс гарахад, эсвэл tab нуугдахад зурахаа зогсооно (харагдах байдал өөрчлөгдөхгүй).
// Хост давталт нь загварын өгсөн кодтой ижил: t = (t + min(dt, 0.05) / 13) % 1.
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
const LOOP_SECONDS = 13.0;
const PARAMS = { cornerRadius: 6, padding: 6, shadowEnabled: false, thumbAspect: '3:4', bigScale: 115, bigDrift: 40, thumbSize: 100, containerOpacity: 40, containerBlur: 60, selectorPad: 5, selectorStroke: 2, dimAmount: 38, offsetX: -35, offsetY: 0, cycles: 1, delay: 0.33, direction: 'down', mediaFit: 'natural', cropAspect: '1:1', easing: 'custom', easeBezier: '0.86,0.14,0.14,0.86', backgroundType: 'color', background: 'rgba(0,0,0,0)' };
const BACKGROUND = '#0c0b10';

/** Картуудын АРД өнгө будна (destination-over) */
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

  useEffect(() => {
    const container = box.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!container || !canvas || !ctx) return;
    let alive = true;
    let raf = 0;
    let images: HTMLImageElement[] = [];
    let t = 0.12; // урьдчилан харах шиг давталтын бага зэрэг дотроос эхэлнэ
    let last = performance.now();
    let visible = true;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t = (t + dt / LOOP_SECONDS) % 1; // шугаман фаз, 1 → 0 үед тасралтгүй
      draw();
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (still || raf || !images.length || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); else stop(); });
    io.observe(container);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);

    Promise.all(HERO_SLIDES.map((s) => loadImage(s.src)))
      .then((imgs) => {
        if (!alive) return;
        images = imgs;
        draw();
        setReady(true);
        start();
      })
      .catch(() => { /* зураг ачаалагдахгүй бол эхний зураг хэвээр харагдана */ });

    return () => {
      alive = false;
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <div ref={box} className={`relative ${className}`}>
      <img
        className="h-full w-full object-cover"
        src={HERO_SLIDES[0].src}
        alt={HERO_SLIDES[0].alt}
        width={1073}
        height={806}
      />
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 motion-reduce:transition-none ${ready ? 'opacity-100' : 'opacity-0'}`}
        role="img"
        aria-label={`Ээлжлэн солигдох зургууд: ${HERO_SLIDES.map((s) => s.alt).join('; ')}`}
      />
    </div>
  );
}
