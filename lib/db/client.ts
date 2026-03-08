import { getServerEnv, publicEnv } from "@/lib/env";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-only Supabase client using the service role key.
 * This bypasses RLS entirely — only use in trusted server code
 * (API routes, server actions). Never import this in client components.
 *
 * Lazily initialized to avoid crashing during build when env vars
 * are not yet available.
 */
let _client: SupabaseClient | null = null;

function getServerClient(): SupabaseClient {
  if (_client) return _client;

  const { supabaseServiceRoleKey } = getServerEnv();

  _client = createClient(publicEnv.supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return _client;
}

export const supabaseServer = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const client = getServerClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
