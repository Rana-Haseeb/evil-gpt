"use client";

import { defaultModel, type ModelID } from "@/ai/models";
import {
  createConversation,
  loadConversationMessages,
} from "@/app/actions/conversations";
import { useUserSettings } from "@/lib/hooks/use-user-settings";
import { useChat, type UIMessage } from "@ai-sdk/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SettingsDialog } from "../settings-dialog";
import { Sidebar } from "../sidebar";
import { Header } from "./header";
import { Messages } from "./messages";
import { Textarea } from "./textarea";
import { WelcomeScreen } from "./welcome-screen";

export default function Chat() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<ModelID>(defaultModel);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const {
    settings,
    loading: settingsLoading,
    refresh: refreshSettings,
    saveKey,
    deleteKey,
  } = useUserSettings();

  const refreshSidebar = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const handleNewChat = useCallback(() => {
    setConversationId(null);
  }, []);

  return (
    <div className="flex h-dvh bg-[#212121]">
      <Sidebar
        isOpen={sidebarOpen}
        currentConversationId={conversationId}
        onSelectConversation={setConversationId}
        onNewChat={handleNewChat}
        onClose={() => setSidebarOpen(false)}
        refreshTrigger={refreshTrigger}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <ChatArea
          conversationId={conversationId}
          setConversationId={setConversationId}
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onConversationCreated={refreshSidebar}
          onOpenSettings={() => setSettingsOpen(true)}
          hasOwnKey={settings?.hasApiKey ?? false}
          remainingFreePrompts={settings?.remainingFreePrompts ?? 10}
          dailyLimit={settings?.dailyLimit ?? 10}
          onPromptSent={refreshSettings}
        />
      </div>

      {!settingsLoading && settings && (
        <SettingsDialog
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          hasApiKey={settings.hasApiKey}
          keyHint={settings.keyHint}
          remainingFreePrompts={settings.remainingFreePrompts}
          dailyLimit={settings.dailyLimit}
          onSaveKey={saveKey}
          onDeleteKey={deleteKey}
        />
      )}
    </div>
  );
}

interface ChatAreaProps {
  conversationId: string | null;
  setConversationId: (id: string) => void;
  selectedModel: ModelID;
  setSelectedModel: (model: ModelID) => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onConversationCreated: () => void;
  onOpenSettings: () => void;
  hasOwnKey: boolean;
  remainingFreePrompts: number;
  dailyLimit: number;
  onPromptSent: () => void;
}

