"use server";

import { requireAuthUser } from "@/lib/db/auth-server";
import type { Conversation, DbMessage } from "@/lib/db/types";
import * as conversationService from "@/lib/services/conversations";
import * as messageService from "@/lib/services/messages";

export async function createConversation(title: string): Promise<Conversation> {
  const user = await requireAuthUser();
  return conversationService.createConversation(user.id, title);
}

export async function listConversations(): Promise<Conversation[]> {
  const user = await requireAuthUser();
  return conversationService.listConversations(user.id);
}

export async function deleteConversation(id: string): Promise<void> {
  const user = await requireAuthUser();
  return conversationService.deleteConversation(user.id, id);
}

export async function loadConversationMessages(
  conversationId: string,
): Promise<DbMessage[]> {
  const user = await requireAuthUser();
  return messageService.loadConversationMessages(user.id, conversationId);
}
