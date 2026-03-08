"use client";

import {
  deleteConversation,
  listConversations,
} from "@/app/actions/conversations";
import type { Conversation } from "@/lib/db/types";
import { cn } from "@/lib/utils";
import { MessageSquarePlus, PanelLeftClose, Skull, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

interface SidebarProps {
  isOpen: boolean;
  currentConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onClose: () => void;
  refreshTrigger: number;
}

interface GroupedConversations {
  today: Conversation[];
  yesterday: Conversation[];
  previous7Days: Conversation[];
  previous30Days: Conversation[];
  older: Conversation[];
}

function groupConversationsByDate(
  conversations: Conversation[],
): GroupedConversations {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const groups: GroupedConversations = {
    today: [],
    yesterday: [],
    previous7Days: [],
    previous30Days: [],
    older: [],
  };

  for (const conv of conversations) {
    const date = new Date(conv.updated_at);
    if (date >= today) {
      groups.today.push(conv);
    } else if (date >= yesterday) {
      groups.yesterday.push(conv);
    } else if (date >= sevenDaysAgo) {
      groups.previous7Days.push(conv);
    } else if (date >= thirtyDaysAgo) {
      groups.previous30Days.push(conv);
    } else {
      groups.older.push(conv);
    }
  }

  return groups;
}

export function Sidebar({
  isOpen,
  currentConversationId,
  onSelectConversation,
  onNewChat,
  onClose,
  refreshTrigger,
}: SidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const loadConversations = useCallback(async () => {
    try {
      const data = await listConversations();
      setConversations(data);
    } catch {
      // Failed to load conversations
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations, refreshTrigger]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await deleteConversation(id);
      toast.success("Conversation deleted");
    } catch {
      toast.error("Failed to delete conversation");
      return;
    }
    if (currentConversationId === id) {
      onNewChat();
    }
    loadConversations();
  };

  const grouped = groupConversationsByDate(conversations);

  const renderGroup = (label: string, items: Conversation[]) => {
    if (items.length === 0) return null;
    return (
      <div key={label} className="mb-2">
        <div className="px-3 py-2 text-xs font-semibold text-[#8e8e8e] uppercase tracking-wider">
          {label}
        </div>
        {items.map((conv) => (
          <div
            key={conv.id}
            onMouseEnter={() => setHoveredId(conv.id)}
            onMouseLeave={() => setHoveredId(null)}
            className={cn(
              "w-full px-3 py-2.5 rounded-lg text-sm transition-colors duration-150 flex items-center justify-between gap-2 group",
              currentConversationId === conv.id
                ? "bg-[#2f2f2f] text-white"
                : "text-[#c4c4c4] hover:bg-[#2f2f2f]",
            )}
          >
            <button
              type="button"
              onClick={() => onSelectConversation(conv.id)}
              className="min-w-0 flex-1 truncate text-left cursor-pointer"
            >
              {conv.title}
            </button>
            {hoveredId === conv.id && (
              <button
                type="button"
                onClick={(e) => handleDelete(e, conv.id)}
                aria-label={`Delete ${conv.title}`}
                className="text-[#8e8e8e] hover:text-red-400 transition-colors shrink-0 cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Close sidebar"
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={onClose}
          onKeyDown={(e) => {
            if (e.key === "Escape" || e.key === "Enter") onClose();
          }}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed md:relative z-50 h-dvh flex flex-col bg-[#171717] transition-all duration-300 ease-in-out",
          isOpen
            ? "w-64 translate-x-0"
            : "w-0 -translate-x-full md:translate-x-0",
        )}
      >
        {isOpen && (
          <>
            {/* Header */}
            <div className="flex items-center justify-between p-3 border-b border-[#2f2f2f]">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-linear-to-br from-red-600 to-red-900">
                  <Skull size={18} className="text-white" />
                </div>
                <span className="font-bold text-base text-white tracking-tight">
                  EvilGPT
                </span>
              </div>
              <button
                onClick={onClose}
                aria-label="Close sidebar"
                className="p-1.5 rounded-lg text-[#8e8e8e] hover:text-white hover:bg-[#2f2f2f] transition-colors cursor-pointer"
              >
                <PanelLeftClose size={18} />
              </button>
            </div>

            {/* New Chat Button */}
            <div className="p-3">
              <button
                onClick={onNewChat}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg border border-[#3a3a3a] text-sm text-[#c4c4c4] hover:text-white hover:bg-[#2f2f2f] transition-colors cursor-pointer"
              >
                <MessageSquarePlus size={16} />
                New Chat
              </button>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto px-1.5 pb-4">
              {conversations.length === 0 ? (
                <div className="px-3 py-8 text-center text-sm text-[#6b6b6b]">
                  No conversations yet
                </div>
              ) : (
                <>
                  {renderGroup("Today", grouped.today)}
                  {renderGroup("Yesterday", grouped.yesterday)}
                  {renderGroup("Previous 7 Days", grouped.previous7Days)}
                  {renderGroup("Previous 30 Days", grouped.previous30Days)}
                  {renderGroup("Older", grouped.older)}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
