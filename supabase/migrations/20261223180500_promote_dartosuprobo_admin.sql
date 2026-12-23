alter table public.profiles
  add column if not exists is_admin boolean not null default false;

do $$
declare
  admin_user_id uuid;
begin
  select id
    into admin_user_id
    from auth.users
    where lower(email) = lower('dartosuprobo@gmail.com');

  if admin_user_id is null then
    raise exception 'Supabase user dartosuprobo@gmail.com was not found.';
  end if;

  update public.profiles
    set is_admin = true
    where id = admin_user_id;

  if not found then
    raise exception 'No profile exists for dartosuprobo@gmail.com. Sign in once, then rerun this migration.';
  end if;
end
$$;
