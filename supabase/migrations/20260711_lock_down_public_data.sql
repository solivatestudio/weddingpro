-- Security hardening for WebNikah.
-- Apply in the Supabase SQL editor (or with `supabase db push`) after making a
-- backup.  This deliberately removes direct browser access to sensitive data.

begin;

-- An application user must be explicitly made an admin after signing up:
-- insert into public.profiles (id, role) values ('<auth.users UUID>', 'admin');
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'operator')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated;

-- Keep a separate, high-entropy link token from the human-readable guest id
-- printed in the UI/QR code. Existing guests need new invitation links.
alter table public.guests add column if not exists invitation_token uuid;
update public.guests
set invitation_token = gen_random_uuid()
where invitation_token is null;
alter table public.guests alter column invitation_token set not null;
alter table public.guests alter column invitation_token set default gen_random_uuid();
create unique index if not exists guests_invitation_token_key
  on public.guests (invitation_token);

alter table public.settings enable row level security;
alter table public.guests enable row level security;
alter table public.wishes enable row level security;
alter table public.operators enable row level security;

-- Policy names are user-defined, so remove every pre-existing policy instead of
-- assuming the insecure policies have a particular Dashboard-generated name.
do $$
declare
  p record;
begin
  for p in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in ('settings', 'guests', 'wishes', 'operators')
  loop
    execute format('drop policy if exists %I on public.%I', p.policyname, p.tablename);
  end loop;
end;
$$;

-- Start from no table access. Never grant a table privilege to anon here.
revoke all on table public.settings, public.guests, public.wishes, public.operators from anon;
revoke all on table public.settings, public.guests, public.wishes, public.operators from authenticated;
grant select, insert, update, delete on table public.settings, public.guests, public.wishes, public.operators to authenticated;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'operator')
  );
$$;

revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to authenticated;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Operators may only read and update guest attendance.  Administration of
-- settings, accounts and guest-list membership stays with admins.
create policy "admins manage settings" on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "staff read guests" on public.guests for select to authenticated using (public.is_staff());
create policy "staff update guests" on public.guests for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "admins insert guests" on public.guests for insert to authenticated with check (public.is_admin());
create policy "admins delete guests" on public.guests for delete to authenticated using (public.is_admin());
create policy "staff read wishes" on public.wishes for select to authenticated using (public.is_staff());
create policy "admins manage wishes" on public.wishes for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins manage operators" on public.operators for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Public data is exposed only through narrowly scoped RPCs; admin_passcode,
-- phone/email, operator PIN and the complete guest list never leave the DB.
create or replace function public.get_public_wedding_settings()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select to_jsonb(s) - 'admin_passcode'
  from public.settings s
  where s.id = 'wedding'
  limit 1;
$$;

create or replace function public.get_public_wishes()
returns table(id text, name text, text text, "timestamp" timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select w.id, w.name, w.text, w."timestamp"
  from public.wishes w
  order by w."timestamp" desc
  limit 100;
$$;

create or replace function public.get_guest_by_invitation(p_token uuid)
returns table(id text, name text, role text, allotted_seats integer, status text,
              actual_guests_count integer, wishes text, is_checked_in boolean)
language sql
stable
security definer
set search_path = public
as $$
  select g.id, g.name, g.role, g.allotted_seats, g.status,
         g.actual_guests_count, g.wishes, g.is_checked_in
  from public.guests g
  where g.invitation_token = p_token;
$$;

-- This is the only public write path. It never accepts role, check-in fields,
-- personal contacts, or arbitrary guest ids. Add CAPTCHA/rate-limiting in an
-- Edge Function before exposing this publicly at scale.
create or replace function public.submit_rsvp(
  p_name text,
  p_status text,
  p_guest_count integer,
  p_wish text default null,
  p_invitation_token uuid default null
)
returns table(id text, name text, role text, allotted_seats integer, status text,
              actual_guests_count integer, wishes text, is_checked_in boolean)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guest public.guests%rowtype;
  v_name text := btrim(p_name);
  v_wish text := nullif(btrim(p_wish), '');
  v_id text;
begin
  if p_status not in ('Attending', 'Declined') then
    raise exception 'Invalid RSVP status';
  end if;
  if length(v_name) not between 1 and 120 or length(coalesce(v_wish, '')) > 1000 then
    raise exception 'Invalid RSVP input';
  end if;

  if p_invitation_token is not null then
    select * into v_guest from public.guests where invitation_token = p_invitation_token for update;
    if not found then raise exception 'Invitation not found'; end if;
    if p_guest_count < 0 or p_guest_count > v_guest.allotted_seats then
      raise exception 'Guest count exceeds invitation limit';
    end if;
    update public.guests set
      status = p_status,
      actual_guests_count = case when p_status = 'Attending' then p_guest_count else 0 end,
      wishes = coalesce(v_wish, wishes)
    where invitation_token = p_invitation_token
    returning * into v_guest;
  else
    if p_guest_count < 0 or p_guest_count > 5 then raise exception 'Invalid guest count'; end if;
    v_id := 'gst-' || replace(gen_random_uuid()::text, '-', '');
    insert into public.guests (id, name, role, allotted_seats, status, actual_guests_count, wishes, is_checked_in)
    values (v_id, v_name, 'Regular', 5, p_status,
      case when p_status = 'Attending' then p_guest_count else 0 end,
      coalesce(v_wish, ''), false)
    returning * into v_guest;
  end if;

  if v_wish is not null then
    insert into public.wishes (id, guest_id, name, text, "timestamp")
    values ('wish-' || replace(gen_random_uuid()::text, '-', ''), v_guest.id, v_guest.name, v_wish, now());
  end if;
  return query select v_guest.id, v_guest.name, v_guest.role, v_guest.allotted_seats,
    v_guest.status, v_guest.actual_guests_count, v_guest.wishes, v_guest.is_checked_in;
end;
$$;

revoke all on function public.get_public_wedding_settings(), public.get_public_wishes(),
  public.get_guest_by_invitation(uuid), public.submit_rsvp(text, text, integer, text, uuid) from public;
grant execute on function public.get_public_wedding_settings(), public.get_public_wishes(),
  public.get_guest_by_invitation(uuid), public.submit_rsvp(text, text, integer, text, uuid) to anon, authenticated;

commit;
