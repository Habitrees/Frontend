// /**
//  * Reads the access token created by Habitree's existing main-branch login.
//  *
//  * The main application stores the JWT under `JWT`. The create-habit branch
//  * also supports its own key for standalone testing.
//  */
// export const ACCESS_TOKEN_STORAGE_KEY = 'habitree_access_token';

// const ACCESS_TOKEN_STORAGE_KEYS = [
//   'JWT', // Existing main-branch authentication storage
//   ACCESS_TOKEN_STORAGE_KEY,
//   'accessToken',
//   'access_token',
// ] as const;

// function normalizeToken(value: string | null): string | null {
//   if (!value) return null;
//   const token = value.trim().replace(/^Bearer\s+/i, '');
//   return token || null;
// }

// export function getAccessToken(): string | null {
//   if (typeof window === 'undefined') return null;

//   for (const key of ACCESS_TOKEN_STORAGE_KEYS) {
//     const token = normalizeToken(window.localStorage.getItem(key));
//     if (token) return token;
//   }

//   return null;
// }

// export function setAccessToken(token: string): void {
//   if (typeof window === 'undefined') return;
//   const normalized = normalizeToken(token);
//   if (normalized) {
//     window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, normalized);
//   }
// }

// export function clearAccessToken(): void {
//   if (typeof window === 'undefined') return;
//   // Do not remove `JWT`: it belongs to the main application's login session.
//   window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
// }



export function getAccessToken(): string | null {
  // First: use the current frontend login session
  if (typeof window !== 'undefined') {
    const storageKeys = [
      'JWT',
      'habitree_access_token',
      'accessToken',
      'access_token',
    ];

    for (const key of storageKeys) {
      const value = window.localStorage.getItem(key);

      if (value?.trim()) {
        return value.trim().replace(/^Bearer\s+/i, '');
      }
    }
  }

  // Fallback: development token from .env.local
  if (import.meta.env.DEV) {
    const devToken = import.meta.env.VITE_DEV_ACCESS_TOKEN;

    if (devToken?.trim()) {
      return devToken.trim().replace(/^Bearer\s+/i, '');
    }
  }

  return null;
}
