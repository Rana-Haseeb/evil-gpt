import { useScrollToBottom } from "@/lib/hooks/use-scroll-to-bottom";
import type { UIMessage } from "ai";
import { Message } from "./message";

export const Messages = ({
  messages,
  status,
}: {
  messages: UIMessage[];
  status: "error" | "submitted" | "streaming" | "ready";
}) => {
  const [containerRef, endRef] = useScrollToBottom();
  return (
    <div className="flex-1 h-full overflow-y-auto" ref={containerRef}>
      <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
        {messages.map((m, i) => (
          <Message
            key={m.id}
            isLatestMessage={i === messages.length - 1}
            message={m}
            status={status}
          />
        ))}
        <div className="h-1" ref={endRef} />
      </div>
    </div>
  );
};
