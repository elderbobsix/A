begin;

create table public.waitlist_entries (
  id uuid primary key default gen_random_uuid(),
  wallet_address text not null,
  x_handle text not null,
  quote_post_url text not null,
  comment_url text not null,
  verification_status text not null default 'pending',
  verified_at timestamptz,
  verification_notes text,
  created_at timestamptz not null default now(),

  constraint waitlist_wallet_address_format
    check (wallet_address ~ '^0x[0-9a-f]{40}$'),
  constraint waitlist_x_handle_format
    check (x_handle ~ '^[a-z0-9_]{1,15}$'),
  constraint waitlist_quote_post_url_format
    check (quote_post_url ~ '^https://x[.]com/[a-z0-9_]{1,15}/status/[0-9]+$'),
  constraint waitlist_comment_url_format
    check (comment_url ~ '^https://x[.]com/[a-z0-9_]{1,15}/status/[0-9]+$'),
  constraint waitlist_quote_post_owner
    check (split_part(quote_post_url, '/', 4) = x_handle),
  constraint waitlist_comment_owner
    check (split_part(comment_url, '/', 4) = x_handle),
  constraint waitlist_distinct_proof_links
    check (quote_post_url <> comment_url),
  constraint waitlist_verification_status_valid
    check (verification_status in ('pending', 'approved', 'rejected')),
  constraint waitlist_wallet_address_unique unique (wallet_address),
  constraint waitlist_x_handle_unique unique (x_handle),
  constraint waitlist_quote_post_url_unique unique (quote_post_url),
  constraint waitlist_comment_url_unique unique (comment_url)
);

create index waitlist_entries_review_queue_idx
  on public.waitlist_entries (verification_status, created_at desc);

comment on table public.waitlist_entries is
  'Server-created 404 NFT waitlist submissions with public X proof links.';
comment on column public.waitlist_entries.wallet_address is
  'Lowercase EVM wallet address.';
comment on column public.waitlist_entries.x_handle is
  'Lowercase X handle without the @ prefix.';
comment on column public.waitlist_entries.verification_status is
  'Manual review state for the submitted Quote Post and comment links.';

alter table public.waitlist_entries enable row level security;

-- The website writes through a server-only Supabase secret key. Browser roles
-- intentionally receive no table privileges and no RLS policies.
revoke all on table public.waitlist_entries from public, anon, authenticated, service_role;
grant select, insert on table public.waitlist_entries to service_role;

commit;
