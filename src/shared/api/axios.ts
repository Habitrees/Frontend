import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";

// Django owns the refresh cookie; access JWTs exist only in module memory.
let accessToken: string | null = null;
let sessionVersion = 0;
let refreshInFlight: { version: number; promise: Promise<string> } | null = null;
let sessionChanging = false;

export function setAccessToken(token: string | null): void {
  sessionVersion++;
  accessToken = token;
}
export function clearAccessToken(): void { setAccessToken(null); }
export async function beginSessionChange(): Promise<void> {
  if (sessionChanging) throw new Error("Authentication is already changing");
  const pending = refreshInFlight?.promise;
  clearAccessToken();
  sessionChanging = true;
  // Wait for a prior refresh response (which could delete an expired cookie)
  // before login/logout replaces that cookie. Ignore only the superseded refresh.
  try { await pending; } catch { /* superseded */ }
}
export function endSessionChange(): void { sessionChanging = false; }

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  withCredentials: true,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// CSRF cookie is HttpOnly in Django; use its masked token from JSON, not document.cookie.
// Fetch afresh before each protected auth POST to support cookie changes between tabs.
export async function csrfPost<T>(client: AxiosInstance, url: string, body: object = {}) {
  const { data } = await client.get<{ csrfToken: string }>("/auth/csrf/");
  if (typeof data?.csrfToken !== "string" || !data.csrfToken) {
    throw new Error("Invalid CSRF response");
  }
  return client.post<T>(url, body, { headers: { "X-CSRFToken": data.csrfToken } });
}

/** Restore/renew the current session from the HttpOnly cookie; no refresh token in JSON. */
export async function refreshAccessToken(): Promise<string> {
  if (sessionChanging) throw new Error("Authentication is changing");
  const version = sessionVersion;
  if (refreshInFlight?.version === version) return refreshInFlight.promise;
  const promise = (async () => {
    try {
      const { data } = await csrfPost<{ access: string }>(api, "/auth/token/refresh/");
      if (typeof data?.access !== "string" || !data.access) throw new Error("Invalid refresh response");
      if (sessionVersion !== version) throw new Error("Authentication changed during refresh");
      accessToken = data.access;
      return data.access;
    } catch (error) {
      if (sessionVersion === version && axios.isAxiosError(error) && error.response?.status === 401) {
        clearAccessToken();
      }
      throw error;
    } finally {
      if (refreshInFlight?.version === version) refreshInFlight = null;
    }
  })();
  refreshInFlight = { version, promise };
  return promise;
}

/** Resolve only after Django confirms blacklist/cookie deletion. */
export async function logout(): Promise<void> {
  await beginSessionChange();
  try { await csrfPost(api, "/auth/token/blacklist/"); }
  finally { endSessionChange(); }
}

type SessionRequest = InternalAxiosRequestConfig & { authRetried?: boolean; authVersion?: number };
function isProtectedRequest(config: InternalAxiosRequestConfig): boolean {
  // Only attach credentials to relative application API paths, never absolute URLs.
  const path = config.url ?? "";
  return config.baseURL === api.defaults.baseURL && path.startsWith("/")
    && !path.startsWith("//") && !path.startsWith("/auth/");
}

api.interceptors.request.use((config: SessionRequest) => {
  if (isProtectedRequest(config)) {
    if (sessionChanging) throw new Error("Authentication is changing");
    if (config.authRetried && config.authVersion !== sessionVersion) throw new Error("Authentication changed before retry");
    config.authVersion = sessionVersion;
    if (accessToken) config.headers.set("Authorization", `Bearer ${accessToken}`);
    else config.headers.delete("Authorization");
  } else if (config.url?.startsWith("/auth/")) {
    config.headers.delete("Authorization");
  }
  return config;
});

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) throw error;
  const config: SessionRequest = error.config;
  if (!isProtectedRequest(config) || config.authRetried || sessionChanging || config.authVersion !== sessionVersion) throw error;
  config.authRetried = true;
  // Another request may already have renewed this token while the 401 was in flight.
  if (!accessToken || config.headers.get("Authorization") === `Bearer ${accessToken}`) {
    await refreshAccessToken();
  }
  if (config.authVersion !== sessionVersion) throw error;
  return api.request(config);
});
