// /cart-catalog.js — хараахан шилжүүлээгүй хуудсуудад (public/hicheel.html г.м., public/cart.js)
// каталогийг (мэдээллийн сангийн нэр, тайлбар, үнэтэй) хуучин window.CART_CATALOG хэлбэрээр
// өгнө. M4 шатанд тэдгээр хуудас шилжмэгц энэ файлыг устгана.
import { getCatalog, isShopOpen } from '@/lib/products';
import { DELIVERY_FEE } from '@/lib/catalog';

// Уулзалтын огноо өнгөрөх, үнэ өөрчлөгдөхөд шинэчлэгдэхийн тулд минут тутам дахин үүсгэнэ
export const revalidate = 60;

export async function GET() {
  // JSON.stringify нь meeting.variants getter-ийг тухайн үеийн огноогоор бөглөнө
  // Хүргэлтийн төлбөр (сагсанд ном байвал нэг удаа) — public/cart.js
  let js = `window.CART_CATALOG = ${JSON.stringify(await getCatalog())};\nwindow.CART_DELIVERY_FEE = ${DELIVERY_FEE};\n`;
  // Дэлгүүр түр хаалттай: хуучин хуудсуудын «Дэлгүүр» холбоосыг нууна (public/cart.css .shop-closed)
  if (!(await isShopOpen())) js += "document.documentElement.classList.add('shop-closed');\n";
  return new Response(js, {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' }
  });
}
