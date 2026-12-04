// Сагсны захиалгыг шалгаж, үнийг каталогоос дахин тооцно.
'use strict';

var catalog = require('../../public/cart-catalog.js');

function clean(value, max) {
  return String(value == null ? '' : value).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

// Буруу өгөгдөлд { error } буцаана, зөв бол { lines, amount, customer }.
function buildOrder(body) {
  if (!body || !Array.isArray(body.items) || !body.items.length) return { error: 'Сагс хоосон байна.' };
  if (body.items.length > 20) return { error: 'Сагсанд хэт олон мөр байна.' };

  var lines = [];
  var amount = 0;
  for (var i = 0; i < body.items.length; i++) {
    var item = body.items[i] || {};
    var product = Object.prototype.hasOwnProperty.call(catalog, item.id) ? catalog[item.id] : null;
    if (!product) return { error: 'Тодорхойгүй бүтээгдэхүүн байна.' };

    var qty = Number(item.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > product.max) return { error: 'Тоо ширхэг буруу байна.' };

    var variant = '';
    if (product.variants) {
      if (product.variants.indexOf(item.variant) === -1) return { error: 'Уулзалтын огноо буруу байна.' };
      variant = item.variant;
    }

    amount += product.price * qty;
    lines.push({ id: item.id, short: product.short, variant: variant, qty: qty, price: product.price });
  }

  var c = body.customer || {};
  var customer = { name: clean(c.name, 60), phone: clean(c.phone, 20), email: clean(c.email, 80) };
  if (!customer.name) return { error: 'Нэрээ бичнэ үү.' };
  if (!/^\+?[\d\s-]{8,16}$/.test(customer.phone)) return { error: 'Утасны дугаараа зөв бичнэ үү.' };
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) return { error: 'Имэйл хаягаа зөв бичнэ үү.' };

  return { lines: lines, amount: amount, customer: customer };
}

// QPay-ийн нэхэмжлэхийн тайлбар: юу авсан, хэн авсан нь merchant самбарт харагдана.
function describe(order) {
  var items = order.lines.map(function (l) {
    return l.short + (l.variant ? ' (' + l.variant.split(' · ')[0] + ')' : '') + ' x' + l.qty;
  }).join(', ');
  var who = order.customer.name + ' ' + order.customer.phone + (order.customer.email ? ' ' + order.customer.email : '');
  return ('Энержи: ' + items + ' | ' + who).slice(0, 255);
}

module.exports = { buildOrder: buildOrder, describe: describe };
