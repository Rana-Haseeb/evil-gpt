"use client";

import { Key, Loader2, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  hasApiKey: boolean;
  keyHint: string | null;
  remainingFreePrompts: number;
  dailyLimit: number;
  onSaveKey: (key: string) => Promise<string | null>;
  onDeleteKey: () => Promise<string | null>;
}

export function SettingsDialog({
  open,
  onClose,
  hasApiKey,
  keyHint,
  remainingFreePrompts,
  dailyLimit,
  onSaveKey,
  onDeleteKey,
}: SettingsDialogProps) {
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!open) return null;

  const handleSave = async () => {
    if (!apiKeyInput.trim()) return;
    setSaving(true);
    const error = await onSaveKey(apiKeyInput.trim());
    setSaving(false);
    if (error) {
      toast.error(error, { position: "top-center" });
    } else {
      toast.success("API key saved!", { position: "top-center" });
      setApiKeyInput("");
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    const error = await onDeleteKey();
    setDeleting(false);
    if (error) {
      toast.error(error, { position: "top-center" });
    } else {
      toast.success("API key removed", { position: "top-center" });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="relative bg-[#2f2f2f] rounded-xl shadow-2xl border border-[#3f3f3f] w-full max-w-md mx-4 p-6">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#8e8e8e] hover:text-white transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <h2 className="text-lg font-semibold text-white mb-1">Settings</h2>
        <p className="text-sm text-[#8e8e8e] mb-5">
          Manage your API key and usage
        </p>

        {/* Free usage section */}
        <div className="bg-[#212121] rounded-lg p-4 mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-[#b4b4b4]">Free prompts today</span>
            <span className="text-sm font-medium text-white">
              {remainingFreePrompts} / {dailyLimit}
            </span>
          </div>
          <div className="w-full bg-[#3f3f3f] rounded-full h-2">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all"
              style={{
                width: `${(remainingFreePrompts / dailyLimit) * 100}%`,
              }}
            />
          </div>
          <p className="text-xs text-[#6e6e6e] mt-2">
            Free prompts use &quot;OpenRouter Free&quot; model only. Add your
            own key to unlock all models with unlimited prompts.
          </p>
        </div>

        {/* API key section */}
        <div className="bg-[#212121] rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Key size={16} className="text-[#b4b4b4]" />
            <span className="text-sm font-medium text-white">
              OpenRouter API Key
            </span>
          </div>

          {hasApiKey ? (
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-400">Key active</p>
                <p className="text-xs text-[#6e6e6e] font-mono mt-0.5">
                  {keyHint}
                </p>
              </div>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-md transition-colors cursor-pointer disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                Remove
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs text-[#6e6e6e] mb-3">
                Get your key from{" "}
                <a
                  href="https://openrouter.ai/settings/keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 underline"
                >
                  openrouter.ai/settings/keys
                </a>
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  placeholder="sk-or-v1-..."
                  value={apiKeyInput}
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  className="flex-1 bg-[#1a1a1a] border border-[#3f3f3f] text-white text-sm rounded-md px-3 py-2 placeholder:text-[#6e6e6e] focus:outline-none focus:border-[#5f5f5f]"
                />
                <button
                  onClick={handleSave}
                  disabled={saving || !apiKeyInput.trim()}
                  className="px-4 py-2 bg-white text-black text-sm font-medium rounded-md hover:bg-white/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    "Save"
                  )}
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-xs text-[#5e5e5e] mt-4 text-center">
          Your key is stored securely and only used server-side.
        </p>
      </div>
    </div>
  );
}
