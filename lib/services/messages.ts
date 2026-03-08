import { supabaseServer } from "@/lib/db/client";
import type { DbMessage } from "@/lib/db/types";
import type { UIMessage } from "ai";

/**
 * Extract plain-text content from a UIMessage.
 * Prefers text parts; falls back to legacy `content` field.
 */
export function extractTextContent(message: UIMessage): string {
  return (
    message.parts
      ?.filter((p) => p.type === "text")
      .map((p) => p.text)
      .join("") ||
    (message as unknown as { content?: string }).content ||
    ""
  );
}

/**
 * Verify the conversation belongs to the user.
 * Returns true if ownership is confirmed.
 */
export async function verifyConversationOwnership(
  conversationId: string,
  userId: string,
): Promise<boolean> {
  const { data } = await supabaseServer
    .from("conversations")
    .select("id")
    .eq("id", conversationId)
    .eq("user_id", userId)
    .single();

  return !!data;
}

/**
 * Persist a user message to the database.
 * Returns true on success, false on failure (logged to console).
 */
export async function saveUserMessage(
  conversationId: string,
  content: string,
): Promise<boolean> {
  const { error } = await supabaseServer.from("messages").insert([
    {
      conversation_id: conversationId,
      role: "user",
      content,
    },
  ]);

  if (error) {
    console.error("Failed to save user message:", error.message);
    return false;
  }
  return true;
}

/**
 * Persist an assistant message to the database.
 * Returns true on success, false on failure (logged to console).
 */
export async function saveAssistantMessage(
  conversationId: string,
  content: string,
): Promise<boolean> {
  const { error } = await supabaseServer.from("messages").insert([
    {
      conversation_id: conversationId,
      role: "assistant",
      content,
    },
  ]);

  if (error) {
    console.error("Failed to save assistant message:", error.message);
    return false;
  }
  return true;
}

/**
 * Load all messages for a conversation owned by the given user.
 */
export async function loadConversationMessages(
  userId: string,
  conversationId: string,
): Promise<DbMessage[]> {
  // Verify ownership first
  const owns = await verifyConversationOwnership(conversationId, userId);
  if (!owns) {
    throw new Error("Conversation not found");
  }

  const { data, error } = await supabaseServer
    .from("messages")
    .select("*")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error("Failed to load messages");
  }

  return (data ?? []) as DbMessage[];
}
