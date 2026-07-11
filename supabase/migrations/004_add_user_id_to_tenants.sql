-- Add user_id field to tenants table
ALTER TABLE public.tenants ADD COLUMN user_id uuid references auth.users(id) on delete set null;

-- Create index for performance
CREATE INDEX idx_tenants_user_id ON public.tenants(user_id);
