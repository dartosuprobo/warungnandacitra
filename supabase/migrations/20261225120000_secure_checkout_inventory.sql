alter table public.products
  add column if not exists stock integer;

do $$
begin
  if not exists (
    select 1
      from pg_constraint
     where conrelid = 'public.products'::regclass
       and conname = 'products_stock_nonnegative'
  ) then
    alter table public.products
      add constraint products_stock_nonnegative check (stock is null or stock >= 0);
  end if;
end
$$;

alter table public.orders
  add column if not exists cancelled_at timestamptz;

create table if not exists public.order_number_counters (
  order_date date primary key,
  last_number bigint not null check (last_number > 0)
);

alter table public.order_number_counters enable row level security;
revoke all on table public.order_number_counters from public, anon, authenticated;

revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant insert (id, name, phone) on table public.profiles to authenticated;
grant update (name, phone, address, latitude, longitude) on table public.profiles to authenticated;

revoke all on table public.store_settings from public, anon, authenticated;
grant select on table public.store_settings to anon, authenticated;
grant update (store_name, whatsapp_number, service_fee, updated_at)
  on table public.store_settings to authenticated;

revoke all on table public.products from public, anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert (
  name, category, description, price, image_url, additional_image_urls,
  promo_price, is_active, stock
) on table public.products to authenticated;
grant update (
  name, category, description, price, image_url, additional_image_urls,
  promo_price, is_active, stock
) on table public.products to authenticated;

revoke all on table public.orders from public, anon, authenticated;
grant select on table public.orders to authenticated;
grant select (order_number, status) on table public.orders to anon;
grant update (status) on table public.orders to authenticated;

revoke all on table public.order_items from public, anon, authenticated;
grant select on table public.order_items to authenticated;

drop policy if exists "Users can create their own orders" on public.orders;
drop policy if exists "Users can create items for their own orders" on public.order_items;
drop policy if exists "Public can read active order queue" on public.orders;

create policy "Public can read active order queue"
  on public.orders
  for select
  to anon
  using (
    cancelled_at is null
    and lower(btrim(status::text)) in ('menunggu', 'dimasak', 'siap', 'siap diambil')
  );

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders
  for update
  to authenticated
  using (
    cancelled_at is null
    and exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.is_admin
    )
  )
  with check (
    cancelled_at is null
    and exists (
      select 1
      from public.profiles
      where profiles.id = auth.uid()
        and profiles.is_admin
    )
  );

create or replace function public.create_customer_order(
  p_items jsonb,
  p_delivery_address text,
  p_delivery_latitude double precision,
  p_delivery_longitude double precision
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_product_id_type text;
  v_order_id_type text;
  v_order_number_type text;
  v_item jsonb;
  v_product_id text;
  v_quantity integer;
  v_product_price numeric;
  v_promo_price numeric;
  v_stock integer;
  v_is_active boolean;
  v_unit_price numeric;
  v_subtotal numeric := 0;
  v_service_fee integer;
  v_order_number bigint;
  v_order_id text;
  v_snapshots jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then
    raise exception 'Anda harus masuk untuk membuat pesanan.';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Keranjang pesanan tidak valid.';
  end if;
  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 50 then
    raise exception 'Keranjang pesanan tidak valid.';
  end if;

  if (
    select count(*) <> count(distinct value ->> 'product_id')
    from jsonb_array_elements(p_items)
  ) then
    raise exception 'Produk duplikat tidak diizinkan dalam pesanan.';
  end if;

  if coalesce(char_length(btrim(p_delivery_address)), 0) > 1000 then
    raise exception 'Alamat terlalu panjang.';
  end if;

  if (p_delivery_latitude is null) <> (p_delivery_longitude is null)
     or (p_delivery_latitude is null and coalesce(btrim(p_delivery_address), '') = '') then
    raise exception 'Isi alamat atau titik lokasi pengantaran.';
  end if;

  if p_delivery_latitude is not null
     and (p_delivery_latitude < -90 or p_delivery_latitude > 90
       or p_delivery_longitude < -180 or p_delivery_longitude > 180) then
    raise exception 'Titik lokasi pengantaran tidak valid.';
  end if;

  select format_type(attribute.atttypid, attribute.atttypmod)
    into v_product_id_type
    from pg_attribute attribute
   where attribute.attrelid = 'public.products'::regclass
     and attribute.attname = 'id'
     and not attribute.attisdropped;

  select format_type(attribute.atttypid, attribute.atttypmod)
    into v_order_id_type
    from pg_attribute attribute
   where attribute.attrelid = 'public.orders'::regclass
     and attribute.attname = 'id'
     and not attribute.attisdropped;

  select format_type(attribute.atttypid, attribute.atttypmod)
    into v_order_number_type
    from pg_attribute attribute
   where attribute.attrelid = 'public.orders'::regclass
     and attribute.attname = 'order_number'
     and not attribute.attisdropped;

  if v_product_id_type is null or v_order_id_type is null or v_order_number_type is null then
    raise exception 'Skema produk atau pesanan tidak lengkap.';
  end if;

  select service_fee into v_service_fee
    from public.store_settings
   where id = 1;

  if v_service_fee is null then
    raise exception 'Pengaturan biaya layanan belum tersedia.';
  end if;

  for v_item in
    select value
      from jsonb_array_elements(p_items)
     order by value ->> 'product_id'
  loop
    v_product_id := v_item ->> 'product_id';

    if v_product_id is null or v_product_id = ''
       or coalesce(v_item ->> 'quantity', '') !~ '^[1-9][0-9]{0,2}$' then
      raise exception 'Produk atau jumlah pesanan tidak valid.';
    end if;

    v_quantity := (v_item ->> 'quantity')::integer;
    if v_quantity > 99 then
      raise exception 'Maksimal 99 item per produk.';
    end if;

    execute format(
      'select price, promo_price, stock, is_active
         from public.products
        where id = $1::%s
        for update',
      v_product_id_type
    )
    into v_product_price, v_promo_price, v_stock, v_is_active
    using v_product_id;

    if v_product_price is null or not coalesce(v_is_active, false) then
      raise exception 'Salah satu produk sudah tidak tersedia.';
    end if;

    if v_stock is not null and v_stock < v_quantity then
      raise exception 'Stok tidak mencukupi untuk produk %.', v_product_id;
    end if;

    v_unit_price := case
      when v_promo_price is not null and v_promo_price > 0 and v_promo_price < v_product_price
        then v_promo_price
      else v_product_price
    end;
    v_subtotal := v_subtotal + (v_unit_price * v_quantity);
    v_snapshots := v_snapshots || jsonb_build_array(jsonb_build_object(
      'product_id', v_product_id,
      'quantity', v_quantity,
      'price', v_unit_price
    ));

    if v_stock is not null then
      execute format(
        'update public.products set stock = stock - $1 where id = $2::%s',
        v_product_id_type
      )
      using v_quantity, v_product_id;
    end if;
  end loop;

  insert into public.order_number_counters as counter (order_date, last_number)
  values (
    current_date,
    1 + coalesce((
      select max(case
        when order_number::text ~ '^[0-9]+$' then order_number::text::bigint
        else null
      end)
        from public.orders
       where created_at::date = current_date
    ), 0)
  )
  on conflict (order_date) do update
    set last_number = counter.last_number + 1
  returning last_number into v_order_number;

  execute format(
    'insert into public.orders (
       order_number, user_id, service_fee, delivery_address,
       delivery_latitude, delivery_longitude
     ) values ($1::%s, $2, $3, $4, $5, $6)
     returning id::text',
    v_order_number_type
  )
  into v_order_id
  using v_order_number, auth.uid(), v_service_fee,
        nullif(btrim(p_delivery_address), ''),
        p_delivery_latitude, p_delivery_longitude;

  for v_item in select value from jsonb_array_elements(v_snapshots)
  loop
    execute format(
      'insert into public.order_items (order_id, product_id, quantity, price)
       values ($1::%s, $2::%s, $3, $4)',
      v_order_id_type, v_product_id_type
    )
    using v_order_id, v_item ->> 'product_id',
          (v_item ->> 'quantity')::integer, (v_item ->> 'price')::numeric;
  end loop;

  return jsonb_build_object(
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'service_fee', v_service_fee,
    'total', v_subtotal + v_service_fee
  );
