import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL =
  process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
const MAX_OUTPUT_TOKENS = 1024; // Maximum number of tokens to generate in the response
const REQUEST_TIMEOUT = 60_000; // Timeout for the request in milliseconds (60 seconds)

export class GeminiRateLimitError extends Error {
  constructor(public readonly retryAfterSeconds?: number) {
    super("Gemini API rate limit reached.");
    this.name = "GeminiRateLimitError";
  }
}

function parseRetryAfter(value: string | null | undefined): number | undefined {
  if (!value) {
    return undefined;
  }

  // Retry-After expressed as seconds.
  const seconds = Number(value);

  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.ceil(seconds);
  }

  // Retry-After expressed as an HTTP date.
  const retryDate = Date.parse(value);

  if (Number.isNaN(retryDate)) {
    return undefined;
  }

  const remainingSeconds = Math.ceil((retryDate - Date.now()) / 1000);

  return remainingSeconds >= 0 ? remainingSeconds : undefined;
}

function extractRetryAfterSeconds(error: unknown): number | undefined {
  const apiError = error as {
    statusCode?: number;
    message?: string;
    headers?: {
      get: (name: string) => string | null;
    };
  };

  // First, check the Retry-After response header.
  const headerValue = apiError.headers?.get("retry-after");
  const headerSeconds = parseRetryAfter(headerValue);

  if (headerSeconds !== undefined) {
    return headerSeconds;
  }

  // Next, check whether Gemini includes a retry duration in its message.
  const retryMatch = apiError.message?.match(
    /retry in\s+([\d.]+)\s*(?:s|seconds?)/i,
  );

  if (retryMatch) {
    const seconds = Number(retryMatch[1]);

    if (Number.isFinite(seconds) && seconds >= 0) {
      return Math.ceil(seconds);
    }
  }

  return undefined;
}

export async function generateGeminiResponse(
  prompt: string,
  apiKey: string | undefined,
  model: string,
  systemInstruction?: string,
): Promise<string> {
  if (!apiKey) {
    throw new Error("Gemini API key is not configured.");
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: REQUEST_TIMEOUT,
    },
  });

  let interaction;

  try {
    interaction = await ai.interactions.create({
      model,
      input: prompt,
      ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
      generation_config: {
        max_output_tokens: MAX_OUTPUT_TOKENS,
        thinking_level: "low",
      },
    });
  } catch (error) {
    const apiError = error as {
      statusCode?: number;
      headers?: {
        get: (name: string) => string | null;
      };
    };

    if (apiError.statusCode === 429) {
      const retryAfterSeconds = extractRetryAfterSeconds(error);

      throw new GeminiRateLimitError(retryAfterSeconds);
    }

    throw error;
  }

  console.log("Gemini interaction status:", interaction.status);
  console.log("Gemini output length:", interaction.output_text?.length ?? 0);

  if (interaction.status !== "completed") {
    console.error("Gemini interaction did not complete:", interaction.status);

    throw new Error(
      `Gemini interaction did not complete successfully. Status: ${interaction.status}`,
    );
  }

  const response = interaction.output_text?.trim();

  if (!response) {
    throw new Error("Gemini returned an empty response.");
  }

  return response;
}
