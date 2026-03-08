import { publicEnv } from "@/lib/env";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Server-side Supabase client that reads auth cookies.
 * Use this in Server Components, Server Actions, and Route Handlers
 * to get the authenticated user's session.
 *
 * Uses the anon key so RLS policies apply based on the user's JWT.
 */
export async function createAuthServerClient() {
  const cookieStore = await cookies();

  return createServerClient(publicEnv.supabaseUrl, publicEnv.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component — safe to ignore when
          // middleware is refreshing user sessions.
        }
      },
    },
  });
}

/**
 * Get the currently authenticated user, or null if not logged in.
 */
export async function getAuthUser() {
  const supabase = await createAuthServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/**
 * Get the authenticated user or throw if not logged in.
 */
export async function requireAuthUser() {
  const user = await getAuthUser();
  if (!user) {
    throw new Error("Not authenticated");
  }
  return user;
}
