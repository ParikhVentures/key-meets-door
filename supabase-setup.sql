-- KeyMeetsDoor Supabase Schema Setup
-- Copy and paste this entire script into Supabase SQL Editor

-- ============================================================
-- Enable extensions
-- ============================================================
create extension if not exists "uuid-ossp";

-- ============================================================
-- Properties Table
-- ============================================================
create table if not exists public.properties (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  address_line_1 text not null,
  address_line_2 text,
  city text,
  state text,
  zip_code text,
  property_type text,
  bedrooms integer,
  bathrooms numeric,
  square_feet integer,
  year_built integer,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.properties enable row level security;

create policy "Users can view their own properties"
  on public.properties for select
  using (owner_id = auth.uid());

create policy "Users can insert their own properties"
  on public.properties for insert
  with check (owner_id = auth.uid());

create policy "Users can update their own properties"
  on public.properties for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Users can delete their own properties"
  on public.properties for delete
  using (owner_id = auth.uid());

-- ============================================================
-- Property Owners Table (Co-owners for each property)
-- ============================================================
create table if not exists public.property_owners (
  id uuid default uuid_generate_v4() primary key,
  property_id uuid not null references public.properties(id) on delete cascade,
  email text not null,
  first_name text not null,
  last_name text not null,
  status text default 'invited', -- invited or active
  user_id uuid references auth.users(id) on delete set null,
  invite_token text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(property_id, email)
);

alter table public.property_owners enable row level security;

create policy "Users can view owners of their properties"
  on public.property_owners for select
  using (
    exists (
      select 1 from public.properties
      where properties.id = property_owners.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can invite owners to their properties"
  on public.property_owners for insert
  with check (
    exists (
      select 1 from public.properties
      where properties.id = property_owners.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can remove owners from their properties"
  on public.property_owners for delete
  using (
    exists (
      select 1 from public.properties
      where properties.id = property_owners.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- Tenants Table
-- ============================================================
create table if not exists public.tenants (
  id uuid default uuid_generate_v4() primary key,
  property_id uuid not null references public.properties(id) on delete cascade,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  is_primary boolean default false,
  lease_start date,
  lease_end date,
  monthly_rent numeric,
  security_deposit numeric,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.tenants enable row level security;

create policy "Users can view tenants of their properties"
  on public.tenants for select
  using (
    exists (
      select 1 from public.properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can insert tenants to their properties"
  on public.tenants for insert
  with check (
    exists (
      select 1 from public.properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can update tenants of their properties"
  on public.tenants for update
  using (
    exists (
      select 1 from public.properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can delete tenants of their properties"
  on public.tenants for delete
  using (
    exists (
      select 1 from public.properties
      where properties.id = tenants.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- Financials Table
-- ============================================================
create table if not exists public.financials (
  id uuid default uuid_generate_v4() primary key,
  property_id uuid not null references public.properties(id) on delete cascade,
  purchase_price numeric,
  current_value numeric,
  mortgage_amount numeric,
  mortgage_rate numeric,
  mortgage_term_months integer,
  property_tax_annual numeric,
  insurance_cost_annual numeric,
  maintenance_reserve numeric,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.financials enable row level security;

create policy "Users can view financials of their properties"
  on public.financials for select
  using (
    exists (
      select 1 from public.properties
      where properties.id = financials.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can insert financials for their properties"
  on public.financials for insert
  with check (
    exists (
      select 1 from public.properties
      where properties.id = financials.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can update financials of their properties"
  on public.financials for update
  using (
    exists (
      select 1 from public.properties
      where properties.id = financials.property_id
      and properties.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.properties
      where properties.id = financials.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can delete financials of their properties"
  on public.financials for delete
  using (
    exists (
      select 1 from public.properties
      where properties.id = financials.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- Insurance Table
-- ============================================================
create table if not exists public.insurance (
  id uuid default uuid_generate_v4() primary key,
  property_id uuid not null references public.properties(id) on delete cascade,
  provider text not null,
  policy_number text,
  coverage_amount numeric,
  deductible numeric,
  premium_annual numeric,
  start_date date,
  end_date date,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.insurance enable row level security;

create policy "Users can view insurance of their properties"
  on public.insurance for select
  using (
    exists (
      select 1 from public.properties
      where properties.id = insurance.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can insert insurance for their properties"
  on public.insurance for insert
  with check (
    exists (
      select 1 from public.properties
      where properties.id = insurance.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can update insurance of their properties"
  on public.insurance for update
  using (
    exists (
      select 1 from public.properties
      where properties.id = insurance.property_id
      and properties.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.properties
      where properties.id = insurance.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can delete insurance of their properties"
  on public.insurance for delete
  using (
    exists (
      select 1 from public.properties
      where properties.id = insurance.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- Appliances Table
-- ============================================================
create table if not exists public.appliances (
  id uuid default uuid_generate_v4() primary key,
  property_id uuid not null references public.properties(id) on delete cascade,
  name text not null,
  brand text,
  model text,
  serial_number text,
  purchase_date date,
  warranty_expiry date,
  cost numeric,
  notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.appliances enable row level security;

create policy "Users can view appliances of their properties"
  on public.appliances for select
  using (
    exists (
      select 1 from public.properties
      where properties.id = appliances.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can insert appliances for their properties"
  on public.appliances for insert
  with check (
    exists (
      select 1 from public.properties
      where properties.id = appliances.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can update appliances of their properties"
  on public.appliances for update
  using (
    exists (
      select 1 from public.properties
      where properties.id = appliances.property_id
      and properties.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.properties
      where properties.id = appliances.property_id
      and properties.owner_id = auth.uid()
    )
  );

create policy "Users can delete appliances of their properties"
  on public.appliances for delete
  using (
    exists (
      select 1 from public.properties
      where properties.id = appliances.property_id
      and properties.owner_id = auth.uid()
    )
  );

-- ============================================================
-- Owners Table (User Profiles)
-- ============================================================
create table if not exists public.owners (
  id uuid not null primary key references auth.users(id) on delete cascade,
  first_name text,
  last_name text,
  email text,
  phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.owners enable row level security;

create policy "Users can view their own profile"
  on public.owners for select
  using (id = auth.uid());

create policy "Users can insert their own profile"
  on public.owners for insert
  with check (id = auth.uid());

create policy "Users can update their own profile"
  on public.owners for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- ============================================================
-- Indexes for Performance
-- ============================================================
create index if not exists properties_owner_id_idx on public.properties(owner_id);
create index if not exists properties_created_at_idx on public.properties(created_at);
create index if not exists property_owners_property_id_idx on public.property_owners(property_id);
create index if not exists property_owners_email_idx on public.property_owners(email);
create index if not exists tenants_property_id_idx on public.tenants(property_id);
create index if not exists tenants_is_primary_idx on public.tenants(is_primary);
create index if not exists financials_property_id_idx on public.financials(property_id);
create index if not exists insurance_property_id_idx on public.insurance(property_id);
create index if not exists insurance_end_date_idx on public.insurance(end_date);
create index if not exists appliances_property_id_idx on public.appliances(property_id);
create index if not exists appliances_warranty_expiry_idx on public.appliances(warranty_expiry);
