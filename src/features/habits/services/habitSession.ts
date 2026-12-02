import axios from 'axios';
import { api, clearAccessToken, getAccessToken, setAccessToken } from '../../../shared/api/axios';

type SessionFailure = 'expired' | 'forbidden' | 'unavailable' | 'invalid-response' | 'unauthorized';

// A failed renewal means private data must not be shown until a new GET succeeds.
// A network/CSRF failure is not proof that the refresh cookie has expired.
export class HabitSessionError extends Error {
  readonly reason: SessionFailure;

  constructor(reason: SessionFailure) {
    super('Habit session could not be verified.');
    this.name = 'HabitSessionError';
    this.reason = reason;
  }
}

// Reuse the HttpOnly refresh cookie and the existing memory-only access token.
let refreshing: Promise<void> | null = null;

function refreshSession(): Promise<void> {
  if (!refreshing) {
    clearAccessToken();
    refreshing = (async () => {
      let requestingRefresh = false;
      try {
        const csrf = await api.get<{ csrfToken: string }>('/auth/csrf/');
        if (typeof csrf.data?.csrfToken !== 'string' || !csrf.data.csrfToken) {
          throw new HabitSessionError('invalid-response');
        }
        requestingRefresh = true;
        const response = await api.post<{ access: string }>('/auth/token/refresh/', {}, {
          headers: { 'X-CSRFToken': csrf.data.csrfToken },
        });
        if (typeof response.data?.access !== 'string' || !response.data.access.trim()) {
          throw new HabitSessionError('invalid-response');
        }
        setAccessToken(response.data.access);
      } catch (error: unknown) {
        if (error instanceof HabitSessionError) throw error;
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;
        if (requestingRefresh && status === 401) throw new HabitSessionError('expired');
        if (status === 403) throw new HabitSessionError('forbidden');
        throw new HabitSessionError('unavailable');
      }
    })().finally(() => { refreshing = null; });
  }
  return refreshing;
}

export async function withHabitSession<T>(request: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  signal?.throwIfAborted();
  const originalToken = getAccessToken();
  try {
    return await request();
  } catch (error: unknown) {
    if (signal?.aborted || !axios.isAxiosError(error) || error.response?.status !== 401) throw error;

    // A concurrent request may already have renewed the rejected token.
    const latestToken = getAccessToken();
    if (!latestToken || latestToken === originalToken) await refreshSession();
    signal?.throwIfAborted();

    const retryToken = getAccessToken();
    try {
      return await request();
    } catch (retryError: unknown) {
      if (!signal?.aborted && axios.isAxiosError(retryError) && retryError.response?.status === 401) {
        if (getAccessToken() === retryToken) clearAccessToken();
        throw new HabitSessionError('unauthorized');
      }
      throw retryError;
    }
  }
}
