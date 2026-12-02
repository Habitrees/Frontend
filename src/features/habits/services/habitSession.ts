import axios from 'axios';
import { api, setAccessToken } from '../../../shared/api/axios';

// Reuse the existing auth cookie and memory-only token. No login, logout or
// storage changes. CSRF is HttpOnly, so obtain the masked token from the API.
let refreshing: Promise<void> | null = null;
function refreshSession(): Promise<void> {
  if (!refreshing) {
    refreshing = (async () => {
      const csrf = await api.get<{ csrfToken: string }>('/auth/csrf/');
      if (typeof csrf.data.csrfToken !== 'string' || !csrf.data.csrfToken) throw new Error('Missing CSRF token');
      const response = await api.post<{ access: string }>('/auth/token/refresh/', {}, {
        headers: { 'X-CSRFToken': csrf.data.csrfToken },
      });
      if (typeof response.data.access !== 'string' || !response.data.access) throw new Error('Missing access token');
      setAccessToken(response.data.access);
    })().finally(() => { refreshing = null; });
  }
  return refreshing;
}
export async function withHabitSession<T>(request: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  try { return await request(); }
  catch (error) {
    if (signal?.aborted || !axios.isAxiosError(error) || error.response?.status !== 401) throw error;
    await refreshSession();
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    return request();
  }
}
