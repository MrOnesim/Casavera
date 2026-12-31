-- ============================================================================
-- CASAVERA — migration 0003: remove the email-based admin bootstrap
-- ============================================================================
-- The admin panel now uses a single-password session (admin-login /
-- admin-api Edge Functions). No Supabase Auth admin user exists anymore, so
-- the owner-bootstrap trigger (which referenced a personal email) is dropped.
-- ============================================================================

drop trigger if exists on_auth_user_created_admin on auth.users;
drop function if exists public.bootstrap_owner_admin();
