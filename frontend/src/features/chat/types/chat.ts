export interface WeatherChatRequest {
  message: string;
  location: {
    name: string;
    latitude: number;
    longitude: number;
  };
}

export interface WeatherChatResponse {
  success: boolean;
  answer: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}
