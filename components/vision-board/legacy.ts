// Өмнөх (бие даасан) Vision Board аппын энэ хөтөч дэх өгөгдөл. Зөвхөн хэрэглэгч зөвшөөрсний дараа уншиж импортолно,
// хуучин өгөгдлийг устгахгүй. Өөр хөтөч, file:// хуудсын өгөгдлийг уншиж чадахгүй — тэрийг JSON файлаар оруулна.
const KEY = 'alham2_local', DB = 'oorchlolt-ireedui-img';
const done = (uid: string) => 'vb-legacy:' + uid;

export function hasLegacy(uid: string) {
  try {
    if (localStorage.getItem('vb-legacy') || localStorage.getItem(done(uid))) return false;
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    return !!(s && (s.wishes?.length || s.collage?.length || s.gallery?.length));
  } catch { return false; }
}
/** imported: энэ төхөөрөмжийн хуучин өгөгдөл нэг бүртгэлд орсон → өөр хэрэглэгчээс дахин асуухгүй */
export function markLegacy(uid: string, imported: boolean) {
  try { localStorage.setItem(imported ? 'vb-legacy' : done(uid), '1'); } catch { /* хувийн горим */ }
}
export async function readLegacy(): Promise<{ state: Record<string, unknown>; images: Record<string, string> }> {
  const state = JSON.parse(localStorage.getItem(KEY) || '{}');
  const images = await new Promise<Record<string, string>>((resolve) => {
    const out: Record<string, string> = {};
    try {
      const q = indexedDB.open(DB);
      q.onupgradeneeded = () => q.transaction?.abort(); // сан байхгүй байсан: шинээр үүсгэхгүй
      q.onerror = () => resolve(out);
      q.onsuccess = () => {
        const db = q.result;
        if (!db.objectStoreNames.contains('img')) { db.close(); return resolve(out); }
        const c = db.transaction('img').objectStore('img').openCursor();
        c.onsuccess = () => { const k = c.result; if (k) { if (typeof k.value === 'string') out[String(k.key)] = k.value; k.continue(); } else { db.close(); resolve(out); } };
        c.onerror = () => { db.close(); resolve(out); };
      };
    } catch { resolve(out); }
  });
  return { state, images };
}

/** Аль ч зургийг (data: хаяг) хадгалах JPEG болгоно */
export function toJpeg(src: string): Promise<Blob | null> {
  if (!/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(src)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1200 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(im.width * k)); cv.height = Math.max(1, Math.round(im.height * k));
      const x = cv.getContext('2d')!;
      x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
      cv.toBlob(resolve, 'image/jpeg', 0.85);
    };
    im.onerror = () => resolve(null);
    im.src = src;
  });
}
