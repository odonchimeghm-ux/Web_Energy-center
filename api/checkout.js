// POST /api/checkout — сагснаас QPay нэхэмжлэх үүсгэнэ.
'use strict';

var crypto = require('crypto');
var qpay = require('./_qpay');
var order = require('./_order');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  if (!qpay.isConfigured()) return res.status(503).json({ error: 'not_configured' });

  var built = order.buildOrder(req.body);
  if (built.error) return res.status(400).json({ error: 'invalid_order', message: built.error });

  var invoiceNo = 'EC' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(3).toString('hex').toUpperCase();
  var host = req.headers['x-forwarded-host'] || req.headers.host;
  var callbackUrl = process.env.QPAY_CALLBACK_URL || ('https://' + host + '/api/qpay-callback?ref=' + invoiceNo);

  try {
    var invoice = await qpay.call('/v2/invoice', {
      invoice_code: process.env.QPAY_INVOICE_CODE,
      sender_invoice_no: invoiceNo,
      invoice_receiver_code: process.env.QPAY_RECEIVER_CODE || 'terminal',
      invoice_description: order.describe(built),
      amount: built.amount,
      callback_url: callbackUrl
    });
    if (!invoice.invoice_id) throw new Error('QPay invoice хариунд invoice_id алга');

    return res.status(200).json({
      invoice_id: invoice.invoice_id,
      amount: built.amount,
      qr_image: invoice.qr_image || '',
      short_url: invoice.qPay_shortUrl || '',
      urls: (Array.isArray(invoice.urls) ? invoice.urls : []).map(function (u) {
        return { name: u.name || '', description: u.description || '', logo: u.logo || '', link: u.link || '' };
      }).filter(function (u) {
        // Банкны апп өөрийн scheme-тэй (khanbank:// г.м.), харин скрипт ажиллуулах scheme-ийг хаана.
        var link = u.link.trim();
        return /^[a-z][a-z0-9+.-]*:/i.test(link) && !/^(javascript|data|vbscript|file):/i.test(link);
      })
    });
  } catch (err) {
    console.error('checkout', err && err.message);
    return res.status(502).json({ error: 'qpay_unavailable' });
  }
};
