-- Reset all order data. This migration intentionally does not seed new orders.

update public.products as products
set stock = products.stock + coalesce((
  select sum(order_items.quantity)
  from public.order_items
  join public.orders
    on orders.id = order_items.order_id
  where order_items.product_id = products.id
    and orders.cancelled_at is null
), 0)
where products.stock is not null;

delete from public.order_items;
delete from public.orders;
delete from public.order_number_counters;
