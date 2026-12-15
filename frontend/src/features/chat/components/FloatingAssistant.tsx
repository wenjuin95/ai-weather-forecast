
import { useEffect, useRef, useState } from "react";

import type { ChatMessage as ChatMessageType } from "../types/chat";
import type { Location } from "../../../types/weather";

import { sendWeatherChatMessage, WeatherChatApiError } from "../../../services/ai.service";

import ChatMessageList from "./ChatMessageList";
import ChatInput from "./ChatInput";
import ChatLoading from "./ChatLoading";

interface FloatingAssistantProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  location: Location | null;
}

function getQuotaMessage(error: WeatherChatApiError): string {
  let resetDate: Date | null = null;

  if (error.estimatedResetAt) {
    const parsedDate = new Date(error.estimatedResetAt);

    if (!Number.isNaN(parsedDate.getTime())) {
      resetDate = parsedDate;
    }
  }

  if (!resetDate && error.retryAfter !== undefined) {
    resetDate = new Date(Date.now() + error.retryAfter * 1000);
  }

  if (!resetDate) {
    return [
      "The Gemini AI service has reached its usage limit.",
      "",
      "Unfortunately, Gemini did not provide an estimated reset time.",
      "Please try again later.",
    ].join("\n");
  }

  const formattedResetTime = new Intl.DateTimeFormat("en-MY", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kuala_Lumpur",
  }).format(resetDate);

  const remainingMilliseconds = resetDate.getTime() - Date.now();

  if (remainingMilliseconds <= 0) {
    return [
      "The Gemini AI service has reached its usage limit.",
      "",
      "The estimated reset time has passed. Please try again.",
    ].join("\n");
  }

  const totalMinutes = Math.ceil(
    remainingMilliseconds / 60000,
  );

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  const waitTime =
    hours > 0
      ? `${hours} hour(s) and ${minutes} minute(s)`
      : `${minutes} minute(s)`;

  return [
    "The Gemini AI service has reached its usage limit.",
    "",
    `Estimated reset: ${formattedResetTime}`,
    `Estimated waiting time: ${waitTime}`,
    "",
    "Please try again after the estimated reset time.",
  ].join("\n");
}

function FloatingAssistant({
  isOpen,
  onToggle,
  onClose,
  location,
}: FloatingAssistantProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const [messages, setMessages] = useState<ChatMessageType[]>([
    {
      id: "welcome-message",
      role: "assistant",
      content:
        "Hello! I'm your AI Weather Assistant. Select a location and ask me about its weather conditions.",
      timestamp: new Date(),
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    } else if (wasOpenRef.current) {
      toggleButtonRef.current?.focus();
    }

    wasOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  async function handleSendMessage(content: string) {
    if (isLoading) return;

    const userMessage: ChatMessageType = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: new Date(),
    };

    setMessages((previousMessages) => [
      ...previousMessages,
      userMessage,
    ]);

    // A location is required by the backend.
    if (!location) {
      setMessages((previousMessages) => [
        ...previousMessages,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            "Please select a location on the weather dashboard before asking me a weather question.",
          timestamp: new Date(),
        },
      ]);

      return;
    }

    setIsLoading(true);

    try {
      const response = await sendWeatherChatMessage({
        message: content,
        location: {
          name: location.name,
          latitude: location.latitude,
          longitude: location.longitude,
        },
      });

      const assistantMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.answer,
        timestamp: new Date(),
      };

      setMessages((previousMessages) => [
        ...previousMessages,
        assistantMessage,
      ]);
    } catch (error) {
      let content: string;

      if (error instanceof WeatherChatApiError && error.status === 429) {
        content = getQuotaMessage(error);
      } else {
        content =
          error instanceof Error
            ? error.message
            : "Unable to generate a response. Please try again.";
      }

      const errorMessage: ChatMessageType = {
        id: crypto.randomUUID(),
        role: "assistant",
        content,
        timestamp: new Date(),
      };

      setMessages((previousMessages) => [
        ...previousMessages,
        errorMessage,
      ]);
    } finally {
      setIsLoading(false);
    }
  }

