-- Revoke an operator's staff access without requiring an Edge Function call.
-- The Auth user may remain, but without a profile role it cannot access staff data.
create or replace function public.revoke_operator(p_operator_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id text;
begin
  if not public.is_admin() then
    raise exception 'Admin only';
  end if;

  select pin into v_user_id
  from public.operators
  where id = p_operator_code;

  if not found then
    raise exception 'Operator tidak ditemukan';
  end if;

  if v_user_id ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    delete from public.profiles where id = v_user_id::uuid;
  end if;
  delete from public.operators where id = p_operator_code;
end;
$$;

revoke all on function public.revoke_operator(text) from public;
grant execute on function public.revoke_operator(text) to authenticated;
