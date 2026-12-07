-- =========================================================
-- Үнэгүй бэлгийн захиалга (Project 90 days дэвтэр): нийт дүн 0₮ байж болно.
-- Бэлэг ганцаараа бол Byl-ээр төлөхгүй: /api/checkout шууд status = 'paid', amount = 0 хадгална,
-- админы «Захиалгууд» хэсэгт «Бэлэг» гэж харагдана. Номтой хамт бол Byl-ээр (ном + хүргэлт) төлнө.
-- =========================================================

alter table public.shop_orders drop constraint shop_orders_amount_check;
alter table public.shop_orders add constraint shop_orders_amount_check check (amount >= 0);
