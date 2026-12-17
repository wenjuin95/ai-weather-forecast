export interface HealthResponse {
  success: boolean;
  message: string;
  timestamp: string;
}

export interface VisitorResponse {
  success: boolean;
  totalVisits: number;
}
