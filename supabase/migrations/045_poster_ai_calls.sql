-- Usage log for the free poster tool's AI step (poster-extract edge function).
-- One row per Claude call, used for per-visitor and daily limits and cost checks.
-- Only a salted hash of the caller's IP is kept. No client data lives here.
create table if not exists public.poster_ai_calls (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ip_hash text not null,
  input_tokens int,
  output_tokens int,
  ok boolean
);
create index if not exists poster_ai_calls_ip_time on public.poster_ai_calls (ip_hash, created_at desc);
create index if not exists poster_ai_calls_time on public.poster_ai_calls (created_at desc);

-- Only the edge function (service role) reads or writes this table.
alter table public.poster_ai_calls enable row level security;
revoke all on public.poster_ai_calls from anon, authenticated;
