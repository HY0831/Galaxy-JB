// Connection to the product database (Supabase).
// Both values are safe to publish: the database rules in supabase/schema.sql
// decide who can read and who can change things. Never put a secret or
// "service_role" key in this file.
export const SUPABASE_URL = "https://fekbrzzfiwfrnoznwmfc.supabase.co";
export const SUPABASE_KEY = "sb_publishable_orzsUI5EN6zmh5uCY1u9BA_jb0tfyFz";

// Used until the owner saves a number on the admin page.
export const DEFAULT_WHATSAPP = "60187911077";
