"use client";

import { type ModelID } from "@/ai/models";
import { createAuthClient } from "@/lib/db/auth-browser";
import { LogOut, PanelLeft, Settings, Skull } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { ModelPicker } from "./model-picker";

interface HeaderProps {
  showSidebarToggle: boolean;
  onToggleSidebar: () => void;
  selectedModel: ModelID;
  setSelectedModel: (model: ModelID) => void;
  onOpenSettings: () => void;
  hasOwnKey: boolean;
  remainingFreePrompts: number;
  dailyLimit: number;
}

export const Header = ({
  showSidebarToggle,
  onToggleSidebar,
  selectedModel,
  setSelectedModel,
  onOpenSettings,
  hasOwnKey,
  remainingFreePrompts,
  dailyLimit,
}: HeaderProps) => {
  const router = useRouter();

  const handleSignOut = useCallback(async () => {
    const supabase = createAuthClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }, [router]);

  return (
    <div className="sticky top-0 z-30 bg-[#212121] border-b border-[#2f2f2f]">
      <div className="flex justify-between items-center px-4 py-3">
        <div className="flex items-center gap-3">
          {showSidebarToggle && (
            <button
              onClick={onToggleSidebar}
              aria-label="Open sidebar"
              className="p-1.5 rounded-lg text-[#8e8e8e] hover:text-white hover:bg-[#2f2f2f] transition-colors cursor-pointer"
            >
              <PanelLeft size={20} />
            </button>
          )}
          {showSidebarToggle && (
            <div className="flex items-center gap-2">
              <div className="p-1 rounded-md bg-linear-to-br from-red-600 to-red-900">
                <Skull size={14} className="text-white" />
              </div>
              <span className="font-bold text-sm text-white">EvilGPT</span>
            </div>
          )}
          <ModelPicker
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
            hasOwnKey={hasOwnKey}
          />
        </div>
        <div className="flex items-center gap-1">
          {/* Free prompts remaining badge */}
          {!hasOwnKey && (
            <span className="text-xs text-[#8e8e8e] mr-2 hidden sm:inline">
              {remainingFreePrompts}/{dailyLimit} free
            </span>
          )}
          <button
            onClick={onOpenSettings}
            aria-label="Settings"
            className="p-1.5 rounded-lg text-[#8e8e8e] hover:text-white hover:bg-[#2f2f2f] transition-colors cursor-pointer"
          >
            <Settings size={18} />
          </button>
          <button
            onClick={handleSignOut}
            aria-label="Sign out"
            className="p-1.5 rounded-lg text-[#8e8e8e] hover:text-white hover:bg-[#2f2f2f] transition-colors cursor-pointer"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
