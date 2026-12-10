import type {
  WeatherChatRequest,
  WeatherChatResponse,
} from "../features/chat/types/chat";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const REQUEST_TIMEOUT = 70000;

interface ApiErrorResponse {
  success: false;
  message: string;
  retryAfter?: number;
  estimatedResetAt?: string | null;
}

export class WeatherChatApiError extends Error {
  status: number;
  retryAfter?: number;
  estimatedResetAt?: string;

  constructor(
    message: string,
    status: number,
    retryAfter?: number,
    estimatedResetAt?: string,
  ) {
    super(message);
    this.name = "WeatherChatApiError";
    this.status = status;
    this.retryAfter = retryAfter;
    this.estimatedResetAt = estimatedResetAt;
  }
}

export async function sendWeatherChatMessage(
  request: WeatherChatRequest,
): Promise<WeatherChatResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
    });

    const result = await response.json();

    if (!response.ok) {
      const errorResult = result as Partial<ApiErrorResponse>;

      throw new WeatherChatApiError(
        errorResult.message || "Unable to generate a weather response.",
        response.status,
        errorResult.retryAfter ?? undefined,
        errorResult.estimatedResetAt ?? undefined,
      );
    }

    const chatResponse = result as WeatherChatResponse;

    if (
      chatResponse.success !== true ||
      typeof chatResponse.answer !== "string" ||
      !chatResponse.answer.trim()
    ) {
      throw new Error("The AI service returned an invalid response.");
    }

    return chatResponse;
  } catch (error) {
    if (error instanceof WeatherChatApiError) {
      throw error;
    }

    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error("The AI request took too long. Please try again.");
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the AI service. Please check your internet connection.",
      );
    }

    throw error;
  }
}
