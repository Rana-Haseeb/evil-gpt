"use client";

import { useCallback, useEffect, useState } from "react";

interface UserSettings {
  hasApiKey: boolean;
  keyHint: string | null;
  remainingFreePrompts: number;
  dailyLimit: number;
}

export function useUserSettings() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveKey = async (apiKey: string): Promise<string | null> => {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey }),
    });
    const data = await res.json();
    if (!res.ok) return data.error || "Failed to save key";
    await refresh();
    return null; // success
  };

  const deleteKey = async (): Promise<string | null> => {
    const res = await fetch("/api/settings", { method: "DELETE" });
    if (!res.ok) return "Failed to delete key";
    await refresh();
    return null;
  };

  return { settings, loading, refresh, saveKey, deleteKey };
}
