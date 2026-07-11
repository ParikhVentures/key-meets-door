-- ============================================================
-- KeyMeetsDoor — Supabase Schema
-- Run this in the Supabase SQL Editor to set up your database
-- ============================================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ============================================================
-- OWNERS (extends Supabase auth.users)
-- ============================================================
create table public.owners (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text,
  last_name text,
  email text not null,
  phone text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.owners enable row level security;

create policy "Owners can view own profile"
  on public.owners for select
  using (auth.uid() = id);

create policy "Owners can update own profile"
  on public.owners for update
  using (auth.uid() = id);

-- ============================================================
-- PROPERTIES
-- ============================================================
create table public.properties (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid not null references public.owners(id) on delete cascade,
  address_line_1 text not null,
  address_line_2 text,
  city text not null,
  state text not null,
  zip text not null,
  property_type text check (property_type in ('single-family', 'multi-unit', 'condo', 'townhouse', 'commercial')) default 'single-family',
  unit_count integer default 1,
  bedrooms integer,
  bathrooms numeric(3,1),
  sqft integer,
  photo_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.properties enable row level security;

create policy "Owners can view own properties"
  on public.properties for select
  using (auth.uid() = owner_id);

create policy "Owners can insert own properties"
  on public.properties for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update own properties"
  on public.properties for update
  using (auth.uid() = owner_id);

create policy "Owners can delete own properties"
  on public.properties for delete
  using (auth.uid() = owner_id);

-- ============================================================
-- TENANTS
-- ============================================================
create table public.tenants (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  is_primary boolean default true,
  lease_start date,
  lease_end date,
  lease_term_months integer,
  monthly_rent numeric(10,2),
  security_deposit numeric(10,2),
  renewal_type text check (renewal_type in ('auto', 'manual', 'month-to-month')) default 'auto',
  renewal_notice_days integer default 60,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.tenants enable row level security;

create policy "Owners can view tenants of own properties"
  on public.tenants for select
  using (
    exists (
      select 1 from public.properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Owners can insert tenants to own properties"
  on public.tenants for insert
  with check (
    exists (
      select 1 from public.properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Owners can update tenants of own properties"
  on public.tenants for update
  using (
    exists (
      select 1 from public.properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Owners can delete tenants of own properties"
  on public.tenants for delete
  using (
    exists (
      select 1 from public.properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- FINANCIALS (per property)
-- ============================================================
create table public.financials (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties(id) on delete cascade unique,
  mortgage_servicer text,
  mortgage_account text,
  mortgage_balance numeric(12,2),
  monthly_mortgage numeric(10,2),
  yearly_taxes numeric(10,2),
  monthly_hoa numeric(10,2),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.financials enable row level security;

create policy "Owners can view financials of own properties"
  on public.financials for select
  using (
    exists (
      select 1 from public.properties
      where properties.id = financials.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Owners can manage financials of own properties"
  on public.financials for all
  using (
    exists (
      select 1 from public.properties
      where properties.id = financials.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- INSURANCE
-- ============================================================
create table public.insurance (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties(id) on delete cascade,
  provider text not null,
  policy_number text,
  coverage_amount numeric(12,2),
  annual_premium numeric(10,2),
  renewal_date date,
  document_url text,
  status text check (status in ('active', 'expired', 'pending')) default 'active',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.insurance enable row level security;

create policy "Owners can manage insurance of own properties"
  on public.insurance for all
  using (
    exists (
      select 1 from public.properties
      where properties.id = insurance.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- APPLIANCES (warranty tracking)
-- ============================================================
create table public.appliances (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties(id) on delete cascade,
  name text not null,
  brand text,
  model text,
  warranty_expiry date,
  document_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.appliances enable row level security;

create policy "Owners can manage appliances of own properties"
  on public.appliances for all
  using (
    exists (
      select 1 from public.properties
      where properties.id = appliances.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- PAYMENTS (rent payment history)
-- ============================================================
create table public.payments (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties(id) on delete cascade,
  tenant_id uuid references public.tenants(id) on delete set null,
  amount numeric(10,2) not null,
  due_date date not null,
  paid_date date,
  payment_method text,
  payment_reference text,
  status text check (status in ('paid', 'late', 'pending', 'missed')) default 'pending',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.payments enable row level security;

create policy "Owners can manage payments of own properties"
  on public.payments for all
  using (
    exists (
      select 1 from public.properties
      where properties.id = payments.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- INDEXES
-- ============================================================
create index idx_properties_owner on public.properties(owner_id);
create index idx_tenants_property on public.tenants(property_id);
create index idx_payments_property on public.payments(property_id);
create index idx_payments_due_date on public.payments(due_date);
create index idx_appliances_property on public.appliances(property_id);
create index idx_insurance_property on public.insurance(property_id);

-- ============================================================
-- HELPER VIEW: properties with tenant info
-- ============================================================
create or replace view public.properties_with_tenants as
select
  p.*,
  t.id as tenant_id,
  t.first_name as tenant_first_name,
  t.last_name as tenant_last_name,
  t.email as tenant_email,
  t.phone as tenant_phone,
  t.lease_start,
  t.lease_end,
  t.lease_term_months,
  t.monthly_rent,
  t.security_deposit,
  t.renewal_type,
  t.renewal_notice_days,
  case when t.id is not null then true else false end as is_occupied
from public.properties p
left join public.tenants t on t.property_id = p.id and t.is_primary = true;

-- ============================================================
-- SEED DATA (optional — remove for production)
-- ============================================================
-- Run these AFTER signing up your first user, replacing
-- 'YOUR_USER_UUID' with the UUID from auth.users.

-- insert into public.owners (id, first_name, last_name, email)
-- values ('YOUR_USER_UUID', 'Margaret', 'Chen', 'margaret@example.com');

-- insert into public.properties (owner_id, address_line_1, address_line_2, city, state, zip, property_type, bedrooms, bathrooms, sqft)
-- values
--   ('YOUR_USER_UUID', '12 Oak Street', 'Unit 4B', 'Brooklyn', 'NY', '11215', 'multi-unit', 2, 1, 920),
--   ('YOUR_USER_UUID', '7 Maple Avenue', null, 'Brooklyn', 'NY', '11215', 'single-family', 3, 2, 1400),
--   ('YOUR_USER_UUID', '88 Elm Road', 'Unit 3', 'Brooklyn', 'NY', '11201', 'multi-unit', 1, 1, 650),
--   ('YOUR_USER_UUID', '221 Birch Lane', null, 'Brooklyn', 'NY', '11217', 'townhouse', 4, 2.5, 2100);
