-- Mailing contacts: the people Social Upgrades may email as a list (the
-- weekly newsletter first). Same id / client_id / ts / data(jsonb) shape as
-- the other collections, so it rides the existing sync layer. client_id is
-- always null: these rows are Social Upgrades' own contacts.
--
--   data: { email, name, company, status, source, sourceNote, lists[],
--           note, addedAt, addedBy, statusAt }
--   status: active        gets list emails
--           review        waiting on a yes or no from Mitchell
--           unsubscribed  asked to stop, never emailed again
--           bounced       address failed
--   source: client | consult | inquiry | trial | manual
--
-- Two things stay out of this table on purpose:
--   * public.site_leads, the enquiries from a client's own website. Those
--     people belong to the client, not to Social Upgrades.
--   * public.leads, the cold outreach pipeline. Anyone in there is already
--     getting outreach emails, so they are held: the dashboard lists them as
--     Held straight from public.leads, and newsletter_recipients below drops
--     their address even if a matching contact is marked active.

create table if not exists public.mailing_contacts (
  id         text primary key,
  client_id  text references public.clients(id) on delete cascade,
  ts         bigint not null default (extract(epoch from now())*1000)::bigint,
  data       jsonb  not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create unique index if not exists mailing_contacts_email_key on public.mailing_contacts (lower(data->>'email'));
create index if not exists mailing_contacts_status_idx on public.mailing_contacts ((data->>'status'));

alter table public.mailing_contacts enable row level security;

-- Team only. A client login gets nothing back.
drop policy if exists mailing_contacts_team_all on public.mailing_contacts;
create policy mailing_contacts_team_all on public.mailing_contacts for all to authenticated
  using (public.is_team()) with check (public.is_team());

-- The only list a send should ever read: active contacts whose address is not
-- in the outreach pipeline. A free trial signup sits in public.leads too
-- (source 'trial'), and that is an inbound customer, so it does not hold.
create or replace view public.newsletter_recipients with (security_invoker = true) as
select c.id,
       lower(c.data->>'email') as email,
       c.data->>'name'        as name,
       c.data->>'company'     as company,
       c.data->'lists'        as lists
from public.mailing_contacts c
where c.data->>'status' = 'active'
  and coalesce(c.data->>'email','') <> ''
  and not exists (
    select 1 from public.leads l
    where lower(l.data->>'email') = lower(c.data->>'email')
      and coalesce(l.data->>'source','') <> 'trial'
  );

revoke all on public.newsletter_recipients from anon;