return (
    <>
      {/* Floating Assistant Panel */}
      {isOpen && (
        <>
          {/* Mobile Background Overlay */}
          <div
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs sm:hidden"
            aria-hidden="true"
            onClick={onClose}
          />

          <section
            id="floating-assistant-panel"
            role="dialog"
            aria-labelledby="floating-assistant-heading"
            className="fixed bottom-24 left-3 right-3 z-50 flex h-[min(620px,calc(100dvh-8rem))] flex-col overflow-hidden rounded-2xl border border-border-strong bg-assistant-panel/95 shadow-[0_24px_64px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:left-auto sm:right-6 sm:w-96"
          >
            {/* Panel Header */}
            <header className="relative flex items-center justify-between border-b border-border-subtle bg-assistant-header/90 px-4 py-3.5">
              {/* Subtle top accent highlight */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"
                aria-hidden="true"
              />

              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-gradient-to-br from-sky-500/20 to-indigo-500/20 text-lg shadow-inner"
                  aria-hidden="true"
                >
                  ✨
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2
                      id="floating-assistant-heading"
                      className="truncate text-sm font-semibold text-text-primary"
                    >
                      Weather AI
                    </h2>
                  </div>

                  <p className="mt-0.5 truncate text-xs text-gray-text">
                    {location
                      ? `Location: ${location.name}`
                      : "Select a location to start"}
                  </p>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close AI Weather Assistant"
                className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-gray-text transition hover:border-border-subtle hover:bg-surface-elevated hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <span aria-hidden="true" className="text-lg leading-none">
                  ✕
                </span>
              </button>
            </header>

            {/* Chat Content */}
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="border-b border-border-subtle/60 py-2.5 text-center">
                <span className="font-mono text-[10px] uppercase tracking-widest text-gray-muted">
                  Atmospheric AI Telemetry
                </span>
              </div>

              <ChatMessageList
                messages={messages}
                isLoading={false}
              />

              {isLoading && <ChatLoading />}
            </div>

            {/* Chat Input */}
            <ChatInput
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
            />
          </section>
        </>
      )}

      {/* Modern Glassmorphic Pill Toggle Button */}
      <button
        ref={toggleButtonRef}
        type="button"
        onClick={onToggle}
        aria-label={
          isOpen
            ? "Close AI Weather Assistant"
            : "Open AI Weather Assistant"
        }
        aria-expanded={isOpen}
        aria-controls="floating-assistant-panel"
        className="group fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl border border-border-strong bg-surface/90 p-2 pr-4 text-left shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/50 hover:shadow-[0_12px_36px_rgba(56,189,248,0.18)] focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-black-base sm:bottom-6 sm:right-6"
      >
        {/* Multi-tone Gradient Icon Container */}
        <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600 text-base text-white shadow-md shadow-sky-500/25 transition-transform duration-200 group-hover:scale-105">
          <span aria-hidden="true">{isOpen ? "✕" : "✦"}</span>

          {/* Active indicator dot when closed */}
          {!isOpen && (
            <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-300 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full border border-surface bg-accent" />
            </span>
          )}
        </span>

        {/* Label & Dynamic Subtext */}
        <div className="flex flex-col">
          <span className="text-xs font-semibold tracking-wide text-text-primary transition-colors group-hover:text-accent">
            {isOpen ? "Close Chat" : "Weather AI"}
          </span>
          <span className="max-w-32.5 truncate font-mono text-[10px] text-gray-muted">
            {isOpen
              ? "ESC to dismiss"
              : location
                ? `Ask · ${location.name}`
                : "Ask assistant"}
          </span>
        </div>
      </button>
    </>
  );
}

export default FloatingAssistant;
