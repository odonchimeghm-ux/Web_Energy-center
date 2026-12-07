// Сайтын хөдөлгөөний нийтлэг туслах (хуучин site.js-ийн window.Site).
// Зөвхөн хөтөч дээр, компонентын useEffect дотроос дуудагдана.

export function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

/** <head> скрипт нэмдэг: IntersectionObserver байгаа ба хөдөлгөөн зөвшөөрсөн үед */
export function revealOn() {
  return document.documentElement.classList.contains('reveal-on');
}
export function motionOK() {
  return matchMedia('(prefers-reduced-motion: no-preference)').matches;
}
export function hasIO() {
  return 'IntersectionObserver' in window;
}

/* Нэг scroll/resize давталт: бүртгэгдсэн функцуудыг rAF-аар дуудна */
const scrollTasks = new Set<() => void>();
const resizeTasks = new Set<() => void>();
let ticking = false;
let listening = false;

function runScroll() {
  ticking = false;
  scrollTasks.forEach((fn) => fn());
}
export function requestScroll() {
  if (!ticking) { ticking = true; requestAnimationFrame(runScroll); }
}
function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', () => {
    resizeTasks.forEach((fn) => fn());
    requestScroll();
  });
}
export function onScroll(fn: () => void) {
  listen();
  scrollTasks.add(fn);
  return () => { scrollTasks.delete(fn); };
}
export function onResize(fn: () => void) {
  listen();
  resizeTasks.add(fn);
  return () => { resizeTasks.delete(fn); };
}

/** Элемент харагдах үед нэг удаа cb-г дуудна. Цуцлах функц буцаана. */
export function onceVisible(el: Element, cb: () => void, options?: IntersectionObserverInit) {
  if (!hasIO()) { cb(); return () => {}; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { io.disconnect(); cb(); }
    });
  }, options || { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });
  io.observe(el);
  return () => io.disconnect();
}

/* Давхарлалтын төлөв: контур нь өөрийн давхарга бүрэн бүрхэгдсэн үед зогсоно */
export const stack = {
  on: false,
  covered: new WeakSet<Element>(),
  wakers: new Set<() => void>(),
  wakeAll() { stack.wakers.forEach((fn) => fn()); }
};
