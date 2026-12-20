/**
 * =========================================================================
 * VectorLine Studio — Public Runtime Configuration
 * =========================================================================
 * IMPORTANT:
 * - Only put your Supabase Project URL and public ANON key here.
 * - NEVER put the `service_role` secret key in any frontend file!
 * - Security is strictly enforced by PostgreSQL Row-Level Security (RLS)
 *   defined in `supabase-schema.sql`.
 * - While SUPABASE_URL / SUPABASE_ANON_KEY are empty, the platform runs
 *   seamlessly from `./assets/data/site-data.json`.
 */
window.VECTORLINE_CONFIG = {
  SITE_URL: "https://vectorline-studio.github.io/",
  SUPABASE_URL: "https://oziecroemuyxqjqewmdg.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im96aWVjcm9lbXV5eHFqcWV3bWRnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc3NjU5ODQsImV4cCI6MjExMzM0MTk4NH0.e5vyGTprwxYk0eW7_HZERiFF5e4JZD544T6MJhJdB_E",
  STORAGE_BUCKET: "studio-media",
  FALLBACK_JSON_PATH: "./assets/data/site-data.json",
  DEFAULT_MEMBER_SLUG: "sajjadi",
  FORCE_LOCAL_JSON: false
};