function ChatArea({
  conversationId,
  setConversationId,
  selectedModel,
  setSelectedModel,
  sidebarOpen,
  onToggleSidebar,
  onConversationCreated,
  onOpenSettings,
  hasOwnKey,
  remainingFreePrompts,
  dailyLimit,
  onPromptSent,
}: ChatAreaProps) {
  const [input, setInput] = useState("");
  const [loadingConversation, setLoadingConversation] = useState(false);
  const prevConvIdRef = useRef<string | null>(conversationId);
  const isNewConversationRef = useRef(false);
  const submittingRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  const { messages, setMessages, sendMessage, status, stop } = useChat({
    onError: (error) => {
      const msg = error.message || "";
      const isDailyLimit =
        msg.toLowerCase().includes("daily limit") ||
        msg.toLowerCase().includes("free prompts");
      const isRateLimit =
        msg.includes("429") ||
        msg.toLowerCase().includes("rate") ||
        msg.toLowerCase().includes("limit") ||
        msg.toLowerCase().includes("busy");
      const isDataPolicy =
        msg.toLowerCase().includes("data policy") ||
        msg.toLowerCase().includes("data sharing") ||
        msg.toLowerCase().includes("no endpoints");
      const isKeyRequired =
        msg.toLowerCase().includes("own api key") ||
        msg.toLowerCase().includes("requires your own");

      if (isDailyLimit) {
        toast.warning(msg, {
          position: "top-center",
          duration: 8000,
          action: { label: "Add Key", onClick: onOpenSettings },
        });
      } else if (isKeyRequired) {
        toast.warning(msg, {
          position: "top-center",
          duration: 6000,
          action: { label: "Add Key", onClick: onOpenSettings },
        });
      } else if (isDataPolicy) {
        toast.warning(
          'This model requires data sharing enabled. Go to openrouter.ai/settings/privacy to fix it, or use "OpenRouter Free".',
          { position: "top-center", duration: 8000 },
        );
      } else if (isRateLimit) {
        toast.info(
          'This model is busy right now. Switch to "OpenRouter Free" — it auto-picks an available model! 🔄',
          { position: "top-center", duration: 6000 },
        );
      } else {
        toast.error(
          msg.length > 0 ? msg : "An error occurred, please try again later.",
          { position: "top-center", richColors: true },
        );
      }
      // Refresh usage count after error
      onPromptSent();
    },
  });

  const isLoading = status === "streaming" || status === "submitted";

  // Handle conversation switches and new-chat resets without remounting
  useEffect(() => {
    const prevId = prevConvIdRef.current;
    prevConvIdRef.current = conversationId;

    if (conversationId === prevId) return;

    if (conversationId === null) {
      // New chat requested — clear everything
      setMessages([]);
      setInput("");
      return;
    }

    if (isNewConversationRef.current) {
      // Just created this conversation via handleSubmit; skip reloading
      isNewConversationRef.current = false;
      return;
    }

    // Switching to an existing conversation from sidebar
    loadMessages(conversationId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  const loadMessages = async (convId: string) => {
    setLoadingConversation(true);
    try {
      const data = await loadConversationMessages(convId);
      const msgs: UIMessage[] = data.map((m) => ({
        id: m.id,
        role: m.role as "user" | "assistant",
        content: m.content,
        parts: [{ type: "text" as const, text: m.content }],
      }));
      setMessages(msgs);
    } catch {
      toast.error("Failed to load messages");
    } finally {
      setLoadingConversation(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading || submittingRef.current) return;
    submittingRef.current = true;

    try {
      let currentConvId = conversationId;

      // Create new conversation for first message
      if (!currentConvId) {
        const title = input.length > 80 ? input.slice(0, 80) + "..." : input;
        const conv = await createConversation(title);
        currentConvId = conv.id;
        isNewConversationRef.current = true;
        setConversationId(conv.id);
        onConversationCreated();
      }

      const messageText = input;
      setInput("");

      sendMessage(
        { text: messageText },
        { body: { selectedModel, conversationId: currentConvId } },
      );

      // Refresh usage count after sending
      onPromptSent();
    } catch {
      toast.error("Failed to create conversation");
    } finally {
      submittingRef.current = false;
    }
  };

  const showWelcome = messages.length === 0 && !loadingConversation;

  const handleSuggestion = (text: string) => {
    setInput(text);
    // Use requestAnimationFrame to ensure state is flushed before submit
    requestAnimationFrame(() => formRef.current?.requestSubmit());
  };

  return (
    <>
      <Header
        showSidebarToggle={!sidebarOpen}
        onToggleSidebar={onToggleSidebar}
        selectedModel={selectedModel}
        setSelectedModel={setSelectedModel}
        onOpenSettings={onOpenSettings}
        hasOwnKey={hasOwnKey}
        remainingFreePrompts={remainingFreePrompts}
        dailyLimit={dailyLimit}
      />

      {loadingConversation ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#4a4a4a] border-t-white" />
            <span className="text-sm text-[#8e8e8e]">Loading messages...</span>
          </div>
        </div>
      ) : showWelcome ? (
        <div className="flex-1 flex items-center justify-center px-4">
          <WelcomeScreen onSend={handleSuggestion} />
        </div>
      ) : (
        <Messages messages={messages} status={status} />
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className="pb-6 pt-2 bg-[#212121] w-full max-w-3xl mx-auto px-4"
      >
        <Textarea
          handleInputChange={(e) => setInput(e.currentTarget.value)}
          input={input}
          isLoading={isLoading}
          status={status}
          stop={stop}
        />
      </form>
    </>
  );
}