end;
$$;

revoke all on function public.create_customer_order(jsonb, text, double precision, double precision)
  from public, anon, authenticated;
grant execute on function public.create_customer_order(jsonb, text, double precision, double precision)
  to authenticated;

create or replace function public.admin_cancel_order(p_order_id text)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_order_id_type text;
  v_product_id_type text;
  v_order_found boolean;
  v_cancelled_at timestamptz;
  v_status text;
  v_item record;
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles
     where profiles.id = auth.uid() and profiles.is_admin
  ) then
    raise exception 'Akses admin diperlukan untuk membatalkan pesanan.';
  end if;

  select format_type(attribute.atttypid, attribute.atttypmod)
    into v_order_id_type
    from pg_attribute attribute
   where attribute.attrelid = 'public.orders'::regclass
     and attribute.attname = 'id'
     and not attribute.attisdropped;

  select format_type(attribute.atttypid, attribute.atttypmod)
    into v_product_id_type
    from pg_attribute attribute
   where attribute.attrelid = 'public.products'::regclass
     and attribute.attname = 'id'
     and not attribute.attisdropped;

  execute format(
    'select true, cancelled_at, status::text
       from public.orders
      where id = $1::%s
      for update',
    v_order_id_type
  )
  into v_order_found, v_cancelled_at, v_status
  using p_order_id;

  if not coalesce(v_order_found, false) then
    raise exception 'Pesanan tidak ditemukan.';
  end if;
  if v_cancelled_at is not null then
    return;
  end if;
  if lower(btrim(v_status)) = 'selesai' then
    raise exception 'Pesanan yang sudah selesai tidak dapat dibatalkan.';
  end if;

  for v_item in execute format(
    'select order_items.product_id::text as product_id, order_items.quantity
       from public.order_items
      where order_items.order_id = $1::%s
      order by order_items.product_id::text',
    v_order_id_type
  ) using p_order_id
  loop
    execute format(
      'update public.products
          set stock = stock + $1
        where id = $2::%s
          and stock is not null',
      v_product_id_type
    )
    using v_item.quantity, v_item.product_id;
  end loop;

  execute format(
    'update public.orders set cancelled_at = now() where id = $1::%s',
    v_order_id_type
  )
  using p_order_id;
end;
$$;

revoke all on function public.admin_cancel_order(text) from public, anon, authenticated;
grant execute on function public.admin_cancel_order(text) to authenticated;

alter table public.profiles
  add column if not exists is_admin boolean not null default false;

do $$
declare
  admin_user auth.users%rowtype;
begin
  select *
    into admin_user
    from auth.users
    where lower(email) = lower('rikamei1705198@gmail.com');

  if not found then
    raise exception 'Supabase user rikamei1705198@gmail.com was not found.';
  end if;

  insert into public.profiles (id, name, phone, is_admin)
    values (
      admin_user.id,
      coalesce(nullif(admin_user.raw_user_meta_data ->> 'name', ''), split_part(admin_user.email, '@', 1)),
      nullif(admin_user.raw_user_meta_data ->> 'phone', ''),
      true
    )
    on conflict (id) do update
      set is_admin = true;
end
$$;
