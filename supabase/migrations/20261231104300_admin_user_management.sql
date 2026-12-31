drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
  on public.profiles
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.profiles as requester
      where requester.id = auth.uid()
        and requester.is_admin
    )
  );

create or replace function public.set_profile_admin(
  p_profile_id uuid,
  p_is_admin boolean
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  if auth.uid() is null or not exists (
    select 1
    from public.profiles
    where profiles.id = auth.uid()
      and profiles.is_admin
  ) then
    raise exception 'Akses admin diperlukan untuk mengubah pengguna.';
  end if;

  if p_profile_id is null then
    raise exception 'Pengguna tidak valid.';
  end if;

  update public.profiles
  set is_admin = coalesce(p_is_admin, false)
  where id = p_profile_id;
end;
$$;

revoke all on function public.set_profile_admin(uuid, boolean) from public, anon, authenticated;
grant execute on function public.set_profile_admin(uuid, boolean) to authenticated;
