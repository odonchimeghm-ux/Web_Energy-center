// /cart-catalog.js — хараахан шилжүүлээгүй хуудсуудад (public/hicheel.html г.м., public/cart.js)
// каталогийг (мэдээллийн сангийн нэр, тайлбар, үнэтэй) хуучин window.CART_CATALOG хэлбэрээр
// өгнө. M4 шатанд тэдгээр хуудас шилжмэгц энэ файлыг устгана.
import { getCatalog } from '@/lib/products';
import { DELIVERY_FEE } from '@/lib/catalog';

// Уулзалтын огноо өнгөрөх, үнэ өөрчлөгдөхөд шинэчлэгдэхийн тулд минут тутам дахин үүсгэнэ
export const revalidate = 60;

export async function GET() {
  // JSON.stringify нь meeting.variants getter-ийг тухайн үеийн огноогоор бөглөнө
  // Хүргэлтийн төлбөр (сагсанд ном байвал нэг удаа) — public/cart.js
  const js = `window.CART_CATALOG = ${JSON.stringify(await getCatalog())};\nwindow.CART_DELIVERY_FEE = ${DELIVERY_FEE};\n`;
  return new Response(js, {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' }
  });
}
