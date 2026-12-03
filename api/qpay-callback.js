// QPay төлбөр хийгдсэний дараа энэ хаягийг дуудна.
// Төлөв нь /api/payment-status-аар шалгагддаг тул энд зөвхөн хүлээн авснаа мэдэгдэнэ.
'use strict';

module.exports = function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).send('SUCCESS');
};
