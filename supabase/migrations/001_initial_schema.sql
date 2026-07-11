-- KeyMeetsDoor Initial Schema
-- Drop existing policies and tables first, then recreate

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own properties" ON public.properties;
DROP POLICY IF EXISTS "Users can insert their own properties" ON public.properties;
DROP POLICY IF EXISTS "Users can update their own properties" ON public.properties;
DROP POLICY IF EXISTS "Users can delete their own properties" ON public.properties;

DROP POLICY IF EXISTS "Users can view tenants of their properties" ON public.tenants;
DROP POLICY IF EXISTS "Users can insert tenants to their properties" ON public.tenants;
DROP POLICY IF EXISTS "Users can update tenants of their properties" ON public.tenants;
DROP POLICY IF EXISTS "Users can delete tenants of their properties" ON public.tenants;

DROP POLICY IF EXISTS "Users can view financials of their properties" ON public.financials;
DROP POLICY IF EXISTS "Users can insert financials for their properties" ON public.financials;
DROP POLICY IF EXISTS "Users can update financials of their properties" ON public.financials;
DROP POLICY IF EXISTS "Users can delete financials of their properties" ON public.financials;

DROP POLICY IF EXISTS "Users can view insurance of their properties" ON public.insurance;
DROP POLICY IF EXISTS "Users can insert insurance for their properties" ON public.insurance;
DROP POLICY IF EXISTS "Users can update insurance of their properties" ON public.insurance;
DROP POLICY IF EXISTS "Users can delete insurance of their properties" ON public.insurance;

DROP POLICY IF EXISTS "Users can view appliances of their properties" ON public.appliances;
DROP POLICY IF EXISTS "Users can insert appliances for their properties" ON public.appliances;
DROP POLICY IF EXISTS "Users can update appliances of their properties" ON public.appliances;
DROP POLICY IF EXISTS "Users can delete appliances of their properties" ON public.appliances;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.owners;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.owners;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.owners;

-- Drop tables if they exist
DROP TABLE IF EXISTS public.property_owners CASCADE;
DROP TABLE IF EXISTS public.appliances CASCADE;
DROP TABLE IF EXISTS public.insurance CASCADE;
DROP TABLE IF EXISTS public.financials CASCADE;
DROP TABLE IF EXISTS public.tenants CASCADE;
DROP TABLE IF EXISTS public.owners CASCADE;
DROP TABLE IF EXISTS public.properties CASCADE;

-- Create extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Properties Table
CREATE TABLE public.properties (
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

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own properties"
  ON public.properties FOR SELECT
  USING (owner_id = auth.uid());

CREATE POLICY "Users can insert their own properties"
  ON public.properties FOR INSERT
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can update their own properties"
  ON public.properties FOR UPDATE
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Users can delete their own properties"
  ON public.properties FOR DELETE
  USING (owner_id = auth.uid());

-- Tenants Table
CREATE TABLE public.tenants (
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

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view tenants of their properties"
  ON public.tenants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = tenants.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert tenants to their properties"
  ON public.tenants FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = tenants.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update tenants of their properties"
  ON public.tenants FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = tenants.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete tenants of their properties"
  ON public.tenants FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = tenants.property_id
      AND properties.owner_id = auth.uid()
    )
  );

-- Financials Table
CREATE TABLE public.financials (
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

ALTER TABLE public.financials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view financials of their properties"
  ON public.financials FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = financials.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert financials for their properties"
  ON public.financials FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = financials.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update financials of their properties"
  ON public.financials FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = financials.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete financials of their properties"
  ON public.financials FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = financials.property_id
      AND properties.owner_id = auth.uid()
    )
  );

-- Insurance Table
CREATE TABLE public.insurance (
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

ALTER TABLE public.insurance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view insurance of their properties"
  ON public.insurance FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = insurance.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert insurance for their properties"
  ON public.insurance FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = insurance.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update insurance of their properties"
  ON public.insurance FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = insurance.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete insurance of their properties"
  ON public.insurance FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = insurance.property_id
      AND properties.owner_id = auth.uid()
    )
  );

-- Appliances Table
CREATE TABLE public.appliances (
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

ALTER TABLE public.appliances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view appliances of their properties"
  ON public.appliances FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = appliances.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert appliances for their properties"
  ON public.appliances FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = appliances.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update appliances of their properties"
  ON public.appliances FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = appliances.property_id
      AND properties.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete appliances of their properties"
  ON public.appliances FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.properties
      WHERE properties.id = appliances.property_id
      AND properties.owner_id = auth.uid()
    )
  );

-- Owners Table (User Profiles)
CREATE TABLE public.owners (
  id uuid not null primary key references auth.users(id) on delete cascade,
  first_name text,
  last_name text,
  email text,
  phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

ALTER TABLE public.owners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON public.owners FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Users can insert their own profile"
  ON public.owners FOR INSERT
  WITH CHECK (id = auth.uid());

CREATE POLICY "Users can update their own profile"
  ON public.owners FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Property Owners Table (Co-owners)
CREATE TABLE public.property_owners (
  id uuid default uuid_generate_v4() primary key,
  property_id uuid not null references public.properties(id) on delete cascade,
  email text not null,
  first_name text not null,
  last_name text not null,
  status text default 'invited',
  user_id uuid references auth.users(id) on delete set null,
  invite_token text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(property_id, email)
);

ALTER TABLE public.property_owners DISABLE ROW LEVEL SECURITY;

-- Create Indexes
CREATE INDEX properties_owner_id_idx ON public.properties(owner_id);
CREATE INDEX properties_created_at_idx ON public.properties(created_at);
CREATE INDEX property_owners_property_id_idx ON public.property_owners(property_id);
CREATE INDEX property_owners_email_idx ON public.property_owners(email);
CREATE INDEX property_owners_invite_token_idx ON public.property_owners(invite_token);
CREATE INDEX tenants_property_id_idx ON public.tenants(property_id);
CREATE INDEX tenants_is_primary_idx ON public.tenants(is_primary);
CREATE INDEX financials_property_id_idx ON public.financials(property_id);
CREATE INDEX insurance_property_id_idx ON public.insurance(property_id);
CREATE INDEX insurance_end_date_idx ON public.insurance(end_date);
CREATE INDEX appliances_property_id_idx ON public.appliances(property_id);
CREATE INDEX appliances_warranty_expiry_idx ON public.appliances(warranty_expiry);
