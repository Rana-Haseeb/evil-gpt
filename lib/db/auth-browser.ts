import { publicEnv } from "@/lib/env";
import { createBrowserClient } from "@supabase/ssr";

/**
 * Browser Supabase client for auth operations in client components.
 * Uses the anon key — RLS policies apply.
 */
export function createAuthClient() {
  return createBrowserClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey);
}
