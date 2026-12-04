// Сагсанд нэмж болох бүтээгдэхүүн, үйлчилгээ.
// Нэг файлыг хөтөч (window.CART_CATALOG) болон сервер (api/, require) хоёулаа уншина.
// Үнийг сервер энэ файлаас дахин тооцдог тул хөтөч талаас өөрчлөх боломжгүй.
(function (root, factory) {
  var catalog = factory();
  if (typeof module === 'object' && module.exports) module.exports = catalog;
  else root.CART_CATALOG = catalog;
})(this, function () {
  // Бүлгийн уулзалт: сар бүрийн сүүлийн бямба 07:00–08:30 (Улаанбаатарын цаг, UTC+8).
  // Уулзалт дуусмагц (08:30) жагсаалтаас гарна. lib/meeting-dates.ts-тэй ижил дүрэм —
  // нэгийг нь өөрчилбөл нөгөөг нь хамт өөрчил.
  function meetingDates() {
    var now = Date.now();
    var ub = new Date(now + 8 * 3600 * 1000);
    var y = ub.getUTCFullYear(), m = ub.getUTCMonth(), list = [];
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    while (list.length < 3) {
      var last = new Date(Date.UTC(y, m + 1, 0));
      var d = last.getUTCDate() - ((last.getUTCDay() + 1) % 7);
      if (Date.UTC(y, m, d, 0, 30) > now) list.push(y + '.' + pad(m + 1) + '.' + pad(d) + ' · Бямба · 07:00–08:30');
      m += 1;
      if (m > 11) { m = 0; y += 1; }
    }
    return list;
  }

  return {
    book: {
      name: 'Мэдрэлийн тогтолцоогоо чадавхжуулах нь',
      meta: 'Ном · Б. Болормаа · Хүргэлттэй',
      short: 'Ном',
      price: 39000,
      max: 10
    },
    training: {
      name: 'Амьсгалын хүч — онлайн сургалт',
      meta: 'Тайвшруулах амьсгалын 8 арга · 7 хоног',
      short: 'Сургалт',
      price: 49000,
      max: 1
    },
    meeting: {
      name: 'Номтой терапи — бүлгийн уулзалт',
      meta: '90 минут · Нэг хүний төлбөр',
      short: 'Номтой терапи',
      price: 29000,
      max: 8,
      // Огноог дуудах бүрт шинээр тооцно (хуудасны #m-date сонголттой ижил)
      get variants() { return meetingDates(); }
    },
    'consult-individual': {
      name: 'Ганцаарчилсан зөвлөгөө',
      meta: 'Нэг уулзалт · 60–90 минут',
      short: 'Ганцаарчилсан зөвлөгөө',
      price: 150000,
      max: 10,
      note: 'Уулзах цагийг төлбөр баталгаажсаны дараа утсаар тохирно.'
    },
    'consult-couple': {
      name: 'Гэр бүл (хосын) зөвлөгөө',
      meta: 'Хоёр хүн хамтдаа · 90–120 минут',
      short: 'Хосын зөвлөгөө',
      price: 250000,
      max: 10,
      note: 'Уулзах цагийг төлбөр баталгаажсаны дараа утсаар тохирно.'
    },
    'consult-teen': {
      name: 'Өсвөр насныханд зориулсан зөвлөгөө (14–17 нас)',
      meta: 'Нэг уулзалт · 60–90 минут',
      short: 'Өсвөр насны зөвлөгөө',
      price: 150000,
      max: 10,
      note: 'Уулзах цагийг төлбөр баталгаажсаны дараа утсаар тохирно.'
    }
  };
});
