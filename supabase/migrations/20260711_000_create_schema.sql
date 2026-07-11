-- Fresh WebNikah schema. Apply this first to a brand-new Supabase project.
create extension if not exists pgcrypto;

create table public.settings (
  id text primary key,
  bride_name text not null,
  bride_short text not null,
  bride_parents text not null,
  groom_name text not null,
  groom_short text not null,
  groom_parents text not null,
  date date not null,
  time text not null,
  venue text not null,
  address text not null,
  maps_url text not null,
  calendar_url text not null,
  gifts jsonb not null default '[]'::jsonb,
  stories jsonb not null default '[]'::jsonb,
  gallery jsonb not null default '[]'::jsonb,
  mode text not null default 'private' check (mode in ('public', 'private')),
  admin_passcode text not null,
  created_at timestamptz not null default now()
);

create table public.guests (
  id text primary key,
  name text not null,
  phone text,
  email text,
  role text not null default 'Regular',
  allotted_seats integer not null default 1 check (allotted_seats between 1 and 20),
  status text not null default 'Pending' check (status in ('Pending', 'Attending', 'Declined')),
  actual_guests_count integer not null default 0 check (actual_guests_count >= 0),
  wishes text not null default '',
  is_checked_in boolean not null default false,
  check_in_time timestamptz,
  operator_name text,
  created_at timestamptz not null default now()
);

create table public.wishes (
  id text primary key,
  guest_id text references public.guests(id) on delete set null,
  name text not null,
  text text not null,
  "timestamp" timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.operators (
  id text primary key,
  name text not null,
  pin text not null,
  created_at timestamptz not null default now()
);

create index guests_created_at_idx on public.guests(created_at);
create index wishes_timestamp_idx on public.wishes("timestamp" desc);
