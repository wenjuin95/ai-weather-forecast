import type { VisitorResponse } from "../types/api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export async function recordVisit(): Promise<VisitorResponse> {
  const response = await fetch(`${API_BASE_URL}/api/visitors`);

  if (!response.ok) {
    throw new Error(`Visitor counter request failed: ${response.status}`);
  }

  return response.json() as Promise<VisitorResponse>;
}
