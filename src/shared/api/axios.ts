// // import axios from "axios";

// // // The backend returns access JWT in JSON and sets refresh JWT in an HttpOnly cookie.
// // // Access is memory-only (cleared on reload); never store it in Web Storage.
// // let accessToken: string | null = null;
// // export function setAccessToken(token: string | null): void { accessToken = token; }
// // export function clearAccessToken(): void { accessToken = null; }

// // export const api = axios.create({
// //   baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
// //   withCredentials: true,
// //   headers: { "Content-Type": "application/json" },
// // });

// // api.interceptors.request.use((config) => {
// //   const isPublicAuthRequest = /^\/auth\/(?:login\/|register\/|password-reset\/)/.test(config.url ?? "");
// //   if (accessToken && !isPublicAuthRequest) config.headers.set("Authorization", `Bearer ${accessToken}`);
// //   return config;
// // });








import axios from "axios";

// Access token is kept in memory.
// Temporary development token is loaded from .env.local.
let accessToken: string | null =
  import.meta.env.DEV
    ? import.meta.env.VITE_DEV_ACCESS_TOKEN || null
    : null;

// Set token after login
export function setAccessToken(token: string | null): void {
  accessToken = token;
}

// Clear token on logout
export function clearAccessToken(): void {
  accessToken = null;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach access token to protected requests
api.interceptors.request.use((config) => {
  const isPublicAuthRequest = /^\/auth\/(?:login\/|register\/|password-reset\/)/.test(
    config.url ?? ""
  );

  if (accessToken && !isPublicAuthRequest) {
    config.headers.set(
      "Authorization",
      `Bearer ${accessToken}`
    );
  }

  return config;
});

// set_item from local storagae / get from localstorage





// import axios from "axios";

// // Access token is kept in memory.
// // Development token is loaded only from .env.local.
// let accessToken: string | null = import.meta.env.DEV
//   ? import.meta.env.VITE_DEV_ACCESS_TOKEN || null
//   : null;

// // Set access token after successful login
// export function setAccessToken(token: string | null): void {
//   accessToken = token;
// }

// // Clear access token on logout
// export function clearAccessToken(): void {
//   accessToken = null;
// }

// // Shared Axios instance
// export const api = axios.create({
//   baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
//   withCredentials: true,
//   headers: {
//     Accept: "application/json",
//   },
// });

// // Attach access token to protected requests
// api.interceptors.request.use((config) => {
//   const requestUrl = config.url ?? "";

//   // Public authentication endpoints
//   const isPublicAuthRequest =
//     /(?:^|\/)auth\/(?:csrf|login|register|password-reset)\/?(?:\?.*)?$/.test(
//       requestUrl
//     );

//   // Attach Bearer token only to protected requests
//   if (accessToken && !isPublicAuthRequest) {
//     config.headers.set(
//       "Authorization",
//       `Bearer ${accessToken}`
//     );
//   }

//   return config;
// });
