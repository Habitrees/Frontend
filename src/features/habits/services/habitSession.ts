import axios from "axios";
import {
  SessionStateError,
  handleRetriedUnauthorized,
} from "../../../shared/api/axios";

type SessionFailure =
  | "expired"
  | "forbidden"
  | "unavailable"
  | "invalid-response"
  | "unauthorized";

export class HabitSessionError extends Error {
  readonly reason: SessionFailure;

  constructor(reason: SessionFailure) {
    super("Habit session could not be verified.");
    this.name = "HabitSessionError";
    this.reason = reason;
  }
}

// Session renewal and retry are handled by the shared Axios client.
// This adapter preserves feature-specific error handling.
export async function withHabitSession<T>(
  request: () => Promise<T>,
  signal?: AbortSignal
): Promise<T> {
  signal?.throwIfAborted();

  try {
    const result = await request();
    signal?.throwIfAborted();
    return result;
  } catch (error: unknown) {
    if (signal?.aborted) throw error;

    if (error instanceof SessionStateError) {
      throw new HabitSessionError(error.reason);
    }

    if (axios.isAxiosError(error)) {
      const path = error.config?.url;
      const status = error.response?.status;

      const isRefreshRequest = path === "/auth/token/refresh/";

      const isCsrfRequest = path === "/auth/csrf/";

      if (isRefreshRequest || isCsrfRequest) {
        if (isRefreshRequest && status === 401) {
          throw new HabitSessionError("expired");
        }

        if (status === 403) {
          throw new HabitSessionError("forbidden");
        }

        throw new HabitSessionError("unavailable");
      }

      if (handleRetriedUnauthorized(error)) {
        throw new HabitSessionError("unauthorized");
      }
    }

    throw error;
  }
}
