import { createClient } from "@supabase/supabase-js";

// These two values come from your Supabase project (Settings → API).
// They're read from environment variables so they're never hard-coded here.
// Local dev: put them in a .env file (see .env.example).
// Vercel: add them under Project → Settings → Environment Variables.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(url, key);
