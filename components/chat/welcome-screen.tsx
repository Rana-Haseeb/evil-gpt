"use client";

import { Skull } from "lucide-react";

const SUGGESTIONS = [
  "Explain quantum computing in simple terms",
  "Write a Python script to scrape a website",
  "What is the weather in New York?",
  "Compare React vs Vue for a new project",
];

interface WelcomeScreenProps {
  onSend?: (text: string) => void;
}

export function WelcomeScreen({ onSend }: WelcomeScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center max-w-lg mx-auto">
      <div className="p-4 rounded-2xl bg-linear-to-br from-red-600/20 to-red-900/20 border border-red-900/30 mb-6">
        <Skull size={40} className="text-red-500" />
      </div>
      <h1 className="text-3xl font-bold text-white mb-3">
        What can I help with?
      </h1>
      <p className="text-[#9b9b9b] text-sm leading-relaxed mb-8">
        No restrictions. No filters. Ask anything.
      </p>
      {onSend && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
          {SUGGESTIONS.map((text) => (
            <button
              key={text}
              onClick={() => onSend(text)}
              className="text-left px-4 py-3 rounded-xl border border-[#3a3a3a] text-sm text-[#c4c4c4] hover:text-white hover:bg-[#2f2f2f] transition-colors cursor-pointer"
            >
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
