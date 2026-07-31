-- Skema Database PostgreSQL untuk Neon (WebNikah / WeddingPro)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Tabel Settings
CREATE TABLE IF NOT EXISTS public.settings (
  id TEXT PRIMARY KEY,
  bride_name TEXT NOT NULL,
  bride_short TEXT NOT NULL,
  bride_parents TEXT NOT NULL,
  groom_name TEXT NOT NULL,
  groom_short TEXT NOT NULL,
  groom_parents TEXT NOT NULL,
  date DATE NOT NULL,
  time TEXT NOT NULL,
  venue TEXT NOT NULL,
  address TEXT NOT NULL,
  maps_url TEXT NOT NULL,
  calendar_url TEXT NOT NULL,
  gifts JSONB NOT NULL DEFAULT '[]'::jsonb,
  stories JSONB NOT NULL DEFAULT '[]'::jsonb,
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  mode TEXT NOT NULL DEFAULT 'private' CHECK (mode IN ('public', 'private')),
  admin_passcode TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Guests
CREATE TABLE IF NOT EXISTS public.guests (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  role TEXT NOT NULL DEFAULT 'Regular',
  allotted_seats INTEGER NOT NULL DEFAULT 1 CHECK (allotted_seats BETWEEN 1 AND 20),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Attending', 'Declined')),
  actual_guests_count INTEGER NOT NULL DEFAULT 0 CHECK (actual_guests_count >= 0),
  wishes TEXT NOT NULL DEFAULT '',
  is_checked_in BOOLEAN NOT NULL DEFAULT FALSE,
  check_in_time TIMESTAMPTZ,
  operator_name TEXT,
  invitation_token UUID NOT NULL DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS guests_invitation_token_key ON public.guests (invitation_token);
CREATE INDEX IF NOT EXISTS guests_created_at_idx ON public.guests (created_at);

-- 3. Tabel Wishes
CREATE TABLE IF NOT EXISTS public.wishes (
  id TEXT PRIMARY KEY,
  guest_id TEXT REFERENCES public.guests(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  text TEXT NOT NULL,
  "timestamp" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS wishes_timestamp_idx ON public.wishes ("timestamp" DESC);

-- 4. Tabel Operators
CREATE TABLE IF NOT EXISTS public.operators (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  pin TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Users (Auth Admin & Operator)
CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'operator')),
  name TEXT NOT NULL,
  operator_code TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed default settings if empty
INSERT INTO public.settings (
  id, bride_name, bride_short, bride_parents, groom_name, groom_short, groom_parents,
  date, time, venue, address, maps_url, calendar_url, mode, admin_passcode
) VALUES (
  'wedding',
  'Sinta Larasati, S.Kom.', 'Sinta', 'Putri dari Bpk. Ir. H. Bambang Wijaya & Ibu Hj. Siti Aminah',
  'Rama Wijaya, S.T.', 'Rama', 'Putra dari Bpk. Dr. H. Ahmad Sunaryo & Ibu Hj. Sri Rahayu',
  '2026-10-18', '10:00 - 13:00 WIB (Akad) & 13:00 - 17:00 WIB (Resepsi)',
  'Gedung Sasana Kriya, TMII', 'Jl. Raya Taman Mini, Jakarta Timur, DKI Jakarta',
  'https://maps.app.goo.gl/W5zZzKxK1W77TjH78',
  'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Pernikahan+Rama+and+Sinta&dates=20261018T030000Z/20261018T100000Z&details=Undangan+Pernikahan+Rama+and+Sinta+di+Gedung+Sasana+Kriya+TMII&location=Gedung+Sasana+Kriya+TMII',
  'private', ''
) ON CONFLICT (id) DO NOTHING;
