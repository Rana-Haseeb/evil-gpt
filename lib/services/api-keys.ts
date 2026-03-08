import { supabaseServer } from "@/lib/db/client";

/**
 * Save or update a user's OpenRouter API key.
 * We store the key as-is (plaintext) since the server is the only consumer.
 * For production, consider encrypting at rest.
 */
export async function saveUserApiKey(
  userId: string,
  apiKey: string,
): Promise<void> {
  const hint = apiKey.slice(0, 6) + "..." + apiKey.slice(-3);

  const { data: existing } = await supabaseServer
    .from("user_api_keys")
    .select("id")
    .eq("user_id", userId)
    .single();

  if (existing) {
    await supabaseServer
      .from("user_api_keys")
      .update({
        encrypted_key: apiKey,
        key_hint: hint,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id);
  } else {
    await supabaseServer.from("user_api_keys").insert({
      user_id: userId,
      encrypted_key: apiKey,
      key_hint: hint,
    });
  }
}

/**
 * Get a user's stored API key (full key for server-side usage).
 * Returns null if no key is stored.
 */
export async function getUserApiKey(userId: string): Promise<string | null> {
  const { data } = await supabaseServer
    .from("user_api_keys")
    .select("encrypted_key")
    .eq("user_id", userId)
    .single();

  return data?.encrypted_key ?? null;
}

/**
 * Get a hint of the user's stored key (for display).
 * Returns null if no key is stored.
 */
export async function getUserApiKeyHint(
  userId: string,
): Promise<string | null> {
  const { data } = await supabaseServer
    .from("user_api_keys")
    .select("key_hint")
    .eq("user_id", userId)
    .single();

  return data?.key_hint ?? null;
}

/**
 * Delete a user's stored API key.
 */
export async function deleteUserApiKey(userId: string): Promise<void> {
  await supabaseServer.from("user_api_keys").delete().eq("user_id", userId);
}
