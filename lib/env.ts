function requireValue(value: string | undefined, name: string) {
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

// ── Public env (safe to expose to the browser via NEXT_PUBLIC_ prefix) ──

export const publicEnv = {
  supabaseUrl: requireValue(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    "NEXT_PUBLIC_SUPABASE_URL",
  ),
  supabaseAnonKey: requireValue(
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    "NEXT_PUBLIC_SUPABASE_ANON_KEY or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  ),
};

// ── Server env (never exposed to the browser) ──────────────────────────
// Lazily validated so the build doesn't crash when server vars are absent
// (Next.js collects page data during build in a Node environment without
// runtime env vars).

let _serverEnv: {
  openrouterApiKey: string;
  supabaseServiceRoleKey: string;
} | null = null;

export function getServerEnv() {
  if (_serverEnv) return _serverEnv;

  _serverEnv = {
    openrouterApiKey: requireValue(
      process.env.OPENROUTER_API_KEY,
      "OPENROUTER_API_KEY",
    ),
    supabaseServiceRoleKey: requireValue(
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      "SUPABASE_SERVICE_ROLE_KEY",
    ),
  };

  return _serverEnv;
}
