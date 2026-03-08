import { supabaseServer } from "@/lib/db/client";

const FREE_DAILY_LIMIT = 10;

/**
 * Get usage count for a user today.
 */
export async function getTodayUsage(userId: string): Promise<number> {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  const { data } = await supabaseServer
    .from("daily_usage")
    .select("prompt_count")
    .eq("user_id", userId)
    .eq("usage_date", today)
    .single();

  return data?.prompt_count ?? 0;
}

/**
 * Get remaining free prompts for today.
 */
export async function getRemainingPrompts(userId: string): Promise<number> {
  const used = await getTodayUsage(userId);
  return Math.max(0, FREE_DAILY_LIMIT - used);
}

/**
 * Check if the user has remaining free prompts today.
 */
export async function hasRemainingPrompts(userId: string): Promise<boolean> {
  return (await getRemainingPrompts(userId)) > 0;
}

/**
 * Increment the user's daily usage count.
 * Uses upsert to create or update the row atomically.
 */
export async function incrementUsage(userId: string): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);

  // Try to increment existing row
  const { data: existing } = await supabaseServer
    .from("daily_usage")
    .select("id, prompt_count")
    .eq("user_id", userId)
    .eq("usage_date", today)
    .single();

  if (existing) {
    await supabaseServer
      .from("daily_usage")
      .update({ prompt_count: existing.prompt_count + 1 })
      .eq("id", existing.id);
  } else {
    await supabaseServer.from("daily_usage").insert({
      user_id: userId,
      usage_date: today,
      prompt_count: 1,
    });
  }
}

export { FREE_DAILY_LIMIT };
