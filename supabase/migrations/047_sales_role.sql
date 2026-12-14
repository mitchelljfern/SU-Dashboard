-- Sales role.
--
-- A sales person is a team member with a shorter dashboard: Overview (their
-- own lead pipeline), Growth (Leads and Free Trials), Messages and Clients.
-- The flag only shapes the view. In Postgres a sales person is ordinary
-- staff, exactly like any other non-admin team member.
--
-- clients.manager_id is the team member who manages the account. A sales
-- person's Clients page and client message boards list only the clients
-- they manage.

alter table public.profiles
  add column if not exists is_sales boolean not null default false;

alter table public.clients
  add column if not exists manager_id uuid references public.profiles(id) on delete set null;

-- A client must not be able to change who manages their account.
create or replace function public.clients_client_update_guard()
returns trigger language plpgsql security definer
set search_path = public, pg_temp as $$
begin
  if not public.is_team() then
    new.id                 := old.id;
    new.name               := old.name;
    new.domain             := old.domain;
    new.service            := old.service;
    new.plan               := old.plan;
    new.price              := old.price;
    new.hours_used         := old.hours_used;
    new.hours_total        := old.hours_total;
    new.businesses         := old.businesses;
    new.billing_portal_url := old.billing_portal_url;
    new.billing_cycle      := old.billing_cycle;
    new.billing_type       := old.billing_type;
    new.hourly_rate        := old.hourly_rate;
    new.color              := old.color;
    new.created_at         := old.created_at;
    new.manager_id         := old.manager_id;
    -- only new.pulse and new.pulse_month survive
  end if;
  return new;
end $$;

-- Inviting a team member can mark them as sales. The new argument has a
-- default, so a dashboard that does not send it keeps working.
drop function if exists public.admin_create_team_member(text, text, text, numeric, boolean);
create or replace function public.admin_create_team_member(
  p_email text, p_password text default null, p_name text default '',
  p_rate numeric default 20, p_is_accountant boolean default false,
  p_is_sales boolean default false)
returns uuid language plpgsql security definer
set search_path = public, extensions, pg_temp as $$
declare uid uuid; pw text;
begin
  if not public.is_admin() then
    raise exception 'only an admin can create team members' using errcode = '42501';
  end if;
  if coalesce(p_password,'') = '' then
    pw := encode(extensions.gen_random_bytes(24), 'base64');
  elsif length(p_password) < 12 then
    raise exception 'password must be at least 12 characters' using errcode = '22023';
  else
    pw := p_password;
  end if;
  uid := public.provision_user(p_email, pw, 'team', null, p_name);
  update public.profiles
     set is_accountant = coalesce(p_is_accountant, false),
         is_sales = coalesce(p_is_sales, false), is_admin = false
   where id = uid;
  insert into public.team_rates (profile_id, hourly_rate)
  values (uid, coalesce(p_rate, 20))
  on conflict (profile_id) do update set hourly_rate = excluded.hourly_rate;
  return uid;
end $$;
revoke execute on function public.admin_create_team_member(text, text, text, numeric, boolean, boolean) from public, anon;
grant  execute on function public.admin_create_team_member(text, text, text, numeric, boolean, boolean) to authenticated;
