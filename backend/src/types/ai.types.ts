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
