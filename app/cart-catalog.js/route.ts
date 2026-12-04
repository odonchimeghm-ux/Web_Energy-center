// /cart-catalog.js — хараахан шилжүүлээгүй хуудсуудад (public/hicheel.html г.м., public/cart.js)
// lib/catalog.ts-ийг хуучин window.CART_CATALOG хэлбэрээр өгнө. M4 шатанд тэдгээр хуудас
// шилжмэгц энэ файлыг устгана.
import { CATALOG } from '@/lib/catalog';

// Уулзалтын огноо өнгөрөхөд шинэчлэгдэхийн тулд 10 минут тутам дахин үүсгэнэ
export const revalidate = 600;

export function GET() {
  // JSON.stringify нь meeting.variants getter-ийг тухайн үеийн огноогоор бөглөнө
  const js = `window.CART_CATALOG = ${JSON.stringify(CATALOG)};\n`;
  return new Response(js, {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' }
  });
}
