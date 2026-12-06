// Сагс: бүх хуудсанд ажиллана. Агуулга нь localStorage-д хадгалагдаж, хуудас хооронд дамжина.
// Төлбөр: /api/checkout (Byl checkout) → хөтөч byl.mn руу шилжинэ → төлсний дараа
// /tolbor/amjilttai руу буцна, цуцалбал энэ хуудас руу (сагс хадгалагдсан хэвээр).
// Byl тохируулагдаагүй эсвэл сервер байхгүй үед утас, имэйлээр захиалах сонголт гарна.
// components/cart/CartDrawer.tsx-тэй ижил ажиллана.
// JS ажиллахгүй үед сагсны товчнууд нуугдмал хэвээр, хуучин "утсаар захиалах" холбоосууд ажиллана.
(function () {
  'use strict';

  var CATALOG = window.CART_CATALOG;
  if (!CATALOG || !window.HTMLDialogElement) return;

  var STORAGE_KEY = 'energy-cart-v1';
  var PHONE = '88116562';
  var EMAIL = 'Motakenergy@gmail.com';
  var SUBMIT_LABEL = 'Төлбөр төлөх';
  var root = document.documentElement;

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
        return p && Number.isInteger(l.qty) && l.qty > 0 && (!p.variants || p.variants.indexOf(l.variant) !== -1);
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
  function total() { return items.reduce(function (s, l) { return s + CATALOG[l.id].price * l.qty; }, 0); }

  function add(id, variant) {
    var product = CATALOG[id];
    var i = find(id, variant);
    if (i === -1) items.push({ id: id, variant: variant || '', qty: 1 });
    else items[i].qty = Math.min(product.max, items[i].qty + 1);
    save();
  }
  function setQty(index, qty) {
    var product = CATALOG[items[index].id];
    if (qty < 1) items.splice(index, 1);
    else items[index].qty = Math.min(product.max, qty);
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
        '<ul class="cart-items"></ul>' +
        '<div class="cart-empty">' +
          '<p>Сагс хоосон байна.</p>' +
          '<p class="cart-empty-links"><a href="delguur.html">Дэлгүүр</a><a href="surgalt.html">Сургалт</a><a href="uulzalt.html">Номтой терапи</a><a href="index.html#services">Зөвлөгөө</a></p>' +
        '</div>' +
        '<form class="cart-form" id="cart-form" novalidate>' +
          '<p class="cart-form-title">Захиалагчийн мэдээлэл</p>' +
          '<label class="cart-field"><span>Таны нэр <span aria-hidden="true">*</span></span>' +
            '<input name="name" type="text" autocomplete="name" required></label>' +
          '<label class="cart-field"><span>Утасны дугаар <span aria-hidden="true">*</span></span>' +
            '<input name="phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="16" required>' +
            '<small class="cart-hint">8 оронтой дугаар</small></label>' +
          '<label class="cart-field"><span data-email-label>Имэйл (заавал биш)</span>' +
            '<input name="email" type="email" autocomplete="email" maxlength="80">' +
            '<small class="cart-hint" data-email-hint></small></label>' +
          '<label class="cart-field" data-address-field hidden><span>Хүргэлтийн хаяг <span aria-hidden="true">*</span></span>' +
            '<textarea name="address" rows="3" autocomplete="street-address" maxlength="300"></textarea>' +
            '<small class="cart-hint">Дүүрэг, хороо, байр, орц, тоот. Номыг энэ хаягаар хүргэнэ.</small></label>' +
          '<p class="cart-error" role="alert" hidden></p>' +
        '</form>' +
      '</div>' +
      '<div class="cart-foot">' +
        '<p class="cart-total"><span>Нийт дүн</span><strong data-cart-total>0₮</strong></p>' +
        '<button class="cart-btn" type="submit" form="cart-form" data-cart-submit>' + SUBMIT_LABEL + '</button>' +
        '<p class="cart-fine">Byl-ийн аюулгүй төлбөрийн хуудас руу шилжиж, QPay-ээр төлнө.</p>' +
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
  var views = dialog.querySelectorAll('.cart-view');

  function showView(name) {
    views.forEach(function (v) { v.hidden = v.dataset.view !== name; });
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
      plus.disabled = line.qty >= p.max;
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
    $('.cart-foot').hidden = n === 0;
    $('[data-cart-total]').textContent = money(total());

    var need = needs();
    $('[data-address-field]').hidden = !need.address;
    $('[data-email-label]').innerHTML = need.email ? 'Имэйл <span aria-hidden="true">*</span>' : 'Имэйл (заавал биш)';
    $('[data-email-hint]').textContent = need.email
      ? 'Сургалт, уулзалт, зөвлөгөөний мэдээлэл, линкийг энэ хаягаар илгээнэ.'
      : 'Бичвэл төлбөрийн баримт имэйлээр ирнэ.';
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
  });
  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) close(); // ар талын бүрхүүл дээр дарахад
  });
  dialog.querySelectorAll('.cart-close, [data-close]').forEach(function (b) { b.addEventListener('click', close); });
  dialog.querySelectorAll('[data-back]').forEach(function (b) { b.addEventListener('click', function () { showView('cart'); }); });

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

  /* ---------- Захиалга ба төлбөр ---------- */
  var customer = null;

  function showError(text) {
    errorBox.textContent = text;
    errorBox.hidden = !text;
  }

  function readCustomer() {
    var data = new FormData(form);
    var need = needs();
    var c = {
      name: String(data.get('name') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      email: String(data.get('email') || '').trim(),
      address: need.address ? String(data.get('address') || '').trim() : ''
    };
    // Алдааны бичиг lib/customer.ts-ийн customerErrors-той ижил
    if (!c.name) return { error: 'Нэрээ бичнэ үү.', field: 'name' };
    if (!c.phone) return { error: 'Утасны дугаараа бичнэ үү.', field: 'phone' };
    if (!/^\+?[\d\s-]{8,16}$/.test(c.phone)) return { error: 'Утасны дугаар 8 оронтой тоо байна.', field: 'phone' };
    if (!c.email) {
      if (need.email) return { error: 'Имэйлээ бичнэ үү — мэдээллийг энэ хаягаар илгээнэ.', field: 'email' };
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) {
      return { error: 'Имэйл хаягаа зөв бичнэ үү (жишээ нь name@gmail.com).', field: 'email' };
    }
    if (need.address) {
      if (!c.address) return { error: 'Хүргэлтийн хаягаа бичнэ үү.', field: 'address' };
      if (c.address.length < 8) return { error: 'Хаягаа дэлгэрэнгүй бичнэ үү: дүүрэг, хороо, байр, тоот.', field: 'address' };
    }
    return c;
  }

  function showOffline(title) {
    $('[data-offline-title]').textContent = title;
    $('[data-offline-amount]').textContent = money(total());
    var lines = items.map(function (l) {
      var p = CATALOG[l.id];
      return '- ' + p.name + (l.variant ? ' (' + l.variant + ')' : '') + ' × ' + l.qty + ' — ' + money(p.price * l.qty);
    });
    var body = ['Сайн байна уу, дараах захиалгыг өгье:', ''].concat(lines, [
      '', 'Нийт: ' + money(total()), '',
      'Нэр: ' + customer.name, 'Утас: ' + customer.phone
    ]);
    if (customer.email) body.push('Имэйл: ' + customer.email);
    if (customer.address) body.push('Хүргэлтийн хаяг: ' + customer.address);
    $('[data-offline-mail]').href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent('Захиалга — Энержи сэтгэл зүйн төв') +
      '&body=' + encodeURIComponent(body.join('\n'));
    showView('offline');
  }

  // Утас: зөвхөн тоо, +, зай, зураас бичигдэнэ
  form.elements.phone.addEventListener('input', function () {
    var v = this.value.replace(/[^\d+\s-]/g, '');
    if (v !== this.value) this.value = v;
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var c = readCustomer();
    if (c.error) {
      showError(c.error);
      form.elements[c.field].focus();
      return;
    }
    showError('');
    customer = c;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Төлбөрийн хуудас руу шилжиж байна…';

    fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map(function (l) { return { id: l.id, variant: l.variant, qty: l.qty }; }),
        customer: customer,
        // Цуцалбал энэ хуудас руу буцна
        return_path: location.pathname + location.search
      })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { status: res.status, data: data }; });
    }).then(function (r) {
      // Byl-ийн төлбөрийн хуудас руу (товч «шилжиж байна…» төлөвтэй үлдэнэ)
      if (r.status === 200 && typeof r.data.url === 'string') return location.assign(r.data.url);
      resetSubmit();
      if (r.status === 400 && r.data.message) return showError(r.data.message);
      showOffline(r.status === 502 ? 'Төлбөрийн систем түр ажиллахгүй байна.' : 'Онлайн төлбөр одоогоор идэвхгүй байна.');
    }).catch(function () {
      resetSubmit();
      showOffline('Онлайн төлбөр одоогоор идэвхгүй байна.');
    });
  });

  function resetSubmit() {
    submitBtn.disabled = false;
    submitBtn.textContent = SUBMIT_LABEL;
  }

  // Byl-ийн хуудаснаас «Буцах»-аар ирэхэд хөтөч хуудсыг санахаас сэргээж болно (bfcache)
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) resetSubmit();
  });

  render();
})();
