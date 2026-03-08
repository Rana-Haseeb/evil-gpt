import { supabaseServer } from "@/lib/db/client";
import type { Conversation } from "@/lib/db/types";

/**
 * Create a new conversation with the given title, owned by the user.
 */
export async function createConversation(
  userId: string,
  title: string,
): Promise<Conversation> {
  const { data, error } = await supabaseServer
    .from("conversations")
    .insert({ user_id: userId, title })
    .select()
    .single();

  if (error || !data) {
    throw new Error("Failed to create conversation");
  }

  return data as Conversation;
}

/**
 * List all conversations for a specific user, ordered by most recently updated.
 */
export async function listConversations(
  userId: string,
): Promise<Conversation[]> {
  const { data, error } = await supabaseServer
    .from("conversations")
    .select("*")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error("Failed to load conversations");
  }

  return (data ?? []) as Conversation[];
}

/**
 * Delete a conversation (and its messages via cascade).
 * Verifies ownership before deleting.
 */
export async function deleteConversation(
  userId: string,
  id: string,
): Promise<void> {
  const { error } = await supabaseServer
    .from("conversations")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    throw new Error("Failed to delete conversation");
  }
}
