import axios, {
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";

// Django owns the refresh cookie; access JWTs exist only in module memory.
// A temporary access token may be supplied for local development only.
let accessToken: string | null = import.meta.env.DEV
  ? import.meta.env.VITE_DEV_ACCESS_TOKEN || null
  : null;

// Only a server-issued login or refresh result confirms a user session.
let authenticated: boolean | null = null;
const usernameStorageKey = "habitree.username";
const legacyUsernameStorageKey = "habitree.session.username";
let sessionUsername: string | null =
  window.localStorage.getItem(usernameStorageKey) ??
  window.sessionStorage.getItem(legacyUsernameStorageKey);

if (sessionUsername) {
  window.localStorage.setItem(usernameStorageKey, sessionUsername);
  window.sessionStorage.removeItem(legacyUsernameStorageKey);
}
export function getSessionUsername(): string | null {
  return sessionUsername;
}

export function setSessionUsername(username: string | null): void {
  const nextUsername = username?.trim() || null;
  sessionUsername = nextUsername;

  if (nextUsername) {
    window.localStorage.setItem(usernameStorageKey, nextUsername);
  } else {
    window.localStorage.removeItem(usernameStorageKey);
    window.sessionStorage.removeItem(legacyUsernameStorageKey);
  }

  sessionListeners.forEach((listener) => listener());
}

const sessionListeners = new Set<() => void>();

export function getAuthenticatedSession(): boolean | null {
  return authenticated;
}

export function subscribeToSession(listener: () => void): () => void {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

function updateAccessToken(
  token: string | null,
  username: string | null = sessionUsername,
): void {
  accessToken = token;
  const next = Boolean(token);

  const nextUsername = next ? username : null;
  if (authenticated === next && sessionUsername === nextUsername) return;
  sessionUsername = nextUsername;
  if (nextUsername) window.localStorage.setItem(usernameStorageKey, nextUsername);
  else window.localStorage.removeItem(usernameStorageKey);

  authenticated = next;
  sessionListeners.forEach((listener) => listener());
}

let sessionVersion = 0;

let refreshInFlight: {
  version: number;
  promise: Promise<string>;
} | null = null;

let sessionChanging = false;

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(
  token: string | null,
  username: string | null = null,
): void {
  sessionVersion++;
  updateAccessToken(token, username);
}

export function clearAccessToken(): void {
  setAccessToken(null);
}

export async function beginSessionChange(): Promise<void> {
  if (sessionChanging) {
    throw new Error("Authentication is already changing");
  }

  const pending = refreshInFlight?.promise;

  clearAccessToken();
  sessionChanging = true;

  try {
    await pending;
  } catch {
    /* superseded */
  }
}

export function endSessionChange(): void {
  sessionChanging = false;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  withCredentials: true,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function csrfPost<T>(
  client: AxiosInstance,
  url: string,
  body: object = {},
) {
  const { data } = await client.get<{ csrfToken: string }>("/auth/csrf/");

  if (typeof data?.csrfToken !== "string" || !data.csrfToken) {
    throw new SessionStateError("invalid-response", "Invalid CSRF response");
  }

  return client.post<T>(url, body, {
    headers: {
      "X-CSRFToken": data.csrfToken,
    },
  });
}

export async function refreshAccessToken(): Promise<string> {
  if (sessionChanging) {
    throw new SessionStateError("unavailable", "Authentication is changing");
  }

  const version = sessionVersion;

  if (refreshInFlight?.version === version) {
    return refreshInFlight.promise;
  }

  const promise = (async () => {
    try {
      const { data } = await csrfPost<{
        access: string;
        user?: { username?: string };
      }>(api, "/auth/token/refresh/");

      if (typeof data?.access !== "string" || !data.access.trim()) {
        throw new SessionStateError(
          "invalid-response",
          "Invalid refresh response",
        );
      }

      if (sessionVersion !== version) {
        throw new SessionStateError(
          "unavailable",
          "Authentication changed during refresh",
        );
      }

      updateAccessToken(
        data.access,
        typeof data.user?.username === "string"
          ? data.user.username
          : sessionUsername,
      );

      return data.access;
    } catch (error) {
      if (
        sessionVersion === version &&
        axios.isAxiosError(error) &&
        error.response?.status === 401
      ) {
        clearAccessToken();
      }

      throw error;
    } finally {
      if (refreshInFlight?.version === version) {
        refreshInFlight = null;
      }
    }
  })();

  refreshInFlight = {
    version,
    promise,
  };

  return promise;
}

export async function logout(): Promise<void> {
  if (sessionChanging) throw new Error("Authentication is already changing");
  sessionChanging = true;
  try {
    // Finish a pending cookie rotation before invalidating the current refresh cookie.
    await refreshInFlight?.promise.catch(() => undefined);
    await csrfPost(api, "/auth/token/blacklist/");
    clearAccessToken();
  } finally {
    endSessionChange();
  }
}

type SessionRequest = InternalAxiosRequestConfig & {
  authRetried?: boolean;
  authVersion?: number;
};

function isProtectedRequest(config: InternalAxiosRequestConfig): boolean {
  const path = config.url ?? "";

  return (
    config.baseURL === api.defaults.baseURL &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.startsWith("/auth/")
  );
}

// Identify a rejected retry without clearing a newer session.
export function handleRetriedUnauthorized(error: unknown): boolean {
  if (
    !axios.isAxiosError(error) ||
    error.response?.status !== 401 ||
    !error.config
  ) {
    return false;
  }

  const config: SessionRequest = error.config;

  if (!isProtectedRequest(config) || !config.authRetried) {
    return false;
  }

  if (
    !sessionChanging &&
    config.authVersion === sessionVersion &&
    accessToken &&
    config.headers.get("Authorization") === `Bearer ${accessToken}`
  ) {
    clearAccessToken();
  }

  return true;
}

api.interceptors.request.use((config: SessionRequest) => {
  if (isProtectedRequest(config)) {
    if (sessionChanging) {
      throw new SessionStateError("unavailable", "Authentication is changing");
    }

    if (config.authRetried && config.authVersion !== sessionVersion) {
      throw new SessionStateError(
        "unavailable",
        "Authentication changed before retry",
      );
    }

    config.authVersion = sessionVersion;

    if (accessToken) {
      config.headers.set("Authorization", `Bearer ${accessToken}`);
    } else {
      config.headers.delete("Authorization");
    }
  } else if (config.url?.startsWith("/auth/")) {
    config.headers.delete("Authorization");
  }

  return config;
});

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (
    !axios.isAxiosError(error) ||
    error.response?.status !== 401 ||
    !error.config
  ) {
    throw error;
  }

  const config: SessionRequest = error.config;

  if (
    !isProtectedRequest(config) ||
    config.authRetried ||
    sessionChanging ||
    config.authVersion !== sessionVersion
  ) {
    throw error;
  }

  config.authRetried = true;

  if (
    !accessToken ||
    config.headers.get("Authorization") === `Bearer ${accessToken}`
  ) {
    await refreshAccessToken();
  }

  if (config.authVersion !== sessionVersion) {
    throw error;
  }

  return api.request(config);
});

export class SessionStateError extends Error {
  readonly reason: "invalid-response" | "unavailable";

  constructor(reason: "invalid-response" | "unavailable", message: string) {
    super(message);
    this.name = "SessionStateError";
    this.reason = reason;
  }
}
