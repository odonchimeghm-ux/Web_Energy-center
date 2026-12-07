// Хуучин хуудсуудын (hicheel, minii-hicheel, nevtreh) cal.com цаг захиалгын popup.
// React хуудсанд ижил ажлыг components/site/CalButton.tsx хийнэ.
// data-cal-link бүхий товч дарахад cal.com-ын цаг захиалгын цонх хуудсан дээрээ нээгдэнэ.
// Скрипт ачаалагдаагүй үед товч href-ээрээ cal.com хуудсыг шинэ цонхонд нээнэ.
// Зөвлөгөөний цаг захиалагдмагц нүүр хуудас руу шилжиж, тэнд сагсны цонхоор төлбөр (Byl) төлнө
// (хадгалах түлхүүр, хэлбэр нь lib/consult-booking.ts-тэй ижил).
(function () {
  'use strict';

  var buttons = document.querySelectorAll('[data-cal-link][data-cal-namespace]');
  if (!buttons.length) return;

  // Cal.com-ын өгсөн ачаалагч
  (function (C, A, L) { var p = function (a, ar) { a.q.push(ar); }; var d = C.document; C.Cal = C.Cal || function () { var cal = C.Cal; var ar = arguments; if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; d.head.appendChild(d.createElement('script')).src = A; cal.loaded = true; } if (ar[0] === L) { var api = function () { p(api, arguments); }; var namespace = ar[1]; api.q = api.q || []; if (typeof namespace === 'string') { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ['initNamespace', namespace]); } else p(cal, ar); return; } p(cal, ar); }; })(window, 'https://app.cal.com/embed/embed.js', 'init');

  var Cal = window.Cal;

  // Цаг захиалагдлаа → хадгалаад нүүр хуудас руу (зөвлөгөөний төрлийг тэнд сагсанд сонгуулна)
  function onBooked(e) {
    var data = e && e.detail && e.detail.data;
    if (!data || !data.startTime) return;
    try { sessionStorage.setItem('energy-consult-booking', JSON.stringify({ start: data.startTime, product: null })); } catch (err) { /* хувийн горим */ }
    window.location.href = '/';
  }

  Array.prototype.forEach.call(buttons, function (btn) {
    var ns = btn.getAttribute('data-cal-namespace');
    // Cal.ns нь анхны Cal('init') дуудлагаар үүснэ
    if (!(Cal.ns && Cal.ns[ns])) {
      Cal('init', ns, { origin: 'https://app.cal.com' });
      Cal.ns[ns]('ui', { hideEventTypeDetails: false, layout: 'month_view' });
      if (btn.hasAttribute('data-cal-pay')) {
        Cal.ns[ns]('on', { action: 'bookingSuccessfulV2', callback: onBooked });
      }
    }
    // embed.js ачаалагдмагц Cal.version гарна: тэгвэл popup нээгдэх тул шинэ цонх хэрэггүй
    btn.addEventListener('click', function (e) {
      if (window.Cal && window.Cal.version) e.preventDefault();
    });
  });

  Cal.config = Cal.config || {};
  Cal.config.forwardQueryParams = true;
})();
