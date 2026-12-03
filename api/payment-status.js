// GET /api/payment-status?invoice_id=... — нэхэмжлэх төлөгдсөн эсэхийг QPay-ээс шалгана.
'use strict';

var qpay = require('./_qpay');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  if (!qpay.isConfigured()) return res.status(503).json({ error: 'not_configured' });

  var invoiceId = String((req.query && req.query.invoice_id) || '');
  if (!/^[A-Za-z0-9-]{6,64}$/.test(invoiceId)) return res.status(400).json({ error: 'invalid_invoice' });

  try {
    var data = await qpay.call('/v2/payment/check', {
      object_type: 'INVOICE',
      object_id: invoiceId,
      offset: { page_number: 1, page_limit: 100 }
    });
    var rows = Array.isArray(data.rows) ? data.rows : [];
    var paid = rows.some(function (r) { return r && r.payment_status === 'PAID'; });
    return res.status(200).json({ paid: paid });
  } catch (err) {
    console.error('payment-status', err && err.message);
    return res.status(502).json({ error: 'qpay_unavailable' });
  }
};
