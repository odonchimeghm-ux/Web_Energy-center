// Сагс: бүх хуудсанд ажиллана. Агуулга нь localStorage-д хадгалагдаж, хуудас хооронд дамжина.
// Төлбөр: /api/checkout (QPay нэхэмжлэх) → QR → /api/payment-status-аар шалгана.
// QPay тохируулагдаагүй эсвэл сервер байхгүй үед утас, имэйлээр захиалах сонголт гарна.
// JS ажиллахгүй үед сагсны товчнууд нуугдмал хэвээр, хуучин "утсаар захиалах" холбоосууд ажиллана.
(function () {
  'use strict';

  var CATALOG = window.CART_CATALOG;
  if (!CATALOG || !window.HTMLDialogElement) return;

  var STORAGE_KEY = 'energy-cart-v1';
  var PHONE = '88116562';
  var EMAIL = 'Motakenergy@gmail.com';
  var POLL_MS = 5000;
  var POLL_LIMIT_MS = 15 * 60 * 1000;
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
            '<input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="88116562" required></label>' +
          '<label class="cart-field"><span>Имэйл (заавал биш)</span>' +
            '<input name="email" type="email" autocomplete="email"></label>' +
          '<p class="cart-error" role="alert" hidden></p>' +
        '</form>' +
      '</div>' +
      '<div class="cart-foot">' +
        '<p class="cart-total"><span>Нийт дүн</span><strong data-cart-total>0₮</strong></p>' +
        '<button class="cart-btn" type="submit" form="cart-form" data-cart-submit>QPay-ээр төлөх</button>' +
        '<p class="cart-fine">Төлбөрийг банкны аппаар QPay QR уншуулж төлнө.</p>' +
      '</div>' +
    '</div>' +

    '<div class="cart-view" data-view="pay" hidden>' +
      '<div class="cart-body cart-pay">' +
        '<p class="cart-pay-amount">Төлөх дүн <strong data-pay-amount></strong></p>' +
        '<img class="cart-qr" data-pay-qr alt="QPay төлбөрийн QR код" width="220" height="220">' +
        '<p class="cart-pay-hint">Банкны аппаараа QR кодыг уншуулна уу.<br>Утсаараа үзэж байгаа бол доорх банкаа сонгоно уу.</p>' +
        '<ul class="cart-banks" data-pay-banks></ul>' +
        '<p class="cart-pay-status" data-pay-status aria-live="polite">Төлбөр хүлээж байна…</p>' +
      '</div>' +
      '<div class="cart-foot">' +
        '<button class="cart-btn" type="button" data-pay-check>Төлбөрөө шалгах</button>' +
        '<button class="cart-link" type="button" data-back>Сагс руу буцах</button>' +
      '</div>' +
    '</div>' +

    '<div class="cart-view" data-view="done" hidden>' +
      '<div class="cart-body cart-message">' +
        '<span class="cart-message-icon" aria-hidden="true">✓</span>' +
        '<p class="cart-message-title">Төлбөр амжилттай төлөгдлөө.</p>' +
        '<p data-done-text></p>' +
      '</div>' +
      '<div class="cart-foot"><button class="cart-btn" type="button" data-close>Хаах</button></div>' +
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
    if (name !== 'pay') stopPolling();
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
  }

  function open() {
    if (!dialog.open) {
      var paying = invoice && !$('[data-view="pay"]').hidden;
      if (paying) schedulePoll();
      else showView('cart');
      dialog.showModal();
      root.classList.add('cart-open');
    }
  }
  function close() { if (dialog.open) dialog.close(); }
  dialog.addEventListener('close', function () {
    root.classList.remove('cart-open');
    stopPolling();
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
  var invoice = null;
  var pollTimer = 0;
  var pollStart = 0;

  function showError(text) {
    errorBox.textContent = text;
    errorBox.hidden = !text;
  }

  function readCustomer() {
    var data = new FormData(form);
    var c = {
      name: String(data.get('name') || '').trim(),
      phone: String(data.get('phone') || '').trim(),
      email: String(data.get('email') || '').trim()
    };
    if (!c.name) return { error: 'Нэрээ бичнэ үү.', field: 'name' };
    if (!/^\+?[\d\s-]{8,16}$/.test(c.phone)) return { error: 'Утасны дугаараа зөв бичнэ үү.', field: 'phone' };
    if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return { error: 'Имэйл хаягаа зөв бичнэ үү.', field: 'email' };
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
    $('[data-offline-mail]').href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent('Захиалга — Энержи сэтгэл зүйн төв') +
      '&body=' + encodeURIComponent(body.join('\n'));
    showView('offline');
  }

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
    submitBtn.textContent = 'Нэхэмжлэх үүсгэж байна…';

    fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map(function (l) { return { id: l.id, variant: l.variant, qty: l.qty }; }),
        customer: customer
      })
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) { return { status: res.status, data: data }; });
    }).then(function (r) {
      if (r.status === 200 && r.data.invoice_id) return showInvoice(r.data);
      if (r.status === 400 && r.data.message) return showError(r.data.message);
      showOffline(r.status === 502 ? 'Төлбөрийн систем түр ажиллахгүй байна.' : 'Онлайн төлбөр одоогоор идэвхгүй байна.');
    }).catch(function () {
      showOffline('Онлайн төлбөр одоогоор идэвхгүй байна.');
    }).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = 'QPay-ээр төлөх';
    });
  });

  function showInvoice(data) {
    invoice = data;
    $('[data-pay-amount]').textContent = money(data.amount);
    var qr = $('[data-pay-qr]');
    qr.hidden = !data.qr_image;
    if (data.qr_image) qr.src = 'data:image/png;base64,' + data.qr_image;

    var banks = $('[data-pay-banks]');
    banks.textContent = '';
    data.urls.forEach(function (u) {
      var li = el('li');
      var a = el('a', 'cart-bank');
      a.href = u.link;
      a.rel = 'noopener';
      if (u.logo) {
        var img = el('img');
        img.src = u.logo; img.alt = ''; img.width = 32; img.height = 32; img.loading = 'lazy';
        a.appendChild(img);
      }
      a.appendChild(el('span', null, u.description || u.name));
      li.appendChild(a);
      banks.appendChild(li);
    });
    banks.hidden = !data.urls.length;

    setStatus('Төлбөр хүлээж байна…');
    showView('pay');
    pollStart = Date.now();
    schedulePoll();
  }

  function setStatus(text) { $('[data-pay-status]').textContent = text; }

  function stopPolling() { clearTimeout(pollTimer); pollTimer = 0; }
  function schedulePoll() {
    stopPolling();
    if (Date.now() - pollStart > POLL_LIMIT_MS) {
      setStatus('Хүлээх хугацаа дууслаа. Төлсөн бол "Төлбөрөө шалгах" дээр дарна уу.');
      return;
    }
    pollTimer = setTimeout(function () { checkPayment(false); }, POLL_MS);
  }

  function checkPayment(manual) {
    if (!invoice) return;
    if (manual) setStatus('Шалгаж байна…');
    fetch('/api/payment-status?invoice_id=' + encodeURIComponent(invoice.invoice_id), { cache: 'no-store' })
      .then(function (res) { return res.ok ? res.json() : { paid: false, failed: true }; })
      .then(function (data) {
        if (data.paid) return paid();
        if (manual) setStatus(data.failed ? 'Шалгаж чадсангүй. Дахин оролдоно уу.' : 'Төлбөр хараахан ороогүй байна.');
        if (dialog.open && !$('[data-view="pay"]').hidden) schedulePoll();
      })
      .catch(function () {
        if (manual) setStatus('Шалгаж чадсангүй. Дахин оролдоно уу.');
        if (dialog.open) schedulePoll();
      });
  }
  $('[data-pay-check]').addEventListener('click', function () { checkPayment(true); });

  // Банкны аппаас буцаж ирэхэд шууд шалгана
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && invoice && dialog.open && !$('[data-view="pay"]').hidden) checkPayment(false);
  });

  function paid() {
    stopPolling();
    $('[data-done-text]').textContent = 'Захиалгын талаар бид тантай ' + customer.phone + ' дугаараар удахгүй холбогдоно.';
    invoice = null;
    items = [];
    save();
    form.reset();
    showView('done');
    announce('Төлбөр амжилттай төлөгдлөө.');
  }

  render();
})();
