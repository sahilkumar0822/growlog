export const API_ENDPOINTS = {
  // Auth endpoints
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    logout: "/auth/logout",
    refresh: "/auth/refresh",
    profile: "/auth/me",
  },
} as const;
