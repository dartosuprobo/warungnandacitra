alter table public.profiles
  add column if not exists is_admin boolean not null default false;

do $$
declare
  admin_user auth.users%rowtype;
begin
  select *
    into admin_user
    from auth.users
    where lower(email) = lower('dartosuprobo@gmail.com');

  if not found then
    raise exception 'Supabase user dartosuprobo@gmail.com was not found.';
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
