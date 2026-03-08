/**
 * Database type definitions for tables in Supabase.
 */

export interface Conversation {
  id: string;
  user_id: string | null;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface DbMessage {
  id: string;
  conversation_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface DailyUsage {
  id: string;
  user_id: string;
  usage_date: string;
  prompt_count: number;
}

export interface UserApiKey {
  id: string;
  user_id: string;
  encrypted_key: string;
  key_hint: string | null;
  created_at: string;
  updated_at: string;
}
