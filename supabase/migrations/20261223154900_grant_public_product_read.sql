grant select on table public.products to anon, authenticated;

drop policy if exists "Products are viewable by everyone" on public.products;

create policy "Products are viewable by everyone"
  on public.products
  for select
  to anon, authenticated
  using (true);
