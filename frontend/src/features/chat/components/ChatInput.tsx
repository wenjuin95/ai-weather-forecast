import { useState } from "react";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const MAX_MESSAGE_LENGTH = 1000;

function ChatInput({
  onSendMessage,
  isLoading,
}: ChatInputProps) {
  const [message, setMessage] = useState("");

  function handleSubmit() {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isLoading) {
      return;
    }

    onSendMessage(trimmedMessage);
    setMessage("");
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit();
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
      className="border-t border-assistant-border bg-assistant-input-area p-3"
    >
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <label htmlFor="assistant-chat-input" className="sr-only">
            Type your weather question
          </label>

          <textarea
            id="assistant-chat-input"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            rows={2}
            maxLength={MAX_MESSAGE_LENGTH}
            placeholder="Ask about the weather..."
            className="max-h-32 min-h-11 w-full resize-y rounded-xl border border-assistant-border bg-assistant-input px-3 py-3 text-sm text-white outline-none placeholder:text-gray-muted focus:border-white focus:ring-2 focus:ring-white/20 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={!message.trim() || isLoading}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-assistant-button text-white transition hover:bg-assistant-button-hover focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-assistant-input-area disabled:cursor-not-allowed disabled:opacity-40"
        >
          <span aria-hidden="true">➤</span>
        </button>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2">
        <p className="text-[10px] text-gray-muted">
          Enter to send · Shift + Enter for a new line
        </p>

        <p
          className={`shrink-0 text-[10px] ${
            message.length >= MAX_MESSAGE_LENGTH
              ? "text-red-400"
              : "text-gray-muted"
          }`}
          aria-live="polite"
        >
          {message.length}/{MAX_MESSAGE_LENGTH}
        </p>
      </div>
    </form>
  );
}

export default ChatInput;
