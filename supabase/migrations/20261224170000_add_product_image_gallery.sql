alter table public.products
  add column if not exists additional_image_urls text[] not null default '{}'::text[];

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.products'::regclass
      and conname = 'products_additional_image_urls_limit'
  ) then
    alter table public.products
      add constraint products_additional_image_urls_limit
      check (cardinality(additional_image_urls) <= 2);
  end if;
end
$$;

grant insert (additional_image_urls)
  on table public.products to authenticated;
grant update (additional_image_urls)
  on table public.products to authenticated;
