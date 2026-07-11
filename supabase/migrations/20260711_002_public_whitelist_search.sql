-- Opt-in name autocomplete for private invitations.
-- This exposes only the matching invitation fields, never contact/check-in data.
create or replace function public.search_whitelist(p_query text)
returns table(id text, name text, role text, allotted_seats integer,
              invitation_token uuid)
language sql
stable
security definer
set search_path = public
as $$
  select g.id, g.name, g.role, g.allotted_seats, g.invitation_token
  from public.guests g
  where length(btrim(p_query)) >= 3
    and g.name ilike '%' || btrim(p_query) || '%'
  order by g.name
  limit 6;
$$;

revoke all on function public.search_whitelist(text) from public;
grant execute on function public.search_whitelist(text) to anon, authenticated;
