-- Tenant Invites Schema
-- Replace property_owners with tenant_invites table

-- Drop old property_owners table
DROP TABLE IF EXISTS public.property_owners CASCADE;

-- Create tenant_invites table
CREATE TABLE public.tenant_invites (
  id uuid default uuid_generate_v4() primary key,
  property_id uuid not null references public.properties(id) on delete cascade,
  email text not null,
  first_name text not null,
  last_name text not null,
  invite_token text unique not null,
  status text default 'invited', -- invited, accepted, declined
  user_id uuid references auth.users(id) on delete set null,
  phone text,
  lease_start date,
  lease_end date,
  monthly_rent numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(property_id, email)
);

-- Disable RLS for tenant_invites (simpler approach)
ALTER TABLE public.tenant_invites DISABLE ROW LEVEL SECURITY;

-- Create indexes
CREATE INDEX tenant_invites_property_id_idx ON public.tenant_invites(property_id);
CREATE INDEX tenant_invites_email_idx ON public.tenant_invites(email);
CREATE INDEX tenant_invites_invite_token_idx ON public.tenant_invites(invite_token);
CREATE INDEX tenant_invites_user_id_idx ON public.tenant_invites(user_id);
