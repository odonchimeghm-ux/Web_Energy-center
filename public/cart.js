// Сагс: бүх хуудсанд ажиллана. Агуулга нь localStorage-д хадгалагдаж, хуудас хооронд дамжина.
// Төлбөр: /api/checkout (Byl checkout) → хөтөч byl.mn руу шилжинэ → төлсний дараа
// /tolbor/amjilttai руу буцна, цуцалбал энэ хуудас руу ?tolbor=tsutsalsan-тай буцаж сагс
// автоматаар нээгдэн «Төлбөр цуцлагдлаа» гэж мэдэгдэнэ (сагс, мэдээлэл хадгалагдсан).
// Byl тохируулагдаагүй эсвэл сервер байхгүй үед утас, имэйлээр захиалах сонголт гарна.
// components/cart/CartDrawer.tsx-тэй ижил ажиллана (алхмын зам, талбар бүрийн алдаа,
// дүнтэй төлөх товч, цуцалсны мэдэгдэл — Дон Норманы зарчмаар).
// JS ажиллахгүй үед сагсны товчнууд нуугдмал хэвээр, хуучин "утсаар захиалах" холбоосууд ажиллана.
(function () {
  'use strict';

  var CATALOG = window.CART_CATALOG;
  if (!CATALOG || !window.HTMLDialogElement) return;

  var STORAGE_KEY = 'energy-cart-v1';
  // Цуцлаад буцаж ирэхэд дахин бичүүлэхгүйн тулд (CartDrawer.tsx-тэй ижил түлхүүр)
  var CUSTOMER_KEY = 'energy-cart-customer';
  var CANCEL_PARAM = 'tolbor';
  // Хүргэлтийн төлбөр: сагсанд ном байвал нэг удаа (lib/catalog.ts DELIVERY_FEE, /cart-catalog.js өгнө)
  var DELIVERY_FEE = window.CART_DELIVERY_FEE || 0;
  var DELIVERY_NAME = 'Хүргэлт';
  var PHONE = '88116562';
  var EMAIL = 'Motakenergy@gmail.com';
  var FIELDS = ['name', 'phone', 'email', 'address'];
  var STEPS = ['Сагс', 'Мэдээлэл', 'Төлбөр', 'Баталгаажилт'];
  var root = document.documentElement;

  var ICON_CHECK = '<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.5 5.5 10.5 11.5 3.5"/></svg>';
  var ICON_ALERT = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M8 4.8v3.6M8 11.1v.1"/></svg>';
  var ICON_OUT = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5"/></svg>';
  var ICON_LOCK = '<svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>';
  var SPINNER = '<svg class="cart-spinner" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

  function money(n) { return n.toLocaleString('en-US') + '₮'; }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /* ---------- Төлөв ---------- */
  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(data) ? data.filter(function (l) {
        var p = CATALOG[l.id];
        return p && !p.closed && Number.isInteger(l.qty) && l.qty > 0 && (!p.variants || p.variants.indexOf(l.variant) !== -1);
      }) : [];
    } catch (e) { return []; }
  }
  var items = load();

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (e) { /* хувийн горим */ }
    render();
  }
  function keyOf(id, variant) { return id + '|' + (variant || ''); }
  function find(id, variant) {
    for (var i = 0; i < items.length; i++) if (keyOf(items[i].id, items[i].variant) === keyOf(id, variant)) return i;
    return -1;
  }
  // Сагсны агуулгаас хамаарах шаардлага (lib/customer.ts-ийн needsOf-той ижил):
  // ном (fulfil: delivery) → хүргэлтийн хаяг, бусад (fulfil: email) → имэйл заавал
  function needs() {
    var kinds = items.map(function (l) { return CATALOG[l.id].fulfil; });
    return { email: kinds.indexOf('email') !== -1, address: kinds.indexOf('delivery') !== -1 };
  }
  function count() { return items.reduce(function (s, l) { return s + l.qty; }, 0); }
  // Бэлэг (gift) ганцаараа бол хүргэлт үнэгүй (lib/catalog.ts deliveryFee)
  function delivery() {
    return items.some(function (l) { return CATALOG[l.id].fulfil === 'delivery' && !CATALOG[l.id].gift; }) ? DELIVERY_FEE : 0;
  }
  // Зөвхөн үнэгүй бэлэг: Byl-гүйгээр шууд хүлээн авна
  function isFree() { return items.length > 0 && total() === 0; }
  var GIFT_TEXT = (CATALOG['gift-journal'] || {}).after || '';
  function total() { return items.reduce(function (s, l) { return s + CATALOG[l.id].price * l.qty; }, 0) + delivery(); }

  // Cal.com-оор захиалсан цагтай зөвлөгөө нэг мөрөнд 1 (lib/catalog.ts maxQty)
  function maxOf(product, variant) { return product.booking && variant ? 1 : product.max; }

  function add(id, variant) {
    var product = CATALOG[id];
    var i = find(id, variant);
    if (i === -1) items.push({ id: id, variant: variant || '', qty: 1 });
    else items[i].qty = Math.min(maxOf(product, variant), items[i].qty + 1);
    save();
  }
  function setQty(index, qty) {
    var product = CATALOG[items[index].id];
    if (qty < 1) items.splice(index, 1);
    else items[index].qty = Math.min(maxOf(product, items[index].variant), qty);
    save();
  }

  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) { items = load(); render(); }
  });

  /* ---------- Дэлгэц уншигчид мэдэгдэх ---------- */
  var live = el('p', 'sr-only');
  live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  function announce(text) { live.textContent = ''; setTimeout(function () { live.textContent = text; }, 50); }

  /* ---------- Сагсны цонх ---------- */
  // Талбар: шошго, оролт, алдаа (оролтын доор), тайлбар
  function field(name, label, input, hint) {
    return '<div class="cart-field" data-field="' + name + '">' +
      '<label for="cart-' + name + '" data-label>' + label + '</label>' + input +
      '<p class="cart-field-error" id="cart-' + name + '-error" hidden></p>' +
      '<p class="cart-hint" id="cart-' + name + '-hint" data-hint>' + (hint || '') + '</p>' +
    '</div>';
  }
  var REQ = ' <span aria-hidden="true">*</span>';

  var dialog = el('dialog', 'cart-drawer');
  dialog.id = 'cart-drawer';
  dialog.setAttribute('aria-labelledby', 'cart-title');
  dialog.innerHTML =
    '<div class="cart-head">' +
      '<h2 class="cart-title" id="cart-title">Сагс</h2>' +
      '<button class="cart-close" type="button" aria-label="Хаах">' +
        '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3 3 15"/></svg>' +
      '</button>' +
    '</div>' +

    '<div class="cart-view" data-view="cart">' +
      '<div class="cart-body">' +
        '<ol class="cart-steps" aria-label="Захиалгын алхам">' +
          STEPS.map(function (label) {
            return '<li><span class="cart-step-dot" aria-hidden="true"></span><span class="cart-step-label">' + label + '<span class="sr-only"></span></span></li>';
          }).join('') +
        '</ol>' +
        '<div class="cart-notice" role="status" hidden>' +
          '<span aria-hidden="true">↩</span>' +
          '<p><strong>Төлбөр цуцлагдлаа.</strong><span data-notice-text></span></p>' +
        '</div>' +
        '<ul class="cart-items"></ul>' +
        '<div class="cart-empty">' +
          '<p>Сагс хоосон байна.</p>' +
          '<p class="cart-empty-links"><a href="delguur.html">Дэлгүүр</a><a href="surgalt.html">Сургалт</a><a href="uulzalt.html">Номтой терапи</a><a href="index.html#services">Зөвлөгөө</a></p>' +
        '</div>' +
        '<form class="cart-form" id="cart-form" novalidate>' +
          '<div><p class="cart-form-title">Захиалагчийн мэдээлэл</p>' +
            '<p class="cart-hint"><span aria-hidden="true">*</span> тэмдэгтэй талбарыг заавал бөглөнө.</p></div>' +
          field('name', 'Овог нэр' + REQ,
            '<input id="cart-name" name="name" type="text" autocomplete="name" maxlength="60" required>') +
          field('phone', 'Утасны дугаар' + REQ,
            '<input id="cart-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="16" required>',
            '8 оронтой дугаар') +
          field('email', 'Имэйл (заавал биш)',
            '<input id="cart-email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="80">') +
          field('address', 'Хүргэлтийн хаяг' + REQ,
            '<textarea id="cart-address" name="address" rows="3" autocomplete="street-address" maxlength="300"></textarea>',
            'Дүүрэг, хороо, байр, орц, тоот. Энэ хаягаар хүргэнэ.') +
          '<p class="cart-error" role="alert" hidden></p>' +
        '</form>' +
      '</div>' +
      '<div class="cart-foot">' +
        '<p class="cart-delivery" data-cart-delivery hidden><span>' + DELIVERY_NAME + '</span><strong data-cart-delivery-amount></strong></p>' +
        '<p class="cart-total"><span>Нийт дүн</span><strong data-cart-total>0₮</strong></p>' +
        '<button class="cart-btn" type="submit" form="cart-form" data-cart-submit aria-describedby="cart-pay-note"></button>' +
        '<p class="cart-fine cart-pay-note" id="cart-pay-note">' + ICON_LOCK +
          '<span>Byl-ийн аюулгүй төлбөрийн хуудас нээгдэнэ. QPay-ээр төлсний дараа энэ сайт руу автоматаар буцна.</span></p>' +
      '</div>' +
    '</div>' +

    '<div class="cart-view" data-view="gift" hidden>' +
      '<div class="cart-body cart-message" role="status">' +
        '<span class="cart-gift-check" aria-hidden="true">' + ICON_CHECK + '</span>' +
        '<p class="cart-message-title" data-gift-text></p>' +
      '</div>' +
      '<div class="cart-foot">' +
        '<button class="cart-btn" type="button" data-close>Хаах</button>' +
      '</div>' +
    '</div>' +

    '<div class="cart-view" data-view="offline" hidden>' +
      '<div class="cart-body cart-message">' +
        '<p class="cart-message-title" data-offline-title></p>' +
        '<p>Захиалгаа утсаар эсвэл имэйлээр илгээнэ үү. Төлбөрийн мэдээллийг бид тантай тохирно.</p>' +
        '<p class="cart-pay-amount">Нийт дүн <strong data-offline-amount></strong></p>' +
      '</div>' +
      '<div class="cart-foot">' +
        '<a class="cart-btn" href="tel:+976' + PHONE + '">' + PHONE + ' руу залгах</a>' +
        '<a class="cart-btn cart-btn-outline" data-offline-mail href="mailto:' + EMAIL + '">Имэйлээр захиалах</a>' +
        '<button class="cart-link" type="button" data-back>Сагс руу буцах</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(dialog);

  var $ = function (sel) { return dialog.querySelector(sel); };
  var list = $('.cart-items');
  var empty = $('.cart-empty');
  var form = $('.cart-form');
  var errorBox = $('.cart-error');
  var submitBtn = $('[data-cart-submit]');
  var steps = $('.cart-steps');
  var notice = $('.cart-notice');
  var views = dialog.querySelectorAll('.cart-view');

  var busy = false;
  var cancelled = false;
  var tried = false; // илгээх оролдлого хийсэн эсэх (үүнээс хойш алдааг шууд харуулна)
  var touched = {}; // бөглөөд гарсан талбарууд

  function showView(name) {
    views.forEach(function (v) { v.hidden = v.dataset.view !== name; });
  }

  /* Алхмын зам: current — одоогийн алхам (0–3), warn — асуудалтай (цуцалсан) */
  function renderSteps(current, warn) {
    steps.querySelectorAll('li').forEach(function (li, i) {
      var done = i < current;
      var active = i === current;
      li.className = (done ? 'is-done' : active ? (warn ? 'is-active is-warn' : 'is-active') : '') + (i > 0 && i <= current ? ' is-reached' : '');
      if (active) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.querySelector('.cart-step-dot').innerHTML = done ? ICON_CHECK : active && warn ? '!' : String(i + 1);
      li.querySelector('.sr-only').textContent = done ? ' — дууссан' : active ? ' — одоогийн алхам' : '';
    });
  }

  function renderSubmit() {
    submitBtn.disabled = busy;
    var free = isFree();
    submitBtn.innerHTML = busy
      ? SPINNER + (free ? 'Илгээж байна…' : 'Төлбөрийн хуудас нээгдэж байна…')
      : free ? 'Бэлгээ авах' : '<span class="cart-btn-amount">' + money(total()) + ' төлөх</span>' + ICON_OUT;
    $('#cart-pay-note').hidden = free;
    if (free) submitBtn.removeAttribute('aria-describedby'); else submitBtn.setAttribute('aria-describedby', 'cart-pay-note');
    renderSteps(busy ? 2 : 1, cancelled);
  }

  function render() {
    var n = count();
    document.querySelectorAll('.cart-toggle').forEach(function (btn) {
      btn.querySelector('.cart-count').textContent = n;
      btn.classList.toggle('has-items', n > 0);
      btn.setAttribute('aria-label', n ? 'Сагс, ' + n + ' бараа' : 'Сагс хоосон');
    });

    list.textContent = '';
    items.forEach(function (line, index) {
      var p = CATALOG[line.id];
      var li = el('li', 'cart-item');
      var info = el('div', 'cart-item-info');
      info.appendChild(el('p', 'cart-item-name', p.name));
      info.appendChild(el('p', 'cart-item-meta', line.variant || p.meta));
      if (p.note) info.appendChild(el('p', 'cart-item-note', p.note));

      var side = el('div', 'cart-item-side');
      side.appendChild(el('p', 'cart-item-price', money(p.price * line.qty)));
      var qty = el('div', 'cart-qty');
      var minus = el('button', 'cart-qty-btn', '−');
      minus.type = 'button';
      minus.setAttribute('aria-label', p.short + ': тоог хасах');
      minus.addEventListener('click', function () { setQty(index, line.qty - 1); });
      var value = el('span', 'cart-qty-value', String(line.qty));
      value.setAttribute('aria-label', 'Тоо ширхэг ' + line.qty);
      var plus = el('button', 'cart-qty-btn', '+');
      plus.type = 'button';
      plus.disabled = line.qty >= maxOf(p, line.variant);
      plus.setAttribute('aria-label', p.short + ': тоог нэмэх');
      plus.addEventListener('click', function () { setQty(index, line.qty + 1); });
      qty.appendChild(minus); qty.appendChild(value); qty.appendChild(plus);
      side.appendChild(qty);
      var remove = el('button', 'cart-remove', 'Хасах');
      remove.type = 'button';
      remove.setAttribute('aria-label', p.short + ': сагснаас хасах');
      remove.addEventListener('click', function () { setQty(index, 0); announce(p.short + ' сагснаас хасагдлаа.'); });
      side.appendChild(remove);

      li.appendChild(info);
      li.appendChild(side);
      list.appendChild(li);
    });

    empty.hidden = n > 0;
    form.hidden = n === 0;
    steps.hidden = n === 0;
    $('.cart-foot').hidden = n === 0;
    $('[data-cart-total]').textContent = money(total());
    $('[data-cart-delivery]').hidden = !delivery();
    $('[data-cart-delivery-amount]').textContent = money(delivery());

    // Сагсны агуулгаас хамаарах талбарууд
    var need = needs();
    $('[data-field="address"]').hidden = !need.address;
    // Үнэгүй бэлэгт имэйл хэрэггүй
    $('[data-field="email"]').hidden = isFree();
    $('[data-field="email"] [data-label]').innerHTML = need.email ? 'Имэйл' + REQ : 'Имэйл (заавал биш)';
    $('[data-field="email"] [data-hint]').textContent = need.email
      ? 'Захиалгын мэдээлэл, материал, линкийг энэ хаягаар илгээнэ.'
      : 'Бичвэл төлбөрийн баримт имэйлээр ирнэ.';
    $('[data-notice-text]').textContent = n > 0
      ? 'Сагс, мэдээлэл тань хадгалагдсан тул доорх товчоор дахин төлж болно.'
      : 'Сагс хоосон байна.';
    renderSubmit();
    renderErrors();
  }

  function open() {
    if (!dialog.open) {
      showView('cart');
      dialog.showModal();
      root.classList.add('cart-open');
    }
  }
  function close() { if (dialog.open) dialog.close(); }
  dialog.addEventListener('close', function () {
    root.classList.remove('cart-open');
    setCancelled(false);
  });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) close(); // ар талын бүрхүүл дээр дарахад
  });
  dialog.querySelectorAll('.cart-close, [data-close]').forEach(function (b) { b.addEventListener('click', close); });
  dialog.querySelectorAll('[data-back]').forEach(function (b) { b.addEventListener('click', function () { showView('cart'); }); });

  function setCancelled(value) {
    cancelled = value;
    notice.hidden = !value;
    renderSteps(busy ? 2 : 1, cancelled);
  }

  /* ---------- Header-ийн сагсны товч ---------- */
  document.querySelectorAll('.cart-toggle').forEach(function (btn) {
    btn.hidden = false;
    btn.addEventListener('click', open);
  });

  /* ---------- "Сагсанд нэмэх" товчнууд ---------- */
  // HTML-д hidden байгаа товчнуудыг гаргана. Даралтыг document дээр сонсдог тул
  // хуудас ачаалагдсаны дараа JS-ээр үүссэн товч ч ажиллана.
  // data-cart-open: нэмсний дараа сагсыг шууд нээнэ ("Худалдаж авах").
  document.querySelectorAll('[data-cart-add]').forEach(function (btn) {
    if (CATALOG[btn.getAttribute('data-cart-add')]) btn.hidden = false;
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-cart-add]');
    if (!btn) return;
    var id = btn.getAttribute('data-cart-add');
    if (!CATALOG[id]) return;

    var variant = '';
    var from = btn.getAttribute('data-cart-variant-from');
    if (from) {
      var select = document.querySelector(from);
      variant = select ? select.value : '';
      if (CATALOG[id].variants.indexOf(variant) === -1) variant = CATALOG[id].variants[0];
    }
    add(id, variant);
    if (btn.hasAttribute('data-cart-open')) { open(); return; }

    if (!btn.cartLabel) btn.cartLabel = btn.textContent;
    btn.textContent = 'Сагсанд нэмэгдлээ ✓';
    btn.classList.add('is-added');
    clearTimeout(btn.cartTimer);
    btn.cartTimer = setTimeout(function () { btn.textContent = btn.cartLabel; btn.classList.remove('is-added'); }, 1800);
    document.querySelectorAll('.cart-toggle').forEach(function (t) {
      t.classList.remove('is-bumped');
      void t.offsetWidth;
      t.classList.add('is-bumped');
    });
    announce(CATALOG[id].short + ' сагсанд нэмэгдлээ. Сагсанд ' + count() + ' бараа байна.');
  });

  /* ---------- Захиалагчийн мэдээлэл ---------- */
  function values() {
    var data = new FormData(form);
    var c = {};
    FIELDS.forEach(function (f) { c[f] = String(data.get(f) || '').trim(); });
    if (!needs().address) c.address = '';
    return c;
  }

  // Талбар бүрийн алдаа — lib/customer.ts-ийн customerErrors-той ижил бичиг
  function errorsOf(c) {
    var need = needs();
    var e = {};
    if (!c.name) e.name = 'Овог нэрээ бичнэ үү.';
    if (!c.phone) e.phone = 'Утасны дугаараа бичнэ үү.';
    else if (!/^\+?[\d\s-]{8,16}$/.test(c.phone)) e.phone = 'Утасны дугаар 8 оронтой тоо байна.';
    if (!c.email) {
      if (need.email) e.email = 'Имэйлээ бичнэ үү — мэдээллийг энэ хаягаар илгээнэ.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) e.email = 'Имэйл хаягаа зөв бичнэ үү (жишээ нь name@gmail.com).';
    if (need.address) {
      if (!c.address) e.address = 'Хүргэлтийн хаягаа бичнэ үү.';
      else if (c.address.length < 8) e.address = 'Хаягаа дэлгэрэнгүй бичнэ үү: дүүрэг, хороо, байр, тоот.';
    }
    return e;
  }

  // Алдааг илгээх оролдлогын дараа, эсвэл бөглөөд гарсан талбарт л харуулна (хоосон талбарт эрт загнахгүй)
  function renderErrors() {
    var c = values();
    var e = errorsOf(c);
    FIELDS.forEach(function (f) {
      var show = (tried || (touched[f] && c[f] !== '')) ? e[f] : '';
      var input = form.elements[f];
      var box = $('#cart-' + f + '-error');
      box.innerHTML = show ? ICON_ALERT + '<span></span>' : '';
      if (show) box.querySelector('span').textContent = show;
      box.hidden = !show;
      if (show) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      input.setAttribute('aria-describedby', (show ? 'cart-' + f + '-error ' : '') + 'cart-' + f + '-hint');
    });
    return e;
  }

  function showServerError(text) {
    errorBox.textContent = text;
    errorBox.hidden = !text;
  }

  // Утас: зөвхөн тоо, +, зай, зураас бичигдэнэ (хязгаарлалт)
  form.elements.phone.addEventListener('input', function () {
    var v = this.value.replace(/[^\d+\s-]/g, '');
    if (v !== this.value) this.value = v;
  });
  form.addEventListener('input', function () { showServerError(''); renderErrors(); });
  FIELDS.forEach(function (f) {
    form.elements[f].addEventListener('blur', function () { touched[f] = true; renderErrors(); });
  });

  // Өмнө бөглөсөн мэдээлэл (цуцлаад буцаж ирсэн г.м.)
  try {
    var saved = JSON.parse(sessionStorage.getItem(CUSTOMER_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      FIELDS.forEach(function (f) { if (typeof saved[f] === 'string') form.elements[f].value = saved[f]; });
    }
  } catch (e) { /* хувийн горим */ }

  /* ---------- Захиалга ба төлбөр ---------- */
  var customer = null;

  function showOffline(title) {
    $('[data-offline-title]').textContent = title;
    $('[data-offline-amount]').textContent = money(total());
    var lines = items.map(function (l) {
      var p = CATALOG[l.id];
      return '- ' + p.name + (l.variant ? ' (' + l.variant + ')' : '') + ' × ' + l.qty + ' — ' + money(p.price * l.qty);
    });
    if (delivery()) lines.push('- ' + DELIVERY_NAME + ' — ' + money(delivery()));
    var body = ['Сайн байна уу, дараах захиалгыг өгье:', ''].concat(lines, [
      '', 'Нийт: ' + money(total()), '',
      'Овог нэр: ' + customer.name, 'Утас: ' + customer.phone
    ]);
    if (customer.email) body.push('Имэйл: ' + customer.email);
    if (customer.address) body.push('Хүргэлтийн хаяг: ' + customer.address);
    $('[data-offline-mail]').href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent('Захиалга — Энержи сэтгэл зүйн төв') +
      '&body=' + encodeURIComponent(body.join('\n'));
    showView('offline');
  }

  function setBusy(value) {
    busy = value;
    renderSubmit();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    tried = true;
    setCancelled(false);
    var errs = renderErrors();
    var bad = FIELDS.filter(function (f) { return errs[f]; });
    if (bad.length) {
      announce(bad.length === 1 ? errs[bad[0]] : bad.length + ' талбарыг засна уу. ' + errs[bad[0]]);
      form.elements[bad[0]].focus();
      return;
    }
    customer = values();
    try { sessionStorage.setItem(CUSTOMER_KEY, JSON.stringify(customer)); } catch (err) { /* хувийн горим */ }
    showServerError('');
    setBusy(true);
    announce(isFree() ? 'Хүсэлтийг илгээж байна.' : 'Byl-ийн төлбөрийн хуудас нээгдэж байна.');

    // Нэвтэрсэн бол token-оо хамт илгээнэ (learn.js): аппын эрх тухайн бүртгэлд холбогдоно
    (window.learnAccessToken ? window.learnAccessToken() : Promise.resolve('')).then(function (token) {
      var headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = 'Bearer ' + token;
      return fetch('/api/checkout', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        items: items.map(function (l) { return { id: l.id, variant: l.variant, qty: l.qty }; }),
        customer: customer,
        // Цуцалбал энэ хуудас руу буцна
        return_path: location.pathname + location.search
      })
      });
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { status: res.status, data: data }; });
    }).then(function (r) {
      // Үнэгүй бэлэг хүлээн авагдлаа: сагсыг хоосолж талархлын мэдэгдэл
      if (r.status === 200 && r.data.free) {
        items = [];
        save();
        setBusy(false);
        $('[data-gift-text]').textContent = GIFT_TEXT;
        showView('gift');
        announce(GIFT_TEXT);
        return;
      }
      // Byl-ийн төлбөрийн хуудас руу (товч «нээгдэж байна…» төлөвтэй үлдэнэ)
      if (r.status === 200 && typeof r.data.url === 'string') return location.assign(r.data.url);
      setBusy(false);
      if (r.status === 400 && r.data.message) return showServerError(r.data.message);
      showOffline(r.status === 502 ? 'Төлбөрийн систем түр ажиллахгүй байна.' : 'Онлайн төлбөр одоогоор идэвхгүй байна.');
    }).catch(function () {
      setBusy(false);
      showOffline('Онлайн төлбөр одоогоор идэвхгүй байна.');
    });
  });

  // Byl-ийн хуудаснаас «Буцах»-аар ирэхэд хөтөч хуудсыг санахаас сэргээж болно (bfcache)
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) setBusy(false);
  });

  render();

  // Byl-ийн хуудаснаас «цуцлах»-аар буцаж ирэв: мэдэгдээд сагсыг нээнэ, хаягаас тэмдгийг арилгана
  var url = new URL(location.href);
  if (url.searchParams.get(CANCEL_PARAM) === 'tsutsalsan') {
    url.searchParams.delete(CANCEL_PARAM);
    history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    setCancelled(true);
    open();
  }
})();
