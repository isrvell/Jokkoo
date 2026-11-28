-- Jokkoo: keep the email alert settings in Supabase Vault
-- Safe to run more than once. Run it after 20261128130000_message_email_alerts.sql.
--
-- The message-emails Edge Function can now read its settings from Vault
-- instead of Edge Function secrets, so everything is set up from the SQL
-- Editor. Edge Function secrets with the same meaning still win if present.
--
-- Emails go through Gmail when jokkoo_smtp_user and jokkoo_smtp_pass are
-- set (no domain needed, about 500 emails a day), otherwise through Resend.
--
--   Vault name                 Edge Function secret   Example
--   jokkoo_smtp_user           SMTP_USER              jokkoo.app@gmail.com
--   jokkoo_smtp_pass           SMTP_PASS              Gmail app password (16 letters)
--   jokkoo_resend_api_key      RESEND_API_KEY         re_...
--   jokkoo_email_from          EMAIL_FROM             Jokkoo <notifications@jokkoo.com> (Resend only;
--                                                     with Gmail the sender is always the Gmail address)
--   jokkoo_site_url            SITE_URL               https://jokkoo.com
--   jokkoo_email_cron_secret   EMAIL_CRON_SECRET      (random, made below)
--   jokkoo_project_url         (used by the schedule) https://<ref>.supabase.co

-- Only the server (service_role) can read these.
create or replace function public.email_settings()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(jsonb_object_agg(name, decrypted_secret), '{}'::jsonb)
    from vault.decrypted_secrets
   where name in ('jokkoo_resend_api_key', 'jokkoo_email_from', 'jokkoo_site_url', 'jokkoo_email_cron_secret',
                  'jokkoo_smtp_user', 'jokkoo_smtp_pass');
$$;

revoke all on function public.email_settings() from public, anon, authenticated;
grant execute on function public.email_settings() to service_role;

-- A random secret shared by the schedule and the Edge Function, made once.
-- Nobody needs to know its value.
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'jokkoo_email_cron_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'jokkoo_email_cron_secret');
  end if;
end;
$$;
