-- Номын хүргэлтийн хаяг: сагсанд хүргэлттэй бараа (ном) байвал захиалагч заавал бичнэ.
-- Хуучин захиалгууд хоосон хаягтай үлдэнэ.
alter table public.shop_orders
  add column delivery_address text not null default ''
  check (char_length(delivery_address) <= 300);
