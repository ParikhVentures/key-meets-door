-- Backfill user_id for existing tenants from their accepted invites
UPDATE public.tenants t
SET user_id = ti.user_id
FROM public.tenant_invites ti
WHERE t.email = ti.email
  AND t.property_id = ti.property_id
  AND ti.status = 'accepted'
  AND ti.user_id IS NOT NULL
  AND t.user_id IS NULL;

-- Verify the update
SELECT COUNT(*) as tenants_updated FROM public.tenants WHERE user_id IS NOT NULL;
