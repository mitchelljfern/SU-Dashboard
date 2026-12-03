-- Brand sync: one keyed URL per client that outside AI agents (first one is
-- CMJJ's GrokBot) can read and update, so both sides always use the same
-- brand kit. Served by the brand-sync edge function; the key is shown on the
-- client's password protected page (client-public-page returns it).
--
-- brand_sync     one row per client that has sync turned on; key is the secret
-- brand_changes  every change made through the URL, with before and after,
--                so nothing is lost and anything can be undone by hand.
--
-- Only the service role (edge functions) touches these tables. Team members
-- can read the change log.

create table if not exists public.brand_sync (
  client_id  text primary key references public.clients(id) on delete cascade,
  key        text not null unique,
  created_at timestamptz not null default now()
);
alter table public.brand_sync enable row level security;

create table if not exists public.brand_changes (
  id         bigint generated always as identity primary key,
  client_id  text not null references public.clients(id) on delete cascade,
  ts         timestamptz not null default now(),
  by         text,
  note       text,
  field      text not null,
  before     jsonb,
  after      jsonb
);
create index if not exists brand_changes_client_ts on public.brand_changes (client_id, ts desc);
alter table public.brand_changes enable row level security;

drop policy if exists brand_changes_team_read on public.brand_changes;
create policy brand_changes_team_read on public.brand_changes
  for select using (public.is_team());

insert into public.brand_sync (client_id, key)
values ('cmjj', 'bk_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''))
on conflict (client_id) do nothing;
