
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
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] sm:hidden"
            aria-hidden="true"
          />

          <section
            id="floating-assistant-panel"
            role="dialog"
            aria-labelledby="floating-assistant-heading"
            className="fixed bottom-24 left-3 right-3 z-50 flex h-[min(620px,calc(100dvh-8rem))] flex-col overflow-hidden rounded-2xl border border-assistant-border bg-assistant-panel shadow-[0_20px_60px_rgba(0,0,0,0.65)] sm:left-auto sm:right-6 sm:w-95"
          >
            {/* Panel Header */}
            <header className="flex items-center justify-between border-b border-assistant-border bg-assistant-header px-4 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-assistant-avatar text-xl"
                  aria-hidden="true"
                >
                  🌤️
                </div>

                <div className="min-w-0">
                  <h2
                    id="floating-assistant-heading"
                    className="truncate font-semibold text-white"
                  >
                    Weather Assistant
                  </h2>

                  <p className="mt-0.5 truncate text-xs text-gray-text">
                    {location
                      ? `Weather for ${location.name}`
                      : "Select a location to get started"}
                  </p>
                </div>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close AI Weather Assistant"
                className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-text transition hover:bg-marine-light hover:text-white focus:outline-none focus:ring-2 focus:ring-white"
              >
                <span aria-hidden="true" className="text-xl">
                  ×
                </span>
              </button>
            </header>

            {/* Chat Content */}
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="border-b border-assistant-border/50 py-3 text-center">
                <span className="text-xs text-gray-muted">
                  YOUR WEATHER ASSISTANT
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

      {/* Floating Toggle Button */}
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
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-assistant-border bg-assistant-button text-2xl text-white shadow-lg transition hover:bg-assistant-button-hover focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black-base sm:bottom-6 sm:right-6"
      >
        <span aria-hidden="true">{isOpen ? "×" : "💬"}</span>
      </button>
    </>
  );
}

export default FloatingAssistant;
