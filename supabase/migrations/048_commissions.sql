-- Sales commission history, shown on the Commission page.
--
-- One row per commission line: an upfront, a stick bonus, a residual, a bonus
-- or a clawback. rep_id is a real column so RLS can scope rows without reading
-- the jsonb.
--
-- data (jsonb):
--   date     'YYYY-MM-DD', the day the client's payment cleared
--   client   client or business name
--   what     plan or project, e.g. "Website Starter, $299/mo"
--   kind     upfront | stick | residual | custom | addon | bonus | clawback
--   sale     the payment the commission is on
--   amount   the commission itself; negative for a clawback
--   status   pending | paid
--   paidOn   'YYYY-MM-DD', set when it is marked paid
--   sample   true = a layout example, left out of every total
--
-- Who sees what is decided here, not in the browser:
--   * an admin sees and manages every row;
--   * a team member sees only rows where they are the rep;
--   * a client never sees any.

create table if not exists public.commissions (
  id         text primary key,
  rep_id     uuid not null references public.profiles(id) on delete cascade,
  ts         bigint not null default (extract(epoch from now())*1000)::bigint,
  data       jsonb  not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists commissions_rep_idx on public.commissions (rep_id);

alter table public.commissions enable row level security;

drop policy if exists commissions_select on public.commissions;
create policy commissions_select on public.commissions
  for select to authenticated
  using (public.is_admin() or (public.is_team() and rep_id = (select auth.uid())));

drop policy if exists commissions_admin_insert on public.commissions;
create policy commissions_admin_insert on public.commissions
  for insert to authenticated with check (public.is_admin());

drop policy if exists commissions_admin_update on public.commissions;
create policy commissions_admin_update on public.commissions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists commissions_admin_delete on public.commissions;
create policy commissions_admin_delete on public.commissions
  for delete to authenticated using (public.is_admin());
