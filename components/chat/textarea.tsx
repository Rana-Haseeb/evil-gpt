import { Textarea as ShadcnTextarea } from "@/components/ui/textarea";
import { ArrowUp, Square } from "lucide-react";

interface InputProps {
  input: string;
  handleInputChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  isLoading: boolean;
  status: string;
  stop: () => void;
}

export const Textarea = ({
  input,
  handleInputChange,
  isLoading,
  status,
  stop,
}: InputProps) => {
  return (
    <div className="relative w-full">
      <ShadcnTextarea
        className="resize-none bg-[#2f2f2f] border-[#3a3a3a] text-white placeholder:text-[#6b6b6b] w-full rounded-2xl pr-14 pt-4 pb-16 focus:border-[#4a4a4a] focus:ring-0"
        value={input}
        autoFocus
        placeholder={"Message EvilGPT..."}
        onChange={handleInputChange}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (input.trim() && !isLoading) {
              const form = e.currentTarget.closest("form");
              if (form) form.requestSubmit();
            }
          }
        }}
      />

      {status === "streaming" || status === "submitted" ? (
        <button
          type="button"
          onClick={stop}
          className="cursor-pointer absolute right-3 bottom-3 rounded-full p-2 bg-white hover:bg-gray-200 transition-colors"
        >
          <Square className="h-4 w-4 text-black" fill="black" />
        </button>
      ) : (
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="absolute right-3 bottom-3 rounded-full p-2 bg-white hover:bg-gray-200 disabled:bg-[#4a4a4a] disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <ArrowUp className="h-4 w-4 text-black disabled:text-[#6b6b6b]" />
        </button>
      )}
    </div>
  );
};
