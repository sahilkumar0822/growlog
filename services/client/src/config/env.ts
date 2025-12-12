// src/config/env.ts
// Access Vite env vars with `import.meta.env`. Prefixed `VITE_` vars are exposed to the client.
// Put local values in `client/.env` (or pass `VITE_API_BASE_URL` as a build arg when building the Docker image).
export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
  appName: import.meta.env.VITE_APP_NAME || "GrowLog",
} as const;
