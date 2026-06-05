import { ApiError } from "../services/api/apiRequest/apiError";

export function toErrorMessage(error: unknown, fallbackMessage: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return fallbackMessage;
}
