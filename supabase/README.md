# Supabase database setup

The waitlist API uses a server-only Supabase client. Apply the migration in
`migrations/20260827170000_create_waitlist_entries.sql` through the Supabase SQL
Editor, or link the repository with the Supabase CLI and run `supabase db push`.

Configure these server environment variables in Vercel:

- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`

Never expose `SUPABASE_SECRET_KEY` through a `NEXT_PUBLIC_` variable. The table
has Row Level Security enabled, no browser policies, and only the server role is
granted insert/select access. New entries start with `verification_status =
'pending'` so their X links can be reviewed in the Supabase Table Editor.
