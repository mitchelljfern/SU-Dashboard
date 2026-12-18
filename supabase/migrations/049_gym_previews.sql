-- Instant gym website preview (/build), backend in the gym-preview edge function.
-- Visitors never sign in: only the edge function (service role) reads or writes these tables.
-- No raw IPs are kept, only a salted hash, for the per-connection limits.

-- Email codes. One row per code sent (or per "here's your existing link" email), used for limits too.
create table if not exists public.gym_preview_codes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email_norm text not null,
  code_hash text not null,
  ip_hash text not null,
  attempts int not null default 0,
  used boolean not null default false
);
create index if not exists gym_preview_codes_email on public.gym_preview_codes (email_norm, created_at desc);
create index if not exists gym_preview_codes_ip on public.gym_preview_codes (ip_hash, created_at desc);

-- One preview per normalized email. input = the visitor's form (facts), copy = Claude's words.
create table if not exists public.gym_previews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  email_norm text not null unique,
  ip_hash text not null,
  edit_key_hash text not null,
  input jsonb not null,
  copy jsonb,
  design text,
  theme text not null default 'light',
  rewrites int not null default 0,
  repaired boolean,
  input_tokens int,
  output_tokens int,
  views int not null default 0,
  last_viewed_at timestamptz,
  expires_at timestamptz not null,
  launched_at timestamptz
);
create index if not exists gym_previews_time on public.gym_previews (created_at desc);
create index if not exists gym_previews_ip on public.gym_previews (ip_hash, created_at desc);

alter table public.gym_preview_codes enable row level security;
alter table public.gym_previews enable row level security;
revoke all on public.gym_preview_codes from anon, authenticated;
revoke all on public.gym_previews from anon, authenticated;
revoke all on sequence public.gym_preview_codes_id_seq from anon, authenticated;

-- Photos the visitor uploads. Public read (the preview page shows them), writes only from the edge function.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gym-previews', 'gym-previews', true, 1048576, array['image/jpeg'])
on conflict (id) do nothing;
