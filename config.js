// Celebrate 2027 — public configuration.
// Only PUBLIC values belong here. The Supabase "anon" key is designed for the browser,
// and it is safe ONLY because schema.sql enables Row Level Security.
// Never put the service_role key, admin passwords, or other secrets in this file.
window.CELEBRATE_CONFIG = {
  SUPABASE_URL: 'https://YOUR-PROJECT-REF.supabase.co',
  SUPABASE_ANON_KEY: 'YOUR-SUPABASE-ANON-PUBLIC-KEY',
  SMARTLINK_URL: 'https://uplcm.com/4/12442201',
  SITE_NAME: 'Celebrate 2027',
  // Minimum seconds between two wish creations from the same browser (client-side courtesy only).
  CREATE_COOLDOWN_SECONDS: 5
};
