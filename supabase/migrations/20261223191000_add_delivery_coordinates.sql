alter table public.profiles
  add column if not exists latitude double precision,
  add column if not exists longitude double precision;

alter table public.orders
  add column if not exists delivery_address text,
  add column if not exists delivery_latitude double precision,
  add column if not exists delivery_longitude double precision;

grant update (latitude, longitude) on table public.profiles to authenticated;
grant insert (delivery_address, delivery_latitude, delivery_longitude)
  on table public.orders to authenticated;
