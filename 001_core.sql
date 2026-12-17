-- BSCH Digital Solutions: core CRM tables with Row Level Security
-- Run once in Supabase: SQL Editor > New query > paste > Run

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text, full_name text,
  role text not null default 'customer' check (role in ('admin','staff','customer')),
  created_at timestamptz not null default now()
);

create function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','staff'));
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create sequence public.lead_seq; create sequence public.demo_seq;

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  lead_code text unique not null,
  org_name text not null, org_type text, contact_person text not null,
  phone text not null, email text, location text,
  current_method text, problems text, modules text[] not null default '{}',
  users_count int, budget text, notes text,
  status text not null default 'New' check (status in
    ('New','Contacted','Interested','Meeting Scheduled','Demo Scheduled','Proposal Sent','Negotiation','Won','Lost')),
  source text not null default 'Website',
  assigned_to uuid references public.profiles(id),
  last_contact date, next_followup date,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.leads (status); create index on public.leads (next_followup);

create table public.demo_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text unique not null,
  lead_id uuid references public.leads(id) on delete set null,
  org_name text not null, contact_person text not null, phone text not null, email text,
  demo_type text, preferred_date date, preferred_time time, meeting_mode text, notes text,
  status text not null default 'Requested' check (status in ('Requested','Confirmed','Rescheduled','Cancelled')),
  created_at timestamptz not null default now()
);

create table public.lead_followups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  followup_date date not null, followup_time time,
  method text check (method in ('Phone','WhatsApp','Email','In-person visit','Online meeting')),
  notes text, outcome text, assigned_to uuid references public.profiles(id),
  status text not null default 'Pending' check (status in ('Pending','Completed','Rescheduled')),
  created_at timestamptz not null default now()
);

-- Row Level Security: nobody reads or writes directly except BSCH staff
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.demo_bookings enable row level security;
alter table public.lead_followups enable row level security;

create policy "own profile" on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy "staff all leads" on public.leads for all using (public.is_staff()) with check (public.is_staff());
create policy "staff all demos" on public.demo_bookings for all using (public.is_staff()) with check (public.is_staff());
create policy "staff all followups" on public.lead_followups for all using (public.is_staff()) with check (public.is_staff());

-- Public forms submit through these two validated functions only (no direct table access)
create function public.submit_lead(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare code text;
begin
  if length(trim(coalesce(p->>'org_name',''))) = 0 or length(p->>'org_name') > 200
     or length(trim(coalesce(p->>'contact_person',''))) = 0
     or coalesce(p->>'phone','') !~ '^[0-9+ -]{8,15}$' then
    raise exception 'invalid enquiry';
  end if;
  code := 'BSCH-LEAD-' || extract(year from now())::int || '-' || lpad(nextval('public.lead_seq')::text, 4, '0');
  insert into public.leads (lead_code, org_name, org_type, contact_person, phone, email, location,
    current_method, problems, modules, users_count, budget, notes)
  values (code, left(p->>'org_name',200), left(p->>'org_type',50), left(p->>'contact_person',150),
    p->>'phone', left(p->>'email',200), left(p->>'location',200), left(p->>'current_method',2000),
    left(p->>'problems',2000),
    coalesce(array(select left(x,60) from jsonb_array_elements_text(coalesce(p->'modules','[]'::jsonb)) x limit 20), '{}'),
    nullif(p->>'users_count','')::int, left(p->>'budget',60), left(p->>'notes',2000));
  return code;
end $$;

create function public.submit_demo(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare code text;
begin
  if length(trim(coalesce(p->>'org_name',''))) = 0 or length(p->>'org_name') > 200
     or length(trim(coalesce(p->>'contact_person',''))) = 0
     or coalesce(p->>'phone','') !~ '^[0-9+ -]{8,15}$' then
    raise exception 'invalid demo request';
  end if;
  code := 'BSCH-DEMO-' || extract(year from now())::int || '-' || lpad(nextval('public.demo_seq')::text, 4, '0');
  insert into public.demo_bookings (booking_code, org_name, contact_person, phone, email, demo_type,
    preferred_date, preferred_time, meeting_mode, notes)
  values (code, left(p->>'org_name',200), left(p->>'contact_person',150), p->>'phone', left(p->>'email',200),
    left(p->>'demo_type',60), nullif(p->>'preferred_date','')::date, nullif(p->>'preferred_time','')::time,
    left(p->>'meeting_mode',40), left(p->>'notes',2000));
  return code;
end $$;

revoke all on function public.submit_lead(jsonb), public.submit_demo(jsonb) from public;
grant execute on function public.submit_lead(jsonb), public.submit_demo(jsonb) to anon, authenticated;

-- AFTER you register your own account in the app, make yourself admin (replace the email):
-- update public.profiles set role = 'admin' where email = 'bschconsultancy@gmail.com';
