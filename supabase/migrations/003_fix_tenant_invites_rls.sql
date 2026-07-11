-- Fix tenant_invites RLS issue

-- Disable RLS completely on tenant_invites
ALTER TABLE public.tenant_invites DISABLE ROW LEVEL SECURITY;

-- Drop any existing policies if they exist
DROP POLICY IF EXISTS "tenant_invites_all" ON public.tenant_invites;

-- Verify RLS is disabled
SELECT tablename, rowsecurity FROM pg_tables WHERE tablename = 'tenant_invites';
