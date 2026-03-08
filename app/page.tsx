import Chat from "@/components/chat/chat";
import { ErrorBoundary } from "@/components/error-boundary";

export default function Home() {
  return (
    <ErrorBoundary>
      <Chat />
    </ErrorBoundary>
  );
}
