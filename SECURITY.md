# Supabase security rollout

For a new Supabase project, run these files in this order from the SQL Editor:

1. [`20260711_000_create_schema.sql`](supabase/migrations/20260711_000_create_schema.sql)
2. [`20260711_lock_down_public_data.sql`](supabase/migrations/20260711_lock_down_public_data.sql)

No backup is needed for a new database. Do **not** run the old client-side seed script: it uses the public browser key and is intentionally incompatible with the locked-down database.

The migration intentionally breaks the old browser-only admin login: an admin password and operator PIN cannot be secure when the browser can read them. Create Supabase Auth users, then authorize staff explicitly:

```sql
insert into public.profiles (id, role)
values ('AUTH_USER_UUID', 'admin');
```

Reset every old admin passcode and operator PIN. They must be considered exposed. Do not place a `service_role` key in any `VITE_*` variable or client code.

Public RSVP uses `submit_rsvp`; deploy it behind a Supabase Edge Function with Turnstile/CAPTCHA verification and rate limiting before a public launch. Use `?invite=<invitation_token UUID>` for private invitation links; do not use predictable `?g=<guest id>` URLs.

Deploy `supabase/functions/manage-operator` before using the dashboard's operator-management tab. It creates internal Supabase Auth accounts, so a panitia member can sign in with the displayed `op-...` code and PIN without needing an email address.
