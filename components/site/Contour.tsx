'use client';

// Контур шугамын дэвсгэр (хуучин site.js §3, marching squares).
// Эцэг элемент нь "relative isolate" байх ёстой; canvas түүний ард бүтэн сунана.
// Маш удаан, ≤30fps, зөвхөн харагдаж байхад; давхарга нь бүрхэгдсэн үед зогсоно.
import { useEffect, useRef } from 'react';
import { hasIO, motionOK, stack } from '@/lib/motion';

// Ирмэг: 0 дээд, 1 баруун, 2 доод, 3 зүүн. Булан: tl=8, tr=4, br=2, bl=1.
const SEGMENTS = [
  [], [3, 2], [2, 1], [3, 1], [0, 1], [3, 0, 2, 1], [0, 2], [3, 0],
  [3, 0], [0, 2], [0, 1, 3, 2], [0, 1], [3, 1], [2, 1], [3, 2], []
];
const LEVELS = [-0.72, -0.48, -0.24, 0, 0.24, 0.48, 0.72];
const CELL = 16;
const FRAME_MS = 1000 / 30;

export default function Contour({ seed, className }: { seed: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx) return;

    const layer = host.closest('.stack-layer');
    const isCovered = () => stack.on && !!layer && stack.covered.has(layer);
    const motion = motionOK();

    let w = 0, h = 0, cols = 0, rows = 0, color = '';
    let field = new Float32Array(0);
    let visible = false, rafId = 0, last = 0;
    const t0 = performance.now();

    function value(x: number, y: number, t: number) {
      const u = x / 260, v = y / 260;
      return (
        Math.sin(u * 1.3 + t * 0.6 + seed) * Math.cos(v * 1.1 - t * 0.4) +
        0.6 * Math.sin((u + v) * 1.9 - t * 0.5 + seed * 2) +
        0.4 * Math.cos(u * 2.7 - v * 2.3 + t * 0.3) +
        0.25 * Math.sin(v * 3.4 + u * 0.7 - t * 0.7 + seed)
      ) / 2.25;
    }

    function point(edge: number, x0: number, y0: number, a: number, b: number, c: number, d: number, l: number, out: number[]) {
      switch (edge) {
        case 0: out[0] = x0 + CELL * (l - a) / (b - a); out[1] = y0; break;
        case 1: out[0] = x0 + CELL; out[1] = y0 + CELL * (l - b) / (c - b); break;
        case 2: out[0] = x0 + CELL * (l - d) / (c - d); out[1] = y0 + CELL; break;
        default: out[0] = x0; out[1] = y0 + CELL * (l - a) / (d - a);
      }
    }

    const p1 = [0, 0], p2 = [0, 0];
    function draw(now: number) {
      const t = (now - t0) / 1000 * 0.08 + seed * 10;
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) field[j * cols + i] = value(i * CELL, j * CELL, t);
      }
      ctx!.clearRect(0, 0, w, h);
      ctx!.strokeStyle = color;
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      for (const l of LEVELS) {
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const a = field[j * cols + i];
            const b = field[j * cols + i + 1];
            const c = field[(j + 1) * cols + i + 1];
            const d = field[(j + 1) * cols + i];
            const seg = SEGMENTS[(a > l ? 8 : 0) | (b > l ? 4 : 0) | (c > l ? 2 : 0) | (d > l ? 1 : 0)];
            for (let s = 0; s < seg.length; s += 2) {
              point(seg[s], i * CELL, j * CELL, a, b, c, d, l, p1);
              point(seg[s + 1], i * CELL, j * CELL, a, b, c, d, l, p2);
              ctx!.moveTo(p1[0], p1[1]);
              ctx!.lineTo(p2[0], p2[1]);
            }
          }
        }
      }
      ctx!.stroke();
    }

    function resize() {
      const rect = host!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
      field = new Float32Array(cols * rows);
      color = getComputedStyle(canvas!).color;
      draw(performance.now());
    }

    function loop(now: number) {
      rafId = 0;
      if (!visible || document.hidden || isCovered()) return;
      if (now - last >= FRAME_MS) { last = now; draw(now); }
      rafId = requestAnimationFrame(loop);
    }
    function wake() {
      if (motion && visible && !rafId) rafId = requestAnimationFrame(loop);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let io: IntersectionObserver | null = null;
    if (hasIO()) {
      io = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        wake();
      });
      io.observe(host);
    } else {
      visible = true;
    }
    document.addEventListener('visibilitychange', wake);
    stack.wakers.add(wake);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', wake);
      stack.wakers.delete(wake);
    };
  }, [seed]);

  return <canvas ref={ref} className={['contour', className].filter(Boolean).join(' ')} aria-hidden="true" />;
}
