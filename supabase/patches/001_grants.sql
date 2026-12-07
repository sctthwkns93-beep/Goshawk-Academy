-- Patch 001: give signed-in parents access to the tables.
-- Row-level security still limits each family to its own data.
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.star_balances to authenticated;
grant execute on function public.my_family_id(), public.is_my_child(uuid) to authenticated;
