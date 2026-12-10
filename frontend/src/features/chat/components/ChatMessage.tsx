import type { ChatMessage as ChatMessageType } from "../types/chat";

interface ChatMessageProps {
  message: ChatMessageType;
}

function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex items-start gap-2 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-assistant-avatar text-sm"
          aria-hidden="true"
        >
          🌤️
        </div>
      )}

      <div
        className={`max-w-[85%] rounded-2xl border p-3 ${
          isUser
            ? "rounded-tr-sm border-marine-light bg-marine text-white"
            : "rounded-tl-sm border-assistant-border bg-assistant-message text-white"
        }`}
      >
        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-relaxed">
          {message.content}
        </p>

        <time
          dateTime={message.timestamp.toISOString()}
          className={`mt-2 block text-[10px] ${
            isUser ? "text-gray-text" : "text-gray-muted"
          }`}
        >
          {message.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </time>
      </div>

      {isUser && (
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-marine-light text-sm text-white"
          aria-hidden="true"
        >
          You
        </div>
      )}
    </div>
  );
}

export default ChatMessage;
