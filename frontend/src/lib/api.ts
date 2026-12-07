import axios, { isAxiosError } from "axios";

// Backend base URL. Set NEXT_PUBLIC_API_URL in frontend/.env.local
// (e.g. http://localhost:3001 to use a local backend). Defaults to the
// deployed Render backend.
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://dagu-sms-gaetway.onrender.com"
).replace(/\/$/, "");

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  withCredentials: true,
  // Render's free plan can take up to a minute to wake up
  timeout: 70_000,
});

/** Shape every backend endpoint responds with */
export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

/**
 * Turns any request error into a readable message. The backend sends either
 * { message } (handled errors) or { errors: [...] } (Joi validation errors).
 */
export function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const body = error.response?.data as
      | { message?: string; errors?: string[] }
      | undefined;
    if (body?.errors?.length) return body.errors.join(", ");
    if (body?.message) return body.message;
    if (error.code === "ECONNABORTED") return "The server took too long to respond. Please try again.";
    if (!error.response) return "Can't reach the server. Check your connection and try again.";
    return `Request failed (${error.response.status}).`;
  }
  return "Something went wrong. Please try again.";
}
