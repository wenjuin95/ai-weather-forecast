import type { ChatMessage as ChatMessageType } from "../types/chat";
import ChatMessage from "./ChatMessage";

interface ChatMessageListProps {
  messages: ChatMessageType[];
  isLoading: boolean;
}

function ChatMessageList({
  messages,
  isLoading,
}: ChatMessageListProps) {
  return (
    <div
      className="flex flex-1 flex-col gap-4 overflow-y-auto p-4"
      role="log"
      aria-label="Weather assistant conversation"
      aria-live="polite"
      aria-relevant="additions"
    >
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}

      {isLoading && (
        <p className="text-xs text-gray-muted" role="status">
          Weather Assistant is preparing a response...
        </p>
      )}
    </div>
  );
}

export default ChatMessageList;
