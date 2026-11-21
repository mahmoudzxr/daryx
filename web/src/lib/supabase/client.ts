import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://ikbtfvevphcvyaromjly.supabase.co";

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlrYnRmdmV2cGhjdnlhcm9tamx5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU4NjkwNTgsImV4cCI6MjExMTQ0NTA1OH0.jgVN5sZ4pNKdpwTtCeeCAKZsRG-9NK4MKX1NtWAFlNM";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
