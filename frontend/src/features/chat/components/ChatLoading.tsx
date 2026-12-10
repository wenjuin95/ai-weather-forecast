function ChatLoading() {
  return (
    <div
      className="flex items-start gap-2"
      role="status"
      aria-label="Weather Assistant is generating a response"
    >
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-assistant-avatar text-sm"
        aria-hidden="true"
      >
        🌤️
      </div>

      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm border border-assistant-border bg-assistant-message px-4 py-3">
        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-text [animation-delay:-0.3s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-text [animation-delay:-0.15s]" />
        <span className="h-2 w-2 animate-bounce rounded-full bg-gray-text" />

        <span className="sr-only">
          Weather Assistant is typing...
        </span>
      </div>
    </div>
  );
}

export default ChatLoading;
