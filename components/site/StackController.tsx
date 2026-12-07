'use client';

// Давхаргуудын --p (бүрхэгдсэн хэмжээ) ба --stick-top-г scroll дагаж тооцно.
import { useEffect } from 'react';
import { clamp, motionOK, onResize, onScroll, stack } from '@/lib/motion';

export default function StackController() {
  useEffect(() => {
    const root = document.documentElement;
    const layers = Array.from(document.querySelectorAll<HTMLElement>('.stack-layer'))
      .filter((l) => l.nextElementSibling);
    if (!layers.length) return;
    const mq = matchMedia('(min-width: 1024px)');
    const motion = motionOK();

    function next(layer: HTMLElement) { return layer.nextElementSibling as HTMLElement; }

    // Хэсгийн дээд ирмэгт харагдах дэвсгэр өнгө: дээд ирмэгээс эхэлж, бүтэн өргөнтэй
    // дотоод элемент (жишээ нь ногоон section) өөрийн өнгөтэй бол түүнийг авна.
    function topColor(el: HTMLElement) {
      const solid = (c: string) => c && c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)';
      const box = el.getBoundingClientRect();
      let color = getComputedStyle(el).backgroundColor;
      if (!solid(color)) color = '';
      for (let c = el.firstElementChild as HTMLElement | null; c; c = c.firstElementChild as HTMLElement | null) {
        const r = c.getBoundingClientRect();
        if (Math.abs(r.top - box.top) > 1 || r.width < box.width - 2) break;
        const cc = getComputedStyle(c).backgroundColor;
        if (solid(cc)) color = cc;
      }
      return color;
    }

    // Дараагийн аль нэг хэсэг дэлгэцийг бүтэн бүрхсэн үү (тэгвэл контурыг зогсооно)
    function fullyCovered(layer: HTMLElement, vh: number) {
      for (let n = layer.nextElementSibling; n; n = n.nextElementSibling) {
        const r = n.getBoundingClientRect();
        if (r.top <= 0 && r.bottom >= vh) return true;
      }
      return false;
    }

    function update() {
      if (!stack.on) return;
      const vh = innerHeight;
      layers.forEach((layer) => {
        // Явц нь давхарга наалдсаны дараа дараагийн хэсэг түүнийг хэр бүрхсэнээр тооцогдоно
        const h = layer.offsetHeight;
        const stuckBottom = Math.min(0, vh - h) + h;
        const span = Math.min(h, vh);
        const p = clamp((stuckBottom - next(layer).getBoundingClientRect().top) / span, 0, 1);
        layer.style.setProperty('--p', p.toFixed(3));
        // Ууссан долгионы байрлал: дараагийн хэсгийн дээд ирмэг, давхаргын (жижгэрсэн) координатаар
        const r = layer.getBoundingClientRect();
        const s = r.height / h || 1;
        layer.style.setProperty('--edge', ((next(layer).getBoundingClientRect().top - r.top) / s).toFixed(1) + 'px');
        const covered = fullyCovered(layer, vh);
        if (covered !== stack.covered.has(layer)) {
          if (covered) stack.covered.add(layer);
          else { stack.covered.delete(layer); stack.wakeAll(); }
        }
      });
    }

    function measure() {
      stack.on = !!(motion && mq.matches);
      root.classList.toggle('stack-on', stack.on);
      layers.forEach((layer) => {
        if (stack.on) {
          // Дэлгэцээс өндөр давхарга доод ирмэгээрээ наалдана: агуулга бүтэн харагдана
          layer.style.setProperty('--stick-top', Math.min(0, innerHeight - layer.offsetHeight) + 'px');
          // Долгио нь дараагийн хэсгийн дээд ирмэгийн өнгөөр будагдана (тунгалаг бол хуудасны өнгө)
          const bg = topColor(next(layer));
          if (bg) layer.style.setProperty('--wave-color', bg);
          else layer.style.removeProperty('--wave-color');
        } else {
          layer.style.removeProperty('--stick-top');
          layer.style.removeProperty('--p');
          layer.style.removeProperty('--edge');
          layer.style.removeProperty('--wave-color');
          stack.covered.delete(layer);
        }
      });
      update();
    }

    // Keyboard фокус бүрхэгдсэн давхарга дотор очвол (WCAG 2.4.11) тэр давхаргыг
    // бүрэн харагдах байрлал руу шууд scroll хийнэ. Хулганаар дарахад хуудас үсрэхгүй.
    let revealTimer = 0;
    function isObscured(el: HTMLElement) {
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) return true;
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !hit || !el.contains(hit);
    }
    function revealIn(el: HTMLElement, layer: HTMLElement) {
      if (!isObscured(el)) return;
      const vh = innerHeight;
      const h = layer.offsetHeight;
      const stickTop = Math.min(0, vh - h);
      const covered = stickTop + h - next(layer).getBoundingClientRect().top;
      let o = 0;
      for (let n: HTMLElement | null = el; n && n !== layer; n = n.offsetParent as HTMLElement | null) o += n.offsetTop;
      const y = stickTop + o;
      const extra = Math.max(0, 24 - y);
      if (covered <= 0 && extra === 0) return;
      window.scrollTo({ top: Math.max(0, scrollY - Math.max(0, covered) - extra), behavior: 'instant' });
    }
    function onFocusIn(e: FocusEvent) {
      if (!stack.on) return;
      const el = e.target as HTMLElement;
      if (!el.matches || !el.matches(':focus-visible')) return;
      const layer = el.closest<HTMLElement>('.stack-layer');
      if (!layer || layers.indexOf(layer) === -1) return;
      clearTimeout(revealTimer);
      let done = false;
      const run = () => {
        if (done) return;
        done = true;
        clearTimeout(revealTimer);
        window.removeEventListener('scrollend', run);
        if (document.activeElement === el) revealIn(el, layer);
      };
      window.addEventListener('scrollend', run);
      revealTimer = window.setTimeout(run, 600);
    }

    document.addEventListener('focusin', onFocusIn);
    const offScroll = onScroll(update);
    const offResize = onResize(measure);
    mq.addEventListener('change', measure);
    window.addEventListener('load', measure);
    // Accordion, FAQ нээгдэхэд өндөр өөрчлөгдөнө
    const ro = new ResizeObserver(() => requestAnimationFrame(measure));
    layers.forEach((l) => ro.observe(l));
    measure();

    return () => {
      document.removeEventListener('focusin', onFocusIn);
      offScroll();
      offResize();
      mq.removeEventListener('change', measure);
      window.removeEventListener('load', measure);
      ro.disconnect();
      clearTimeout(revealTimer);
      stack.on = false;
      root.classList.remove('stack-on');
    };
  }, []);

  return null;
}
